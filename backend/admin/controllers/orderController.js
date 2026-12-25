import orderModel from "../../database/models/orderModel.js";
import userModel from "../../database/models/userModel.js";
import shipmentModel from "../../database/models/shipmentModel.js";
import containerModel from "../../database/models/containerModel.js";

const includeDetails = [
  { model: userModel, attributes: ["id", "name", "email"] },
  { model: containerModel, attributes: ["id", "name", "status"] },
  // pick up and drop off
  {
    model: shipmentModel,
    attributes: ["id", "number", "readyDate", "origin", "destination", "sender", "receiver"],
  },
];

// validates weight and dimensions, returns an error message or null
const checkSize = ({ weight, length, width, height, quantity }) => {
  for (const [label, value] of [
    ["Weight", weight],
    ["Length", length],
    ["Width", width],
    ["Height", height],
  ]) {
    if (value === "" || value === null || !(Number(value) > 0)) {
      return `${label} must be a number greater than 0`;
    }
  }
  if (!Number.isInteger(Number(quantity)) || Number(quantity) < 1) {
    return "Quantity must be a whole number greater than 0";
  }
  return null;
};

// list all orders with their customer and container
const listOrders = async (req, res) => {
  try {
    const orders = await orderModel.findAll({
      include: includeDetails,
      order: [["id", "DESC"]],
    });
    res.json({ success: true, orders });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

// add an order by hand (orders normally come from the main page)
const addOrder = async (req, res) => {
  try {
    const { userId, description, weight, length, width, height, quantity = 1 } = req.body;

    const user = await userModel.findByPk(userId);
    if (!user) {
      return res.json({ success: false, message: "Please select a customer" });
    }

    const sizeError = checkSize({ weight, length, width, height, quantity });
    if (sizeError) {
      return res.json({ success: false, message: sizeError });
    }

    const order = await orderModel.create({
      userId: user.id,
      description: description?.trim() || null,
      weight: Number(weight),
      length: Number(length),
      width: Number(width),
      height: Number(height),
      quantity: Number(quantity),
    });

    res.json({ success: true, message: "Order added", order });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

// update an order (the size can only change while the order is not in a container)
const updateOrder = async (req, res) => {
  try {
    const { id, userId, description, weight, length, width, height, quantity } = req.body;

    const order = await orderModel.findByPk(id);
    if (!order) {
      return res.json({ success: false, message: "Order not found" });
    }

    const updates = {};

    if (userId !== undefined) {
      const user = await userModel.findByPk(userId);
      if (!user) {
        return res.json({ success: false, message: "Please select a customer" });
      }
      updates.userId = user.id;
    }

    if (description !== undefined) updates.description = description?.trim() || null;

    const sizeInput = { weight, length, width, height, quantity };
    const sizeSent = Object.values(sizeInput).some((v) => v !== undefined);
    if (sizeSent) {
      const merged = {
        weight: weight !== undefined ? weight : order.weight,
        length: length !== undefined ? length : order.length,
        width: width !== undefined ? width : order.width,
        height: height !== undefined ? height : order.height,
        quantity: quantity !== undefined ? quantity : order.quantity,
      };
      const sizeError = checkSize(merged);
      if (sizeError) {
        return res.json({ success: false, message: sizeError });
      }

      const changed = Object.keys(merged).some((k) => Number(merged[k]) !== order[k]);
      if (changed && order.containerId) {
        return res.json({
          success: false,
          message: "This order is in a container. Remove it from the container to change its size",
        });
      }

      Object.keys(merged).forEach((k) => {
        updates[k] = Number(merged[k]);
      });
    }

    await order.update(updates);

    res.json({ success: true, message: "Order updated" });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

// remove an order (it leaves its container automatically)
const removeOrder = async (req, res) => {
  try {
    const { id } = req.body;
    await orderModel.destroy({ where: { id } });
    res.json({ success: true, message: "Order removed" });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

export { listOrders, addOrder, updateOrder, removeOrder };
