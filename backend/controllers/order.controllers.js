const Order = require("../models/order.model");
const Product = require("../models/product.model");
const RegisteredUser = require("../models/RegisteredUser.model");

// GET my orders — regular user
const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user.id }).populate(
      "products.product",
      "name price image",
    );
    res.status(200).json({ success: true, data: orders });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET single order
const getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate(
      "products.product",
      "name price image",
    );
    if (!order)
      return res
        .status(404)
        .json({ success: false, message: "Order not found" });

    // Only the order owner or admin can view it
    if (order.user.toString() !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({ success: false, message: "Forbidden" });
    }

    res.status(200).json({ success: true, data: order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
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

    // Build order products from cart
    const orderProducts = user.shoppingCart.map((item) => ({
      product: item.product._id,
      quantity: item.quantity,
      unitPrice: item.product.price, // snapshot price at time of order
    }));

    const order = await Order.create({
      user: req.user.id,
      products: orderProducts,
      shippingAddress,
    });

    // Clear the cart after order is placed
    user.shoppingCart = [];
    await user.save();

    res.status(201).json({ success: true, data: order });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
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
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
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

    if (order.user.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: "Forbidden" });
    }

    if (order.status !== "pending") {
      return res
        .status(400)
        .json({
          success: false,
          message: "Only pending orders can be cancelled",
        });
    }

    order.status = "cancelled";
    await order.save();

    res
      .status(200)
      .json({ success: true, message: "Order cancelled", data: order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getMyOrders,
  getOrderById,
  createOrder,
  updateOrderStatus,
  cancelOrder,
};
