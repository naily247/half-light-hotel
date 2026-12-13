
import mongoose from "mongoose";

const eventSpaceSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Event space name is required"],
      trim: true,
      maxlength: 100,
    },

    slug: {
      type: String,
      required: [true, "Event space slug is required"],
      unique: true,
      lowercase: true,
      trim: true,
    },

    description: {
      type: String,
      required: [true, "Event space description is required"],
      trim: true,
      maxlength: 2000,
    },

    shortDescription: {
      type: String,
      trim: true,
      default: "",
      maxlength: 250,
    },

    capacity: {
      type: Number,
      required: [true, "Event space capacity is required"],
      min: 1,
    },

    area: {
      type: Number,
      min: 0,
      default: 0,
    },

    location: {
      type: String,
      trim: true,
      default: "",
      maxlength: 150,
    },

    amenities: {
      type: [String],
      default: [],
    },

    eventTypes: {
      type: [String],
      default: [],
    },

    images: {
      type: [String],
      default: [],
    },

    startingPrice: {
      type: Number,
      min: 0,
      default: 0,
    },

    isFeatured: {
      type: Boolean,
      default: false,
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    displayOrder: {
      type: Number,
      min: 0,
      default: 0,
    },

    inventoryVersion: {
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

eventSpaceSchema.index({
  isActive: 1,
  displayOrder: 1,
});

const EventSpace = mongoose.model(
  "EventSpace",
  eventSpaceSchema
);

export default EventSpace;
