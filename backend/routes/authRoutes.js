import express from "express";

import {
  loginAdmin,
  getAdminProfile,
} from "../controllers/authController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Public admin login
router.post("/login", loginAdmin);

// Protected admin profile
router.get("/profile", protect, getAdminProfile);

export default router;