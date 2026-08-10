import api from "./api.js";

const commentService = {
  async getComments(postId) {
    const { data } = await api.get(`/posts/${postId}/comments`);
    return data;
  },
  async addComment(postId, content) {
    const { data } = await api.post(`/posts/${postId}/comments`, { content });
    return data;
  },
  async deleteComment(id) {
    const { data } = await api.delete(`/comments/${id}`);
    return data;
  },
};

export default commentService;
