import { rateLimit } from "express-rate-limit";

import ApiError from "../utils/ApiError.js";

const FIFTEEN_MINUTES = 15 * 60 * 1000;
const ONE_HOUR = 60 * 60 * 1000;

// ---------------------------------------------------------
// REUSABLE RATE LIMITER FACTORY
// ---------------------------------------------------------

const createRateLimiter = ({
  windowMs,
  limit,
  message,
  skip,
  skipSuccessfulRequests = false,
}) => {
  return rateLimit({
    windowMs,
    limit,

    standardHeaders: "draft-7",

    legacyHeaders: false,

    skip: skip ?? (() => false),

    skipSuccessfulRequests,

    handler: (req, res, next) => {
      return next(
        ApiError.tooManyRequests(message)
      );
    },
  });
};

// ---------------------------------------------------------
// GENERAL API RATE LIMIT
// ---------------------------------------------------------

export const createApiLimiter = () => {
  return createRateLimiter({
    windowMs: FIFTEEN_MINUTES,
    limit: 300,

    message:
      "Too many API requests. Please try again later.",

skip: (req) => {
  const isHealthCheck =
    ["GET", "HEAD"].includes(req.method) &&
    ["/health", "/ready"].includes(req.path);

  return (
    req.method === "OPTIONS" ||
    isHealthCheck
  );
},
  });
};

// ---------------------------------------------------------
// ADMIN AUTHENTICATION RATE LIMIT
// ---------------------------------------------------------

export const createLoginLimiter = () => {
  return createRateLimiter({
    windowMs: FIFTEEN_MINUTES,
    limit: 5,

    message:
      "Too many login attempts. Please try again later.",

    skipSuccessfulRequests: true,
  });
};

// ---------------------------------------------------------
// PUBLIC SUBMISSION RATE LIMIT
// ---------------------------------------------------------

export const createSubmissionLimiter = () => {
  return createRateLimiter({
    windowMs: ONE_HOUR,
    limit: 10,

    message:
      "Too many submissions. Please try again later.",
  });
};
