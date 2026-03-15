const RegisteredUser = require("../models/RegisteredUser.model");
const Product = require("../models/product.model");

// GET wishlist
const getWishlist = async (req, res) => {
  try {
    const user = await RegisteredUser.findById(req.user.id)
      .populate("wishlist.product", "name price image description category");
    if (!user) return res.status(404).json({ success: false, message: "User not found" });
    res.status(200).json({ success: true, data: user.wishlist });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ADD to wishlist
const addToWishlist = async (req, res) => {
  try {
    const { productId } = req.body;

    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ success: false, message: "Product not found" });

    const user = await RegisteredUser.findById(req.user.id);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    // Check if already in wishlist
    const alreadyInWishlist = user.wishlist.some(
      (item) => item.product.toString() === productId
    );
    if (alreadyInWishlist) {
      return res.status(400).json({ success: false, message: "Product already in wishlist" });
    }

    user.wishlist.push({ product: productId });
    await user.save();

    res.status(200).json({ success: true, message: "Product added to wishlist", data: user.wishlist });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// REMOVE from wishlist
const removeFromWishlist = async (req, res) => {
  try {
    const user = await RegisteredUser.findById(req.user.id);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    const exists = user.wishlist.some(
      (item) => item.product.toString() === req.params.productId
    );
    if (!exists) {
      return res.status(400).json({ success: false, message: "Product not in wishlist" });
    }

    user.wishlist = user.wishlist.filter(
      (item) => item.product.toString() !== req.params.productId
    );
    await user.save();

    res.status(200).json({ success: true, message: "Product removed from wishlist", data: user.wishlist });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getWishlist,
  addToWishlist,
  removeFromWishlist,
};