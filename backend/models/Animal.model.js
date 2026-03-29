const mongoose = require("mongoose");

const animalSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    species: {
      type: String,
      required: true,
    },
    breed: {
      type: String,
      default: "",
    },
    gender: {
      type: String,
      enum: ["male", "female", "Male", "Female", "unknown"],
      default: "unknown",
    },
    age: {
      type: Number,
      required: true,
      min: 0,
    },
    healthStatus: {
      type: String,
      enum: ["healthy", "sick", "under_treatment", "unknown"],
      default: "unknown",
    },
    healthNotes: {
      type: String,
      default: "",
    },
    adoptionStatus: {
      type: String,
      enum: ["available", "pending", "adopted"],
      default: "available",
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    approvedByVet: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    description: {
      type: String,
      default: "",
    },
    image: {
      type: [String],
      default: [],
    },
    listingStatus: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
    // Optional: reason when admin rejects
    rejectionReason: {
      type: String,
      default: null,
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Animal", animalSchema);
