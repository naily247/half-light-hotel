import express from "express";

import {
  loginAdmin,
  getAdminProfile,
  changeAdminPassword,
  logoutAdmin,
} from "../controllers/authController.js";

import {
  protect,
} from "../middleware/authMiddleware.js";

import {
  requireAdmin,
} from "../middleware/authorizeMiddleware.js";

import {
  createLoginLimiter,
} from "../middleware/rateLimitMiddleware.js";

const router = express.Router();

const passwordChangeLimiter =
  createLoginLimiter();

// Public routes
router.post(
  "/login",
  loginAdmin
);

// Protected routes
router.get(
  "/profile",
  protect,
  requireAdmin,
  getAdminProfile
);

router.put(
  "/change-password",
  passwordChangeLimiter,
  protect,
  requireAdmin,
  changeAdminPassword
);

router.post(
  "/logout",
  protect,
  requireAdmin,
  logoutAdmin
);

export default router;