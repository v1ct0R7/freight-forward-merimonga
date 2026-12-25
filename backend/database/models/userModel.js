import { DataTypes } from "sequelize";
import { sequelize } from "../db.js";

// customers: people who register on the main page
const userModel = sequelize.define(
  "User",
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    name: { type: DataTypes.STRING, allowNull: false },
    email: { type: DataTypes.STRING, allowNull: false, unique: true },
    password: { type: DataTypes.STRING, allowNull: false },
    phone: { type: DataTypes.STRING, allowNull: true },
    address: { type: DataTypes.STRING, allowNull: true },
    // "individual" or "business", a business also has the fields below
    accountType: { type: DataTypes.STRING, allowNull: false, defaultValue: "individual" },
    company: { type: DataTypes.STRING, allowNull: true },
    country: { type: DataTypes.STRING, allowNull: true },
    taxNumber: { type: DataTypes.STRING, allowNull: true },
    eori: { type: DataTypes.STRING, allowNull: true },
    marketing: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
  },
  { tableName: "users" },
);

export default userModel;
