// backend API URLs
const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:3000/api";

// Get all notifications
export const getNotifications = async (
  token,
  page = 1,
  limit = 20,
  unreadOnly = false,
) => {
  try {
    const response = await fetch(
      `${API_BASE_URL}/notifications?page=${page}&limit=${limit}&unreadOnly=${unreadOnly}`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      },
    );

    if (!response.ok) {
      throw new Error(`Failed to fetch notifications: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error("Error fetching notifications:", error);
    throw error;
  }
};

// Get unread notification count
export const getUnreadCount = async (token) => {
  try {
    const response = await fetch(`${API_BASE_URL}/notifications/unread-count`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch unread count: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error("Error fetching unread count:", error);
    throw error;
  }
};

// Mark notification as read
export const markNotificationAsRead = async (token, notificationId) => {
  try {
    const response = await fetch(
      `${API_BASE_URL}/notifications/${notificationId}/read`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      },
    );

    if (!response.ok) {
      throw new Error(
        `Failed to mark notification as read: ${response.status}`,
      );
    }

    return await response.json();
  } catch (error) {
    console.error("Error marking notification as read:", error);
    throw error;
  }
};

// Mark all notifications as read
export const markAllNotificationsAsRead = async (token) => {
  try {
    const response = await fetch(`${API_BASE_URL}/notifications/read-all`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      throw new Error(
        `Failed to mark all notifications as read: ${response.status}`,
      );
    }

    return await response.json();
  } catch (error) {
    console.error("Error marking all notifications as read:", error);
    throw error;
  }
};

// Delete notification
export const deleteNotification = async (token, notificationId) => {
  try {
    const response = await fetch(
      `${API_BASE_URL}/notifications/${notificationId}`,
      {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      },
    );

    if (!response.ok) {
      throw new Error(`Failed to delete notification: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error("Error deleting notification:", error);
    throw error;
  }
};

// Delete all notifications
export const deleteAllNotifications = async (token) => {
  try {
    const response = await fetch(`${API_BASE_URL}/notifications`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to delete all notifications: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error("Error deleting all notifications:", error);
    throw error;
  }
};
