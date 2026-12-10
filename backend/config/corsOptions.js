import env from "./env.js";
import ApiError from "../utils/ApiError.js";

const allowedOrigins = new Set(env.CLIENT_ORIGINS);

const corsOptions = {
  origin: (origin, callback) => {
    // Allow requests without an Origin header,
    // including curl, Postman and server-to-server requests.
    if (origin === undefined) {
      return callback(null, true);
    }

    // Allow explicitly configured frontend origins.
    if (allowedOrigins.has(origin)) {
      return callback(null, true);
    }

    return callback(
      new ApiError(
        403,
        "Requests from this origin are not allowed",
        "ORIGIN_NOT_ALLOWED"
      )
    );
  },

  methods: [
    "GET",
    "HEAD",
    "POST",
    "PUT",
    "PATCH",
    "DELETE",
    "OPTIONS",
  ],

  allowedHeaders: [
    "Content-Type",
    "Authorization",
  ],

  exposedHeaders: [
    "RateLimit",
    "RateLimit-Policy",
    "Retry-After",
  ],

  credentials: false,

  maxAge: 600,

  optionsSuccessStatus: 204,
};

export default corsOptions;
