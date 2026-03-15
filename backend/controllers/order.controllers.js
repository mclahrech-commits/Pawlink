const Order = require("../models/order.model");
const Product = require("../models/product.model");
const RegisteredUser = require("../models/RegisteredUser.model");

// GET all orders — admin only
const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("user", "name email")
      .populate("products.product", "name price image");
    res.status(200).json({ success: true, data: orders });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET my orders — regular user
const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user.id }).populate(
      "products.product",
      "name price image",
    );
    res.status(200).json({ success: true, data: orders });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET single order
const getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate("user", "name email")
      .populate("products.product", "name price image");
    if (!order)
      return res
        .status(404)
        .json({ success: false, message: "Order not found" });

    // Only owner or admin can view
    if (
      order.user._id.toString() !== req.user.id &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({ success: false, message: "Forbidden" });
    }

    res.status(200).json({ success: true, data: order });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// CREATE order from cart
const createOrder = async (req, res) => {
  try {
    const { shippingAddress } = req.body;
    if (!shippingAddress) {
      return res
        .status(400)
        .json({ success: false, message: "Shipping address is required" });
    }

    // Get user's cart
    const user = await RegisteredUser.findById(req.user.id).populate(
      "shoppingCart.product",
    );
    if (!user)
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    if (user.shoppingCart.length === 0) {
      return res
        .status(400)
        .json({ success: false, message: "Your cart is empty" });
    }

    // Validate stock and build order products
    const orderProducts = [];
    for (const item of user.shoppingCart) {
      const product = await Product.findById(item.product._id);
      if (!product) {
        return res
          .status(404)
          .json({
            success: false,
            message: `Product ${item.product.name} not found`,
          });
      }
      if (product.quantity < item.quantity) {
        return res
          .status(400)
          .json({
            success: false,
            message: `Not enough stock for ${product.name}`,
          });
      }

      orderProducts.push({
        product: product._id,
        quantity: item.quantity,
        unitPrice: product.price, // snapshot price at time of order
      });

      // Reduce stock
      product.quantity -= item.quantity;
      await product.save();
    }

    const order = await Order.create({
      user: req.user.id,
      products: orderProducts,
      shippingAddress,
    });

    // Clear cart after order placed
    user.shoppingCart = [];
    await user.save();

    res.status(201).json({ success: true, data: order });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// CANCEL order — owner only, only if pending
const cancelOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order)
      return res
        .status(404)
        .json({ success: false, message: "Order not found" });

    const isOwner = order.user.toString() === req.user.id;
    const isAdmin = req.user.role === "admin";
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ success: false, message: "Forbidden" });
    }

    if (order.status === "delivered") {
      return res
        .status(400)
        .json({ success: false, message: "Cannot cancel a delivered order" });
    }
    if (order.status === "cancelled") {
      return res
        .status(400)
        .json({ success: false, message: "Order already cancelled" });
    }

    // Restore stock
    for (const item of order.products) {
      const product = await Product.findById(item.product);
      if (product) {
        product.quantity += item.quantity;
        await product.save();
      }
    }

    order.status = "cancelled";
    await order.save();
    res
      .status(200)
      .json({ success: true, message: "Order cancelled", data: order });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// UPDATE order status — admin only
const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const allowed = ["pending", "shipped", "delivered", "cancelled"];
    if (!allowed.includes(status)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid status" });
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true },
    );
    if (!order)
      return res
        .status(404)
        .json({ success: false, message: "Order not found" });
    res.status(200).json({ success: true, data: order });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = {
  getAllOrders,
  getMyOrders,
  getOrderById,
  createOrder,
  cancelOrder,
  updateOrderStatus,
};
