import env from "../config/env.js";

import connectDB, {
  disconnectDB,
} from "../config/db.js";

import Admin from "../models/Admin.js";

import {
  normalizeEmail,
  isValidEmail,
  isValidString,
} from "./validation.js";

import {
  isStrongPassword,
} from "../controllers/authController.js";

// ---------------------------------------------------------
// COMMAND OPTIONS
// ---------------------------------------------------------

const shouldApply =
  process.argv.includes("--apply");

const shouldResetPassword =
  process.argv.includes("--reset-password");

// ---------------------------------------------------------
// SAFE ADMIN SEEDING
// ---------------------------------------------------------

const seedAdmin = async () => {
  try {
    if (env.IS_PRODUCTION) {
      throw new Error(
        "Administrator seeding is disabled in production"
      );
    }

    if (
      shouldResetPassword &&
      !shouldApply
    ) {
      throw new Error(
        "--reset-password requires --apply"
      );
    }

    const name =
      process.env.ADMIN_NAME?.trim();

    const email = normalizeEmail(
      process.env.ADMIN_EMAIL
    );

    const password =
      process.env.ADMIN_PASSWORD;

    if (
      !isValidString(name, {
        min: 1,
        max: 100,
      }) ||
      !isValidEmail(email)
    ) {
      throw new Error(
        "Valid ADMIN_NAME and ADMIN_EMAIL values are required"
      );
    }

    await connectDB();

    const existingAdmin =
      await Admin.findOne({
        email,
      }).select("+tokenVersion");

    console.log(
      "\nHALF LIGHT — ADMIN SEED"
    );

    console.log(
      `Mode: ${shouldApply ? "APPLY" : "PREVIEW"}`
    );

    console.log(`Email: ${email}`);

    // Existing accounts must remain untouched
    // unless password reset is explicitly requested.
    if (
      existingAdmin &&
      !shouldResetPassword
    ) {
      console.log(
        "Administrator already exists."
      );

      console.log(
        "No account changes were made."
      );

      return;
    }

    if (!isStrongPassword(password)) {
      throw new Error(
        "ADMIN_PASSWORD must satisfy the strong password policy"
      );
    }

    if (!shouldApply) {
      console.log(
        existingAdmin
          ? "Would update administrator credentials."
          : "Would create a new administrator."
      );

      console.log(
        "Preview only. No database changes were made."
      );

      return;
    }

    if (existingAdmin) {
      existingAdmin.password =
        password;

      existingAdmin.tokenVersion =
        (existingAdmin.tokenVersion ?? 0) + 1;

      await existingAdmin.save();

      console.log(
        "Administrator password reset successfully."
      );

      console.log(
        "Previous sessions have been revoked."
      );

      return;
    }

    await Admin.create({
      name,
      email,
      password,
      role: "admin",
      isActive: true,
      tokenVersion: 0,
    });

    console.log(
      "Administrator created successfully."
    );
  } catch (error) {
    console.error(
      "[Admin Seed] Operation failed:",
      error.message
    );

    process.exitCode = 1;
  } finally {
    try {
      await disconnectDB();
    } catch (error) {
      console.error(
        "[Admin Seed] Database cleanup failed:",
        error.name
      );

      process.exitCode = 1;
    }
  }
};

seedAdmin();