import ApiError from "../utils/ApiError.js";

// ---------------------------------------------------------
// ROLE-BASED AUTHORIZATION
// ---------------------------------------------------------

export const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.admin) {
      return next(
        ApiError.unauthorized(
          "Authentication is required"
        )
      );
    }

    if (req.admin.isActive === false) {
      return next(
        ApiError.forbidden(
          "This account is inactive"
        )
      );
    }

    if (!allowedRoles.includes(req.admin.role)) {
      return next(
        ApiError.forbidden(
          "You do not have permission to perform this action"
        )
      );
    }

    return next();
  };
};

export const requireAdmin = authorize("admin");

export default authorize;