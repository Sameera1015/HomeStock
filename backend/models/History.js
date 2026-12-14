
const mongoose = require("mongoose");

const historySchema = new mongoose.Schema(
  {
    household: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Household",
      required: true
    },

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    action: {
      type: String,
      enum: ["Added", "Updated", "Deleted"],
      required: true
    },

    itemName: {
      type: String,
      required: true,
      trim: true
    },

    details: {
      type: String,
      default: ""
    },

    changes: {
      type: mongoose.Schema.Types.Mixed,
      default: null
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("History", historySchema);
