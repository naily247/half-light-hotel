import ApiError from "../utils/ApiError.js";

import {
  isPlainObject,
  isValidObjectId,
} from "../utils/validation.js";

// ---------------------------------------------------------
// REQUIRE A VALID JSON OBJECT
// ---------------------------------------------------------

export const requireBodyObject = (
  req,
  res,
  next
) => {
  if (!isPlainObject(req.body)) {
    return next(
      ApiError.badRequest(
        "Request body must be a JSON object"
      )
    );
  }

  return next();
};

// ---------------------------------------------------------
// REQUIRED BODY FIELDS
// ---------------------------------------------------------

export const requireFields = (...fields) => {
  return (req, res, next) => {
    if (!isPlainObject(req.body)) {
      return next(
        ApiError.badRequest(
          "Request body must be a JSON object"
        )
      );
    }

    const missingFields = fields.filter(
      (field) => {
        const value = req.body[field];

        return (
          !Object.hasOwn(req.body, field) ||
          value === undefined ||
          value === null ||
          (
            typeof value === "string" &&
            !value.trim()
          )
        );
      }
    );

    if (missingFields.length > 0) {
      return next(
        new ApiError(
          400,
          "Required fields are missing",
          "MISSING_REQUIRED_FIELDS",
          {
            fields: missingFields,
          }
        )
      );
    }

    return next();
  };
};

// ---------------------------------------------------------
// MONGODB ROUTE PARAMETER VALIDATION
// ---------------------------------------------------------

export const validateObjectIdParam = (
  parameter = "id"
) => {
  return (req, res, next) => {
    const value = req.params[parameter];

    if (
      typeof value !== "string" ||
      !isValidObjectId(value)
    ) {
      return next(
        ApiError.badRequest(
          `Invalid ${parameter} identifier`
        )
      );
    }

    return next();
  };
};

// ---------------------------------------------------------
// REJECT UNEXPECTED REQUEST BODY FIELDS
// ---------------------------------------------------------

export const allowBodyFields = (...fields) => {
  const allowedFields = new Set(fields);

  return (req, res, next) => {
    if (!isPlainObject(req.body)) {
      return next(
        ApiError.badRequest(
          "Request body must be a JSON object"
        )
      );
    }

    const unexpectedFields = Object.keys(
      req.body
    ).filter(
      (field) =>
        !allowedFields.has(field) ||
        [
          "__proto__",
          "constructor",
          "prototype",
        ].includes(field)
    );

    if (unexpectedFields.length > 0) {
      return next(
        new ApiError(
          400,
          "Unexpected request fields",
          "UNEXPECTED_FIELDS",
          {
            fields: unexpectedFields,
          }
        )
      );
    }

    return next();
  };
};