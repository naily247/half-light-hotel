import mongoose from "mongoose";

const diningVenueSchema = new mongoose.Schema(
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
      unique: true,
      lowercase: true,
      trim: true,
      match: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    },

    category: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000,
    },

    openingTime: {
      type: String,
      required: true,
      match: /^([01]\d|2[0-3]):[0-5]\d$/,
    },

    closingTime: {
      type: String,
      required: true,
      match: /^([01]\d|2[0-3]):[0-5]\d$/,
    },

    operatingDays: {
      type: [Number],
      default: [0, 1, 2, 3, 4, 5, 6],
      validate: {
        validator: (days) =>
          days.length > 0 &&
          new Set(days).size === days.length &&
          days.every(
            (day) =>
              Number.isInteger(day) &&
              day >= 0 &&
              day <= 6
          ),
        message: "Invalid operating days",
      },
    },

    reservationDuration: {
      type: Number,
      default: 90,
      min: 30,
      max: 360,
      validate: Number.isSafeInteger,
    },

    acceptsReservations: {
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

diningVenueSchema.pre("validate", function () {
  if (this.closingTime <= this.openingTime) {
    this.invalidate(
      "closingTime",
      "Closing time must be after opening time"
    );
  }
});

diningVenueSchema.index({
  isActive: 1,
  displayOrder: 1,
});

export default mongoose.model(
  "DiningVenue",
  diningVenueSchema
);