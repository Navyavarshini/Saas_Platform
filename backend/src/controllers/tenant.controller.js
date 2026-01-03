import { pool } from "../config/db.js";

/* ======================================================
   LIST TENANTS (WITH ADMIN EMAIL) ✅ FIXED
   GET /api/tenants
   (Super Admin only)
====================================================== */
export const listTenants = async (req, res) => {
  try {
    if (req.user.role !== "super_admin") {
      return res.status(403).json({
        success: false,
        message: "Access denied"
      });
    }

    const result = await pool.query(
      `
      SELECT
        t.id,
        t.name,
        t.subdomain,
        t.is_active,
        t.created_at,
        u.email AS admin_email
      FROM tenants t
      LEFT JOIN users u
        ON u.tenant_id = t.id
       AND u.role = 'tenant_admin'
      ORDER BY t.created_at DESC
      `
    );

    res.json({
      success: true,
      data: { tenants: result.rows }
    });
  } catch (err) {
    console.error("List tenants error:", err);
    res.status(500).json({
      success: false,
      message: "Failed to load tenants"
    });
  }
};

/* ======================================================
   GET TENANT DETAILS
   GET /api/tenants/:tenantId
====================================================== */
export const getTenantDetails = async (req, res) => {
  try {
    const { tenantId } = req.params;

    const result = await pool.query(
      `
      SELECT id, name, subdomain, is_active, created_at
      FROM tenants
      WHERE id = $1
      `,
      [tenantId]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Tenant not found"
      });
    }

    res.json({
      success: true,
      data: result.rows[0]
    });
  } catch (err) {
    console.error("Get tenant details error:", err);
    res.status(500).json({
      success: false,
      message: "Failed to load tenant"
    });
  }
};

/* ======================================================
   UPDATE TENANT (NAME / SUBDOMAIN)
   PUT /api/tenants/:tenantId
====================================================== */
export const updateTenant = async (req, res) => {
  try {
    if (req.user.role !== "super_admin") {
      return res.status(403).json({
        success: false,
        message: "Access denied"
      });
    }

    const { tenantId } = req.params;
    const { name, subdomain } = req.body;

    const result = await pool.query(
      `
      UPDATE tenants
      SET
        name = COALESCE($1, name),
        subdomain = COALESCE($2, subdomain)
      WHERE id = $3
      RETURNING id, name, subdomain, is_active, created_at
      `,
      [name, subdomain, tenantId]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Tenant not found"
      });
    }

    res.json({
      success: true,
      data: result.rows[0]
    });
  } catch (err) {
    console.error("Update tenant error:", err);
    res.status(500).json({
      success: false,
      message: "Failed to update tenant"
    });
  }
};

/* ======================================================
   ACTIVATE / DEACTIVATE TENANT (UNCHANGED ✅)
   PATCH /api/tenants/:tenantId/status
====================================================== */
export const updateTenantStatus = async (req, res) => {
  try {
    if (req.user.role !== "super_admin") {
      return res.status(403).json({
        success: false,
        message: "Access denied"
      });
    }

    const { tenantId } = req.params;
    const { isActive } = req.body;

    const result = await pool.query(
      `
      UPDATE tenants
      SET is_active = $1
      WHERE id = $2
      RETURNING id, is_active
      `,
      [isActive, tenantId]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Tenant not found"
      });
    }

    res.json({
      success: true,
      data: result.rows[0]
    });
  } catch (err) {
    console.error("Update tenant status error:", err);
    res.status(500).json({
      success: false,
      message: "Failed to update tenant status"
    });
  }
};