import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import userModel from "../../database/models/userModel.js";
import { COOKIE, findUser } from "../middleware/clientAuth.js";
import ApiError from "../utils/apiError.js";
import { text } from "../utils/text.js";
import { contactProblems, isEmail, isPhone, passwordProblem, stopIfInvalid } from "../utils/check.js";
import sendMail from "../utils/mail.js";

const DAY = 24 * 60 * 60 * 1000;

// never send the password hash to the frontend
const safeUser = (user) => {
  if (!user) return null;
  const { password, ...rest } = user.get({ plain: true });
  return rest;
};

// on the server the frontend and the backend have different addresses, that needs "none" + https
const cookieOptions = () => {
  const production = process.env.NODE_ENV === "production";
  return { httpOnly: true, path: "/", secure: production, sameSite: production ? "none" : "lax" };
};

const startSession = (res, user, remember) => {
  const token = jwt.sign({ id: user.id, role: "client" }, process.env.CLIENT_JWT_SECRET, {
    expiresIn: remember ? "30d" : "1d",
  });
  // without maxAge the cookie is deleted when the browser is closed
  res.cookie(COOKIE, token, { ...cookieOptions(), ...(remember && { maxAge: 30 * DAY }) });
};

const normalizeEmail = (email) => String(email ?? "").trim().toLowerCase();

const register = async (req, res) => {
  const body = req.body || {};
  const email = normalizeEmail(body.email);
  const password = String(body.password ?? "");
  const business = body.accountType === "business";

  stopIfInvalid({
    ...contactProblems(body),
    name: text(body.name) ? null : "v.name",
    email: isEmail(email) ? null : "v.email",
    phone: isPhone(body.phone) ? null : "v.phone",
    password: passwordProblem(password, { email, company: business ? body.company : "" }),
    company: business && !text(body.company) ? "v.company" : null,
  });

  const taken = () => new ApiError(409, "email_taken", { email: "v.email_taken" });
  if (await userModel.findOne({ where: { email } })) throw taken();

  let user;
  try {
    user = await userModel.create({
      name: text(body.name),
      email,
      password: await bcrypt.hash(password, 10),
      phone: text(body.phone),
      accountType: business ? "business" : "individual",
      company: business ? text(body.company) : null,
      country: text(body.country) || "AL",
      taxNumber: business ? text(body.taxNumber) : null,
      eori: business ? text(body.eori) : null,
      marketing: body.marketing === true,
    });
  } catch (error) {
    // two registrations with the same email at the same moment
    if (error.name === "SequelizeUniqueConstraintError") throw taken();
    throw error;
  }

  startSession(res, user, false);
  res.status(201).json({ user: safeUser(user) });
};

const login = async (req, res) => {
  const { email, password, remember } = req.body || {};

  const user = await userModel.findOne({ where: { email: normalizeEmail(email) } });
  const isMatch = user && (await bcrypt.compare(String(password ?? ""), user.password));
  if (!isMatch) throw new ApiError(401, "invalid_credentials");

  startSession(res, user, remember === true);
  res.json({ user: safeUser(user) });
};

const logout = (req, res) => {
  res.clearCookie(COOKIE, cookieOptions());
  res.json({ ok: true });
};

// a guest gets user: null, not an error
const getMe = async (req, res) => {
  res.json({ user: safeUser(await findUser(req)) });
};

const updateMe = async (req, res) => {
  const body = req.body || {};
  const updates = {};

  for (const key of ["name", "phone", "company", "country", "taxNumber", "eori"]) {
    if (body[key] !== undefined) updates[key] = text(body[key]);
  }
  stopIfInvalid({
    ...contactProblems(updates),
    name: updates.name === null ? "v.name" : null,
  });
  if (body.marketing !== undefined) updates.marketing = body.marketing === true;

  await req.user.update(updates);
  res.json({ user: safeUser(req.user) });
};

// The old password hash is part of the key: the link works once, because after the
// change the hash is different. So nothing has to be saved in the database.
const resetKey = (user) => process.env.CLIENT_JWT_SECRET + user.password;

const sendResetLink = async (user) => {
  const token = jwt.sign({ id: user.id, role: "reset" }, resetKey(user), { expiresIn: "30m" });
  const page = `${process.env.CLIENT_URL || "http://localhost:5000"}/rivendos-fjalekalimin?token=${token}`;
  await sendMail({
    to: user.email,
    subject: "Merimonga: fjalëkalimi i ri / new password",
    message: `Hap këtë lidhje për të vendosur fjalëkalimin e ri. Vlen 30 minuta.\nOpen this link to set a new password. It works for 30 minutes.\n\n${page}\n\nNëse nuk e kërkove ti, mos bëj asgjë. / If you did not ask for this, do nothing.`,
  });
};

const forgotPassword = async (req, res) => {
  const email = normalizeEmail(req.body?.email);
  stopIfInvalid({ email: isEmail(email) ? null : "v.email" });

  const user = await userModel.findOne({ where: { email } });
  // the answer is the same, and just as fast, whether the account exists or not
  if (user) sendResetLink(user).catch((error) => console.log("The reset email was not sent:", error.message));
  res.json({ ok: true });
};

const resetPassword = async (req, res) => {
  const { token, password } = req.body || {};
  const invalidToken = () => new ApiError(400, "token_invalid");

  const user = await userModel.findByPk(Number(jwt.decode(String(token ?? ""))?.id) || 0);
  if (!user) throw invalidToken();
  try {
    if (jwt.verify(token, resetKey(user)).role !== "reset") throw invalidToken();
  } catch {
    throw invalidToken();
  }

  const newPassword = String(password ?? "");
  stopIfInvalid({ password: passwordProblem(newPassword, user) });
  await user.update({ password: await bcrypt.hash(newPassword, 10) });
  res.json({ ok: true });
};

export { register, login, logout, getMe, updateMe, forgotPassword, resetPassword };
