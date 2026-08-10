import api from "./api.js";

const userService = {
  async getProfile(username) {
    const { data } = await api.get(`/users/${username}`);
    return data;
  },
  async updateProfile(payload) {
    const { data } = await api.put("/users/profile", payload);
    return data;
  },
  async uploadProfileImage(file) {
    const form = new FormData();
    form.append("profileImage", file);
    const { data } = await api.put("/users/profile", form, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return data;
  },
  async follow(userId) {
    const { data } = await api.post(`/users/${userId}/follow`);
    return data;
  },
  async unfollow(userId) {
    const { data } = await api.delete(`/users/${userId}/follow`);
    return data;
  },
  async getPopular() {
    const { data } = await api.get("/users/popular");
    return data;
  },
  async search(q) {
    const { data } = await api.get("/users/search", { params: { q } });
    return data;
  },
};

export default userService;
