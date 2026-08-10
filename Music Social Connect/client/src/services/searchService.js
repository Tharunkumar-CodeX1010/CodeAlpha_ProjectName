import api from "./api.js";

const searchService = {
  async search(q) {
    const { data } = await api.get("/search", { params: { q } });
    return data;
  },
};

export default searchService;
