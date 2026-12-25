import addressModel from "../../database/models/addressModel.js";
import ApiError from "../utils/apiError.js";
import { text } from "../utils/text.js";
import { contactProblems, stopIfInvalid } from "../utils/check.js";

const FIELDS = ["label", "kind", "company", "contact", "phone", "email", "street", "city", "postalCode", "country", "taxNumber", "eori"];

// only the known fields, and only the ones that were sent
const readAddress = (body = {}) =>
  Object.fromEntries(FIELDS.filter((key) => body[key] !== undefined).map((key) => [key, text(body[key])]));

// the form needs "" instead of null
const serializeAddress = (address) => ({
  id: String(address.id),
  ...Object.fromEntries(FIELDS.map((key) => [key, address[key] ?? ""])),
});

const findAddress = async (req) => {
  const address = await addressModel.findOne({
    where: { id: Number(req.params.id) || 0, userId: req.user.id },
  });
  if (!address) throw new ApiError(404, "not_found");
  return address;
};

const listAddresses = async (req, res) => {
  const addresses = await addressModel.findAll({ where: { userId: req.user.id }, order: [["id", "ASC"]] });
  res.json({ items: addresses.map(serializeAddress) });
};

const addAddress = async (req, res) => {
  const values = readAddress(req.body);
  stopIfInvalid({ ...contactProblems(values), label: values.label ? null : "v.required" });
  const address = await addressModel.create({
    ...values,
    kind: values.kind || "business",
    userId: req.user.id,
  });
  res.status(201).json(serializeAddress(address));
};

const updateAddress = async (req, res) => {
  const address = await findAddress(req);
  const values = readAddress(req.body);
  stopIfInvalid({ ...contactProblems(values), label: values.label === null ? "v.required" : null });
  if (values.kind === null) delete values.kind;
  await address.update(values);
  res.json(serializeAddress(address));
};

const removeAddress = async (req, res) => {
  await (await findAddress(req)).destroy();
  res.status(204).end();
};

export { listAddresses, addAddress, updateAddress, removeAddress };
