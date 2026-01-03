import { pool } from "../config/db.js";
import { v4 as uuidv4 } from "uuid";

/**
 * CREATE PROJECT
 * POST /api/projects
 */
export const createProject = async (req, res) => {
  try {
    const { name, description } = req.body;
    const { tenantId } = req.user; // ✅ FROM AUTH MIDDLEWARE

    if (!tenantId) {
      return res.status(403).json({
        success: false,
        message: "Tenant not found"
      });
    }

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Project name is required"
      });
    }

    const projectId = uuidv4();

    const result = await pool.query(
      `
      INSERT INTO projects (id, tenant_id, name, description, created_at)
      VALUES ($1, $2, $3, $4, NOW())
      RETURNING id, tenant_id, name, description, created_at
      `,
      [projectId, tenantId, name.trim(), description || null]
    );

    return res.status(201).json({
      success: true,
      data: result.rows[0]
    });
  } catch (error) {
    console.error("Create project error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to create project"
    });
  }
};

/**
 * LIST PROJECTS (TENANT SAFE)
 * GET /api/projects
 */
export const listProjectsByTenant = async (req, res) => {
  try {
    const { tenantId } = req.user;

    if (!tenantId) {
      return res.json({
        success: true,
        data: { projects: [] }
      });
    }

    const result = await pool.query(
      `
      SELECT id, name, description, created_at
      FROM projects
      WHERE tenant_id = $1
      ORDER BY created_at DESC
      `,
      [tenantId]
    );

    return res.json({
      success: true,
      data: {
        projects: result.rows
      }
    });
  } catch (error) {
    console.error("List projects error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to load projects"
    });
  }
};

/**
 * GET PROJECT BY ID (TENANT SAFE)
 * GET /api/projects/:projectId
 */
export const getProjectById = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { tenantId } = req.user;

    const result = await pool.query(
      `
      SELECT id, name, description, created_at
      FROM projects
      WHERE id = $1 AND tenant_id = $2
      `,
      [projectId, tenantId]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Project not found"
      });
    }

    return res.json({
      success: true,
      data: result.rows[0]
    });
  } catch (error) {
    console.error("Get project error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to load project"
    });
  }
};


/**
 * DELETE PROJECT (SOFT DELETE)
 */
export const deleteProject = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { tenantId } = req.user;

    const result = await pool.query(
      `
      DELETE FROM projects
      WHERE id = $1 AND tenant_id = $2
      `,
      [projectId, tenantId]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Project not found"
      });
    }

    return res.json({
      success: true,
      message: "Project deleted"
    });
  } catch (err) {
    console.error("Delete project error:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to delete project"
    });
  }
};
/**
 * UPDATE PROJECT
 * PATCH /api/projects/:projectId
 */
export const updateProject = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { name, description } = req.body;
    const { tenantId } = req.user;

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Project name is required"
      });
    }

    const result = await pool.query(
      `
      UPDATE projects
      SET name = $1,
          description = $2
      WHERE id = $3 AND tenant_id = $4
      RETURNING id, name, description, created_at
      `,
      [name.trim(), description || null, projectId, tenantId]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Project not found"
      });
    }

    return res.json({
      success: true,
      data: result.rows[0]
    });
  } catch (err) {
    console.error("Update project error:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to update project"
    });
  }
};