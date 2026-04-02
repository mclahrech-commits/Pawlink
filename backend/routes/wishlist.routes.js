const express = require("express");
const router = express.Router();
const auth = require("../middlewares/auth.middleware");
const role = require("../middlewares/role.middleware");
const {
  getWishlist,
  addToWishlist,
  removeFromWishlist,
} = require("../controllers/wishlist.controllers");

router.get("/",              auth, role("user"), getWishlist);
router.post("/",             auth, role("user"), addToWishlist);
router.delete("/:productId", auth, role("user"), removeFromWishlist);

module.exports = router;