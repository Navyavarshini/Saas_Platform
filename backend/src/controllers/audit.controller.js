import { pool } from "../config/db.js";

/**
 * GET /api/tenants/:tenantId/audit-logs
 * Tenant Admin & Super Admin
 */
export const listAuditLogs = async (req, res) => {
  try {
    const { tenantId } = req.params;
    const { role, tenantId: tokenTenantId } = req.user;

    // 🔒 Tenant isolation
    if (role !== "super_admin" && tenantId !== tokenTenantId) {
      return res.status(403).json({
        success: false,
        message: "Unauthorized access"
      });
    }

    const result = await pool.query(
      `
      SELECT
        al.id,
        al.action,
        al.entity_type,
        al.entity_id,
        al.created_at,
        u.email AS performed_by
      FROM audit_logs al
      LEFT JOIN users u ON u.id = al.user_id
      WHERE al.tenant_id = $1
      ORDER BY al.created_at DESC
      LIMIT 100
      `,
      [tenantId]
    );

    return res.status(200).json({
      success: true,
      data: {
        logs: result.rows,
        total: result.rowCount
      }
    });
  } catch (error) {
    console.error("Audit log fetch error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch audit logs"
    });
  }
};