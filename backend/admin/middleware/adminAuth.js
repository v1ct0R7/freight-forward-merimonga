import jwt from "jsonwebtoken";

const adminAuth = async (req, res, next) => {
  try {
    const { token } = req.headers;
    if (!token) {
      return res.json({ success: false, message: "Not authorized" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (decoded.role !== "admin") {
      return res.json({ success: false, message: "Not authorized" });
    }

    req.body = req.body || {};
    next();
  } catch (error) {
    res.json({ success: false, message: "Not authorized" });
  }
};

export default adminAuth;
