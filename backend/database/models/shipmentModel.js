import { DataTypes } from "sequelize";
import { sequelize } from "../db.js";

// a request from the main page. Its packages are saved as orders, which the worker
// puts in containers and the driver picks up and delivers.
const shipmentModel = sequelize.define(
  "Shipment",
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    // tracking number, DRG-2026-123456
    number: { type: DataTypes.STRING, allowNull: false, unique: true },
    userId: { type: DataTypes.INTEGER, allowNull: true },
    // the same request sent twice (double click, retry) is saved only once
    requestKey: { type: DataTypes.STRING, allowNull: true, unique: true },
    mode: { type: DataTypes.STRING, allowNull: false },
    service: { type: DataTypes.STRING, allowNull: true },
    readyDate: { type: DataTypes.DATEONLY, allowNull: true },
    // pick up and drop off places: { label, city, country, lat, lng }
    origin: { type: DataTypes.JSON, allowNull: false },
    destination: { type: DataTypes.JSON, allowNull: false },
    // people at the pick up and drop off: { company, contact, phone, street, city, ... }
    sender: { type: DataTypes.JSON, allowNull: false },
    receiver: { type: DataTypes.JSON, allowNull: false },
    // the package lines as the customer wrote them, in cm and kg
    packages: { type: DataTypes.JSON, allowNull: false },
    // the rest of the form (goods, incoterm, person to notify)
    details: { type: DataTypes.JSON, allowNull: true },
    // calculated from the orders (needs the Orders to be included in the query)
    status: {
      type: DataTypes.VIRTUAL,
      get() {
        const orders = this.Orders || [];
        if (orders.length === 0) return "cancelled";
        if (orders.every((o) => o.deliveredAt)) return "delivered";
        if (orders.some((o) => o.pickedUpAt)) return "in_transit";
        return "confirmed";
      },
    },
  },
  { tableName: "shipments" },
);

export default shipmentModel;
