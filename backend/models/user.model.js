const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      default: null,
      select: false,
    },
    facebookId: {
      type: String,
      unique: true,
      sparse: true,
    },
    googleId: {
      type: String,
      unique: true,
      sparse: true,
    },
    contact: {
      type: String,
      required: false,
      default: "",
      trim: true,
    },
    telegram: {
      type: String,
      default: "",
      trim: true,
    },
    monthlyVisits: {
      type: Number,
      default: 0,
    },

    visitHistory: [
      {
        month: { type: String, required: true }, // Format: "2026-04"
        count: { type: Number, default: 0 },
        lastUpdated: { type: Date, default: Date.now },
      },
    ],
    bio: {
      type: String,
      default: "",
      maxlength: [300, "Bio cannot exceed 300 characters"],
    },
    image: {
      type: String,
      default: "",
    },
    googleImage: {
      type: String,
      default: "",
    },
    facebookImage: {
      type: String,
      default: "",
    },
    role: {
      type: String,
      enum: ["user", "admin", "veterinarian", "petshop"],
      default: "user",
    },
    verified: {
      type: Boolean,
      default: false,
    },
    isBanned: {
      type: Boolean,
      default: false,
    },
    // Favourites — available to all roles
    favoritesAnimals: {
      type: [mongoose.Schema.Types.ObjectId],
      ref: "Animal",
      default: [],
    },
    favoritesPosts: {
      type: [mongoose.Schema.Types.ObjectId],
      ref: "Post",
      default: [],
    },
    warnings: [
      {
        message: { type: String, required: true },
        issuedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        issuedAt: { type: Date, default: Date.now },
      },
    ],

    // Posts — available to all roles
    posts: {
      type: [mongoose.Schema.Types.ObjectId],
      ref: "Post",
      default: [],
    },
    location: {
      type: String,
      default: "",
      trim: true,
    },
    shoppingCart: [
      {
        product: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Product",
        },
        quantity: {
          type: Number,
          default: 1,
          min: 1,
        },
      },
    ],
    wishlist: [
      {
        product: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Product",
        },
        animal: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Animal",
        },
      },
    ],
  },
  {
    timestamps: true,
    discriminatorKey: "role",
  },
);

const User = mongoose.model("User", userSchema);
module.exports = User;
