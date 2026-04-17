const express = require("express");
const router = express.Router();
const {
  getNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  deleteAllNotifications,
} = require("../controllers/notification.controllers");

const auth = require("../middlewares/auth.middleware");


router.get("/",auth, getNotifications);
router.get("/unread-count", auth, getUnreadCount);

router.patch("/read-all", auth, markAllAsRead);
router.patch("/:id/read", auth, markAsRead);

router.delete("/", auth, deleteAllNotifications);
router.delete("/:id", auth, deleteNotification);

module.exports = router;