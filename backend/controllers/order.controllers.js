const Order = require("../models/order.model");
const Product = require("../models/product.model");
const User = require("../models/user.model");
const { createNotification } = require("../utils/notifications");

// GET all orders — admin only
const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("user", "name email")
      .populate("products.product", "name price images image")
      .sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: orders });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET my orders — regular user
const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user.id })
      .populate("products.product", "name price images image")
      .sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: orders });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
const getShopOrders = async (req, res) => {
  try {
    const userId = req.user.id;

    const orders = await Order.find()
      .populate({
        path: "products.product",
        select: "name price images owner",
      })
      .populate("user", "name email")
      .sort({ createdAt: -1 });

    const shopOrders = orders.filter(order => {
      return order.products.some(item => {
        const product = item.product;
        return product && product.owner && product.owner.toString() === userId;
      });
    });

    const formattedOrders = shopOrders.map(order => {
      const shopProducts = order.products.filter(item =>
        item.product && item.product.owner &&
        item.product.owner.toString() === userId
      );

      return {
        _id: order._id,
        user: order.user,
        status: order.status,
        shippingAddress: order.shippingAddress,
        createdAt: order.createdAt,
        updatedAt: order.updatedAt,
        products: shopProducts.map(item => ({
          product: {
            _id: item.product._id,
            name: item.product.name,
            price: item.product.price,
            image: item.product.images?.[0] || "",
          },
          quantity: item.quantity,
          unitPrice: item.unitPrice,
        })),
      };
    });

    res.status(200).json({ success: true, data: formattedOrders });
  } catch (err) {
    console.error("getShopOrders error:", err);
    res.status(500).json({ success: false, message: err.message });
  }
};
// GET single order
const getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate("user", "name email")
      .populate("products.product", "name price images image")
      .populate("cancelledBy", "name shopName role");
    if (!order)
      return res
        .status(404)
        .json({ success: false, message: "Order not found" });

    // Only owner or admin can view
    if (
      order.user._id.toString() !== req.user.id &&
      req.user.role !== "admin" &&
      req.user.role !== "petshop"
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
    const user = await User.findById(req.user.id).populate(
      "shoppingCart.product",
    );
    if (!user)
      return res
        .status(404)
        .json({ success: false, message: "User not found" });

    if (!user.shoppingCart?.length) {
      return res
        .status(400)
        .json({ success: false, message: "Your cart is empty" });
    }


    // Validate stock and build order products
    const orderProducts = [];
    const ownerSummary = new Map();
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

      if (product.owner) {
        const ownerKey = product.owner.toString();
        ownerSummary.set(ownerKey, {
          ownerId: product.owner,
          count: (ownerSummary.get(ownerKey)?.count || 0) + item.quantity,
          lastProductName: product.name,
        });
      }

      // Reduce stock
      product.quantity -= item.quantity;
      await product.save();
    }

    const order = await Order.create({
      user: req.user.id,
      products: orderProducts,
      shippingAddress,
    });

    for (const summary of ownerSummary.values()) {
      await createNotification(
        summary.ownerId,
        "order",
        "Product Ordered",
        `You received a new order (${summary.count} item${summary.count > 1 ? "s" : ""}). Latest: ${summary.lastProductName}.`,
      );
    }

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
    const ownerSummary = new Map();
    for (const item of order.products) {
      const product = await Product.findById(item.product);
      if (product) {
        product.quantity += item.quantity;
        await product.save();

        if (product.owner) {
          const ownerKey = product.owner.toString();
          ownerSummary.set(ownerKey, {
            ownerId: product.owner,
            count: (ownerSummary.get(ownerKey)?.count || 0) + item.quantity,
            lastProductName: product.name,
          });
        }
      }
    }

    order.status = "cancelled";
    await order.save();

    for (const summary of ownerSummary.values()) {
      await createNotification(
        summary.ownerId,
        "order",
        "Order Cancelled",
        `An order was cancelled (${summary.count} item${summary.count > 1 ? "s" : ""}). Latest: ${summary.lastProductName}.`,
      );
    }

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

    await createNotification(
      order.user,
      "order",
      "Order Status Updated",
      `Your order status has been updated to "${status}".`
    );

    res.status(200).json({ success: true, data: order });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
// ACCEPT order (for pet shop owners)
const acceptOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const order = await Order.findById(id)
      .populate({
        path: "products.product",
        select: "owner",
      });

    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }

    // Verify this shop owns at least one product in the order
    const hasShopProduct = order.products.some(item =>
      item.product && item.product.owner &&
      item.product.owner.toString() === userId
    );

    if (!hasShopProduct) {
      return res.status(403).json({ success: false, message: "Not authorized to accept this order" });
    }

    // Update status to shipped (or keep pending if you prefer)
    order.status = "shipped";
    await order.save();
    await createNotification(
      order.user,
      "order",
      "Order Accepted",
      `Your order ${order._id} has been accepted and marked as shipped.`
    );

    res.status(200).json({
      success: true,
      message: "Order accepted and marked as shipped",
      data: order
    });
  } catch (err) {
    console.error("acceptOrder error:", err);
    res.status(500).json({ success: false, message: err.message });
  }
};

// DECLINE order (for pet shop owners)
const declineOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const { reason } = req.body;
    if (!reason || !reason.trim()) {
      return res.status(400).json({ success: false, message: "A reason is required to decline an order" });
    }

    const order = await Order.findById(id)
      .populate({
        path: "products.product",
        select: "owner name",
      });

    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }

    // Verify this shop owns at least one product in the order
    const hasShopProduct = order.products.some(item =>
      item.product && item.product.owner &&
      item.product.owner.toString() === userId
    );

    if (!hasShopProduct) {
      return res.status(403).json({ success: false, message: "Not authorized to decline this order" });
    }

    // Restore stock for this shop's products only
    for (const item of order.products) {
      if (item.product && item.product.owner &&
        item.product.owner.toString() === userId) {
        const product = await Product.findById(item.product._id);
        if (product) {
          product.quantity += item.quantity;
          await product.save();
        }
      }
    }

    // Mark as cancelled
    order.status = "cancelled";
    order.cancellationReason = reason || "Declined by shop owner";
    order.cancelledBy = userId;
    await order.save();
    await createNotification(
      order.user,
      "order",
      "Order Declined",
      `Your order ${order._id} has been declined.`
    );

    res.status(200).json({
      success: true,
      message: "Order declined and stock restored",
      data: order
    });
  } catch (err) {
    console.error("declineOrder error:", err);
    res.status(500).json({ success: false, message: err.message });
  }
};
module.exports = {
  getAllOrders,
  getMyOrders,
  getShopOrders,
  getOrderById,
  createOrder,
  cancelOrder,
  updateOrderStatus,
  acceptOrder,
  declineOrder,
};
