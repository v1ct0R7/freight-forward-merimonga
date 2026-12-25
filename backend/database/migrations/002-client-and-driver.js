import { DataTypes } from "sequelize";

const id = { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true };
const timestamps = {
  createdAt: { type: DataTypes.DATE, allowNull: false },
  updatedAt: { type: DataTypes.DATE, allowNull: false },
};
const link = (table, onDelete = "SET NULL") => ({
  type: DataTypes.INTEGER,
  allowNull: true,
  references: { model: table, key: "id" },
  onDelete,
  onUpdate: "CASCADE",
});

// adds only the columns that are missing, so the migration can be run again if it stops half way
const addColumns = async (db, table, columns) => {
  const existing = await db.describeTable(table);
  for (const [name, definition] of Object.entries(columns)) {
    if (!existing[name]) await db.addColumn(table, name, definition);
  }
};

// What the client (main page) and the driver need on top of the admin tables.
export const up = async (db) => {
  // extra customer details from the register form
  await addColumns(db, "users", {
    accountType: { type: DataTypes.STRING, allowNull: false, defaultValue: "individual" },
    company: { type: DataTypes.STRING, allowNull: true },
    country: { type: DataTypes.STRING, allowNull: true },
    taxNumber: { type: DataTypes.STRING, allowNull: true },
    eori: { type: DataTypes.STRING, allowNull: true },
    marketing: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
  });

  // one request from the main page: from where, to where, sender and receiver
  await db.createTable("shipments", {
    id,
    number: { type: DataTypes.STRING, allowNull: false, unique: true },
    userId: link("users"),
    requestKey: { type: DataTypes.STRING, allowNull: true, unique: true },
    mode: { type: DataTypes.STRING, allowNull: false },
    service: { type: DataTypes.STRING, allowNull: true },
    readyDate: { type: DataTypes.DATEONLY, allowNull: true },
    origin: { type: DataTypes.JSON, allowNull: false },
    destination: { type: DataTypes.JSON, allowNull: false },
    sender: { type: DataTypes.JSON, allowNull: false },
    receiver: { type: DataTypes.JSON, allowNull: false },
    packages: { type: DataTypes.JSON, allowNull: false },
    details: { type: DataTypes.JSON, allowNull: true },
    ...timestamps,
  });

  // the packages of a shipment are the orders the worker puts in containers
  await addColumns(db, "orders", {
    shipmentId: { type: DataTypes.INTEGER, allowNull: true },
    quantity: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1 },
    pickedUpAt: { type: DataTypes.DATE, allowNull: true },
    deliveredAt: { type: DataTypes.DATE, allowNull: true },
  });

  // separate step: TiDB cannot add a column and its foreign key together
  const foreignKeys = await db.getForeignKeyReferencesForTable("orders");
  if (!foreignKeys.some((key) => key.columnName === "shipmentId")) {
    await db.addConstraint("orders", {
      type: "foreign key",
      name: "orders_shipment_fk",
      fields: ["shipmentId"],
      references: { table: "shipments", field: "id" },
      onDelete: "SET NULL",
      onUpdate: "CASCADE",
    });
  }

  // the address book of a customer
  await db.createTable("addresses", {
    id,
    userId: link("users", "CASCADE"),
    label: { type: DataTypes.STRING, allowNull: false },
    kind: { type: DataTypes.STRING, allowNull: false, defaultValue: "business" },
    company: DataTypes.STRING,
    contact: DataTypes.STRING,
    phone: DataTypes.STRING,
    email: DataTypes.STRING,
    street: DataTypes.STRING,
    city: DataTypes.STRING,
    postalCode: DataTypes.STRING,
    country: DataTypes.STRING,
    taxNumber: DataTypes.STRING,
    eori: DataTypes.STRING,
    ...timestamps,
  });

  // files uploaded with a shipment (the file itself is in backend/uploads)
  await db.createTable("documents", {
    id,
    userId: link("users"),
    shipmentId: link("shipments"),
    kind: { type: DataTypes.STRING, allowNull: false },
    name: { type: DataTypes.STRING, allowNull: false },
    size: { type: DataTypes.INTEGER, allowNull: false },
    fileName: { type: DataTypes.STRING, allowNull: false },
    ...timestamps,
  });
};
