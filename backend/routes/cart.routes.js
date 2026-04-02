const express = require("express");
const router = express.Router();
const auth = require("../middlewares/auth.middleware");
const role = require("../middlewares/role.middleware");
const {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart,
} = require("../controllers/cart.controllers");

router.get("/",              auth, role("user"), getCart);
router.post("/",             auth, role("user"), addToCart);
router.put("/:productId",    auth, role("user"), updateCartItem);
router.delete("/:productId", auth, role("user"), removeFromCart);
router.delete("/",           auth, role("user"), clearCart);

module.exports = router;