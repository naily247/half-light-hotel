import mongoose from "mongoose";

export const ROOM_STATUSES = [
  "Available",
  "Maintenance",
  "Inactive",
];

export const HOUSEKEEPING_STATUSES = [
  "Clean",
  "Dirty",
  "Cleaning",
  "Inspection Required",
];

const roomSchema = new mongoose.Schema(
  {
    roomNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      maxlength: 20,
    },

    roomType: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "RoomType",
      required: true,
    },

    floor: {
      type: Number,
      required: true,
      min: 0,
      validate: Number.isSafeInteger,
    },

    status: {
      type: String,
      enum: ROOM_STATUSES,
      default: "Available",
    },

    housekeepingStatus: {
      type: String,
      enum: HOUSEKEEPING_STATUSES,
      default: "Clean",
    },

    lastCleanedAt: {
      type: Date,
      default: null,
    },

    maintenanceReason: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },

    notes: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: "",
    },
  },
  {
    timestamps: true,
    optimisticConcurrency: true,
  }
);

roomSchema.index({
  roomType: 1,
  status: 1,
});

roomSchema.index({
  housekeepingStatus: 1,
});

const Room = mongoose.model(
  "Room",
  roomSchema
);

export default Room;