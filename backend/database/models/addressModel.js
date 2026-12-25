import { DataTypes } from "sequelize";
import { sequelize } from "../db.js";

// address book of a customer
const addressModel = sequelize.define(
  "Address",
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    userId: { type: DataTypes.INTEGER, allowNull: true },
    label: { type: DataTypes.STRING, allowNull: false },
    kind: { type: DataTypes.STRING, allowNull: false, defaultValue: "business" },
    company: { type: DataTypes.STRING, allowNull: true },
    contact: { type: DataTypes.STRING, allowNull: true },
    phone: { type: DataTypes.STRING, allowNull: true },
    email: { type: DataTypes.STRING, allowNull: true },
    street: { type: DataTypes.STRING, allowNull: true },
    city: { type: DataTypes.STRING, allowNull: true },
    postalCode: { type: DataTypes.STRING, allowNull: true },
    country: { type: DataTypes.STRING, allowNull: true },
    taxNumber: { type: DataTypes.STRING, allowNull: true },
    eori: { type: DataTypes.STRING, allowNull: true },
  },
  { tableName: "addresses" },
);

export default addressModel;
