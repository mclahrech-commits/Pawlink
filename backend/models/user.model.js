const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
    },
    password: {
      type: String,
      default: null,
    },
    facebookId: {
      type: String,
      default: null,
      unique: true,
      sparse: true,
    },
    googleId: {
      type: String,
      default: null,
      unique: true,
      sparse: true,
    },
    contact: {
      type: String,
      required: true,
    },
    image: {
      type: [String],
      default: [],
    },
    role: {
      type: String,
      enum: ["user", "admin", "veterinarian", "petshop"],
      default: "user",
    },
  },
  {
    timestamps: true,
    discriminatorKey: "role",
  }
);

userSchema.methods.register = function () {};
userSchema.methods.login = function () {};

const User = mongoose.model("User", userSchema);

module.exports = User;
