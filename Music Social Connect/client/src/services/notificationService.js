import api from "./api.js";

const notificationService = {
  async getAll() {
    const { data } = await api.get("/notifications");
    return data;
  },
  async getUnreadCount() {
    const { data } = await api.get("/notifications/unread-count");
    return data;
  },
  async markRead(id) {
    const { data } = await api.put(`/notifications/${id}/read`);
    return data;
  },
  async markAllRead() {
    const { data } = await api.put("/notifications/read-all");
    return data;
  },
};

export default notificationService;
