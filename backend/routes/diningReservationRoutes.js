
import express from "express";

import {
  createDiningReservation,
  getDiningReservations,
  getDiningReservationById,
  updateDiningReservation,
} from "../controllers/diningReservationController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// PUBLIC — Submit a dining reservation request
router.post("/", createDiningReservation);

// ADMIN — View all dining reservations
router.get("/", protect, getDiningReservations);

// ADMIN — View a specific dining reservation
router.get("/:id", protect, getDiningReservationById);

// ADMIN — Update reservation status or notes
router.put("/:id", protect, updateDiningReservation);

export default router;
