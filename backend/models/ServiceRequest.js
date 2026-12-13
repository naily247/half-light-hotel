import mongoose from "mongoose";

export const SERVICE_TYPES = [
  "Facility",
  "Room Service",
  "Transport",
  "Concierge",
  "Housekeeping",
  "Special Assistance",
  "Other",
];

export const SERVICE_STATUSES = [
  "Pending",
  "Accepted",
  "In Progress",
  "Completed",
  "Cancelled",
  "Rejected",
];

const serviceRequestSchema =
  new mongoose.Schema(
    {
      requestReference: {
        type: String,
        required: true,
        unique: true,
      },

      serviceType: {
        type: String,
        required: true,
        enum: SERVICE_TYPES,
      },

      facility: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Facility",
        default: null,
      },

      booking: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Booking",
        default: null,
      },

      guestName: {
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
        maxlength: 254,
      },

      phone: {
        type: String,
        required: true,
        trim: true,
        maxlength: 30,
      },

      preferredDate: {
        type: Date,
        default: null,
      },

      preferredTime: {
        type: String,
        default: "",
      },

      description: {
        type: String,
        required: true,
        trim: true,
        maxlength: 1000,
      },

      priority: {
        type: String,
        enum: [
          "Low",
          "Normal",
          "High",
          "Urgent",
        ],
        default: "Normal",
      },

      status: {
        type: String,
        enum: SERVICE_STATUSES,
        default: "Pending",
      },

      assignedTo: {
        type: String,
        trim: true,
        maxlength: 100,
        default: "",
      },

      adminNotes: {
        type: String,
        trim: true,
        maxlength: 1000,
        default: "",
      },

      acceptedAt: {
        type: Date,
        default: null,
      },

      completedAt: {
        type: Date,
        default: null,
      },

      closedAt: {
        type: Date,
        default: null,
      },
    },
    {
      timestamps: true,
      optimisticConcurrency: true,
    }
  );

serviceRequestSchema.index({
  status: 1,
  priority: 1,
  createdAt: -1,
});

serviceRequestSchema.index({
  facility: 1,
  status: 1,
});

serviceRequestSchema.index({
  booking: 1,
  createdAt: -1,
});

export default mongoose.model(
  "ServiceRequest",
  serviceRequestSchema
);