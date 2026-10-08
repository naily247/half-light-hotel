import mongoose from "mongoose";

const roomSchema = new mongoose.Schema(
  {
    roomNumber: {
      type: String,
      required: [true, "Room number is required"],
      trim: true,
      unique: true,
    },

    roomType: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "RoomType",
      required: [true, "Room type is required"],
    },

    floor: {
      type: Number,
      required: [true, "Floor is required"],
      min: [1, "Floor must be at least 1"],
    },

    status: {
      type: String,
      enum: ["Available", "Maintenance", "Inactive"],
      default: "Available",
    },

    notes: {
      type: String,
      trim: true,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

const Room = mongoose.model("Room", roomSchema);

export default Room;