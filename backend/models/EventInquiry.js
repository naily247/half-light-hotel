
import mongoose from "mongoose";

const eventInquirySchema = new mongoose.Schema(
  {
    eventSpace: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "EventSpace",
      required: [true, "Event space is required"],
    },

    contactName: {
      type: String,
      required: [true, "Contact name is required"],
      trim: true,
      maxlength: 100,
    },

    email: {
      type: String,
      required: [true, "Email is required"],
      lowercase: true,
      trim: true,
      maxlength: 150,
    },

    phone: {
      type: String,
      required: [true, "Phone number is required"],
      trim: true,
      maxlength: 25,
    },

    eventType: {
      type: String,
      required: [true, "Event type is required"],
      trim: true,
      maxlength: 100,
    },

    preferredDate: {
      type: Date,
      required: [true, "Preferred event date is required"],
    },

    alternateDate: {
      type: Date,
      default: null,
    },

    expectedGuests: {
      type: Number,
      required: [true, "Expected guest count is required"],
      min: 1,
    },

    message: {
      type: String,
      trim: true,
      default: "",
      maxlength: 2000,
    },

    status: {
      type: String,
      enum: [
        "New",
        "Contacted",
        "In Discussion",
        "Closed",
        "Cancelled",
      ],
      default: "New",
    },

    adminNotes: {
      type: String,
      trim: true,
      default: "",
      maxlength: 2000,
    },

    contactedAt: {
      type: Date,
      default: null,
    },

    closedAt: {
      type: Date,
      default: null,
    },

    assignedTo: {
      type: String,
      trim: true,
      maxlength: 100,
      default: "",
    },

    quotationVersion:{
      type: Number,
      default: 0,
      select: false,
    }
  },
  {
    timestamps: true,
    optimisticConcurrency: true,
  }
);

// ---------------------------------------------------------
// INDEXES
// ---------------------------------------------------------

eventInquirySchema.index({
  status: 1,
  createdAt: -1,
});

eventInquirySchema.index({
  eventSpace: 1,
  preferredDate: 1,
});

// ---------------------------------------------------------
// MODEL
// ---------------------------------------------------------

const EventInquiry = mongoose.model(
  "EventInquiry",
  eventInquirySchema
);

export default EventInquiry;
