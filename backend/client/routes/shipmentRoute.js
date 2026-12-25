import express from "express";
import { createShipment, listShipments, getShipment } from "../controllers/shipmentController.js";
import clientAuth from "../middleware/clientAuth.js";

const shipmentRouter = express.Router();

shipmentRouter.post("/", clientAuth, createShipment);
shipmentRouter.get("/", clientAuth, listShipments);
shipmentRouter.get("/:id", clientAuth, getShipment);

export default shipmentRouter;
