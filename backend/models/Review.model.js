const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema(
  {
    reviewer: {
      // the user who wrote the review
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    target: {
      // the vet or petshop being reviewed
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      refPath: "targetModel",
      index: true,
    },

    targetModel: {
      // tells Mongoose which collection to look in for populate()
      type: String,
      enum: ["Veterinarian", "PetShop","Product", "Site"],
      required: true,
    },

    rating: {
      type: Number,
      required: true,
      min: [1, "Rating must be at least 1"],
      max: [5, "Rating cannot exceed 5"],
    },

    comment: {
      type: String,
      required: true,
      trim: true,
      maxlength: [500, "Review cannot exceed 500 characters"],
    },
  },
  { timestamps: true },
);

// Prevents the same user from reviewing the same vet/petshop twice
reviewSchema.index(
  { reviewer: 1, target: 1, targetModel: 1 },
  { unique: true },
);

reviewSchema.post("save", async function (doc) {
  try {
    if (doc.targetModel === "Veterinarian") {
      const Veterinarian = require("./Veterinarian.model");
      const vet = await Veterinarian.findById(doc.target);
      if (vet && vet.updateRating) {
        await vet.updateRating();
      }
    }
  } catch (error) {
    console.error("Error updating rating after review save:", error);
  }
});

reviewSchema.post("findOneAndDelete", async function (doc) {
  if (doc) {
    try {
      if (doc.targetModel === "Veterinarian") {
        const Veterinarian = require("./Veterinarian.model");
        const vet = await Veterinarian.findById(doc.target);
        if (vet && vet.updateRating) {
          await vet.updateRating();
        }
      }
    } catch (error) {
      console.error("Error updating rating after review delete:", error);
    }
  }
});

module.exports = mongoose.model("Review", reviewSchema);
