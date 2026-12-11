
import mongoose from "mongoose";

export const CONTACT_CATEGORIES = [
  "General",
  "Accommodation",
  "Dining",
  "Events",
  "Facilities",
  "Offers",
  "Feedback",
  "Other",
];

const contactInquirySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      maxlength: 100,
    },

    email: {
      type: String,
      required: [true, "Email is required"],
      trim: true,
      lowercase: true,
      match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        "Please provide a valid email address",
      ],
    },

    phone: {
      type: String,
      trim: true,
      default: "",
      maxlength: 25,
    },

    subject: {
      type: String,
      required: [true, "Subject is required"],
      trim: true,
      maxlength: 150,
    },

    message: {
      type: String,
      required: [true, "Message is required"],
      trim: true,
      maxlength: 3000,
    },

    category:{
      type: String,
      enum: CONTACT_CATEGORIES,
      default: "General",
    },

    assignedTo:{
      type: String,
      trim: true,
      maxlength: 100,
      default: "",
    },

    archivedAt:{
      type: Date,
      default: null,
    },

    status: {
      type: String,
      enum: ["New", "In Progress", "Resolved"],
      default: "New",
    },

    adminNotes: {
      type: String,
      trim: true,
      default: "",
      maxlength: 2000,
    },

    resolvedAt: {
      type: Date,
      default: null,
    },
  },
  { 
    timestamps: true,
    optimisticConcurrency: true,
  }
);

contactInquirySchema.index({ status: 1, createdAt: -1 });

const ContactInquiry = mongoose.model(
  "ContactInquiry",
  contactInquirySchema
);

export default ContactInquiry;
