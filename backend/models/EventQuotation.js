import mongoose from "mongoose";

export const QUOTATION_STATUSES = [
  "Draft",
  "Issued",
  "Accepted",
  "Rejected",
  "Superseded",
  "Cancelled",
];

const quotationItemSchema = new mongoose.Schema(
  {
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },

    quantity: {
      type: Number,
      required: true,
      min: 1,
      max: 100000,
      validate: Number.isSafeInteger,
    },

    unitPrice: {
      type: Number,
      required: true,
      min: 0,
    },

    amount: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  {
    _id: false,
  }
);

const eventQuotationSchema = new mongoose.Schema(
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

    eventSpace: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "EventSpace",
      required: true,
    },

    revision: {
      type: Number,
      required: true,
      min: 1,
      validate: Number.isSafeInteger,
    },

    previousQuotation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "EventQuotation",
      default: null,
    },

    items: {
      type: [quotationItemSchema],
      required: true,
      validate: {
        validator: (items) =>
          items.length > 0 &&
          items.length <= 100,
        message: "Provide between 1 and 100 quotation items",
      },
    },

    subtotal: {
      type: Number,
      required: true,
      min: 0,
    },

    discount: {
      type: Number,
      default: 0,
      min: 0,
    },

    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },

    currency: {
      type: String,
      enum: ["LKR"],
      default: "LKR",
    },

    validUntil: {
      type: Date,
      required: true,
    },

    status: {
      type: String,
      enum: QUOTATION_STATUSES,
      default: "Draft",
    },

    terms: {
      type: String,
      trim: true,
      maxlength: 3000,
      default: "",
    },

    issuedAt: {
      type: Date,
      default: null,
    },

    acceptedAt: {
      type: Date,
      default: null,
    },

    acceptanceEvidence: {
      type: String,
      maxlength: 1000,
      trim: true,
      default: "",
    },

    recordedBy: {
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

eventQuotationSchema.index(
  {
    inquiry: 1,
    revision: 1,
  },
  {
    unique: true,
  }
);

eventQuotationSchema.index({
  inquiry: 1,
  status: 1,
});

export default mongoose.model(
  "EventQuotation",
  eventQuotationSchema
);