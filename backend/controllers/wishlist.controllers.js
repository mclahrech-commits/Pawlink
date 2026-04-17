const User = require("../models/user.model");
const Product = require("../models/product.model");
const Animal = require("../models/Animal.model"); 

// GET wishlist
const getWishlist = async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
      .populate("wishlist.product", "name price images image description category")
      .populate("wishlist.animal", "name image species breed ageWeeks location gender adoptionStatus");

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }
    const wishlist = [];
    
    for (const item of user.wishlist) {
      if (item.product) {
        wishlist.push({
          type: "product",
          ...item.product.toObject(),
          addedAt: item.addedAt,
        });
      } else if (item.animal) {
        wishlist.push({
          type: "animal",
          ...item.animal.toObject(),
          addedAt: item.addedAt,
        });
      }
    }

    res.status(200).json({
      success: true,
      count: wishlist.length,
      data: wishlist,
    });
  } catch (error) {
    console.error("Get wishlist error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// ==================== ADD PRODUCT TO WISHLIST ====================
const addToWishlist = async (req, res) => {
  try {
    const { productId } = req.body;

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    // test if already in wishlist
    const alreadyInWishlist = user.wishlist.some(
      (item) => item.product && item.product.toString() === productId
    );
    if (alreadyInWishlist) {
      return res.status(200).json({
        success: true,
        message: "Product already in wishlist",
        data: user.wishlist,
      });
    }

    user.wishlist.push({ product: productId });
    await user.save();

    res.status(200).json({
      success: true,
      message: "Product added to wishlist",
      data: user.wishlist,
    });
  } catch (error) {
    console.error("Add product error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// ==================== ADD ANIMAL TO WISHLIST ====================
const addAnimalToWishlist = async (req, res) => {
  try {
    const { animalId } = req.body;

    const animal = await Animal.findById(animalId);
    if (!animal) {
      return res.status(404).json({ success: false, message: "Animal not found" });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    // test if already in wishlist
    const alreadyInWishlist = user.wishlist.some(
      (item) => item.animal && item.animal.toString() === animalId
    );
    if (alreadyInWishlist) {
      return res.status(200).json({
        success: true,
        message: "Animal already in wishlist",
        data: user.wishlist,
      });
    }

    user.wishlist.push({ animal: animalId });
    await user.save();

    res.status(200).json({
      success: true,
      message: "Animal added to wishlist",
      data: user.wishlist,
    });
  } catch (error) {
    console.error("Add animal error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// ==================== REMOVE PRODUCT FROM WISHLIST ====================
const removeFromWishlist = async (req, res) => {
  try {
    const { productId } = req.params;

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    const exists = user.wishlist.some(
      (item) => item.product && item.product.toString() === productId
    );
    if (!exists) {
      return res.status(200).json({
        success: true,
        message: "Product not in wishlist",
        data: user.wishlist,
      });
    }

    user.wishlist = user.wishlist.filter(
      (item) => !(item.product && item.product.toString() === productId)
    );
    await user.save();

    res.status(200).json({
      success: true,
      message: "Product removed from wishlist",
      data: user.wishlist,
    });
  } catch (error) {
    console.error("Remove product error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// ==================== REMOVE ANIMAL FROM WISHLIST ====================
const removeAnimalFromWishlist = async (req, res) => {
  try {
    const { animalId } = req.params;

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    const exists = user.wishlist.some(
      (item) => item.animal && item.animal.toString() === animalId
    );
    if (!exists) {
      return res.status(200).json({
        success: true,
        message: "Animal not in wishlist",
        data: user.wishlist,
      });
    }

    user.wishlist = user.wishlist.filter(
      (item) => !(item.animal && item.animal.toString() === animalId)
    );
    await user.save();

    res.status(200).json({
      success: true,
      message: "Animal removed from wishlist",
      data: user.wishlist,
    });
  } catch (error) {
    console.error("Remove animal error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getWishlist,
  addToWishlist,
  addAnimalToWishlist,
  removeFromWishlist,
  removeAnimalFromWishlist,
};