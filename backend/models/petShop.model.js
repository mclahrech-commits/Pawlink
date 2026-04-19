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
    default: "",
    trim: true,
  },
  licenseNumber: {
    type: String,
    default: undefined,
    unique: true,
    trim: true,
    sparse: true,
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

  // ── Verification Documents ──────────────────────────────────────────────────
  businessLicense: {
    type: String,
    default: "",
  },
  ownershipProof: {
    type: String,
    default: "",
  },
  businessRegistration: {
    type: String,
    default: "",
  },
  taxIdentificationNumber: {
    type: String,
    default: "",
  },
});

const PetShop = User.discriminator("petshop", petShopSchema);

module.exports = PetShop;
