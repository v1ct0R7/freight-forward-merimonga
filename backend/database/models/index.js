import companyModel from "./companyModel.js";
import driverModel from "./driverModel.js";
import workerModel from "./workerModel.js";
import userModel from "./userModel.js";
import containerModel from "./containerModel.js";
import orderModel from "./orderModel.js";
import shipmentModel from "./shipmentModel.js";
import addressModel from "./addressModel.js";
import documentModel from "./documentModel.js";

// a company has many drivers (deleting the company unassigns them)
companyModel.hasMany(driverModel, { foreignKey: "companyId", onDelete: "SET NULL" });
driverModel.belongsTo(companyModel, { foreignKey: "companyId" });

// a customer has many orders (deleting the customer keeps the orders)
userModel.hasMany(orderModel, { foreignKey: "userId", onDelete: "SET NULL" });
orderModel.belongsTo(userModel, { foreignKey: "userId" });

// a container holds many orders (deleting the container sends them back to pending)
containerModel.hasMany(orderModel, { foreignKey: "containerId", onDelete: "SET NULL" });
orderModel.belongsTo(containerModel, { foreignKey: "containerId" });

// a completed container is assigned to a company or to a driver
companyModel.hasMany(containerModel, { foreignKey: "companyId", onDelete: "SET NULL" });
containerModel.belongsTo(companyModel, { foreignKey: "companyId" });
driverModel.hasMany(containerModel, { foreignKey: "driverId", onDelete: "SET NULL" });
containerModel.belongsTo(driverModel, { foreignKey: "driverId" });

// a shipment is one request of a customer, its packages are orders
userModel.hasMany(shipmentModel, { foreignKey: "userId", onDelete: "SET NULL" });
shipmentModel.belongsTo(userModel, { foreignKey: "userId" });
shipmentModel.hasMany(orderModel, { foreignKey: "shipmentId", onDelete: "SET NULL" });
orderModel.belongsTo(shipmentModel, { foreignKey: "shipmentId" });
shipmentModel.hasMany(documentModel, { foreignKey: "shipmentId", onDelete: "SET NULL" });
documentModel.belongsTo(shipmentModel, { foreignKey: "shipmentId" });

// address book and uploaded files of a customer
userModel.hasMany(addressModel, { foreignKey: "userId", onDelete: "CASCADE" });
userModel.hasMany(documentModel, { foreignKey: "userId", onDelete: "SET NULL" });

export {
  companyModel,
  driverModel,
  workerModel,
  userModel,
  containerModel,
  orderModel,
  shipmentModel,
  addressModel,
  documentModel,
};
