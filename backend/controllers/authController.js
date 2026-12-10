import bcrypt from "bcryptjs";

import Admin from "../models/Admin.js";

import ApiError from "../utils/ApiError.js";

import generateToken from "../utils/generateToken.js";

import {
  isPlainObject,
  isValidEmail,
  normalizeEmail,
} from "../utils/validation.js";

// ---------------------------------------------------------
// AUTHENTICATION HELPERS
// ---------------------------------------------------------

const dummyPasswordHash = bcrypt.hashSync(
  "half-light-invalid-account-placeholder",
  12
);

const serializeAdmin = (admin) => {
  return {
    _id: admin._id,
    name: admin.name,
    email: admin.email,
    role: admin.role,
    isActive: admin.isActive !== false,
    lastLoginAt: admin.lastLoginAt ?? null,
    createdAt: admin.createdAt,
    updatedAt: admin.updatedAt,
  };
};

export const isStrongPassword = (password) => {
  return (
    typeof password === "string" &&
    password.length >= 12 &&
    Buffer.byteLength(password, "utf8") <= 72 &&
    /[a-z]/.test(password) &&
    /[A-Z]/.test(password) &&
    /\d/.test(password) &&
    /[^A-Za-z0-9\s]/.test(password)
  );
};

// ---------------------------------------------------------
// ADMIN LOGIN
// POST /api/auth/login
// ---------------------------------------------------------

export const loginAdmin = async (req, res, next) => {
  try {
    if (!isPlainObject(req.body)) {
      throw ApiError.badRequest(
        "Invalid request body"
      );
    }

    const { email, password } = req.body;

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      throw ApiError.badRequest(
        "Email and password are required"
      );
    }

    if (
      !isValidEmail(email) ||
      Buffer.byteLength(password, "utf8") > 72
    ) {
      throw ApiError.badRequest(
        "Invalid email or password format"
      );
    }

    const normalizedEmail = normalizeEmail(email);

    const admin = await Admin.findOne({
      email: normalizedEmail,
    }).select("+password +tokenVersion");

    const passwordMatches = admin
      ? await admin.matchPassword(password)
      : await bcrypt.compare(
          password,
          dummyPasswordHash
        );

    if (
      !admin ||
      !passwordMatches ||
      admin.isActive === false
    ) {
      throw ApiError.unauthorized(
        "Invalid email or password"
      );
    }

    admin.lastLoginAt = new Date();

    await admin.save();

    const token = generateToken(
      admin._id,
      admin.tokenVersion ?? 0
    );

    res.set("Cache-Control", "no-store");

    return res.status(200).json({
      success: true,
      message: "Admin login successful",
      data: {
        admin: serializeAdmin(admin),
        token,
      },
    });
  } catch (error) {
    return next(error);
  }
};

// ---------------------------------------------------------
// ADMIN PROFILE
// GET /api/auth/profile
// ---------------------------------------------------------

export const getAdminProfile = async (
  req,
  res,
  next
) => {
  try {
    res.set("Cache-Control", "no-store");

    return res.status(200).json({
      success: true,
      data: serializeAdmin(req.admin),
    });
  } catch (error) {
    return next(error);
  }
};

// ---------------------------------------------------------
// CHANGE PASSWORD
// PUT /api/auth/change-password
// ---------------------------------------------------------

export const changeAdminPassword = async (
  req,
  res,
  next
) => {
  try {
    if (!isPlainObject(req.body)) {
      throw ApiError.badRequest(
        "Invalid request body"
      );
    }

    const {
      currentPassword,
      newPassword,
    } = req.body;

    if (
      typeof currentPassword !== "string" ||
      !currentPassword ||
      Buffer.byteLength(
        currentPassword,
        "utf8"
      ) > 72
    ) {
      throw ApiError.badRequest(
        "Current password is required"
      );
    }

    if (!isStrongPassword(newPassword)) {
      throw ApiError.badRequest(
        "New password must contain at least 12 characters, uppercase and lowercase letters, a number and a special character, and must not exceed 72 UTF-8 bytes"
      );
    }

    if (currentPassword === newPassword) {
      throw ApiError.badRequest(
        "New password must differ from the current password"
      );
    }

    const admin = await Admin.findById(
      req.admin._id
    ).select("+password +tokenVersion");

    if (
      !admin ||
      admin.isActive === false ||
      (admin.tokenVersion ?? 0) !==
        req.auth.tokenVersion
    ) {
      throw ApiError.unauthorized(
        "Your session is no longer valid"
      );
    }

    const passwordMatches =
      await admin.matchPassword(
        currentPassword
      );

    if (!passwordMatches) {
      throw ApiError.unauthorized(
        "Current password is incorrect"
      );
    }

    admin.password = newPassword;

    admin.tokenVersion =
      (admin.tokenVersion ?? 0) + 1;

    await admin.save();

    const token = generateToken(
      admin._id,
      admin.tokenVersion
    );

    res.set("Cache-Control", "no-store");

    return res.status(200).json({
      success: true,
      message:
        "Password changed successfully. Previous sessions have been revoked.",
      data: {
        admin: serializeAdmin(admin),
        token,
      },
    });
  } catch (error) {
    return next(error);
  }
};

// ---------------------------------------------------------
// LOGOUT FROM ALL SESSIONS
// POST /api/auth/logout
// ---------------------------------------------------------

export const logoutAdmin = async (
  req,
  res,
  next
) => {
  try {
    await Admin.updateOne(
      {
        _id: req.admin._id,
      },
      {
        $inc: {
          tokenVersion: 1,
          __v: 1,
        },
      }
    );

    res.set("Cache-Control", "no-store");

    return res.status(200).json({
      success: true,
      message: "Logged out successfully",
    });
  } catch (error) {
    return next(error);
  }
};