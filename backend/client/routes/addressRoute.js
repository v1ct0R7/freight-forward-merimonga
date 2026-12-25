import express from "express";
import {
  listAddresses,
  addAddress,
  updateAddress,
  removeAddress,
} from "../controllers/addressController.js";
import clientAuth from "../middleware/clientAuth.js";

const addressRouter = express.Router();

addressRouter.get("/", clientAuth, listAddresses);
addressRouter.post("/", clientAuth, addAddress);
addressRouter.patch("/:id", clientAuth, updateAddress);
addressRouter.delete("/:id", clientAuth, removeAddress);

export default addressRouter;
