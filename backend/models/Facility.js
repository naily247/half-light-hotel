import mongoose from "mongoose";

export const FACILITY_CATEGORIES = [
  "Wellness",
  "Recreation",
  "Fitness",
  "Family",
  "Adventure",
  "Other",
];

const facilitySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    slug: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      unique: true,
      match: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    },

    category: {
      type: String,
      required: true,
      enum: FACILITY_CATEGORIES,
    },

    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000,
    },

    operatingHours: {
      type: String,
      trim: true,
      maxlength: 200,
      default: "",
    },

    accessInformation: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },

    acceptsRequests: {
      type: Boolean,
      default: true,
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    displayOrder: {
      type: Number,
      default: 0,
      min: 0,
      validate: Number.isSafeInteger,
    },
  },
  {
    timestamps: true,
    optimisticConcurrency: true,
  }
);

facilitySchema.index({
  isActive: 1,
  displayOrder: 1,
});

export default mongoose.model(
  "Facility",
  facilitySchema
);