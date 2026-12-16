import companyModel from "./companyModel.js";
import driverModel from "./driverModel.js";
import workerModel from "./workerModel.js";
import userModel from "./userModel.js";
import containerModel from "./containerModel.js";
import orderModel from "./orderModel.js";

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

export {
  companyModel,
  driverModel,
  workerModel,
  userModel,
  containerModel,
  orderModel,
};
