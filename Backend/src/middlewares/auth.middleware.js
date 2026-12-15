import jwt from "jsonwebtoken";
import User from "../models/User.js";

export const protect = async (req, res, next) => {
  try {
    let token;

    // 1️⃣ Get token from header or cookie
    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith("Bearer ")
    ) {
      token = req.headers.authorization.split(" ")[1];
    } else if (req.cookies?.token) {
      token = req.cookies.token;
    }

    if (!token) {
      return next({
        statusCode: 401,
        message: "Not authorized, token missing",
      });
    }

    // 2️⃣ Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    /**
     * ✅ SUPPORT BOTH OLD AND NEW TOKENS
     */
    const userId = decoded.userId || decoded.id;

    if (!userId) {
      return next({
        statusCode: 401,
        message: "Invalid token payload",
      });
    }

    // 3️⃣ Load user
    const user = await User.findById(userId).select("-password");

    if (!user) {
      return next({
        statusCode: 401,
        message: "User no longer exists",
      });
    }

    // 4️⃣ Attach user to request
    req.user = user;
    req.userId = userId;
    req.userRoles = decoded.roles || [];

    next();
  } catch (error) {
    console.error("AUTH ERROR:", error);

    return next({
      statusCode: 401,
      message: "Invalid or expired token",
    });
  }
};
