import mongoose from "mongoose";

export const BOOKING_STATUSES = [
  "Pending",
  "Confirmed",
  "Checked In",
  "Checked Out",
  "Cancelled",
  "Expired",
  "No Show",
];

const bookingSchema = new mongoose.Schema(
  {
    bookingReference: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    roomType: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "RoomType",
      required: true,
    },

    room: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Room",
      default: null,
    },

    guest: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Guest",
      default: null,
    },

    roomTypeName: {
      type: String,
      default: "",
    },

    checkIn: {
      type: Date,
      required: true,
    },

    checkOut: {
      type: Date,
      required: true,
    },

    adults: {
      type: Number,
      required: true,
      min: 1,
      validate: Number.isSafeInteger,
    },

    children: {
      type: Number,
      default: 0,
      min: 0,
      validate: Number.isSafeInteger,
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

    specialRequests: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: "",
    },

    totalNights: {
      type: Number,
      required: true,
      min: 1,
      validate: Number.isSafeInteger,
    },

    pricePerNight: {
      type: Number,
      required: true,
      min: 0,
    },

totalAmount: {
  type: Number,
  required: true,
  min: 0,
},

offerSnapshot: {
  type: new mongoose.Schema(
    {
      offer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Offer",
        required: true,
      },

      name: {
        type: String,
        required: true,
      },

      slug: {
        type: String,
        required: true,
      },

      pricingType: {
        type: String,
        enum: [
          "Percentage Discount",
          "Fixed Discount",
        ],
        required: true,
      },

      discountValue: {
        type: Number,
        required: true,
        min: 0,
      },

      originalSubtotalMinor: {
        type: Number,
        required: true,
        min: 0,
        validate: Number.isSafeInteger,
      },

      discountMinor: {
        type: Number,
        required: true,
        min: 0,
        validate: Number.isSafeInteger,
      },

      terms: {
        type: String,
        default: "",
      },

      validFrom: {
        type: Date,
        required: true,
      },

      validUntil: {
        type: Date,
        required: true,
      },

      appliedAt: {
        type: Date,
        required: true,
      },
    },
    {
      _id: false,
    }
  ),

  default: null,
},

currency: {
  type: String,
  enum: ["LKR"],
  default: "LKR",
},

    status: {
      type: String,
      enum: BOOKING_STATUSES,
      default: "Pending",
    },

    source: {
      type: String,
      enum: ["Website", "Front Desk", "Phone", "Other"],
      default: "Website",
    },

    expiresAt: {
      type: Date,
      default: null,
    },

    confirmedAt: {
      type: Date,
      default: null,
    },

    actualCheckIn: {
      type: Date,
      default: null,
    },

    actualCheckOut: {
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

    adminNotes: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: "",
    },
  },
  {
    timestamps: true,
    optimisticConcurrency: true,
  }
);

bookingSchema.index({
  roomType: 1,
  status: 1,
  checkIn: 1,
  checkOut: 1,
});

bookingSchema.index({
  room: 1,
  status: 1,
  checkIn: 1,
  checkOut: 1,
});

bookingSchema.index({
  guest: 1,
  createdAt: -1,
});

bookingSchema.index({
  status: 1,
  expiresAt: 1,
});

bookingSchema.index({
  email: 1,
  createdAt: -1,
});

const Booking = mongoose.model(
  "Booking",
  bookingSchema
);

export default Booking;