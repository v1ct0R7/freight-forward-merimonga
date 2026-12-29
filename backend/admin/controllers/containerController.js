import { Op } from "sequelize";
import { sequelize } from "../../database/db.js";
import containerModel, { CONTAINER_TYPES } from "../../database/models/containerModel.js";
import orderModel from "../../database/models/orderModel.js";
import userModel from "../../database/models/userModel.js";
import companyModel from "../../database/models/companyModel.js";
import driverModel from "../../database/models/driverModel.js";
import shipmentModel from "../../database/models/shipmentModel.js";
import { containerLimits, fittingTypes, pickOrders, spaceOf, whyNotFit } from "../utils/containerFit.js";

const round = (n, digits) => {
  const f = 10 ** digits;
  return Math.round(n * f) / f;
};

const customerInclude = { model: userModel, attributes: ["id", "name"] };
// where the order goes, and how its packages can be turned
const shipmentInclude = { model: shipmentModel, attributes: ["id", "origin", "destination", "packages"] };

const placeOf = (place) => (place ? { city: place.city, country: place.country } : null);

// order as plain json + its route and the container types it fits in
const serializeOrder = ({ Shipment, ...order }) => ({
  ...order,
  origin: placeOf(Shipment?.origin),
  destination: placeOf(Shipment?.destination),
  fitsIn: fittingTypes({ ...order, Shipment }),
});

// container as plain json + how full it is (100% = all the usable space)
const serializeContainer = (container) => {
  const plain = container.get({ plain: true });
  const orders = (plain.Orders || []).map(serializeOrder);
  const limits = containerLimits(plain.type);
  const used = spaceOf(orders);
  return {
    ...plain,
    ...limits,
    Orders: orders,
    used: round(used.volume, 4),
    usedWeight: round(used.weight, 2),
    percent: round((used.volume / limits.usable) * 100, 1),
  };
};

// Workers only see and change the containers they created. The containers of a deleted worker have
// no owner: everyone sees them, so their orders are not lost, until a worker uses one (see findOwn).
const containersOf = (workerId) => ({
  [Op.or]: [
    { createdBy: workerId },
    { createdBy: null },
    { createdBy: { [Op.notIn]: sequelize.literal("(SELECT `id` FROM `workers`)") } },
  ],
});

const NOT_YOURS = "Container not found. It may belong to another worker";

// the container, only if this worker can change it. One without an owner then belongs to this worker.
const findOwn = async (id, workerId, transaction) => {
  const container = await containerModel.findOne({
    where: { id: Number(id) || 0, ...containersOf(workerId) },
    transaction,
    lock: transaction.LOCK.UPDATE,
  });
  if (container && container.createdBy !== workerId) {
    await container.update({ createdBy: workerId }, { transaction });
  }
  return container;
};

