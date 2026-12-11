import mongoose from "mongoose";

import {
  isMinorAmount,
} from "../utils/money.js";

export const TRANSACTION_TYPES = [
  "Payment",
  "Refund",
  "Credit",
];

export const PAYMENT_METHODS = [
  "Cash",
  "Bank Transfer",
  "Card Terminal",
];

export const PAYMENT_PURPOSES = [
  "Deposit",
  "Partial Payment",
  "Settlement",
];

const paymentTransactionSchema =
  new mongoose.Schema(
    {
      reference: {
        type: String,
        required: true,
        unique: true,
        immutable: true,
      },

      invoice: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Invoice",
        required: true,
        immutable: true,
      },

      type: {
        type: String,
        required: true,
        enum: TRANSACTION_TYPES,
        immutable: true,
      },

      amountMinor: {
        type: Number,
        required: true,
        immutable: true,
        validate: {
          validator: (value) =>
            isMinorAmount(value) &&
            value > 0,
          message: "Transaction amount must be positive",
        },
      },

      currency: {
        type: String,
        enum: ["LKR"],
        default: "LKR",
        immutable: true,
      },

      method: {
        type: String,
        enum: PAYMENT_METHODS,
        immutable: true,
      },

      purpose: {
        type: String,
        enum: PAYMENT_PURPOSES,
        immutable: true,
      },

      originalPayment: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "PaymentTransaction",
        default: null,
        immutable: true,
      },

      // Bank receipt or terminal transaction reference.
      // Never store card numbers or authentication data.
      externalReference: {
        type: String,
        trim: true,
        maxlength: 150,
        default: undefined,
        immutable: true,
      },

      reason: {
        type: String,
        trim: true,
        maxlength: 500,
        default: "",
        immutable: true,
      },

      idempotencyKey: {
        type: String,
        required: true,
        maxlength: 100,
        immutable: true,
        select: false,
      },

      requestFingerprint: {
        type: String,
        required: true,
        immutable: true,
        select: false,
      },

      recordedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Admin",
        required: true,
        immutable: true,
      },
    },
    {
      timestamps: true,
    }
  );

paymentTransactionSchema.index(
  {
    invoice: 1,
    idempotencyKey: 1,
  },
  {
    unique: true,
  }
);

// Prevent the same external payment/refund reference
// from being recorded twice using the same method.
paymentTransactionSchema.index(
  {
    type: 1,
    method: 1,
    externalReference: 1,
  },
  {
    unique: true,
    partialFilterExpression: {
      externalReference: {
        $type: "string",
      },
    },
  }
);

paymentTransactionSchema.index({
  invoice: 1,
  createdAt: -1,
});

paymentTransactionSchema.index({
  originalPayment: 1,
  type: 1,
});

paymentTransactionSchema.index({
  createdAt: -1,
  type: 1,
});

paymentTransactionSchema.pre(
  "validate",
  function () {
    if (
      this.type === "Payment" &&
      (!this.method || !this.purpose)
    ) {
      this.invalidate(
        "method",
        "Payment method and purpose are required"
      );
    }

    if (
      this.type === "Refund" &&
      (
        !this.method ||
        !this.originalPayment ||
        !this.reason
      )
    ) {
      this.invalidate(
        "originalPayment",
        "Refunds require an original payment and reason"
      );
    }

    if (
      this.type === "Credit" &&
      !this.reason
    ) {
      this.invalidate(
        "reason",
        "A credit reason is required"
      );
    }

    if (
      this.type !== "Credit" &&
      this.method !== "Cash" &&
      !this.externalReference
    ) {
      this.invalidate(
        "externalReference",
        "External transaction reference is required"
      );
    }
  }
);

export default mongoose.model(
  "PaymentTransaction",
  paymentTransactionSchema
);