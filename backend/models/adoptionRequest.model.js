const mongoose = require("mongoose");

const AdoptionRequestSchema = new mongoose.Schema(
  {
    pet: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Animal",
      required: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected", "cancelled"],
      default: "pending",
    },
    message: {
      type: String,
      default: "",
    },
    contactPhone: {
      type: String,
      required: true,
    },
    address: {
      type: String,
    },
    reason: {
      type: String,
      default: "",
    },
    experience: {
      type: String,
      enum: ["none", "beginner", "intermediate", "experienced"],
      default: "beginner",
    },
    homeType: {
      type: String,
      enum: ["apartment", "house", "farm", "other"],
      default: "apartment",
    },
    hasOtherPets: {
      type: Boolean,
      default: false,
    },
    notes: {
      type: String,
      default: "",
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    reviewedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);



module.exports = mongoose.model("AdoptionRequest", AdoptionRequestSchema);