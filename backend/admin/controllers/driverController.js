import bcrypt from "bcryptjs";
import validator from "validator";
import { Op } from "sequelize";
import companyModel from "../../database/models/companyModel.js";
import driverModel from "../../database/models/driverModel.js";
import containerModel from "../../database/models/containerModel.js";
import containersOnTheRoad from "../utils/containersOnTheRoad.js";

// never send the password hash to the frontend
const safeDriver = (driver) => {
  const { password, ...rest } = driver.get({ plain: true });
  return rest;
};

// add driver account (optionally assigned to a company)
const addDriver = async (req, res) => {
  try {
    const { name, email, password, phone, licenseNumber, companyId } = req.body;

    if (!name?.trim()) {
      return res.json({ success: false, message: "Driver name is required" });
    }
    if (!validator.isEmail(email || "")) {
      return res.json({ success: false, message: "Please enter a valid email" });
    }
    if (!password || password.length < 8) {
      return res.json({ success: false, message: "Password must be at least 8 characters" });
    }

    if (companyId) {
      const company = await companyModel.findByPk(companyId);
      if (!company) {
        return res.json({ success: false, message: "Company not found" });
      }
    }

    const normalizedEmail = email.trim().toLowerCase();
    const exists = await driverModel.findOne({ where: { email: normalizedEmail } });
    if (exists) {
      return res.json({ success: false, message: "A driver with this email already exists" });
    }

    const driver = await driverModel.create({
      name: name.trim(),
      email: normalizedEmail,
      password: await bcrypt.hash(password, 10),
      phone: phone?.trim() || null,
      licenseNumber: licenseNumber?.trim() || null,
      companyId: companyId || null,
    });

    res.json({ success: true, message: "Driver added", driver: safeDriver(driver) });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

// list drivers with their company
const listDrivers = async (req, res) => {
  try {
    const drivers = await driverModel.findAll({
      attributes: { exclude: ["password"] },
      include: [{ model: companyModel, attributes: ["id", "name"] }],
      order: [["createdAt", "DESC"]],
    });
    res.json({ success: true, drivers });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

// update driver details (password and company are optional)
const updateDriver = async (req, res) => {
  try {
    const { id, name, email, password, phone, licenseNumber, companyId } = req.body;

    const driver = await driverModel.findByPk(id);
    if (!driver) {
      return res.json({ success: false, message: "Driver not found" });
    }

    const updates = {};

    if (name !== undefined) {
      if (!name.trim()) {
        return res.json({ success: false, message: "Driver name is required" });
      }
      updates.name = name.trim();
    }

    if (email !== undefined) {
      if (!validator.isEmail(email)) {
        return res.json({ success: false, message: "Please enter a valid email" });
      }
      const normalizedEmail = email.trim().toLowerCase();
      const dup = await driverModel.findOne({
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
    if (licenseNumber !== undefined) updates.licenseNumber = licenseNumber?.trim() || null;

    if (companyId !== undefined) {
      if (companyId) {
        const company = await companyModel.findByPk(companyId);
        if (!company) {
          return res.json({ success: false, message: "Company not found" });
        }
      }
      updates.companyId = companyId || null;
    }

    await driver.update(updates);

    res.json({ success: true, message: "Driver updated" });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

// assign driver to a company (send companyId: null to unassign)
const assignDriver = async (req, res) => {
  try {
    const { driverId, companyId } = req.body;

    const driver = await driverModel.findByPk(driverId);
    if (!driver) {
      return res.json({ success: false, message: "Driver not found" });
    }

    if (companyId) {
      const company = await companyModel.findByPk(companyId);
      if (!company) {
        return res.json({ success: false, message: "Company not found" });
      }
    }

    await driver.update({ companyId: companyId || null });

    res.json({
      success: true,
      message: companyId ? "Driver assigned" : "Driver unassigned",
    });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

// remove driver: containers assigned to this driver are reopened
// (except the ones already picked up, the worker can give those to another driver)
const removeDriver = async (req, res) => {
  try {
    const { id } = req.body;

    await containerModel.update(
      { status: "open", driverId: null, completedBy: null, completedAt: null },
      { where: { driverId: id, id: { [Op.notIn]: await containersOnTheRoad() } } },
    );
    await driverModel.destroy({ where: { id } });

    res.json({ success: true, message: "Driver removed" });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

export { addDriver, listDrivers, updateDriver, assignDriver, removeDriver };
