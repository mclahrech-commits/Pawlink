const mongoose = require("mongoose");

const PetSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 50,
    },

    ageWeeks: {
      type: Number,
      required: true,
      min: 0,
    },

    breed: {
      type: String,
      required: true,
      trim: true,
    },

    species: {
      type: String,
      required: true,
      enum: ["Dog", "Cat", "Bird", "Rabbit", "Hamster", "Rodent", "Other"],
    },

    gender: {
      type: String,
      required: true,
      enum: ["Male", "Female"],
    },

    location: {
      type: String,
      required: true,
      trim: true,
    },

    image: {
      type: String,
      default: "/placeholder.jpg",
    },

    traits: {
      type: [String],
      default: [],
    },

    status: {
      type: String,
      enum: ["Available", "Pending", "Adopted"],
      default: "Available",
    },

    description: {
      type: String,
      default: "",
      maxlength: 1000,
    },

    healthInfo: {
      type: String,
      default: "",
    },

    vaccinated: {
      type: Boolean,
      default: false,
    },

    neutered: {
      type: Boolean,
      default: false,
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

    isPublished: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

//Virtual for formatted age
PetSchema.virtual("formattedAge").get(function () {
  const weeks = this.ageWeeks;
  if (weeks < 4) return `${Math.round(weeks * 7)} days`;
  if (weeks < 52) return `${Math.round(weeks / 4.33)} months`;
  const years = weeks / 52;
  return years % 1 === 0 ? `${years} year${years > 1 ? "s" : ""}` : `${years.toFixed(1)} years`;
});


module.exports = mongoose.model("Animal", PetSchema);
