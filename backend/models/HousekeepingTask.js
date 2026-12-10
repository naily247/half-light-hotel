import mongoose from "mongoose";

export const HOUSEKEEPING_TASK_STATUSES = [
  "Pending",
  "In Progress",
  "Inspection Required",
  "Completed",
  "Cancelled",
];

const housekeepingTaskSchema =
  new mongoose.Schema(
    {
      room: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Room",
        required: true,
      },

      booking: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Booking",
        default: null,
      },

      type: {
        type: String,
        enum: [
          "Checkout Cleaning",
          "Routine Cleaning",
          "Deep Cleaning",
          "Inspection",
        ],
        default: "Routine Cleaning",
      },

      status: {
        type: String,
        enum: HOUSEKEEPING_TASK_STATUSES,
        default: "Pending",
      },

      priority: {
        type: String,
        enum: [
          "Low",
          "Normal",
          "High",
          "Urgent",
        ],
        default: "Normal",
      },

      assignedTo: {
        type: String,
        trim: true,
        maxlength: 100,
        default: "",
      },

      notes: {
        type: String,
        trim: true,
        maxlength: 1000,
        default: "",
      },

      startedAt: {
        type: Date,
        default: null,
      },

      completedAt: {
        type: Date,
        default: null,
      },
    },
    {
      timestamps: true,
      optimisticConcurrency: true,
    }
  );

housekeepingTaskSchema.index({
  room: 1,
  status: 1,
});

housekeepingTaskSchema.index({
  status: 1,
  priority: 1,
  createdAt: 1,
});

const HousekeepingTask = mongoose.model(
  "HousekeepingTask",
  housekeepingTaskSchema
);

export default HousekeepingTask;