import bcrypt from "bcryptjs";
import validator from "validator";
import { Op } from "sequelize";
import companyModel from "../../database/models/companyModel.js";
import driverModel from "../../database/models/driverModel.js";
import containerModel from "../../database/models/containerModel.js";
import containersOnTheRoad from "../utils/containersOnTheRoad.js";

// never send the password hash to the frontend
const safeCompany = (company) => {
  const { password, ...rest } = company.get({ plain: true });
  return rest;
};

// add company account (name, email, password + optional details)
const addCompany = async (req, res) => {
  try {
    const { name, email, password, phone, address } = req.body;

    if (!name?.trim()) {
      return res.json({ success: false, message: "Company name is required" });
    }
    if (!validator.isEmail(email || "")) {
      return res.json({ success: false, message: "Please enter a valid email" });
    }
    if (!password || password.length < 8) {
      return res.json({ success: false, message: "Password must be at least 8 characters" });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const exists = await companyModel.findOne({ where: { email: normalizedEmail } });
    if (exists) {
      return res.json({ success: false, message: "A company with this email already exists" });
    }

    const company = await companyModel.create({
      name: name.trim(),
      email: normalizedEmail,
      password: await bcrypt.hash(password, 10),
      phone: phone?.trim() || null,
      address: address?.trim() || null,
    });

    res.json({ success: true, message: "Company added", company: safeCompany(company) });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

// list companies with the drivers assigned to them
const listCompanies = async (req, res) => {
  try {
    const companies = await companyModel.findAll({
      attributes: { exclude: ["password"] },
      include: [
        {
          model: driverModel,
          attributes: ["id", "name", "email", "phone", "licenseNumber"],
        },
      ],
      order: [
        ["createdAt", "DESC"],
        [driverModel, "name", "ASC"],
      ],
    });
    res.json({ success: true, companies });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

// update company (password is optional)
const updateCompany = async (req, res) => {
  try {
    const { id, name, email, password, phone, address } = req.body;

    const company = await companyModel.findByPk(id);
    if (!company) {
      return res.json({ success: false, message: "Company not found" });
    }

    const updates = {};

    if (name !== undefined) {
      if (!name.trim()) {
        return res.json({ success: false, message: "Company name is required" });
      }
      updates.name = name.trim();
    }

    if (email !== undefined) {
      if (!validator.isEmail(email)) {
        return res.json({ success: false, message: "Please enter a valid email" });
      }
      const normalizedEmail = email.trim().toLowerCase();
      const dup = await companyModel.findOne({
        where: { email: normalizedEmail, id: { [Op.ne]: id } },
      });
      if (dup) {
        return res.json({ success: false, message: "Email already in use" });
      }
      updates.email = normalizedEmail;
    }

    if (password) {
      if (password.length < 8) {
        return res.json({ success: false, message: "Password must be at least 8 characters" });
      }
      updates.password = await bcrypt.hash(password, 10);
    }

    if (phone !== undefined) updates.phone = phone?.trim() || null;
    if (address !== undefined) updates.address = address?.trim() || null;

    await company.update(updates);

    res.json({ success: true, message: "Company updated" });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

// remove company: its drivers become unassigned and its containers are reopened
// (except the ones already picked up)
const removeCompany = async (req, res) => {
  try {
    const { id } = req.body;

    await containerModel.update(
      { status: "open", companyId: null, completedBy: null, completedAt: null },
      { where: { companyId: id, id: { [Op.notIn]: await containersOnTheRoad() } } },
    );
    await companyModel.destroy({ where: { id } });

    res.json({ success: true, message: "Company removed" });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

export { addCompany, listCompanies, updateCompany, removeCompany };
