import api from "./api.js";

const commentService = {
  async getComments(taskId) {
    const { data } = await api.get(`/tasks/${taskId}/comments`);
    return data;
  },
  async createComment(taskId, text) {
    const { data } = await api.post(`/tasks/${taskId}/comments`, { text });
    return data;
  },
  async deleteComment(id) {
    const { data } = await api.delete(`/comments/${id}`);
    return data;
  },
};

export default commentService;
