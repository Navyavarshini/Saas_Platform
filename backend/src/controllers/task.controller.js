import { pool } from "../config/db.js";
import { v4 as uuidv4 } from "uuid";

/* ================= CREATE TASK ================= */
export const createTask = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { title, description, priority, assignedTo, dueDate } = req.body;
    const { tenantId } = req.user;

    if (!title?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Task title required"
      });
    }

    const projectCheck = await pool.query(
      `SELECT id FROM projects WHERE id = $1 AND tenant_id = $2`,
      [projectId, tenantId]
    );

    if (projectCheck.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Project not found"
      });
    }

    const taskId = uuidv4();

    const result = await pool.query(
      `
      INSERT INTO tasks
        (id, project_id, title, description, priority, assigned_to, due_date, status, created_at)
      VALUES
        ($1,$2,$3,$4,$5,$6,$7,'todo',NOW())
      RETURNING *
      `,
      [
        taskId,
        projectId,
        title.trim(),
        description || null,
        priority || "medium",
        assignedTo || null,
        dueDate || null
      ]
    );

    res.status(201).json({
      success: true,
      data: result.rows[0]
    });
  } catch (err) {
    console.error("Create task error:", err);
    res.status(500).json({ success: false });
  }
};

/* ================= LIST TASKS ================= */
export const listTasksByProject = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { tenantId } = req.user;

    const result = await pool.query(
      `
      SELECT t.*
      FROM tasks t
      JOIN projects p ON p.id = t.project_id
      WHERE t.project_id = $1
        AND p.tenant_id = $2
      ORDER BY t.created_at DESC
      `,
      [projectId, tenantId]
    );

    res.json({
      success: true,
      data: { tasks: result.rows }
    });
  } catch (err) {
    console.error("List tasks error:", err);
    res.status(500).json({ success: false });
  }
};

export const updateTask = async (req, res) => {
  try {
    const { projectId, taskId } = req.params;
    const { title, description, priority, dueDate } = req.body;
    const { tenantId } = req.user;

    const result = await pool.query(
      `
      UPDATE tasks t
      SET
        title = COALESCE($1, t.title),
        description = COALESCE($2, t.description),
        priority = COALESCE($3, t.priority),
        due_date = COALESCE($4, t.due_date)
      FROM projects p
      WHERE t.id = $5
        AND t.project_id = p.id
        AND p.id = $6
        AND p.tenant_id = $7
      RETURNING t.*
      `,
      [
        title || null,
        description || null,
        priority || null,
        dueDate || null,
        taskId,
        projectId,
        tenantId
      ]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Task not found"
      });
    }

    res.json({ success: true, data: result.rows[0] });
  } catch (err) {
    console.error("❌ UPDATE TASK ERROR:", err.message);
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};
/* ================= UPDATE STATUS ================= */
export const updateTaskStatus = async (req, res) => {
  try {
    const { taskId } = req.params;
    const { status } = req.body;
    const { tenantId } = req.user;

    const result = await pool.query(
      `
      UPDATE tasks t
      SET status = $1
      FROM projects p
      WHERE t.id = $2
        AND t.project_id = p.id
        AND p.tenant_id = $3
      RETURNING t.*
      `,
      [status, taskId, tenantId]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ success: false });
    }

    res.json({ success: true });
  } catch (err) {
    console.error("Update status error:", err);
    res.status(500).json({ success: false });
  }
};

/* ================= DELETE TASK ================= */
export const deleteTask = async (req, res) => {
  try {
    const { taskId } = req.params;
    const { tenantId } = req.user;

    await pool.query(
      `
      DELETE FROM tasks t
      USING projects p
      WHERE t.id = $1
        AND t.project_id = p.id
        AND p.tenant_id = $2
      `,
      [taskId, tenantId]
    );

    res.json({ success: true });
  } catch (err) {
    console.error("Delete task error:", err);
    res.status(500).json({ success: false });
  }
};

/* ================= DASHBOARD ================= */
export const listMyTasks = async (req, res) => {
  try {
    const { tenantId } = req.user;

    const result = await pool.query(
      `
      SELECT
        t.id,
        t.title,
        t.status,
        p.id AS project_id,
        p.name AS project_name
      FROM tasks t
      JOIN projects p ON p.id = t.project_id
      WHERE p.tenant_id = $1
      ORDER BY t.created_at DESC
      LIMIT 5
      `,
      [tenantId]
    );

    res.json({
      success: true,
      data: { tasks: result.rows }
    });
  } catch (err) {
    console.error("Dashboard tasks error:", err);
    res.status(500).json({ success: false });
  }
};