import express from "express";

import {
  getHousekeepingTasks,
  getHousekeepingTask,
  createHousekeepingTask,
  updateHousekeepingTask,
  getHousekeepingSummary,
} from "../controllers/housekeepingController.js";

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

router.get(
  "/summary",
  getHousekeepingSummary
);

router
  .route("/")
  .get(getHousekeepingTasks)
  .post(createHousekeepingTask);

router
  .route("/:id")
  .get(getHousekeepingTask)
  .patch(updateHousekeepingTask);

export default router;