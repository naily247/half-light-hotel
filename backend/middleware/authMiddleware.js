import jwt from "jsonwebtoken";

import Admin from "../models/Admin.js";

// @desc    Protect admin-only routes
const protect = async (req, res, next) => {
  try {
    let token;

    // -----------------------------------------------------
    // READ BEARER TOKEN
    // -----------------------------------------------------

    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith("Bearer ")
    ) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Not authorized. No token provided.",
      });
    }

    // -----------------------------------------------------
    // VERIFY TOKEN
    // -----------------------------------------------------

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    // -----------------------------------------------------
    // FIND ADMIN
    // -----------------------------------------------------

    const admin = await Admin.findById(decoded.id);

    if (!admin) {
      return res.status(401).json({
        success: false,
        message: "Not authorized. Admin not found.",
      });
    }

    // -----------------------------------------------------
    // ATTACH ADMIN TO REQUEST
    // -----------------------------------------------------

    req.admin = admin;

    next();
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({
        success: false,
        message: "Not authorized. Token has expired.",
      });
    }

    if (error.name === "JsonWebTokenError") {
      return res.status(401).json({
        success: false,
        message: "Not authorized. Invalid token.",
      });
    }

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export { protect };