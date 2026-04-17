const express = require("express");
const router = express.Router();
const orderController = require("../controllers/order.controllers");
const auth = require("../middlewares/auth.middleware");
const role = require("../middlewares/role.middleware");

// SPECIFIC ROUTES FIRST (correct order)
router.get("/shop-orders", auth, orderController.getShopOrders);
router.get("/my-orders", auth, orderController.getMyOrders);

// NEW: Accept and Decline routes - MUST be before /:id
router.put("/:id/accept", auth, orderController.acceptOrder);
router.put("/:id/decline", auth, orderController.declineOrder);

// PARAMETER ROUTES LAST
router.get("/:id", auth, orderController.getOrderById);  // ← This was catching /accept and /decline!
router.post("/", auth, orderController.createOrder);
router.put("/:id/status", auth, role("admin"), orderController.updateOrderStatus);
router.put("/:id/cancel", auth, orderController.cancelOrder);

module.exports = router;