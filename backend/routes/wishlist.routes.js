const express = require("express");
const router = express.Router();
const auth = require("../middlewares/auth.middleware");
const {
  getWishlist,
  addToWishlist,
  addAnimalToWishlist,
  removeFromWishlist,
  removeAnimalFromWishlist,
} = require("../controllers/wishlist.controllers");

// ==================== GET WISHLIST ====================
router.get("/", auth, getWishlist);

// ==================== PRODUCTS ====================
router.post("/product", auth, addToWishlist);
router.delete("/product/:productId", auth, removeFromWishlist);

// ==================== ANIMALS ====================
router.post("/animal", auth, addAnimalToWishlist);
router.delete("/animal/:animalId", auth, removeAnimalFromWishlist);

module.exports = router;