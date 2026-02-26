import User from "../models/user.model.js";
import jwt from "jsonwebtoken";

export const authorize = (allowedRoles = []) => {
  return async (req, res, next) => {
    try {
      const authHeader = req.headers.authorization;

      if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const token = authHeader.split(" ")[1];

      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      const user = await User.findById(decoded.sub);

      if (!user || !user.isActive) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
        return res.status(403).json({ message: "Forbidden" });
      }

      req.user = user;

      next();

    } catch (error) {
      return res.status(401).json({
        message: "Unauthorized",
        error: error.message
      });
    }
  };
};