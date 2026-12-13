import mongoose from "mongoose";

export const EVENT_BOOKING_STATUSES = [
  "Confirmed",
  "In Progress",
  "Completed",
  "Cancelled",
];

const eventBookingSchema = new mongoose.Schema(
  {
    reference: {
      type: String,
      required: true,
      unique: true,
    },

    inquiry: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "EventInquiry",
      required: true,
    },

    quotation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "EventQuotation",
      required: true,
      unique: true,
    },

    eventSpace: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "EventSpace",
      required: true,
    },

    eventSpaceName: {
      type: String,
      required: true,
      trim: true,
    },

    contactName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      maxlength: 150,
    },

    phone: {
      type: String,
      required: true,
      trim: true,
      maxlength: 25,
    },

    eventType: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    expectedGuests: {
      type: Number,
      required: true,
      min: 1,
      validate: Number.isSafeInteger,
    },

    eventDate: {
      type: Date,
      required: true,
    },

    startAt: {
      type: Date,
      required: true,
    },

    endAt: {
      type: Date,
      required: true,
    },

    reservedFrom: {
      type: Date,
      required: true,
    },

    reservedUntil: {
      type: Date,
      required: true,
    },

    setupMinutes: {
      type: Number,
      default: 60,
      min: 0,
      max: 720,
      validate: Number.isSafeInteger,
    },

    teardownMinutes: {
      type: Number,
      default: 60,
      min: 0,
      max: 720,
      validate: Number.isSafeInteger,
    },

    agreedAmount: {
      type: Number,
      required: true,
      min: 0,
    },

    currency: {
      type: String,
      enum: ["LKR"],
      default: "LKR",
    },

    status: {
      type: String,
      enum: EVENT_BOOKING_STATUSES,
      default: "Confirmed",
    },

    assignedTo: {
      type: String,
      trim: true,
      maxlength: 100,
      default: "",
    },

    notes: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: "",
    },

    confirmedAt: {
      type: Date,
      default: Date.now,
    },

    startedAt: {
      type: Date,
      default: null,
    },

    completedAt: {
      type: Date,
      default: null,
    },

    cancelledAt: {
      type: Date,
      default: null,
    },

    cancellationReason: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },
  },
  {
    timestamps: true,
    optimisticConcurrency: true,
  }
);

eventBookingSchema.index({
  eventSpace: 1,
  status: 1,
  reservedFrom: 1,
  reservedUntil: 1,
});

eventBookingSchema.index({
  inquiry: 1,
  status: 1,
});

export default mongoose.model(
  "EventBooking",
  eventBookingSchema
);