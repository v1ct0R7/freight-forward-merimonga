import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { Op } from "sequelize";
import { sequelize } from "../../database/db.js";
import driverModel from "../../database/models/driverModel.js";
import containerModel from "../../database/models/containerModel.js";
import orderModel from "../../database/models/orderModel.js";
import shipmentModel from "../../database/models/shipmentModel.js";
import userModel from "../../database/models/userModel.js";

// never send the password hash to the frontend
const safeDriver = (driver) => {
  const { password, ...rest } = driver.get({ plain: true });
  return rest;
};

const driverLogin = async (req, res) => {
  try {
    const { email, password } = req.body || {};

    const driver = await driverModel.findOne({
      where: { email: String(email ?? "").trim().toLowerCase() },
    });
    const isMatch = driver && (await bcrypt.compare(String(password ?? ""), driver.password));
    if (!isMatch) {
      return res.json({ success: false, message: "Invalid credentials" });
    }

    const token = jwt.sign({ id: driver.id, role: "driver" }, process.env.DRIVER_JWT_SECRET, {
      expiresIn: "7d",
    });
    res.json({ success: true, token, driver: safeDriver(driver) });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

const getProfile = async (req, res) => {
  res.json({ success: true, driver: safeDriver(req.driver) });
};

// containers of this driver, plus the ones given to the company that no driver has taken yet
const myContainers = (driver) => ({
  status: "completed",
  [Op.or]: [
    { driverId: driver.id },
    ...(driver.companyId ? [{ companyId: driver.companyId, driverId: null }] : []),
  ],
});

// one end of the trip: the place on the map and the person there
const serializeStop = (place, party) => ({
  label: place.label,
  lat: place.lat,
  lng: place.lng,
  street: party.street,
  city: party.city,
  postalCode: party.postalCode,
  country: party.country,
  company: party.company,
  contact: party.contact,
  phone: party.phone,
});

const serializeOrder = (order) => ({
  id: order.id,
  number: order.Shipment?.number ?? null,
  customer: order.User?.name ?? null,
  description: order.description,
  quantity: order.quantity,
  weight: order.weight,
  length: order.length,
  width: order.width,
  height: order.height,
  volume: order.volume,
  readyDate: order.Shipment?.readyDate ?? null,
  pickedUpAt: order.pickedUpAt,
  deliveredAt: order.deliveredAt,
  // null when the admin added the order by hand, without a shipment
  pickup: order.Shipment ? serializeStop(order.Shipment.origin, order.Shipment.sender) : null,
  dropoff: order.Shipment ? serializeStop(order.Shipment.destination, order.Shipment.receiver) : null,
});

// the containers the driver has to deliver, with the pick up and drop off of every order
const listJobs = async (req, res) => {
  try {
    const containers = await containerModel.findAll({
      where: myContainers(req.driver),
      include: [{ model: orderModel, include: [shipmentModel, { model: userModel, attributes: ["id", "name"] }] }],
      order: [
        ["completedAt", "ASC"],
        [orderModel, "position", "ASC"],
        [orderModel, "id", "DESC"],
      ],
    });

    const jobs = containers
      .filter((c) => c.Orders.some((o) => !o.deliveredAt))
      .map((c) => ({
        id: c.id,
        name: c.name,
        type: c.type,
        forCompany: c.driverId === null,
        orders: c.Orders.map(serializeOrder),
      }));

    res.json({ success: true, jobs });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

// finds an order of this driver and changes it. "change" returns an error message or nothing.
const changeOrder = async (req, res, message, change) => {
  try {
    const result = await sequelize.transaction(async (t) => {
      const order = await orderModel.findByPk(req.body.orderId, { transaction: t, lock: t.LOCK.UPDATE });
      const container =
        order?.containerId &&
        (await containerModel.findOne({
          where: { id: order.containerId, ...myContainers(req.driver) },
          transaction: t,
          lock: t.LOCK.UPDATE,
        }));
      if (!container) return { success: false, message: "Order not found" };

      const error = await change(order, container, t);
      return error ? { success: false, message: error } : { success: true, message };
    });

    res.json(result);
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

const pickUpOrder = (req, res) =>
  changeOrder(req, res, "Order picked up", async (order, container, transaction) => {
    if (order.pickedUpAt) return "This order is already picked up";

    // the first driver of the company that picks up an order takes the whole container
    if (!container.driverId) {
      await container.update({ driverId: req.driver.id, companyId: null }, { transaction });
    }
    await order.update({ pickedUpAt: new Date() }, { transaction });
  });

const deliverOrder = (req, res) =>
  changeOrder(req, res, "Order delivered", async (order, container, transaction) => {
    if (!order.pickedUpAt) return "Pick up the order first";
    if (order.deliveredAt) return "This order is already delivered";
    await order.update({ deliveredAt: new Date() }, { transaction });
  });

export { driverLogin, getProfile, listJobs, pickUpOrder, deliverOrder };
