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

router.get("/", auth, role("user", "veterinarian"), getCart);
router.post("/", auth, role("user", "veterinarian"), addToCart);
router.put("/:productId", auth, role("user", "veterinarian"), updateCartItem);
router.delete(
  "/:productId",
  auth,
  role("user", "veterinarian"),
  removeFromCart,
);
router.delete("/", auth, role("user", "veterinarian"), clearCart);

module.exports = router;
