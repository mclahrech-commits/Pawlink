const jwt = require("jsonwebtoken");
const User = require("../models/user.model");

module.exports = async (req, res, next) => {
  try {
    // Get token from header
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "No token provided",
      });
    }

    const token = authHeader.split(" ")[1];

    // Check JWT secret
    if (!process.env.JWT_SECRET) {
      return res.status(500).json({
        success: false,
        message: "Server misconfiguration",
      });
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // check ban status and role from DB — JWT is stale after login
    const freshUser = await User.findById(decoded.id).select("isBanned role");
    if (!freshUser) {
      return res.status(401).json({
        success: false,
        message: "User no longer exists",
      });
    }

    if (freshUser.isBanned) {
      return res.status(403).json({
        success: false,
        message: "Account is banned",
      });
    }

    // Add user to request
    req.user = {
      id: decoded.id,
      role: freshUser.role, //  use DB role — catches role updates after login
    };

    next();
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({
        success: false,
        message: "Token expired",
      });
    }

    if (error.name === "JsonWebTokenError") {
      return res.status(401).json({
        success: false,
        message: "Invalid token",
      });
    }

    return res.status(401).json({
      success: false,
      message: "Authentication failed",
    });
  }
};
