const express = require("express");
const router = express.Router();
const auth = require("../middlewares/auth.middleware");
const {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart,
} = require("../controllers/cart.controllers");

router.get("/",              auth, getCart);
router.post("/",             auth, addToCart);
router.put("/:productId",    auth, updateCartItem);
router.delete("/:productId", auth, removeFromCart);
router.delete("/",           auth, clearCart);

module.exports = router;
