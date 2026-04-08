const express = require("express");
const router = express.Router();
const auth = require("../middlewares/auth.middleware");
const role = require("../middlewares/role.middleware");
const {
  getWishlist,
  addToWishlist,
  removeFromWishlist,
} = require("../controllers/wishlist.controllers");

router.get("/",              auth, getWishlist);
router.post("/",             auth,addToWishlist);
router.delete("/:productId", auth,removeFromWishlist);

module.exports = router;