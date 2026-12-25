import express from "express";
import { driverLogin, getProfile, listJobs, pickUpOrder, deliverOrder } from "../controllers/driverController.js";
import driverAuth from "../middleware/driverAuth.js";

const driverRouter = express.Router();

// public: driver login (the account is created by the admin)
driverRouter.post("/login", driverLogin);

// driver-only
driverRouter.post("/profile", driverAuth, getProfile);
driverRouter.post("/jobs", driverAuth, listJobs);
driverRouter.post("/pick-up", driverAuth, pickUpOrder);
driverRouter.post("/deliver", driverAuth, deliverOrder);

export default driverRouter;
