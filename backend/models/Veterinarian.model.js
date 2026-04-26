const User = require("./user.model");
const mongoose = require("mongoose");

const appointmentSchema = new mongoose.Schema(
  {
    animal: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Animal",
      default: null,
    },
    date: {
      type: Date,
      required: true,
    },
    duration: {
      type: Number,
      default: 30, // minutes
    },

    notes: {
      type: String,
      default: "",
    },

    reason: {
      type: String,
      default: "",
    },

    phone: {
      type: String,
      default: "",
    },

    status: {
      type: String,
      enum: ["pending", "accepted", "cancelled", "declined"],
      default: "pending",
    },
    type: {
      type: String,
      enum: ["regular", "vaccine", "operation", "checkup","emergency"],
      required: true,
    },
    bookedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    cancelledBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    cancellationReason: {
      type: String,
      default: "",
    },
  },
  { timestamps: true },
);

const veterinarianSchema = new mongoose.Schema({
  licenseNumber: {
    type: String,
    trim: true,
    default: undefined,
  },
  verified: {
    type: Boolean,
    default: false,
  },
  verificationStatus: {
    type: String,
    enum: ["pending", "approved", "rejected"],
    default: "pending",
  },
  rejectionReason: {
    type: String,
    default: null,
  },
  specialty: {
    type: String,
    default: "",
  },

  telegram: {
    type: String,
    default: "",
  },

  phone: {
    type: String,
    default: "",
  },
  address: {
    type: String,
    default: null,
  },

  availability: {
    type: Map,
    of: String,
    default: {},
  },

  // ── Verification Documents ──────────────────────────────────────────────────
  licenseCertificate: {
    type: String,
    default: "",
  },
  identificationDocument: {
    type: String,
    default: "",
  },
  proofOfAddress: {
    type: String,
    default: "",
  },
  qualificationCertificate: {
    type: String,
    default: "",
  },

  // ── Stats ──────────────────────────────────────────────────────────────────
  rating: {
    type: Number,
    default: 0,
  },
  totalReviews: {
    type: Number,
    default: 0,
  },
  totalPatients: {
    type: Number,
    default: 0,
  },

  appointments: {
    type: [appointmentSchema],
    default: [],
  },

  healthApprovedAnimals: {
    type: [mongoose.Schema.Types.ObjectId],
    ref: "Animal",
    default: [],
  },
});

// Add this method AFTER schema
veterinarianSchema.methods.updateRating = async function () {
  const Review = require("./Review.model");

  const stats = await Review.aggregate([
    {
      $match: {
        target: this._id,
        targetModel: "Veterinarian",
      },
    },
    {
      $group: {
        _id: "$target",
        avgRating: { $avg: "$rating" },
        total: { $sum: 1 },
      },
    },
  ]);

  if (stats.length > 0) {
    this.rating = stats[0].avgRating;
    this.totalReviews = stats[0].total;
  } else {
    this.rating = 0;
    this.totalReviews = 0;
  }

  await this.save();
};

const Veterinarian = User.discriminator("veterinarian", veterinarianSchema);
module.exports = Veterinarian;
