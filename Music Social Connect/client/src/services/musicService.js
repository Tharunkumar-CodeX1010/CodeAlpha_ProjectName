import api from "./api.js";

const musicService = {
  async getAll() {
    const { data } = await api.get("/music");
    return data;
  },
  async getByGenre(genre) {
    const { data } = await api.get("/music", { params: { genre } });
    return data;
  },
  async getTrending() {
    const { data } = await api.get("/music/trending");
    return data;
  },
  async search(q) {
    const { data } = await api.get("/music/search", { params: { q } });
    return data;
  },
  async getTrendingHashtags() {
    const { data } = await api.get("/music/trending/hashtags");
    return data;
  },
};

export default musicService;
