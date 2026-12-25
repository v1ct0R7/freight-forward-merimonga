import jwt from "jsonwebtoken";
import userModel from "../../database/models/userModel.js";
import ApiError from "../utils/apiError.js";

export const COOKIE = "client_session";

// the logged-in customer, or null
export const findUser = async (req) => {
  try {
    const decoded = jwt.verify(req.cookies[COOKIE], process.env.CLIENT_JWT_SECRET);
    if (decoded.role !== "client") return null;
    return await userModel.findByPk(decoded.id);
  } catch (error) {
    // no cookie or an expired one is a guest, anything else (database) is a real error
    if (error instanceof jwt.JsonWebTokenError) return null;
    throw error;
  }
};

const clientAuth = async (req, res, next) => {
  req.user = await findUser(req);
  if (!req.user) throw new ApiError(401, "unauthorized");
  next();
};

export default clientAuth;
