const Notification = require("../models/Notification.model");

// Create notification
const createNotification = async (userId, type, title, message, data = {}, icon = "", link = "") => {
  try {
    const notification = await Notification.create({
      user: userId,
      type,
      title,
      message,
      data,
      icon,
      link,
    });


    return notification;
  } catch (error) {
    console.error("Create notification error:", error);
    return null;
  }
};

// Get unread count
const getUnreadCount = async (userId) => {
  return await Notification.countDocuments({ user: userId, isRead: false });
};

// Mark as read
const markAsRead = async (notificationId, userId) => {
  return await Notification.findOneAndUpdate(
    { _id: notificationId, user: userId },
    { isRead: true, readAt: new Date() },
    { new: true }
  );
};

// Mark all as read
const markAllAsRead = async (userId) => {
  return await Notification.updateMany(
    { user: userId, isRead: false },
    { isRead: true, readAt: new Date() }
  );
};

// Delete notification
const deleteNotification = async (notificationId, userId) => {
  return await Notification.findOneAndDelete({ _id: notificationId, user: userId });
};

// Delete all notifications
const deleteAllNotifications = async (userId) => {
  return await Notification.deleteMany({ user: userId });
};

module.exports = {
  createNotification,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  deleteAllNotifications,
};