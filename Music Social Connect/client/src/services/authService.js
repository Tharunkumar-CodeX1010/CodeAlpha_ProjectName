import api from "./api.js";

const authService = {
  async register(data) {
    const { data: res } = await api.post("/auth/register", data);
    return res;
  },
  async login(data) {
    const { data: res } = await api.post("/auth/login", data);
    return res;
  },
  async getMe() {
    const { data } = await api.get("/auth/me");
    return data;
  },
};

export default authService;
