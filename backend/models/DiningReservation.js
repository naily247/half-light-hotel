import mongoose from "mongoose";

export const DINING_STATUSES = [
  "Pending",
  "Confirmed",
  "Completed",
  "Cancelled",
  "Expired",
  "No Show",
];

const diningReservationSchema =
  new mongoose.Schema(
    {
      reservationReference: {
        type: String,
        trim: true,
        unique: true,
        sparse: true,
      },

      venue: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "DiningVenue",
        default: null,
      },

      table: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "DiningTable",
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

      reservationDate: {
        type: Date,
        required: true,
      },

      reservationTime: {
        type: String,
        required: true,
        match: /^([01]\d|2[0-3]):[0-5]\d$/,
      },

      startAt: {
        type: Date,
        default: null,
      },

      endAt: {
        type: Date,
        default: null,
      },

      durationMinutes: {
        type: Number,
        min: 30,
        max: 360,
        default: 90,
      },

      guests: {
        type: Number,
        required: true,
        min: 1,
        max: 12,
        validate: Number.isSafeInteger,
      },

      specialRequests: {
        type: String,
        trim: true,
        maxlength: 500,
        default: "",
      },

      adminNotes: {
        type: String,
        trim: true,
        maxlength: 500,
        default: "",
      },

      status: {
        type: String,
        enum: DINING_STATUSES,
        default: "Pending",
      },

      expiresAt: {
        type: Date,
        default: null,
      },

      confirmedAt: {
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
    },
    {
      timestamps: true,
      optimisticConcurrency: true,
    }
  );

diningReservationSchema.index({
  reservationDate: 1,
  reservationTime: 1,
  status: 1,
});

diningReservationSchema.index({
  venue: 1,
  table: 1,
  status: 1,
  startAt: 1,
  endAt: 1,
});

diningReservationSchema.index({
  status: 1,
  expiresAt: 1,
});

export default mongoose.model(
  "DiningReservation",
  diningReservationSchema
);