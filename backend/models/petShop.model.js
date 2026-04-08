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
    default : null,
    trim: true,
  },
  licenseNumber: {
    type: String,
    default: null,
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



const PetShop = User.discriminator("petshop", petShopSchema);

module.exports = PetShop;
