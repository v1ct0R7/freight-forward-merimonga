import jwt from "jsonwebtoken";
import driverModel from "../../database/models/driverModel.js";

const driverAuth = async (req, res, next) => {
  try {
    const { token } = req.headers;
    if (!token) {
      return res.json({ success: false, message: "Not authorized" });
    }

    const decoded = jwt.verify(token, process.env.DRIVER_JWT_SECRET);
    if (decoded.role !== "driver") {
      return res.json({ success: false, message: "Not authorized" });
    }

    // a driver that was deleted loses access right away
    const driver = await driverModel.findByPk(decoded.id);
    if (!driver) {
      return res.json({ success: false, message: "Not authorized" });
    }

    req.body = req.body || {};
    req.driver = driver;
    next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      return res.json({ success: false, message: "Not authorized" });
    }
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

export default driverAuth;
