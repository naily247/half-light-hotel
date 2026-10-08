
import "dotenv/config";

import express from "express";
import cors from "cors";

import connectDB from "./config/db.js";

import authRoutes from "./routes/authRoutes.js";
import roomRoutes from "./routes/roomRoutes.js";
import bookingRoutes from "./routes/bookingRoutes.js";
import diningReservationRoutes from "./routes/diningReservationRoutes.js";
import menuRoutes from "./routes/menuRoutes.js";
import eventSpaceRoutes from "./routes/eventSpaceRoutes.js";
import eventInquiryRoutes from "./routes/eventInquiryRoutes.js";
import contactInquiryRoutes from "./routes/contactInquiryRoutes.js";

const app = express();

// ---------------------------------------------------------
// MIDDLEWARE
// ---------------------------------------------------------

app.use(cors());
app.use(express.json());

// ---------------------------------------------------------
// HEALTH CHECK
// ---------------------------------------------------------

app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Half Light API is running",
  });
});

// ---------------------------------------------------------
// API ROUTES
// ---------------------------------------------------------

// Authentication
app.use("/api/auth", authRoutes);

// Rooms and bookings
app.use("/api/rooms", roomRoutes);
app.use("/api/bookings", bookingRoutes);

// Ember Dining
app.use("/api/dining/reservations", diningReservationRoutes);
app.use("/api/dining/menu", menuRoutes);

// Events
app.use("/api/events/spaces", eventSpaceRoutes);
app.use("/api/events/inquiries", eventInquiryRoutes);

// Contact inquiries
app.use("/api/contact", contactInquiryRoutes);

// ---------------------------------------------------------
// START SERVER
// ---------------------------------------------------------

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`Half Light API running on port ${PORT}`);
  });
};

startServer();
