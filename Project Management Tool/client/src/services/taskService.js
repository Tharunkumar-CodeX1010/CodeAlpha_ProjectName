import api from "./api.js";

const taskService = {
  async getTasks(projectId) {
    const { data } = await api.get(`/projects/${projectId}/tasks`);
    return data;
  },
  async createTask(projectId, payload) {
    const { data } = await api.post(`/projects/${projectId}/tasks`, payload);
    return data;
  },
  async updateTask(id, payload) {
    const { data } = await api.put(`/tasks/${id}`, payload);
    return data;
  },
  async deleteTask(id) {
    const { data } = await api.delete(`/tasks/${id}`);
    return data;
  },
  async getMyTasks() {
    const { data } = await api.get("/tasks/assigned/me");
    return data;
  },
  async getDashboard() {
    const { data } = await api.get("/dashboard");
    return data;
  },
};

export default taskService;
