const express = require("express");
const router = express.Router();
const orderController = require("../controllers/order.controllers");
const auth = require("../middlewares/auth.middleware");
const role = require("../middlewares/role.middleware");

router.get(
  "/my-orders",
  auth,
  role("user", "veterinarian"),
  orderController.getMyOrders,
);
router.get("/:id", auth, orderController.getOrderById);
router.post(
  "/",
  auth,
  role("user", "veterinarian"),
  orderController.createOrder,
);
router.put(
  "/:id/status",
  auth,
  role("admin"),
  orderController.updateOrderStatus,
);
router.put("/:id/cancel", auth, role("user"), orderController.cancelOrder);

module.exports = router;
