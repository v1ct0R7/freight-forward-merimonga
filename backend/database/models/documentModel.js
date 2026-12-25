import { DataTypes } from "sequelize";
import { sequelize } from "../db.js";

// a file uploaded with a shipment (invoice, packing list...)
const documentModel = sequelize.define(
  "Document",
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    userId: { type: DataTypes.INTEGER, allowNull: true },
    shipmentId: { type: DataTypes.INTEGER, allowNull: true },
    kind: { type: DataTypes.STRING, allowNull: false },
    // name the customer sees
    name: { type: DataTypes.STRING, allowNull: false },
    size: { type: DataTypes.INTEGER, allowNull: false },
    // name of the file inside backend/uploads
    fileName: { type: DataTypes.STRING, allowNull: false },
  },
  { tableName: "documents" },
);

export default documentModel;
