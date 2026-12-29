import express from "express";
import {
  getBoard,
  createContainer,
  updateContainer,
  removeContainer,
  moveOrder,
  autoFillContainer,
  assignContainer,
  reopenContainer,
} from "../controllers/containerController.js";
import workerAuth from "../middleware/workerAuth.js";

const containerRouter = express.Router();

// worker-only
containerRouter.post("/board", workerAuth, getBoard);
containerRouter.post("/create", workerAuth, createContainer);
containerRouter.post("/update", workerAuth, updateContainer);
containerRouter.post("/remove", workerAuth, removeContainer);
containerRouter.post("/move-order", workerAuth, moveOrder);
containerRouter.post("/auto-fill", workerAuth, autoFillContainer);
containerRouter.post("/assign", workerAuth, assignContainer);
containerRouter.post("/reopen", workerAuth, reopenContainer);

export default containerRouter;
