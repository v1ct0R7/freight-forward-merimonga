import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";

// standard container sizes (capacity in cubic meters)
export const CONTAINER_TYPES = [
  { type: "20ft", label: "20 ft Standard", capacity: 33.2 },
  { type: "40ft", label: "40 ft Standard", capacity: 67.7 },
  { type: "40ft HC", label: "40 ft High Cube", capacity: 76.4 },
];

const containerModel = sequelize.define(
  "Container",
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    name: { type: DataTypes.STRING, allowNull: true },
    type: {
      type: DataTypes.ENUM(...CONTAINER_TYPES.map((t) => t.type)),
      allowNull: false,
      defaultValue: "20ft",
    },
    // "open" = still being filled, "completed" = assigned to a company or a driver
    status: {
      type: DataTypes.ENUM("open", "completed"),
      allowNull: false,
      defaultValue: "open",
    },
    companyId: { type: DataTypes.INTEGER, allowNull: true },
    driverId: { type: DataTypes.INTEGER, allowNull: true },
    // worker ids, used for the worker statistics
    createdBy: { type: DataTypes.INTEGER, allowNull: true },
    completedBy: { type: DataTypes.INTEGER, allowNull: true },
    completedAt: { type: DataTypes.DATE, allowNull: true },
    capacity: {
      type: DataTypes.VIRTUAL,
      get() {
        return CONTAINER_TYPES.find((t) => t.type === this.type)?.capacity ?? 0;
      },
    },
  },
  { tableName: "containers" },
);

export default containerModel;
