import express from "express";
import {
  createTask,
  listTasksByProject,
  updateTask,
  updateTaskStatus,
  deleteTask,
  listMyTasks
} from "../controllers/task.controller.js";
import { authMiddleware } from "../middleware/auth.middleware.js";

const router = express.Router();

/* ================= PROJECT TASKS ================= */

// CREATE TASK
router.post(
  "/projects/:projectId/tasks",
  authMiddleware,
  createTask
);

// LIST TASKS BY PROJECT
router.get(
  "/projects/:projectId/tasks",
  authMiddleware,
  listTasksByProject
);

// ✅ UPDATE TASK (EDIT MODAL FIX)
router.patch(
  "/projects/:projectId/tasks/:taskId",
  authMiddleware,
  updateTask
);

// DELETE TASK
router.patch(
  "/projects/:projectId/tasks/:taskId/delete",
  authMiddleware,
  deleteTask
);

/* ================= TASK STATUS ================= */

router.patch(
  "/tasks/:taskId/status",
  authMiddleware,
  updateTaskStatus
);

/* ================= DASHBOARD ================= */

router.get(
  "/dashboard/my-tasks",
  authMiddleware,
  listMyTasks
);

export default router;