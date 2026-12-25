import express from "express";
import {
  register,
  login,
  logout,
  getMe,
  updateMe,
  forgotPassword,
  resetPassword,
} from "../controllers/authController.js";
import clientAuth from "../middleware/clientAuth.js";
import { loginLimit, registerLimit, resetLimit } from "../middleware/limits.js";

const authRouter = express.Router();

authRouter.post("/register", registerLimit, register);
authRouter.post("/login", loginLimit, login);
authRouter.post("/forgot-password", resetLimit, forgotPassword);
authRouter.post("/reset-password", resetLimit, resetPassword);
authRouter.post("/logout", logout);
authRouter.get("/me", getMe);
authRouter.patch("/me", clientAuth, updateMe);

export default authRouter;
