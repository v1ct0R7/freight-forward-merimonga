import express from "express";
import { adminLogin, getStats } from "../controllers/adminController.js";
import adminAuth from "../middleware/adminAuth.js";

const adminRouter = express.Router();

// public: admin login
adminRouter.post("/login", adminLogin);

// admin-only
adminRouter.post("/stats", adminAuth, getStats);

export default adminRouter;
