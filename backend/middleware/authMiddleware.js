import Admin from "../models/Admin.js";

import ApiError from "../utils/ApiError.js";

import {
  isValidObjectId,
} from "../utils/validation.js";

import {
  verifyAccessToken,
} from "../utils/generateToken.js";

// ---------------------------------------------------------
// AUTHENTICATION MIDDLEWARE
// ---------------------------------------------------------

export const protect = async (req, res, next) => {
  const authorization = req.get("authorization");

  if (typeof authorization !== "string") {
    return next(
      ApiError.unauthorized(
        "Not authorized. No token provided."
      )
    );
  }

  const match = authorization.match(
    /^Bearer\s+([^\s]+)$/i
  );

  if (!match) {
    return next(
      ApiError.unauthorized(
        "Invalid authorization header"
      )
    );
  }

  const token = match[1];

  let decoded;

  try {
    decoded = verifyAccessToken(token);
  } catch (error) {
    if (
      error.name === "TokenExpiredError" ||
      error.name === "JsonWebTokenError" ||
      error.name === "NotBeforeError"
    ) {
      return next(error);
    }

    return next(error);
  }

  if (
    !decoded ||
    typeof decoded !== "object" ||
    decoded.type !== "access" ||
    typeof decoded.id !== "string" ||
    !isValidObjectId(decoded.id) ||
    !Number.isSafeInteger(decoded.tokenVersion) ||
    decoded.tokenVersion < 0
  ) {
    return next(
      ApiError.unauthorized(
        "Invalid access token"
      )
    );
  }

  try {
    const admin = await Admin.findById(
      decoded.id
    ).select("+tokenVersion");

    if (!admin) {
      return next(
        ApiError.unauthorized(
          "Administrator account not found"
        )
      );
    }

    if (admin.isActive === false) {
      return next(
        ApiError.forbidden(
          "This administrator account is inactive"
        )
      );
    }

    if (
      decoded.tokenVersion !==
      (admin.tokenVersion ?? 0)
    ) {
      return next(
        ApiError.unauthorized(
          "Your session has expired. Please log in again."
        )
      );
    }

    req.admin = admin;

    req.auth = {
      adminId: String(admin._id),
      tokenVersion: decoded.tokenVersion,
    };

    return next();
  } catch (error) {
    return next(error);
  }
};

export default protect;