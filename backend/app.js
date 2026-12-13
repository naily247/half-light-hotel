import express from "express";
import cors from "cors";
import helmet from "helmet";

import env from "./config/env.js";
import corsOptions from "./config/corsOptions.js";

import {
  isDatabaseConnected,
} from "./config/db.js";

import ApiError from "./utils/ApiError.js";

import {
  notFound,
  errorHandler,
} from "./middleware/errorMiddleware.js";

import {
  createApiLimiter,
  createLoginLimiter,
  createSubmissionLimiter,
} from "./middleware/rateLimitMiddleware.js";

// ---------------------------------------------------------
// ROUTE MODULES
// ---------------------------------------------------------

import authRoutes from "./routes/authRoutes.js";
import roomRoutes from "./routes/roomRoutes.js";
import bookingRoutes from "./routes/bookingRoutes.js";

import guestRoutes from
  "./routes/guestRoutes.js";

import housekeepingRoutes from
  "./routes/housekeepingRoutes.js";

import diningReservationRoutes from "./routes/diningReservationRoutes.js";
import menuRoutes from "./routes/menuRoutes.js";

import eventSpaceRoutes from "./routes/eventSpaceRoutes.js";
import eventInquiryRoutes from "./routes/eventInquiryRoutes.js";

import contactInquiryRoutes from "./routes/contactInquiryRoutes.js";

// ---------------------------------------------------------
// APPLICATION FACTORY
// ---------------------------------------------------------

const createApp = () => {
  const app = express();

  // -------------------------------------------------------
  // APPLICATION SECURITY
  // -------------------------------------------------------

  app.disable("x-powered-by");

  // Do not trust forwarded client IP headers by default.
  // Configure trusted proxies explicitly during deployment.
  app.set("trust proxy", false);

  app.use(
    helmet({
      strictTransportSecurity: env.IS_PRODUCTION
        ? {
            maxAge: 31536000,
            includeSubDomains: true,
          }
        : false,

      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'none'"],
          baseUri: ["'none'"],
          frameAncestors: ["'none'"],

          upgradeInsecureRequests: env.IS_PRODUCTION
            ? []
            : null,
        },
      },
    })
  );

  // -------------------------------------------------------
  // CORS POLICY
  // -------------------------------------------------------

  app.use(cors(corsOptions));

  // -------------------------------------------------------
  // RATE LIMITERS
  // -------------------------------------------------------

  const apiLimiter = createApiLimiter();
  const loginLimiter = createLoginLimiter();

  const bookingLimiter = createSubmissionLimiter();
  const diningLimiter = createSubmissionLimiter();
  const eventLimiter = createSubmissionLimiter();
  const contactLimiter = createSubmissionLimiter();

  // Apply a general request limit to the API.
  app.use("/api", apiLimiter);

  // Apply stricter limits to sensitive public operations.
  app.post("/api/auth/login", loginLimiter);

  app.post("/api/bookings", bookingLimiter);

  app.post(
    "/api/dining/reservations",
    diningLimiter
  );

  app.post(
    "/api/events/inquiries",
    eventLimiter
  );

  app.post("/api/contact", contactLimiter);

  // -------------------------------------------------------
  // REQUEST BODY PARSING
  // -------------------------------------------------------

  app.use(
    express.json({
      limit: "100kb",
      strict: true,
    })
  );

// -------------------------------------------------------
// LIVENESS CHECK
// -------------------------------------------------------

app.get("/api/health", (req, res) => {
  res.set("Cache-Control", "no-store");

  return res.status(200).json({
    success: true,
    message: "Half Light API is running",
  });
});

// -------------------------------------------------------
// READINESS CHECK
// -------------------------------------------------------

app.get("/api/ready", (req, res) => {
  res.set("Cache-Control", "no-store");

  const databaseConnected = isDatabaseConnected();

  if (!databaseConnected) {
    return res.status(503).json({
      success: false,
      message: "Half Light API is not ready",
      code: "SERVICE_UNAVAILABLE",
      database: "disconnected",
    });
  }

  return res.status(200).json({
    success: true,
    message: "Half Light API is ready",
    database: "connected",
  });
});

// -------------------------------------------------------
// DATABASE AVAILABILITY GUARD
// -------------------------------------------------------

app.use("/api", (req, res, next) => {
  if (!isDatabaseConnected()) {
    res.set("Retry-After", "10");

    return next(
      new ApiError(
        503,
        "The service is temporarily unavailable. Please try again shortly.",
        "SERVICE_UNAVAILABLE"
      )
    );
  }

  return next();
});


  // -------------------------------------------------------
  // AUTHENTICATION
  // -------------------------------------------------------

  app.use("/api/auth", authRoutes);

  // -------------------------------------------------------
  // ACCOMMODATION AND BOOKINGS
  // -------------------------------------------------------

  app.use("/api/rooms", roomRoutes);

  app.use("/api/bookings", bookingRoutes);

  app.use(
  "/api/guests",
  guestRoutes
);

app.use(
  "/api/housekeeping",
  housekeepingRoutes
);

  // -------------------------------------------------------
  // DINING AND CULINARY SERVICES
  // -------------------------------------------------------

  app.use(
    "/api/dining/reservations",
    diningReservationRoutes
  );

  app.use("/api/dining/menu", menuRoutes);

  // -------------------------------------------------------
  // EVENTS AND CELEBRATIONS
  // -------------------------------------------------------

  app.use(
    "/api/events/spaces",
    eventSpaceRoutes
  );

  app.use(
    "/api/events/inquiries",
    eventInquiryRoutes
  );

  // -------------------------------------------------------
  // GUEST COMMUNICATION
  // -------------------------------------------------------

  app.use("/api/contact", contactInquiryRoutes);

  // -------------------------------------------------------
  // ERROR HANDLING
  // -------------------------------------------------------

  app.use(notFound);

  app.use(errorHandler);

  return app;
};

export default createApp;
