const User = require("./user.model");
const mongoose = require("mongoose");

const registeredUserSchema = new mongoose.Schema({
  favoritesVets: {
    type: [mongoose.Schema.Types.ObjectId],
    ref: "User",
    default: [],
  },
  favoritesPetShops: {
    type: [mongoose.Schema.Types.ObjectId],
    ref: "User",
    default: [],
  },
  wishlist: [
    {
      product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Product",
      },
    },
  ],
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
});

registeredUserSchema.methods.updateProfile = function () {};
registeredUserSchema.methods.verifyLogin = function () {};
registeredUserSchema.methods.sendAdoptionRequest = function () {};
registeredUserSchema.methods.addFavorites = function () {};
registeredUserSchema.methods.addWishlist = function () {};

const RegisteredUser = User.discriminator("user", registeredUserSchema);

module.exports = RegisteredUser;
