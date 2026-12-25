import { DataTypes } from "sequelize";

const id = { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true };
const timestamps = {
  createdAt: { type: DataTypes.DATE, allowNull: false },
  updatedAt: { type: DataTypes.DATE, allowNull: false },
};
const link = (table) => ({
  type: DataTypes.INTEGER,
  allowNull: true,
  references: { model: table, key: "id" },
  onDelete: "SET NULL",
  onUpdate: "CASCADE",
});

// The tables of the admin backend. createTable skips tables that already exist,
// so this is safe on a database that was made before the migrations.
export const up = async (db) => {
  await db.createTable("companies", {
    id,
    name: { type: DataTypes.STRING, allowNull: false },
    email: { type: DataTypes.STRING, allowNull: false, unique: true },
    password: { type: DataTypes.STRING, allowNull: false },
    phone: DataTypes.STRING,
    address: DataTypes.STRING,
    ...timestamps,
  });

  await db.createTable("workers", {
    id,
    name: { type: DataTypes.STRING, allowNull: false },
    email: { type: DataTypes.STRING, allowNull: false, unique: true },
    password: { type: DataTypes.STRING, allowNull: false },
    isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    ...timestamps,
  });

  await db.createTable("users", {
    id,
    name: { type: DataTypes.STRING, allowNull: false },
    email: { type: DataTypes.STRING, allowNull: false, unique: true },
    password: { type: DataTypes.STRING, allowNull: false },
    phone: DataTypes.STRING,
    address: DataTypes.STRING,
    ...timestamps,
  });

  await db.createTable("drivers", {
    id,
    name: { type: DataTypes.STRING, allowNull: false },
    email: { type: DataTypes.STRING, allowNull: false, unique: true },
    password: { type: DataTypes.STRING, allowNull: false },
    phone: DataTypes.STRING,
    licenseNumber: DataTypes.STRING,
    companyId: link("companies"),
    ...timestamps,
  });

  await db.createTable("containers", {
    id,
    name: DataTypes.STRING,
    type: { type: DataTypes.ENUM("20ft", "40ft", "40ft HC"), allowNull: false, defaultValue: "20ft" },
    status: { type: DataTypes.ENUM("open", "completed"), allowNull: false, defaultValue: "open" },
    companyId: link("companies"),
    driverId: link("drivers"),
    createdBy: DataTypes.INTEGER,
    completedBy: DataTypes.INTEGER,
    completedAt: DataTypes.DATE,
    ...timestamps,
  });

  await db.createTable("orders", {
    id,
    userId: link("users"),
    description: DataTypes.STRING,
    weight: { type: DataTypes.DOUBLE, allowNull: false },
    length: { type: DataTypes.DOUBLE, allowNull: false },
    width: { type: DataTypes.DOUBLE, allowNull: false },
    height: { type: DataTypes.DOUBLE, allowNull: false },
    containerId: link("containers"),
    position: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    assignedBy: DataTypes.INTEGER,
    assignedAt: DataTypes.DATE,
    ...timestamps,
  });
};
