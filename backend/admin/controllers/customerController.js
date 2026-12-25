import userModel from "../../database/models/userModel.js";
import orderModel from "../../database/models/orderModel.js";
import containerModel from "../../database/models/containerModel.js";

// list customers with the orders they have done (password is never returned)
const listCustomers = async (req, res) => {
  try {
    const customers = await userModel.findAll({
      attributes: { exclude: ["password"] },
      include: [
        {
          model: orderModel,
          include: [{ model: containerModel, attributes: ["id", "name", "status"] }],
        },
      ],
      order: [
        ["id", "DESC"],
        [orderModel, "id", "DESC"],
      ],
    });
    res.json({ success: true, customers });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

// delete customer (their orders are kept)
const removeCustomer = async (req, res) => {
  try {
    const { id } = req.body;
    await userModel.destroy({ where: { id } });
    res.json({ success: true, message: "Customer removed" });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

export { listCustomers, removeCustomer };
