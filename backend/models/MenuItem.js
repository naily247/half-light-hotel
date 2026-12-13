import mongoose from "mongoose";

import {
  isValidAmount,
} from "../utils/validation.js";

export const MENU_CATEGORIES = [
  "Breakfast",
  "Starters",
  "Mains",
  "Desserts",
  "Beverages",
  "Snacks",
];

export const DIETARY_TAGS = [
  "Vegetarian",
  "Vegan",
  "Gluten-Free",
  "Halal",
];

const menuItemSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
    },

    category: {
      type: String,
      required: true,
      enum: MENU_CATEGORIES,
    },

    cuisine: {
      type: String,
      trim: true,
      maxlength: 100,
      default: "",
    },

    venues: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "DiningVenue",
      },
    ],

    price: {
      type: Number,
      required: true,
      min: 0,
      validate: {
        validator: (value) =>
          isValidAmount(value),
        message: "Invalid menu price",
      },
    },

    currency: {
      type: String,
      enum: ["LKR"],
      default: "LKR",
    },

    image: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: "",
    },

    dietaryTags: {
      type: [
        {
          type: String,
          enum: DIETARY_TAGS,
        },
      ],
      default: [],
    },

    allergens: {
      type: [String],
      default: [],
    },

    isAvailable: {
      type: Boolean,
      default: true,
    },

    isFeatured: {
      type: Boolean,
      default: false,
    },

    displayOrder: {
      type: Number,
      default: 0,
      min: 0,
      validate: Number.isSafeInteger,
    },
  },
  {
    timestamps: true,
  }
);

menuItemSchema.index({
  category: 1,
  displayOrder: 1,
});

menuItemSchema.index({
  venues: 1,
  isAvailable: 1,
});

menuItemSchema.index({
  cuisine: 1,
  isAvailable: 1,
});

export default mongoose.model(
  "MenuItem",
  menuItemSchema
);