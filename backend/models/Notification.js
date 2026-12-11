import mongoose from "mongoose";

export const NOTIFICATION_STATUSES = [
  "Pending",
  "Failed",
  "Delivered",
  "Cancelled",
];

export const NOTIFICATION_CHANNELS = [
  "Email",
  "SMS",
];

const notificationSchema = new mongoose.Schema(
  {
    channel: {
      type: String,
      enum: NOTIFICATION_CHANNELS,
      required: true,
    },

    recipient: {
      type: String,
      required: true,
      trim: true,
      maxlength: 254,
    },

    subject: {
      type: String,
      trim: true,
      maxlength: 200,
      default: "",
    },

    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: 5000,
    },

    relatedType: {
      type: String,
      enum: [
        "EventInquiry",
        "EventQuotation",
        "EventBooking",
        "ContactInquiry",
        "Booking",
        "DiningReservation",
        "ServiceRequest",
        "Other",
      ],
      default: "Other",
    },

    relatedId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null,
    },

    status: {
      type: String,
      enum: NOTIFICATION_STATUSES,
      default: "Pending",
    },

    attempts: {
      type: Number,
      min: 0,
      default: 0,
    },

    lastError: {
      type: String,
      maxlength: 1000,
      default: "",
    },

    lastAttemptAt: {
      type: Date,
      default: null,
    },

    deliveredAt: {
      type: Date,
      default: null,
    },

    providerMessageId: {
      type: String,
      default: "",
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
      required: true,
    },
  },
  {
    timestamps: true,
    optimisticConcurrency: true,
  }
);

notificationSchema.index({
  status: 1,
  createdAt: 1,
});

notificationSchema.index({
  relatedType: 1,
  relatedId: 1,
});

export default mongoose.model(
  "Notification",
  notificationSchema
);