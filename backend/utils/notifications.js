const Notification = require("../models/Notification.model");

// FIX: removed unused _data, _icon, _link params — type is now actually stored
// Add icon and link back to the signature when your Notification model supports them
const createNotification = async (userId, type, title, message) => {
  try {
    if (!userId || !title || !message) {
      return null;
    }

    const notification = await Notification.create({
      user: userId,
      type,
      title,
      message,
    });

    return notification;
  } catch (error) {
    console.error("Create notification error:", error);
    return null;
  }
};

const getUnreadCount = async (userId) => {
  return await Notification.countDocuments({ user: userId, isRead: false });
};

const markAsRead = async (notificationId, userId) => {
  return await Notification.findOneAndUpdate(
    { _id: notificationId, user: userId },
    { isRead: true, readAt: new Date() },
    { new: true },
  );
};

const markAllAsRead = async (userId) => {
  return await Notification.updateMany(
    { user: userId, isRead: false },
    { isRead: true, readAt: new Date() },
  );
};

const deleteNotification = async (notificationId, userId) => {
  return await Notification.findOneAndDelete({
    _id: notificationId,
    user: userId,
  });
};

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
