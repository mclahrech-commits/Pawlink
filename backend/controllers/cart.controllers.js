const User = require("../models/user.model");
const Product = require("../models/product.model");

// GET cart
const getCart = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).populate(
      "shoppingCart.product",
      "name price image quantity",
    );
    if (!user)
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    res.status(200).json({ success: true, data: user.shoppingCart });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ADD to cart
const addToCart = async (req, res) => {
  try {
    const { productId, quantity = 1 } = req.body;

    const product = await Product.findById(productId);
    if (!product)
      return res
        .status(404)
        .json({ success: false, message: "Product not found" });

    // Check stock
    if (product.quantity <= 0 || quantity > product.quantity){
      return res
        .status(400)
        .json({ success: false, message: "Not enough stock available" });
    }

    const user = await User.findById(req.user.id);
    if (!user)
      return res
        .status(404)
        .json({ success: false, message: "User not found" });

    // If already in cart — update quantity
    const existingItem = user.shoppingCart.find(
      (item) => item.product.toString() === productId,
    );

    if (existingItem) {
  const newTotal = existingItem.quantity + quantity;
  if (newTotal > product.quantity) {          
    return res.status(400).json({
      success: false,
      message: `Insufficient stock for "${product.name}". Only ${product.quantity} available.`,
    });
  }
  existingItem.quantity = newTotal;
} else {
      user.shoppingCart.push({ product: productId, quantity });
    }

    await user.save();
    res
      .status(200)
      .json({
        success: true,
        message: "Product added to cart",
        data: user.shoppingCart,
      });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// UPDATE cart item quantity
const updateCartItem = async (req, res) => {
  try {
    const { quantity } = req.body;
    if (!quantity || quantity < 1) {
      return res
        .status(400)
        .json({ success: false, message: "Quantity must be at least 1" });
    }

    const user = await User.findById(req.user.id);
    if (!user)
      return res
        .status(404)
        .json({ success: false, message: "User not found" });

    const item = user.shoppingCart.find(
      (item) => item.product.toString() === req.params.productId,
    );
    if (!item)
      return res
        .status(404)
        .json({ success: false, message: "Item not in cart" });
     const product = await Product.findById(req.params.productId);
if (quantity > product.quantity) {
  return res.status(400).json({
    success: false,
    message: `Insufficient stock. Only ${product.quantity} available.`,
  });
}
    item.quantity = quantity;
    await user.save();

    res
      .status(200)
      .json({
        success: true,
        message: "Cart updated",
        data: user.shoppingCart,
      });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// REMOVE from cart
const removeFromCart = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user)
      return res
        .status(404)
        .json({ success: false, message: "User not found" });

    const exists = user.shoppingCart.some(
      (item) => item.product.toString() === req.params.productId,
    );
    if (!exists)
      return res
        .status(404)
        .json({ success: false, message: "Item not in cart" });

    user.shoppingCart = user.shoppingCart.filter(
      (item) => item.product.toString() !== req.params.productId,
    );
    await user.save();

    res
      .status(200)
      .json({
        success: true,
        message: "Item removed from cart",
        data: user.shoppingCart,
      });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// CLEAR cart
const clearCart = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user)
      return res
        .status(404)
        .json({ success: false, message: "User not found" });

    user.shoppingCart = [];
    await user.save();

    res.status(200).json({ success: true, message: "Cart cleared" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart,
};
