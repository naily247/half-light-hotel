import mongoose from "mongoose";

import {
  isValidAmount,
} from "../utils/validation.js";

const roomTypeSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      maxlength: 100,
    },

    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      match: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    },

    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 5000,
    },

    capacity: {
      type: Number,
      required: true,
      min: 1,
      validate: Number.isSafeInteger,
    },

    bedType: {
      type: String,
      required: true,
      trim: true,
    },

    roomSize: {
      type: Number,
      required: true,
      min: 1,
    },

    amenities: {
      type: [String],
      default: [],
    },

    pricePerNight: {
      type: Number,
      required: true,
      min: 0,
      validate: {
        validator: (value) => isValidAmount(value),
        message: "Invalid nightly room price",
      },
    },

    currency: {
      type: String,
      enum: ["LKR"],
      default: "LKR",
    },

    images: {
      type: [String],
      default: [],
    },

    featured: {
      type: Boolean,
      default: false,
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    displayOrder: {
      type: Number,
      min: 0,
      default: 0,
      validate: Number.isSafeInteger,
    },

    view: {
      type: String,
      trim: true,
      default: "",
    },

    hasBalcony: {
      type: Boolean,
      default: false,
    },

    inventoryVersion: {
      type: Number,
      default: 0,
      select: false,
    },
  },
  {
    timestamps: true,
    optimisticConcurrency: true,
  }
);

roomTypeSchema.index({
  isActive: 1,
  displayOrder: 1,
  pricePerNight: 1,
});

const RoomType = mongoose.model(
  "RoomType",
  roomTypeSchema
);

export default RoomType;