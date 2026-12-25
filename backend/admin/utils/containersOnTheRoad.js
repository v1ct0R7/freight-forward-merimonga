import { Op } from "sequelize";
import orderModel from "../../database/models/orderModel.js";

// ids of the containers with at least one order picked up by a driver
const containersOnTheRoad = async () => {
  const orders = await orderModel.findAll({
    attributes: ["containerId"],
    where: { pickedUpAt: { [Op.ne]: null }, containerId: { [Op.ne]: null } },
    group: ["containerId"],
  });
  return orders.map((o) => o.containerId);
};

export default containersOnTheRoad;
