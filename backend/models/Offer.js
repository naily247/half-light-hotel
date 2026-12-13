import mongoose from "mongoose";

export const OFFER_FILTERS = [
  "day",
  "couples",
  "family",
  "stay",
  "seasonal",
  "wellness",
];

export const OFFER_PRICING_TYPES = [
  "Enquiry",
  "Fixed Price",
  "Percentage Discount",
  "Fixed Discount",
];

const offerSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },

    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    },

    category: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000,
    },

    filters: [
      {
        type: String,
        enum: OFFER_FILTERS,
      },
    ],

    priceUnit: {
      type: String,
      trim: true,
      maxlength: 50,
      default: "per package",
    },

    pricingType: {
      type: String,
      enum: OFFER_PRICING_TYPES,
      default: "Enquiry",
    },

    price: {
      type: Number,
      min: 0,
      default: null,
    },

    discountValue: {
      type: Number,
      min: 0,
      default: null,
    },

    currency: {
      type: String,
      enum: ["LKR"],
      default: "LKR",
    },

    validFrom: {
      type: Date,
      default: null,
    },

    validUntil: {
      type: Date,
      default: null,
    },

    eligibleRoomTypes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "RoomType",
      },
    ],

    minimumNights: {
      type: Number,
      min: 1,
      max: 14,
      default: 1,
      validate: Number.isSafeInteger,
    },

    minimumGuests: {
      type: Number,
      min: 1,
      max: 100,
      default: 1,
      validate: Number.isSafeInteger,
    },

    maximumGuests: {
      type: Number,
      min: 1,
      max: 100,
      default: null,
      validate: (value) =>
        value === null ||
        Number.isSafeInteger(value),
    },

    inclusions: {
      type: [String],
      default: [],
    },

    terms: {
      type: String,
      trim: true,
      maxlength: 3000,
      default: "",
    },

    isPublished: {
      type: Boolean,
      default: true,
    },

    bookingEnabled: {
      type: Boolean,
      default: false,
    },

    displayOrder: {
      type: Number,
      min: 0,
      default: 0,
      validate: Number.isSafeInteger,
    },
  },
  {
    timestamps: true,
    optimisticConcurrency: true,
  }
);

offerSchema.index({
  isPublished: 1,
  displayOrder: 1,
});

offerSchema.pre(
  "validate",
  function () {
    if (
      this.validFrom &&
      this.validUntil &&
      this.validUntil <= this.validFrom
    ) {
      this.invalidate(
        "validUntil",
        "Offer validity end must follow its start"
      );
    }

    if (
      this.maximumGuests !== null &&
      this.maximumGuests <
        this.minimumGuests
    ) {
      this.invalidate(
        "maximumGuests",
        "Maximum guests cannot be below minimum guests"
      );
    }

    if (
      this.pricingType ===
        "Percentage Discount" &&
      (
        this.discountValue === null ||
        this.discountValue <= 0 ||
        this.discountValue > 100
      )
    ) {
      this.invalidate(
        "discountValue",
        "Percentage discount must be greater than zero and at most 100"
      );
    }

    if (
      this.pricingType === "Fixed Price" &&
      this.price === null
    ) {
      this.invalidate(
        "price",
        "A fixed price is required"
      );
    }

    if (
      this.pricingType === "Fixed Discount" &&
      (
        this.discountValue === null ||
        this.discountValue <= 0
      )
    ) {
      this.invalidate(
        "discountValue",
        "A positive fixed discount is required"
      );
    }

    if (
      this.bookingEnabled &&
      (
        !this.isPublished ||
        this.pricingType === "Enquiry" ||
        !this.validFrom ||
        !this.validUntil ||
        !this.terms
      )
    ) {
      this.invalidate(
        "bookingEnabled",
        "Commercial activation requires published pricing, validity dates and terms"
      );
    }
  }
);

export default mongoose.model(
  "Offer",
  offerSchema
);