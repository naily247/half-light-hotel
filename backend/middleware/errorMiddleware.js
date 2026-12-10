import ApiError from "../utils/ApiError.js";

// ---------------------------------------------------------
// UNMATCHED ROUTES
// ---------------------------------------------------------

export const notFound = (req, res, next) => {
  next(
    ApiError.notFound(
      "The requested API endpoint does not exist"
    )
  );
};

// ---------------------------------------------------------
// ERROR NORMALIZATION
// ---------------------------------------------------------

const normalizeError = (error) => {
  // Explicit application errors
  if (error instanceof ApiError) {
    return error;
  }

  // Invalid JSON request body
  if (error?.type === "entity.parse.failed") {
    return new ApiError(
      400,
      "The request contains invalid JSON",
      "INVALID_JSON"
    );
  }

  // Request body exceeds the permitted size
  if (error?.type === "entity.too.large") {
    return new ApiError(
      413,
      "The request body is too large",
      "PAYLOAD_TOO_LARGE"
    );
  }

  // Unsupported request encoding or charset
  if (
    error?.type === "encoding.unsupported" ||
    error?.type === "charset.unsupported"
  ) {
    return new ApiError(
      415,
      "Unsupported request encoding",
      "UNSUPPORTED_MEDIA_TYPE"
    );
  }

  // Aborted or incomplete request
  if (
    error?.type === "request.aborted" ||
    error?.type === "request.size.invalid"
  ) {
    return new ApiError(
      400,
      "The request body is incomplete or invalid",
      "INVALID_REQUEST_BODY"
    );
  }

  // MongoDB duplicate key
  if (error?.code === 11000) {
    return new ApiError(
      409,
      "A record with the same unique value already exists",
      "DUPLICATE_RECORD"
    );
  }

  // Mongoose validation errors
  if (error?.name === "ValidationError") {
    return new ApiError(
      400,
      "One or more fields failed validation",
      "VALIDATION_ERROR"
    );
  }

  // Mongoose invalid ObjectId or field type
  if (error?.name === "CastError") {
    return new ApiError(
      400,
      "An invalid identifier or field value was provided",
      "INVALID_FIELD_VALUE"
    );
  }

  // Mongoose optimistic concurrency conflict
  if (error?.name === "VersionError") {
    return new ApiError(
      409,
      "This record was modified by another request. Please refresh and try again",
      "VERSION_CONFLICT"
    );
  }

  // Expired JWT
  if (error?.name === "TokenExpiredError") {
    return new ApiError(
      401,
      "Your session has expired. Please sign in again",
      "TOKEN_EXPIRED"
    );
  }

  // Invalid JWT
  if (
    error?.name === "JsonWebTokenError" ||
    error?.name === "NotBeforeError"
  ) {
    return new ApiError(
      401,
      "Invalid authentication token",
      "INVALID_TOKEN"
    );
  }

  // Database connectivity problems
  if (
    error?.name === "MongoNetworkError" ||
    error?.name === "MongoNetworkTimeoutError" ||
    error?.name === "MongoServerSelectionError" ||
    error?.name === "MongooseServerSelectionError"
  ) {
    return new ApiError(
      503,
      "The service is temporarily unavailable. Please try again later",
      "SERVICE_UNAVAILABLE"
    );
  }

  // Unexpected errors
  return ApiError.internal();
};

// ---------------------------------------------------------
// CENTRALIZED ERROR HANDLER
// ---------------------------------------------------------

export const errorHandler = (error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  const normalized = normalizeError(error);

  const statusCode = normalized.statusCode;

  const isServerError = statusCode >= 500;

  // Avoid logging sensitive request bodies,
  // credentials, tokens or database connection strings.
  if (isServerError) {
    console.error("[Half Light API Error]", {
      timestamp: new Date().toISOString(),
      method: req.method,
      statusCode,
      code: normalized.code,
      errorName: error?.name || "UnknownError",
    });
  }

  const response = {
    success: false,

    message:
      statusCode === 500
        ? "An internal server error occurred"
        : normalized.message,

    code: normalized.code,
  };

  // Only explicitly authored application errors
  // may provide additional client-facing details.
  if (
    error instanceof ApiError &&
    !isServerError &&
    normalized.details !== null
  ) {
    response.details = normalized.details;
  }

  return res.status(statusCode).json(response);
};
