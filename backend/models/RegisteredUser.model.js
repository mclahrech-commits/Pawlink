const User = require("./user.model");
const mongoose = require("mongoose");

const registeredUserSchema = new mongoose.Schema({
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
  posts: {
    type: [mongoose.Schema.Types.ObjectId],
    ref: "Post",
    default: [],
  },
});

registeredUserSchema.methods.updateProfile = function () {};
registeredUserSchema.methods.verifyLogin = function () {};
registeredUserSchema.methods.sendAdoptionRequest = function () {};
registeredUserSchema.methods.addFavorites = function () {};
registeredUserSchema.methods.addWishlist = function () {};

const RegisteredUser = User.discriminator("user", registeredUserSchema);

module.exports = RegisteredUser;
