import api from "./api.js";

const postService = {
  async getFeed(mode = "home") {
    const { data } = await api.get("/posts", { params: { mode } });
    return data;
  },
  async getDiscover() {
    const { data } = await api.get("/posts/discover");
    return data;
  },
  async search(q) {
    const { data } = await api.get("/posts/search", { params: { q } });
    return data;
  },
  async getPost(id) {
    const { data } = await api.get(`/posts/${id}`);
    return data;
  },
  async createPost(payload) {
    const { data } = await api.post("/posts", payload);
    return data;
  },
  async createPostWithImage(file, payload) {
    const form = new FormData();
    if (file) form.append("image", file);
    form.append("content", payload.content || "");
    if (payload.music) form.append("music", JSON.stringify(payload.music));
    if (payload.poll) form.append("poll", JSON.stringify(payload.poll));
    const { data } = await api.post("/posts", form, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return data;
  },
  async deletePost(id) {
    const { data } = await api.delete(`/posts/${id}`);
    return data;
  },
  async like(id) {
    const { data } = await api.post(`/posts/${id}/like`);
    return data;
  },
  async unlike(id) {
    const { data } = await api.delete(`/posts/${id}/like`);
    return data;
  },
  async save(id) {
    const { data } = await api.post(`/posts/${id}/save`);
    return data;
  },
  async unsave(id) {
    const { data } = await api.delete(`/posts/${id}/save`);
    return data;
  },
  async getSaved() {
    const { data } = await api.get("/posts/saved");
    return data;
  },
  async getByHashtag(tag) {
    const { data } = await api.get(`/posts/hashtag/${tag}`);
    return data;
  },
  async vote(id, optionIndex) {
    const { data } = await api.post(`/posts/${id}/vote`, { optionIndex });
    return data;
  },
};

export default postService;
