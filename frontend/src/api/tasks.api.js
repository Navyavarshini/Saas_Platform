import api from "./axios";

/* ================= PROJECT TASKS ================= */

// ✅ LIST TASKS FOR A PROJECT
export const getProjectTasks = (tenantId, projectId) => {
  return api.get(`/tenants/${tenantId}/projects/${projectId}/tasks`);
};

// ✅ CREATE TASK
export const createTask = (tenantId, projectId, data) => {
  return api.post(`/tenants/${tenantId}/projects/${projectId}/tasks`, data);
};

/* ================= DASHBOARD TASKS ================= */

// ✅ DASHBOARD – MY TASKS
// matches: GET /api/dashboard/my-tasks
export const getMyTasks = () => {
  return api.get("/dashboard/my-tasks");
};