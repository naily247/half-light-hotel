import mongoose from "mongoose";

const roomTypeSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Room type name is required"],
      trim: true,
      unique: true,
    },

    slug: {
      type: String,
      required: [true, "Room type slug is required"],
      trim: true,
      lowercase: true,
      unique: true,
    },

    description: {
      type: String,
      required: [true, "Room description is required"],
      trim: true,
    },

    capacity: {
      type: Number,
      required: [true, "Room capacity is required"],
      min: [1, "Room capacity must be at least 1"],
    },

    bedType: {
      type: String,
      required: [true, "Bed type is required"],
      trim: true,
    },

    roomSize: {
      type: Number,
      required: [true, "Room size is required"],
      min: [1, "Room size must be greater than 0"],
    },

    amenities: {
      type: [String],
      default: [],
    },

    pricePerNight: {
      type: Number,
      required: [true, "Price per night is required"],
      min: [0, "Price per night cannot be negative"],
    },

    images: {
      type: [String],
      default: [],
    },

    featured: {
      type: Boolean,
      default: false,
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

const RoomType = mongoose.model("RoomType", roomTypeSchema);

export default RoomType;