import { pool } from "../config/db.js";

/**
 * GET /api/dashboard/summary
 * TENANT SAFE
 */
export const getDashboardSummary = async (req, res) => {
  try {
    const { tenantId, role } = req.user;

    // SUPER ADMIN → GLOBAL STATS
    if (role === "super_admin") {
      const [projectsCount, tasksCount, completedTasks] = await Promise.all([
        pool.query(`SELECT COUNT(*) FROM projects`),
        pool.query(`SELECT COUNT(*) FROM tasks`),
        pool.query(`SELECT COUNT(*) FROM tasks WHERE status = 'completed'`)
      ]);

      const totalTasks = Number(tasksCount.rows[0].count);
      const completed = Number(completedTasks.rows[0].count);

      return res.json({
        success: true,
        data: {
          totalProjects: Number(projectsCount.rows[0].count),
          totalTasks,
          completedTasks: completed,
          pendingTasks: totalTasks - completed
        }
      });
    }

    // TENANT ADMIN / USER
    if (!tenantId) {
      return res.json({
        success: true,
        data: {
          totalProjects: 0,
          totalTasks: 0,
          completedTasks: 0,
          pendingTasks: 0
        }
      });
    }

    const [projectsCount, tasksCount, completedTasks] = await Promise.all([
      pool.query(
        `SELECT COUNT(*) FROM projects WHERE tenant_id = $1`,
        [tenantId]
      ),
      pool.query(
        `
        SELECT COUNT(*)
        FROM tasks t
        JOIN projects p ON p.id = t.project_id
        WHERE p.tenant_id = $1
        `,
        [tenantId]
      ),
      pool.query(
        `
        SELECT COUNT(*)
        FROM tasks t
        JOIN projects p ON p.id = t.project_id
        WHERE p.tenant_id = $1 AND t.status = 'completed'
        `,
        [tenantId]
      )
    ]);

    const totalTasks = Number(tasksCount.rows[0].count);
    const completed = Number(completedTasks.rows[0].count);

    return res.status(200).json({
      success: true,
      data: {
        totalProjects: Number(projectsCount.rows[0].count),
        totalTasks,
        completedTasks: completed,
        pendingTasks: totalTasks - completed
      }
    });
  } catch (err) {
    console.error("Dashboard summary error:", err.message);
    return res.status(500).json({
      success: false,
      message: "Failed to load dashboard summary"
    });
  }
};

/**
 * GET /api/dashboard/recent-projects
 * TENANT SAFE
 */
export const getRecentProjects = async (req, res) => {
  try {
    const { tenantId, role } = req.user;

    if (role === "super_admin") {
      const result = await pool.query(`
        SELECT id, name, created_at
        FROM projects
        ORDER BY created_at DESC
        LIMIT 5
      `);

      return res.json({ success: true, data: result.rows });
    }

    if (!tenantId) {
      return res.json({ success: true, data: [] });
    }

    const result = await pool.query(
      `
      SELECT id, name, created_at
      FROM projects
      WHERE tenant_id = $1
      ORDER BY created_at DESC
      LIMIT 5
      `,
      [tenantId]
    );

    return res.status(200).json({
      success: true,
      data: result.rows
    });
  } catch (err) {
    console.error("Recent projects error:", err.message);
    return res.status(500).json({
      success: false,
      message: "Failed to load recent projects"
    });
  }
};

/**
 * GET /api/dashboard/my-tasks
 * TENANT SAFE
 */
export const getMyTasks = async (req, res) => {
  try {
    const { tenantId, role } = req.user;

    if (role === "super_admin") {
      const result = await pool.query(`
        SELECT 
          t.id,
          t.title,
          t.status,
          p.id AS project_id,
          p.name AS project_name
        FROM tasks t
        JOIN projects p ON p.id = t.project_id
        ORDER BY t.created_at DESC
        LIMIT 5
      `);

      return res.json({ success: true, data: { tasks: result.rows } });
    }

    if (!tenantId) {
      return res.json({ success: true, data: { tasks: [] } });
    }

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

    return res.status(200).json({
      success: true,
      data: { tasks: result.rows }
    });
  } catch (err) {
    console.error("My tasks error:", err.message);
    return res.status(500).json({
      success: false,
      message: "Failed to load tasks"
    });
  }
};