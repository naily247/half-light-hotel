import mongoose from "mongoose";
import bcrypt from "bcryptjs";

import { isValidEmail } from "../utils/validation.js";

export const ADMIN_ROLES = [
  "admin",
];

const adminSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Administrator name is required"],
      trim: true,
      maxlength: 100,
    },

    email: {
      type: String,
      required: [true, "Email address is required"],
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 254,
      validate: {
        validator: isValidEmail,
        message: "Invalid email address",
      },
    },

    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: 6,
      select: false,
    },

    role: {
      type: String,
      enum: ADMIN_ROLES,
      default: "admin",
      required: true,
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    tokenVersion: {
      type: Number,
      default: 0,
      min: 0,
      select: false,
    },

    lastLoginAt: {
      type: Date,
      default: null,
    },

    passwordChangedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    optimisticConcurrency: true,

    toJSON: {
      transform: (document, result) => {
        delete result.password;
        delete result.tokenVersion;
        delete result.__v;

        return result;
      },
    },
  }
);

// ---------------------------------------------------------
// PASSWORD HASHING
// ---------------------------------------------------------

adminSchema.pre("save", async function () {
  if (!this.isModified("password")) {
    return;
  }

  if (Buffer.byteLength(this.password, "utf8") > 72) {
    throw new Error(
      "Password must not exceed 72 UTF-8 bytes"
    );
  }

  const salt = await bcrypt.genSalt(12);

  this.password = await bcrypt.hash(
    this.password,
    salt
  );

  this.passwordChangedAt = new Date();
});

// ---------------------------------------------------------
// PASSWORD COMPARISON
// ---------------------------------------------------------

adminSchema.methods.matchPassword = async function (
  enteredPassword
) {
  if (
    typeof enteredPassword !== "string" ||
    typeof this.password !== "string"
  ) {
    return false;
  }

  return bcrypt.compare(
    enteredPassword,
    this.password
  );
};

const Admin = mongoose.model("Admin", adminSchema);

export default Admin;