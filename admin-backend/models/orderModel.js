import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";

// orders come from the main page with their weight (kg) and dimensions (cm)
const orderModel = sequelize.define(
  "Order",
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    userId: { type: DataTypes.INTEGER, allowNull: true },
    description: { type: DataTypes.STRING, allowNull: true },
    weight: { type: DataTypes.DOUBLE, allowNull: false, validate: { min: 0 } },
    length: { type: DataTypes.DOUBLE, allowNull: false, validate: { min: 0 } },
    width: { type: DataTypes.DOUBLE, allowNull: false, validate: { min: 0 } },
    height: { type: DataTypes.DOUBLE, allowNull: false, validate: { min: 0 } },
    // null = pending (not in any container)
    containerId: { type: DataTypes.INTEGER, allowNull: true },
    // position inside the pending list / inside its container
    position: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    // worker who put the order in its container
    assignedBy: { type: DataTypes.INTEGER, allowNull: true },
    assignedAt: { type: DataTypes.DATE, allowNull: true },
    // size in cubic meters, calculated from the dimensions
    volume: {
      type: DataTypes.VIRTUAL,
      get() {
        const m3 = (this.length * this.width * this.height) / 1000000;
        return Math.round(m3 * 10000) / 10000;
      },
    },
    // pending / in_container / completed (needs the Container to be included in the query)
    status: {
      type: DataTypes.VIRTUAL,
      get() {
        if (!this.containerId) return "pending";
        return this.Container?.status === "completed" ? "completed" : "in_container";
      },
    },
  },
  { tableName: "orders" },
);

export default orderModel;
