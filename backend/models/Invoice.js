import mongoose from "mongoose";

import {
  isMinorAmount,
} from "../utils/money.js";

export const INVOICE_SOURCE_TYPES = [
  "Booking",
  "EventBooking",
];

export const INVOICE_STATUSES = [
  "Draft",
  "Issued",
  "Void",
];

export const INVOICE_ITEM_TYPES = [
  "Accommodation",
  "Event",
  "Dining",
  "Facility",
  "Transport",
  "Service",
  "Other",
];

const moneyField = (defaultValue = 0) => ({
  type: Number,
  required: true,
  default: defaultValue,
  validate: {
    validator: isMinorAmount,
    message: "Invalid monetary amount",
  },
});

const invoiceItemSchema = new mongoose.Schema(
  {
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 300,
    },

    category: {
      type: String,
      required: true,
      enum: INVOICE_ITEM_TYPES,
    },

    quantity: {
      type: Number,
      required: true,
      min: 1,
      max: 100000,
      validate: Number.isSafeInteger,
    },

    unitPriceMinor: moneyField(),

    amountMinor: moneyField(),

    isBaseCharge: {
      type: Boolean,
      default: false,
    },

    // Omit this field for unrelated/manual charges.
    serviceRequest: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ServiceRequest",
      default: undefined,
    },

    evidence: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },

    addedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
      required: true,
    },

    addedAt: {
      type: Date,
      default: Date.now,
    },
  }
);

const invoiceSchema = new mongoose.Schema(
  {
    reference: {
      type: String,
      required: true,
      unique: true,
      immutable: true,
    },

    sourceType: {
      type: String,
      required: true,
      enum: INVOICE_SOURCE_TYPES,
      immutable: true,
    },

    sourceId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      refPath: "sourceType",
      immutable: true,
    },

    sourceReference: {
      type: String,
      required: true,
      trim: true,
      immutable: true,
    },

    customerName: {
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
      trim: true,
      maxlength: 30,
      default: "",
    },

    items: {
      type: [invoiceItemSchema],
      required: true,
      validate: {
        validator: (items) =>
          items.length > 0 &&
          items.length <= 200,
        message: "Provide between 1 and 200 invoice items",
      },
    },

    subtotalMinor: moneyField(),

    discountMinor: moneyField(),

    totalMinor: moneyField(),

    creditedMinor: moneyField(),

    paidMinor: moneyField(),

    refundedMinor: moneyField(),

    discountDescription: {
      type: String,
      trim: true,
      maxlength: 300,
      default: "",
    },

    currency: {
      type: String,
      enum: ["LKR"],
      default: "LKR",
      immutable: true,
    },

    status: {
      type: String,
      enum: INVOICE_STATUSES,
      default: "Draft",
    },

    notes: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: "",
    },

    dueDate: {
      type: Date,
      default: null,
    },

    issuedAt: {
      type: Date,
      default: null,
    },

    issuedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
      default: null,
    },

    voidedAt: {
      type: Date,
      default: null,
    },

    voidedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
      default: null,
    },

    voidReason: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
      required: true,
    },

    billingVersion: {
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

// One invoice per reservation.
// Voided invoices remain part of financial history.
invoiceSchema.index(
  {
    sourceType: 1,
    sourceId: 1,
  },
  {
    unique: true,
  }
);

invoiceSchema.index({
  status: 1,
  createdAt: -1,
});

invoiceSchema.index({
  email: 1,
  createdAt: -1,
});

invoiceSchema.pre("validate", function () {
  const subtotal = this.items.reduce(
    (total, item) => total + item.amountMinor,
    0
  );

  const baseSubtotal = this.items
    .filter((item) => item.isBaseCharge)
    .reduce(
      (total, item) => total + item.amountMinor,
      0
    );

  const incorrectLine = this.items.some(
    (item) =>
      item.amountMinor !==
      item.quantity * item.unitPriceMinor
  );

  if (
    incorrectLine ||
    subtotal !== this.subtotalMinor
  ) {
    this.invalidate(
      "subtotalMinor",
      "Invoice item calculation mismatch"
    );
  }

  if (
    this.discountMinor > baseSubtotal ||
    this.totalMinor !==
      this.subtotalMinor - this.discountMinor
  ) {
    this.invalidate(
      "totalMinor",
      "Invalid invoice discount or total"
    );
  }

  if (this.creditedMinor > this.totalMinor) {
    this.invalidate(
      "creditedMinor",
      "Credits cannot exceed the invoice total"
    );
  }

  if (this.refundedMinor > this.paidMinor) {
    this.invalidate(
      "refundedMinor",
      "Refunds cannot exceed recorded payments"
    );
  }

  const netPaid =
    this.paidMinor - this.refundedMinor;

  const payable =
    this.totalMinor - this.creditedMinor;

  if (netPaid > payable) {
    this.invalidate(
      "paidMinor",
      "Net payments cannot exceed the adjusted invoice total"
    );
  }

  if (
    this.status === "Void" &&
    netPaid !== 0
  ) {
    this.invalidate(
      "status",
      "An invoice with retained payments cannot be voided"
    );
  }
});

export default mongoose.model(
  "Invoice",
  invoiceSchema
);