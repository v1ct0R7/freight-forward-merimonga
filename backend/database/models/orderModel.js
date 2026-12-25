import { DataTypes } from "sequelize";
import { sequelize } from "../db.js";

// orders come from the main page with their weight (kg, all pieces together)
// and dimensions (cm, one piece)
const orderModel = sequelize.define(
  "Order",
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    userId: { type: DataTypes.INTEGER, allowNull: true },
    // the request from the main page (null when the admin added the order by hand)
    shipmentId: { type: DataTypes.INTEGER, allowNull: true },
    description: { type: DataTypes.STRING, allowNull: true },
    weight: { type: DataTypes.DOUBLE, allowNull: false, validate: { min: 0 } },
    length: { type: DataTypes.DOUBLE, allowNull: false, validate: { min: 0 } },
    width: { type: DataTypes.DOUBLE, allowNull: false, validate: { min: 0 } },
    height: { type: DataTypes.DOUBLE, allowNull: false, validate: { min: 0 } },
    // how many pieces of this size
    quantity: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1, validate: { min: 1 } },
    // null = pending (not in any container)
    containerId: { type: DataTypes.INTEGER, allowNull: true },
    // position inside the pending list / inside its container
    position: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    // worker who put the order in its container
    assignedBy: { type: DataTypes.INTEGER, allowNull: true },
    assignedAt: { type: DataTypes.DATE, allowNull: true },
    // set by the driver
    pickedUpAt: { type: DataTypes.DATE, allowNull: true },
    deliveredAt: { type: DataTypes.DATE, allowNull: true },
    // size in cubic meters of all the pieces, calculated from the dimensions
    volume: {
      type: DataTypes.VIRTUAL,
      get() {
        const m3 = (this.length * this.width * this.height * this.quantity) / 1000000;
        return Math.round(m3 * 10000) / 10000;
      },
    },
    // pending / in_container / completed / picked_up / delivered (needs the Container to be included in the query)
    status: {
      type: DataTypes.VIRTUAL,
      get() {
        if (this.deliveredAt) return "delivered";
        if (this.pickedUpAt) return "picked_up";
        if (!this.containerId) return "pending";
        return this.Container?.status === "completed" ? "completed" : "in_container";
      },
    },
  },
  { tableName: "orders" },
);

export default orderModel;
