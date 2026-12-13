import express from "express";

import {
  createNotification,
  getNotifications,
  getNotificationById,
  cancelNotification,
  retryNotification,
  getNotificationSummary,
} from "../controllers/notificationController.js";

import {
  protect,
} from "../middleware/authMiddleware.js";

import {
  requireAdmin,
} from "../middleware/authorizeMiddleware.js";

const router = express.Router();

router.use(
  protect,
  requireAdmin
);

router
  .route("/")
  .get(getNotifications)
  .post(createNotification);

router.get(
  "/summary",
  getNotificationSummary
);

router.get(
  "/:id",
  getNotificationById
);

router.patch(
  "/:id/cancel",
  cancelNotification
);

router.patch(
  "/:id/retry",
  retryNotification
);

export default router;