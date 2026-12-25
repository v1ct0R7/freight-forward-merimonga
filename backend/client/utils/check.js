import validator from "validator";
import ApiError from "./apiError.js";
import { text } from "./text.js";

/*
 * The checks of the values a customer sends, with the "validator" package. The form on the
 * main page checks the same things, but a request can also be sent without the form.
 * The messages are the keys of klienti/src/locales/<language>/validation.json.
 */

export const isEmail = (value) => validator.isEmail(String(value ?? "")) && String(value).length <= 254;

// the form sends +355691234567, people who use the API may also type spaces
export const isPhone = (value) => /^\+?\d{6,15}$/.test(validator.blacklist(String(value ?? ""), " ()/.\\-"));

export const isCountry = (value) => value === "XK" || validator.isISO31661Alpha2(String(value ?? ""));

// returns the message of the problem, or null when the password is good
export const passwordProblem = (password, { email = "", company = "" } = {}) => {
  if (password.length < 12) return "v.password_short";
  // bcrypt reads only the first 72 bytes, a longer password would be cut without telling anyone
  if (!validator.isByteLength(password, { max: 72 })) return "v.password_long";
  const lower = password.toLowerCase();
  const name = email.split("@")[0];
  if (name.length >= 3 && lower.includes(name)) return "v.password_email";
  const firm = String(company ?? "").toLowerCase().replace(/\s+/g, "");
  if (firm.length >= 3 && lower.replace(/\s+/g, "").includes(firm)) return "v.password_company";
  return null;
};

// stops the request when there is at least one problem: { email: "v.email", phone: null }
export const stopIfInvalid = (problems) => {
  const fieldErrors = Object.fromEntries(Object.entries(problems).filter(([, message]) => message));
  if (Object.keys(fieldErrors).length) throw new ApiError(422, "validation", fieldErrors);
};

// contact fields that may stay empty, but must be right when they are filled in
export const contactProblems = (values, prefix = "") => ({
  [`${prefix}email`]: text(values.email) && !isEmail(text(values.email)) ? "v.email" : null,
  [`${prefix}phone`]: text(values.phone) && !isPhone(values.phone) ? "v.phone" : null,
  [`${prefix}country`]: text(values.country) && !isCountry(text(values.country)) ? "v.country" : null,
});
