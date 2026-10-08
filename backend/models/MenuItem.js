
import mongoose from "mongoose";

const menuItemSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Menu item name is required"],
      trim: true,
      maxlength: 100,
    },

    description: {
      type: String,
      required: [true, "Menu item description is required"],
      trim: true,
      maxlength: 500,
    },

    category: {
      type: String,
      required: [true, "Menu category is required"],
      enum: [
        "Breakfast",
        "Starters",
        "Mains",
        "Desserts",
        "Beverages",
      ],
    },

    price: {
      type: Number,
      required: [true, "Menu item price is required"],
      min: [0, "Price cannot be negative"],
    },

    image: {
      type: String,
      trim: true,
      default: "",
    },

    dietaryTags: {
      type: [
        {
          type: String,
          enum: ["Vegetarian", "Vegan", "Gluten-Free", "Halal"],
        },
      ],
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

const MenuItem = mongoose.model("MenuItem", menuItemSchema);

export default MenuItem;
