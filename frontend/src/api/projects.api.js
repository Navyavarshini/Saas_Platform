import api from "./axios";

/* ================= PROJECTS ================= */

// GET all projects
export const getProjects = () => {
  return api.get("/projects");
};

// CREATE project
export const createProject = (data) => {
  return api.post("/projects", data);
};

// GET single project
export const getProjectById = (projectId) => {
  return api.get(`/projects/${projectId}`);
};

// UPDATE project
export const updateProject = (projectId, data) => {
  return api.patch(`/projects/${projectId}`, data);
};

// DELETE project (soft delete)
export const deleteProject = (projectId) => {
  return api.patch(`/projects/${projectId}/delete`);
};