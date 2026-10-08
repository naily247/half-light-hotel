
import mongoose from "mongoose";

const diningReservationSchema = new mongoose.Schema(
  {
    guestName: {
      type: String,
      required: [true, "Guest name is required"],
      trim: true,
      maxlength: 100,
    },

    email: {
      type: String,
      required: [true, "Email is required"],
      trim: true,
      lowercase: true,
    },

    phone: {
      type: String,
      required: [true, "Phone number is required"],
      trim: true,
    },

    reservationDate: {
      type: Date,
      required: [true, "Reservation date is required"],
    },

    reservationTime: {
      type: String,
      required: [true, "Reservation time is required"],
    },

    guests: {
      type: Number,
      required: [true, "Number of guests is required"],
      min: 1,
      max: 12,
    },

    specialRequests: {
      type: String,
      trim: true,
      default: "",
      maxlength: 500,
    },

    status: {
      type: String,
      enum: ["Pending", "Confirmed", "Completed", "Cancelled"],
      default: "Pending",
    },

    adminNotes: {
      type: String,
      trim: true,
      default: "",
      maxlength: 500,
    },
  },
  {
    timestamps: true,
  }
);

diningReservationSchema.index({
  reservationDate: 1,
  reservationTime: 1,
  status: 1,
});

const DiningReservation = mongoose.model(
  "DiningReservation",
  diningReservationSchema
);

export default DiningReservation;