// everything the worker panel needs in one call: the pending orders are for every worker,
// the containers only for the one who created them
const getBoard = async (req, res) => {
  try {
    const { workerId } = req.body;

    const pending = await orderModel.findAll({
      where: { containerId: null },
      include: [customerInclude, shipmentInclude],
      order: [
        ["position", "ASC"],
        ["id", "DESC"],
      ],
    });

    const containers = await containerModel.findAll({
      where: containersOf(workerId),
      include: [
        { model: orderModel, include: [customerInclude, shipmentInclude] },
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
      pending: pending.map((order) => serializeOrder(order.get({ plain: true }))),
      containers: containers.map((container) => ({
        ...serializeContainer(container),
        noOwner: container.createdBy !== workerId,
      })),
      companies,
      drivers,
      containerTypes: CONTAINER_TYPES.map((t) => ({ ...t, ...containerLimits(t.type) })),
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

// the orders already inside a container
const ordersInside = (containerId, transaction) =>
  orderModel.findAll({ where: { containerId }, include: [shipmentInclude], transaction });

const NOT_OPEN = "This container is completed. Reopen it to add orders";

const NO_FIT = {
  size: "A piece of this order is too big for this container",
  weight: "This order is too heavy for this container",
  volume: "Not enough space in this container for this order",
};

// rename a container or change its size
const updateContainer = async (req, res) => {
  try {
    const { id, name, type, workerId } = req.body;

    const result = await sequelize.transaction(async (t) => {
      const container = await findOwn(id, workerId, t);
      if (!container) return { success: false, message: NOT_YOURS };

      const updates = {};
      if (name !== undefined) updates.name = name?.trim() || null;

      if (type !== undefined && type !== container.type) {
        if (!CONTAINER_TYPES.some((c) => c.type === type)) {
          return { success: false, message: "Please select a container type" };
        }
        if (whyNotFit(await ordersInside(container.id, t), type)) {
          return { success: false, message: "The orders inside do not fit in this type of container" };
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
    const { id, workerId } = req.body;

    const result = await sequelize.transaction(async (t) => {
      const container = await findOwn(id, workerId, t);
      if (!container) return { success: false, message: NOT_YOURS };
      if (await isOnTheRoad(container.id, t)) return { success: false, message: ON_THE_ROAD };

      await orderModel.update(
        { containerId: null, assignedBy: null, assignedAt: null, position: 0 },
        { where: { containerId: container.id }, transaction: t },
      );
      await container.destroy({ transaction: t });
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
      const order = await orderModel.findByPk(orderId, {
        include: [shipmentInclude],
        transaction: t,
        lock: t.LOCK.UPDATE,
      });
      if (!order) return { success: false, message: "Order not found" };
      if (order.pickedUpAt) {
        return { success: false, message: "The driver has already picked up this order" };
      }
      // another worker may have taken it while it was still in pending on this screen
      if (order.containerId && !(await findOwn(order.containerId, workerId, t))) {
        return { success: false, message: "Another worker already put this order in a container" };
      }

      const targetId = containerId || null;

      if (targetId) {
        const container = await findOwn(targetId, workerId, t);
        if (!container) return { success: false, message: NOT_YOURS };
        if (container.status !== "open") {
          return { success: false, message: NOT_OPEN };
        }

        // an order that is only moved up or down in its own container always fits
        if (order.containerId !== container.id) {
          const inside = await ordersInside(container.id, t);
          const problem = whyNotFit([order], container.type, spaceOf(inside));
          if (problem) return { success: false, message: NO_FIT[problem] };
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

// fill a container with the best combination of the given pending orders
const autoFillContainer = async (req, res) => {
  try {
    const { id, workerId } = req.body;
    const orderIds = (Array.isArray(req.body.orderIds) ? req.body.orderIds : []).filter(Number.isInteger);

    const result = await sequelize.transaction(async (t) => {
      // the oldest first. Orders that somebody else took in the meantime are left out
      const orders = await orderModel.findAll({
        where: { id: orderIds, containerId: null },
        include: [shipmentInclude],
        order: [["id", "ASC"]],
        transaction: t,
        lock: t.LOCK.UPDATE,
      });
      if (orders.length === 0) return { success: false, message: "There are no pending orders to add" };

      const container = await findOwn(id, workerId, t);
      if (!container) return { success: false, message: NOT_YOURS };
      if (container.status !== "open") return { success: false, message: NOT_OPEN };

      const inside = await ordersInside(container.id, t);
      const picked = pickOrders(orders, container.type, spaceOf(inside));
      if (picked.length === 0) {
        return { success: false, message: "None of these orders fit in this container" };
      }

      let position = Math.max(-1, ...inside.map((o) => o.position));
      for (const order of picked) {
        position += 1;
        await order.update(
          { containerId: container.id, assignedBy: workerId, assignedAt: new Date(), position },
          { transaction: t },
        );
      }

      const left = orders.length - picked.length;
      const { usable } = containerLimits(container.type);
      const percent = round((spaceOf([...inside, ...picked]).volume / usable) * 100, 1);
      const added = `${picked.length} ${picked.length === 1 ? "order" : "orders"} added, container ${percent}% full`;
      return {
        success: true,
        message: left ? `${added}. ${left} did not fit and stayed in pending` : added,
        added: picked.length,
        left,
      };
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
      const container = await findOwn(id, workerId, t);
      if (!container) return { success: false, message: NOT_YOURS };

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
    const { id, workerId } = req.body;

    const result = await sequelize.transaction(async (t) => {
      const container = await findOwn(id, workerId, t);
      if (!container) return { success: false, message: NOT_YOURS };
      if (await isOnTheRoad(container.id, t)) return { success: false, message: ON_THE_ROAD };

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
  autoFillContainer,
  assignContainer,
  reopenContainer,
};
