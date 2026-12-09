import jwt from "jsonwebtoken"
import asyncHandler from "express-async-handler"
import User from "../models/userModel.js"

const protect = asyncHandler(async (req, res, next) => {
  let token = req.cookies?.jwt;

  if (!token && req.headers.authorization && req.headers.authorization.startsWith("Bearer ")) {
    token = req.headers.authorization.split(" ")[1];
  }

  if (token) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = await User.findById(decoded.userId).select("-password");

      if (!req.user) {
        res.status(401);
        throw new Error("Not authorized, user not found");
      }

      next();
    } catch (error) {
      res.status(401);
      throw new Error(error.message || "Invalid token");
    }
  } else {
    res.status(401);
    throw new Error("Not authorized, token missing");
  }
});

/**
 * Optional auth middleware that attaches req.user when a valid JWT is present
 * and continues cleanly for unauthenticated public browse requests.
 */
const optionalAuth = async (req, res, next) => {
  try {
    let token = req.cookies?.jwt;
    if (!token && req.headers.authorization && req.headers.authorization.startsWith("Bearer ")) {
      token = req.headers.authorization.split(" ")[1];
    }
    if (token && process.env.JWT_SECRET) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      if (decoded?.userId) {
        req.user = await User.findById(decoded.userId).select("-password");
      }
    }
  } catch {
    // Guest / expired token falls through to public browsing
  }
  next();
};

export { protect, optionalAuth }
