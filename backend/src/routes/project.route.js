import express from "express";
import {
  createProject,
  listProjectsByTenant,
  getProjectById,
  updateProject,
  deleteProject
} from "../controllers/project.controller.js";
import { authMiddleware } from "../middleware/auth.middleware.js";

const router = express.Router();

/* ================= PROJECTS ================= */

// LIST PROJECTS
// GET /api/projects
router.get(
  "/projects",
  authMiddleware,
  listProjectsByTenant
);

// CREATE PROJECT
// POST /api/projects
router.post(
  "/projects",
  authMiddleware,
  createProject
);

// GET SINGLE PROJECT ✅ (THIS WAS MISSING)
router.get(
  "/projects/:projectId",
  authMiddleware,
  getProjectById
);

// UPDATE PROJECT
// PATCH /api/projects/:projectId
router.patch(
  "/projects/:projectId",
  authMiddleware,
  updateProject
);

// DELETE PROJECT
// PATCH /api/projects/:projectId/delete
router.patch(
  "/projects/:projectId/delete",
  authMiddleware,
  deleteProject
);

export default router;