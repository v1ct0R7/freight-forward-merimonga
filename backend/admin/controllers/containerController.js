import { Op } from "sequelize";
import { sequelize } from "../../database/db.js";
import containerModel, { CONTAINER_TYPES } from "../../database/models/containerModel.js";
import orderModel from "../../database/models/orderModel.js";
import userModel from "../../database/models/userModel.js";
import companyModel from "../../database/models/companyModel.js";
import driverModel from "../../database/models/driverModel.js";

const round = (n, digits) => {
  const f = 10 ** digits;
  return Math.round(n * f) / f;
};

const EPSILON = 0.000001;

const customerInclude = { model: userModel, attributes: ["id", "name"] };

// container as plain json + how full it is
const serializeContainer = (container) => {
  const plain = container.get({ plain: true });
  const orders = plain.Orders || [];
  const used = round(orders.reduce((sum, o) => sum + o.volume, 0), 4);
  const percent = plain.capacity > 0 ? round((used / plain.capacity) * 100, 1) : 0;
  return { ...plain, Orders: orders, used, percent };
};

// everything the worker panel needs in one call
const getBoard = async (req, res) => {
  try {
    const pending = await orderModel.findAll({
      where: { containerId: null },
      include: [customerInclude],
      order: [
        ["position", "ASC"],
        ["id", "DESC"],
      ],
    });

    const containers = await containerModel.findAll({
      include: [
        { model: orderModel, include: [customerInclude] },
        { model: companyModel, attributes: ["id", "name"] },
        {
          model: driverModel,
          attributes: ["id", "name"],
          include: [{ model: companyModel, attributes: ["id", "name"] }],
        },
      ],
      order: [
        ["id", "DESC"],
        [orderModel, "position", "ASC"],
        [orderModel, "id", "DESC"],
      ],
    });

    const companies = await companyModel.findAll({
      attributes: ["id", "name"],
      order: [["name", "ASC"]],
    });

    const drivers = await driverModel.findAll({
      attributes: ["id", "name", "companyId"],
      include: [{ model: companyModel, attributes: ["id", "name"] }],
      order: [["name", "ASC"]],
    });

    res.json({
      success: true,
      pending,
      containers: containers.map(serializeContainer),
      companies,
      drivers,
      containerTypes: CONTAINER_TYPES,
    });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

// once the driver has picked up an order, its container cannot be changed anymore
const isOnTheRoad = async (containerId, transaction) =>
  (await orderModel.count({ where: { containerId, pickedUpAt: { [Op.ne]: null } }, transaction })) > 0;

const ON_THE_ROAD = "The driver has already picked up orders from this container";

// create an empty container
const createContainer = async (req, res) => {
  try {
    const { name, type, workerId } = req.body;

    if (!CONTAINER_TYPES.some((t) => t.type === type)) {
      return res.json({ success: false, message: "Please select a container type" });
    }

    const container = await containerModel.create({
      name: name?.trim() || null,
      type,
      createdBy: workerId,
    });

    res.json({ success: true, message: "Container created", container });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

// volume of the orders already inside a container (optionally ignoring one order)
const usedVolume = async (containerId, transaction, ignoreOrderId = null) => {
  const orders = await orderModel.findAll({
    where: {
      containerId,
      ...(ignoreOrderId && { id: { [Op.ne]: ignoreOrderId } }),
    },
    attributes: ["id", "length", "width", "height", "quantity"],
    transaction,
  });
  return orders.reduce((sum, o) => sum + o.volume, 0);
};

// rename a container or change its size
const updateContainer = async (req, res) => {
  try {
    const { id, name, type } = req.body;

    const result = await sequelize.transaction(async (t) => {
      const container = await containerModel.findByPk(id, { transaction: t, lock: t.LOCK.UPDATE });
      if (!container) return { success: false, message: "Container not found" };

      const updates = {};
      if (name !== undefined) updates.name = name?.trim() || null;

      if (type !== undefined && type !== container.type) {
        const newType = CONTAINER_TYPES.find((c) => c.type === type);
        if (!newType) return { success: false, message: "Please select a container type" };

        const used = await usedVolume(container.id, t);
        if (used > newType.capacity + EPSILON) {
          return { success: false, message: "The orders inside do not fit in this smaller container" };
        }
        updates.type = type;
      }

      await container.update(updates, { transaction: t });
      return { success: true, message: "Container updated" };
    });

    res.json(result);
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

// delete a container, its orders go back to pending
const removeContainer = async (req, res) => {
  try {
    const { id } = req.body;

    const result = await sequelize.transaction(async (t) => {
      await containerModel.findByPk(id, { transaction: t, lock: t.LOCK.UPDATE });
      if (await isOnTheRoad(id, t)) return { success: false, message: ON_THE_ROAD };

      await orderModel.update(
        { containerId: null, assignedBy: null, assignedAt: null, position: 0 },
        { where: { containerId: id }, transaction: t },
      );
      await containerModel.destroy({ where: { id }, transaction: t });
      return { success: true, message: "Container removed" };
    });

    res.json(result);
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

// drag and drop: move an order to a container (or back to pending with containerId null)
// at a given position. Also used to reorder inside the same list.
const moveOrder = async (req, res) => {
  try {
    const { orderId, containerId, index, workerId } = req.body;

    const result = await sequelize.transaction(async (t) => {
      const order = await orderModel.findByPk(orderId, { transaction: t, lock: t.LOCK.UPDATE });
      if (!order) return { success: false, message: "Order not found" };
      if (order.pickedUpAt) {
        return { success: false, message: "The driver has already picked up this order" };
      }

      const targetId = containerId || null;

      if (targetId) {
        const container = await containerModel.findByPk(targetId, { transaction: t, lock: t.LOCK.UPDATE });
        if (!container) return { success: false, message: "Container not found" };
        if (container.status !== "open") {
          return { success: false, message: "This container is completed. Reopen it to add orders" };
        }

        const used = await usedVolume(container.id, t, order.id);
        if (used + order.volume > container.capacity + EPSILON) {
          return { success: false, message: "Not enough space in this container for this order" };
        }
      }

      // the other orders of the target list, in their current order
      const siblings = await orderModel.findAll({
        where: { containerId: targetId, id: { [Op.ne]: order.id } },
        order: [
          ["position", "ASC"],
          ["id", "DESC"],
        ],
        transaction: t,
      });

      const wantedIndex = Number.isInteger(index) ? index : siblings.length;
      const at = Math.min(Math.max(wantedIndex, 0), siblings.length);
      const list = [...siblings.slice(0, at), order, ...siblings.slice(at)];

      const changedList = order.containerId !== targetId;
      if (changedList) {
        order.containerId = targetId;
        order.assignedBy = targetId ? workerId : null;
        order.assignedAt = targetId ? new Date() : null;
      }

      for (let i = 0; i < list.length; i++) {
        const item = list[i];
        item.position = i;
        if (item.changed()) await item.save({ transaction: t });
      }

      return { success: true, message: targetId ? "Order added to container" : "Order moved to pending" };
    });

    res.json(result);
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

// assign a container to a company or a driver (this completes it).
// Also used to change the assignment of a completed container.
const assignContainer = async (req, res) => {
  try {
    const { id, companyId, driverId, workerId } = req.body;

    if (!!companyId === !!driverId) {
      return res.json({ success: false, message: "Select a company or a driver" });
    }

    const result = await sequelize.transaction(async (t) => {
      const container = await containerModel.findByPk(id, { transaction: t, lock: t.LOCK.UPDATE });
      if (!container) return { success: false, message: "Container not found" };

      const orderCount = await orderModel.count({ where: { containerId: container.id }, transaction: t });
      if (orderCount === 0) {
        return { success: false, message: "Add at least one order before assigning the container" };
      }

      if (companyId) {
        const company = await companyModel.findByPk(companyId, { transaction: t });
        if (!company) return { success: false, message: "Company not found" };
      }
      if (driverId) {
        const driver = await driverModel.findByPk(driverId, { transaction: t });
        if (!driver) return { success: false, message: "Driver not found" };
      }

      await container.update(
        {
          status: "completed",
          companyId: companyId || null,
          driverId: driverId || null,
          completedBy: container.status === "completed" ? container.completedBy : workerId,
          completedAt: container.status === "completed" ? container.completedAt : new Date(),
        },
        { transaction: t },
      );

      return { success: true, message: "Container assigned" };
    });

    res.json(result);
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

// reopen a completed container so the worker can keep editing it
const reopenContainer = async (req, res) => {
  try {
    const { id } = req.body;

    const result = await sequelize.transaction(async (t) => {
      const container = await containerModel.findByPk(id, { transaction: t, lock: t.LOCK.UPDATE });
      if (!container) return { success: false, message: "Container not found" };
      if (await isOnTheRoad(id, t)) return { success: false, message: ON_THE_ROAD };

      await container.update(
        { status: "open", companyId: null, driverId: null, completedBy: null, completedAt: null },
        { transaction: t },
      );
      return { success: true, message: "Container reopened" };
    });

    res.json(result);
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

export {
  getBoard,
  createContainer,
  updateContainer,
  removeContainer,
  moveOrder,
  assignContainer,
  reopenContainer,
};
