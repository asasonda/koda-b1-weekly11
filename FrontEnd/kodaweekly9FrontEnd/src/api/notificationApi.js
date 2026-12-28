
import request from "./api";

const notificationApi = {
  getMyNotifications: async (page = 0, size = 20) => {
    const response = await request(
      `/api/v1/notifications?page=${page}&size=${size}`
    );
    return response.json();
  },

  getUnreadCount: async () => {
    const response = await request("/api/v1/notifications/unread-count");
    return response.json();
  },

  markAsRead: async (notificationId) => {
    return request(`/api/v1/notifications/${notificationId}/read`, {
      method: "PATCH",
    });
  },

  markAllAsRead: async () => {
    return request("/api/v1/notifications/read-all", {
      method: "PATCH",
    });
  },
};

export default notificationApi;
