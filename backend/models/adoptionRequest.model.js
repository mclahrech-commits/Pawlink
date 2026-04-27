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
    hasGarden: {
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
    rejectionReason: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
);

// Backward-compatible aliases for legacy code paths.
AdoptionRequestSchema.virtual("animal")
  .get(function () {
    return this.pet;
  })
  .set(function (value) {
    this.pet = value;
  });

AdoptionRequestSchema.virtual("requester")
  .get(function () {
    return this.user;
  })
  .set(function (value) {
    this.user = value;
  });

AdoptionRequestSchema.index({ pet: 1, user: 1, status: 1 });

module.exports = mongoose.model("AdoptionRequest", AdoptionRequestSchema);
