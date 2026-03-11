const User = require("./user.model");
const mongoose = require("mongoose");

const petShopSchema = new mongoose.Schema({
  shopName: {
    type: String,
    required: [true, "Shop name is required"],
    trim: true,
  },
  address: {
    type: String,
    required: [true, "Shop address is required"],
    trim: true,
  },
  licenseNumber: {
    type: String,
    required: [true, "License number is required"],
    unique: true,
    trim: true,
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
  products: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
    },
  ],
});

petShopSchema.methods.approveAdoptionRequest = function () {};
petShopSchema.methods.rejectAdoptionRequest = function () {};
petShopSchema.methods.publishListing = function () {};
petShopSchema.methods.manageListings = function () {};
petShopSchema.methods.addProduct = function () {};

const PetShop = User.discriminator("petshop", petShopSchema);

module.exports = PetShop;
