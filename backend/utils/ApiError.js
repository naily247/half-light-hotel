class ApiError extends Error {
  constructor(
    statusCode,
    message,
    code = "API_ERROR",
    details = null
  ) {
    super(message);

    this.name = "ApiError";

    this.statusCode =
      Number.isInteger(statusCode) &&
      statusCode >= 400 &&
      statusCode <= 599
        ? statusCode
        : 500;

    this.code = code;
    this.details = details;
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }

  static badRequest(message, details = null) {
    return new ApiError(
      400,
      message,
      "BAD_REQUEST",
      details
    );
  }

  static unauthorized(
    message = "Authentication is required"
  ) {
    return new ApiError(
      401,
      message,
      "UNAUTHORIZED"
    );
  }

  static forbidden(
    message = "You do not have permission to perform this action"
  ) {
    return new ApiError(
      403,
      message,
      "FORBIDDEN"
    );
  }

  static notFound(
    message = "The requested resource was not found"
  ) {
    return new ApiError(
      404,
      message,
      "NOT_FOUND"
    );
  }

  static conflict(
    message = "The request conflicts with an existing resource"
  ) {
    return new ApiError(
      409,
      message,
      "CONFLICT"
    );
  }

  static validation(
    message = "Request validation failed",
    details = null
  ) {
    return new ApiError(
      422,
      message,
      "VALIDATION_ERROR",
      details
    );
  }

  static tooManyRequests(
    message = "Too many requests. Please try again later"
  ) {
    return new ApiError(
      429,
      message,
      "TOO_MANY_REQUESTS"
    );
  }

  static internal(
    message = "An internal server error occurred"
  ) {
    return new ApiError(
      500,
      message,
      "INTERNAL_SERVER_ERROR"
    );
  }
}

export default ApiError;
