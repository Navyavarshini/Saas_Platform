import express from "express";
import { authMiddleware } from "../middleware/auth.middleware.js";
import {
  getDashboardSummary,
  getRecentProjects,
  getMyTasks
} from "../controllers/dashboard.controller.js";

const router = express.Router();

router.get("/summary", authMiddleware, getDashboardSummary);
router.get("/recent-projects", authMiddleware, getRecentProjects);
router.get("/my-tasks", authMiddleware, getMyTasks);

export default router;