import mongoose from "mongoose";

export const TABLE_STATUSES = [
  "Available",
  "Maintenance",
  "Inactive",
];

const diningTableSchema =
  new mongoose.Schema(
    {
      venue: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "DiningVenue",
        required: true,
      },

      tableNumber: {
        type: String,
        required: true,
        trim: true,
        maxlength: 30,
      },

      capacity: {
        type: Number,
        required: true,
        min: 1,
        max: 12,
        validate: Number.isSafeInteger,
      },

      location: {
        type: String,
        trim: true,
        maxlength: 100,
        default: "",
      },

      status: {
        type: String,
        enum: TABLE_STATUSES,
        default: "Available",
      },

      notes: {
        type: String,
        trim: true,
        maxlength: 500,
        default: "",
      },
    },
    {
      timestamps: true,
      optimisticConcurrency: true,
    }
  );

diningTableSchema.index(
  {
    venue: 1,
    tableNumber: 1,
  },
  {
    unique: true,
  }
);

diningTableSchema.index({
  venue: 1,
  status: 1,
  capacity: 1,
});

export default mongoose.model(
  "DiningTable",
  diningTableSchema
);