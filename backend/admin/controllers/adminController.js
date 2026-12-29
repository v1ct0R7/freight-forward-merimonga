import jwt from "jsonwebtoken";
import crypto from "crypto";
import { Op } from "sequelize";
import companyModel from "../../database/models/companyModel.js";
import driverModel from "../../database/models/driverModel.js";
import workerModel from "../../database/models/workerModel.js";
import userModel from "../../database/models/userModel.js";
import orderModel from "../../database/models/orderModel.js";
import containerModel from "../../database/models/containerModel.js";
import { containerLimits, spaceOf } from "../utils/containerFit.js";

// compares two strings without leaking timing information
const safeEqual = (a, b) => {
  const hashA = crypto.createHash("sha256").update(String(a)).digest();
  const hashB = crypto.createHash("sha256").update(String(b)).digest();
  return crypto.timingSafeEqual(hashA, hashB);
};

// main admin login (credentials live in the .env file)
const adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    const emailOk = safeEqual((email || "").trim().toLowerCase(), (process.env.ADMIN_EMAIL || "").trim().toLowerCase());
    const passwordOk = safeEqual(password || "", process.env.ADMIN_PASSWORD || "");

    if (!emailOk || !passwordOk) {
      return res.json({ success: false, message: "Invalid credentials" });
    }

    const token = jwt.sign({ role: "admin" }, process.env.JWT_SECRET, { expiresIn: "7d" });
    res.json({ success: true, token });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

const round = (n, digits = 1) => {
  const f = 10 ** digits;
  return Math.round(n * f) / f;
};

// statistics for the admin dashboard
const getStats = async (req, res) => {
  try {
    const [companies, drivers, workers, customers] = await Promise.all([
      companyModel.count(),
      driverModel.count(),
      workerModel.count(),
      userModel.count(),
    ]);

    const [pending, inContainer, completed, openContainers, completedContainers] = await Promise.all([
      orderModel.count({ where: { containerId: null } }),
      orderModel.count({ include: [{ model: containerModel, where: { status: "open" }, required: true }] }),
      orderModel.count({ include: [{ model: containerModel, where: { status: "completed" }, required: true }] }),
      containerModel.count({ where: { status: "open" } }),
      containerModel.count({ where: { status: "completed" } }),
    ]);

    // worker performance
    const workerList = await workerModel.findAll({
      attributes: { exclude: ["password"] },
      order: [["name", "ASC"]],
    });

    const loadedOrders = await orderModel.findAll({
      where: { assignedBy: { [Op.ne]: null }, containerId: { [Op.ne]: null } },
      attributes: ["id", "length", "width", "height", "quantity", "assignedBy"],
    });

    const allContainers = await containerModel.findAll({
      attributes: ["id", "type", "status", "createdBy", "completedBy"],
      include: [{ model: orderModel, attributes: ["id", "length", "width", "height", "quantity"] }],
    });

    const workerStats = workerList.map((worker) => {
      const handled = loadedOrders.filter((o) => o.assignedBy === worker.id);
      const volumeLoaded = handled.reduce((sum, o) => sum + o.volume, 0);

      const created = allContainers.filter((c) => c.createdBy === worker.id).length;
      const done = allContainers.filter((c) => c.status === "completed" && c.completedBy === worker.id);
      // the same % the worker sees on the board
      const fills = done.map((c) => (spaceOf(c.Orders).volume / containerLimits(c.type).usable) * 100);
      const avgFill = fills.length ? fills.reduce((a, b) => a + b, 0) / fills.length : 0;

      return {
        id: worker.id,
        name: worker.name,
        email: worker.email,
        isActive: worker.isActive,
        ordersHandled: handled.length,
        volumeLoaded: round(volumeLoaded, 2),
        containersCreated: created,
        containersCompleted: done.length,
        avgFill: round(avgFill, 1),
      };
    });

    res.json({
      success: true,
      stats: {
        companies,
        drivers,
        workers,
        customers,
        orders: { pending, inContainer, completed, total: pending + inContainer + completed },
        containers: { open: openContainers, completed: completedContainers },
        workerStats,
      },
    });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

export { adminLogin, getStats };
