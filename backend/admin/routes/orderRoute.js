import express from "express";
import { listOrders, addOrder, updateOrder, removeOrder } from "../controllers/orderController.js";
import adminAuth from "../middleware/adminAuth.js";

const orderRouter = express.Router();

orderRouter.post("/list", adminAuth, listOrders);
orderRouter.post("/add", adminAuth, addOrder);
orderRouter.post("/update", adminAuth, updateOrder);
orderRouter.post("/remove", adminAuth, removeOrder);

export default orderRouter;
