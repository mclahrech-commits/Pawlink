const mongoose = require("mongoose");

const adoptionRequestSchema = new mongoose.Schema(
  {
    requester: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User reference is required"],
    },
    animal: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Animal",
      required: [true, "Animal reference is required"],
    },
    petShop: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "PetShop",
      required: false, // petshop is determined by the animal's owner, not set manually
    },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
    message: {
      type: String,
      trim: true,
      maxlength: [500, "Message cannot exceed 500 characters"],
    },
    rejectionReason: {
      type: String,
      trim: true,
    },
    decisionDate: {
      type: Date,
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("AdoptionRequest", adoptionRequestSchema);
