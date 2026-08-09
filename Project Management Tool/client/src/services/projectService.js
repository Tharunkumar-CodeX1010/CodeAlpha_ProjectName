import api from "./api.js";

const projectService = {
  async getProjects() {
    const { data } = await api.get("/projects");
    return data;
  },
  async getProject(id) {
    const { data } = await api.get(`/projects/${id}`);
    return data;
  },
  async createProject({ name, description }) {
    const { data } = await api.post("/projects", { name, description });
    return data;
  },
  async deleteProject(id) {
    const { data } = await api.delete(`/projects/${id}`);
    return data;
  },
  async addMember(projectId, userId) {
    const { data } = await api.put(`/projects/${projectId}/members`, { userId });
    return data;
  },
  async removeMember(projectId, userId) {
    const { data } = await api.delete(`/projects/${projectId}/members/${userId}`);
    return data;
  },
  async getUsers() {
    const { data } = await api.get("/projects/users");
    return data;
  },
};

export default projectService;
