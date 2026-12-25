import express from "express";
import { upload, addDocument } from "../controllers/documentController.js";
import clientAuth from "../middleware/clientAuth.js";

const documentRouter = express.Router();

documentRouter.post("/", clientAuth, upload.single("file"), addDocument);

export default documentRouter;
