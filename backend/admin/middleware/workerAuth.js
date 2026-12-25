import jwt from "jsonwebtoken";
import workerModel from "../../database/models/workerModel.js";

const workerAuth = async (req, res, next) => {
  try {
    const { token } = req.headers;
    if (!token) {
      return res.json({ success: false, message: "Not authorized" });
    }

    const decoded = jwt.verify(token, process.env.WORKER_JWT_SECRET);
    if (decoded.role !== "worker") {
      return res.json({ success: false, message: "Not authorized" });
    }

    // a worker that was deleted or deactivated loses access right away
    const worker = await workerModel.findByPk(decoded.id);
    if (!worker || !worker.isActive) {
      return res.json({ success: false, message: "Not authorized" });
    }

    req.body = req.body || {};
    req.body.workerId = decoded.id;
    next();
  } catch (error) {
    res.json({ success: false, message: "Not authorized" });
  }
};

export default workerAuth;
