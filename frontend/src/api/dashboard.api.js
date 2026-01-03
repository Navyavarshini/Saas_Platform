import api from "./axios";

export const getDashboardSummary = () => {
  return api.get("/dashboard/summary");
};

export const getRecentProjects = () => {
  return api.get("/dashboard/recent-projects");
};

export const getMyTasks = () => {
  return api.get("/dashboard/my-tasks");
};