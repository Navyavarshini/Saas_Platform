import { pool } from "../config/db.js";
import { v4 as uuidv4 } from "uuid";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

/* ======================================================
   POST /api/auth/register-tenant  ✅ FIXED
====================================================== */
export const registerTenant = async (req, res) => {
  const client = await pool.connect();

  try {
    const {
      tenantName,
      subdomain,
      adminEmail,
      adminPassword,
      adminFullName
    } = req.body;

    if (!tenantName || !subdomain || !adminEmail || !adminPassword || !adminFullName) {
      return res.status(400).json({
        success: false,
        message: "All fields are required"
      });
    }

    await client.query("BEGIN");

    // Check tenant uniqueness
    const existingTenant = await client.query(
      "SELECT id FROM tenants WHERE subdomain = $1",
      [subdomain]
    );

    if (existingTenant.rowCount > 0) {
      await client.query("ROLLBACK");
      return res.status(409).json({
        success: false,
        message: "Subdomain already exists"
      });
    }

    const tenantId = uuidv4();

    // ✅ FIX: only existing columns
    await client.query(
      `
      INSERT INTO tenants (
        id, name, subdomain, is_active, created_at
      )
      VALUES ($1, $2, $3, true, NOW())
      `,
      [tenantId, tenantName, subdomain]
    );

    const hashedPassword = await bcrypt.hash(adminPassword, 10);
    const adminUserId = uuidv4();

    // ✅ FIX: removed updated_at
    await client.query(
      `
      INSERT INTO users (
        id,
        tenant_id,
        email,
        password,
        full_name,
        role,
        is_active,
        created_at
      )
      VALUES ($1, $2, $3, $4, $5, 'tenant_admin', true, NOW())
      `,
      [adminUserId, tenantId, adminEmail, hashedPassword, adminFullName]
    );

    await client.query("COMMIT");

    return res.status(201).json({
      success: true,
      message: "Tenant registered successfully"
    });
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("REGISTER TENANT ERROR:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to register tenant"
    });
  } finally {
    client.release();
  }
};
/* ======================================================
   POST /api/auth/login  ✅ FINAL
====================================================== */
export const login = async (req, res) => {
  try {
    const { email, password, tenantSubdomain } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required"
      });
    }

    /* ---------- SUPER ADMIN ---------- */
    const superAdminResult = await pool.query(
      `
      SELECT id, email, password, role, is_active
      FROM users
      WHERE email = $1 AND role = 'super_admin'
      `,
      [email]
    );

    if (superAdminResult.rowCount > 0) {
      const user = superAdminResult.rows[0];

      if (!user.is_active) {
        return res.status(403).json({
          success: false,
          message: "Account is inactive"
        });
      }

      if (!(await bcrypt.compare(password, user.password))) {
        return res.status(401).json({
          success: false,
          message: "Invalid credentials"
        });
      }

      const token = jwt.sign(
        { userId: user.id, tenantId: null, role: "super_admin" },
        env.jwt.secret,
        { expiresIn: env.jwt.expiresIn }
      );

      return res.json({
        success: true,
        data: {
          user: {
            id: user.id,
            email: user.email,
            role: user.role
          },
          token
        }
      });
    }

    /* ---------- TENANT USERS ---------- */
    if (!tenantSubdomain) {
      return res.status(400).json({
        success: false,
        message: "Tenant subdomain is required"
      });
    }

    const tenantResult = await pool.query(
      "SELECT id, is_active FROM tenants WHERE subdomain = $1",
      [tenantSubdomain]
    );

    if (tenantResult.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Tenant not found"
      });
    }

    const tenant = tenantResult.rows[0];

    // ❌ Block login if tenant is inactive
    if (!tenant.is_active) {
      return res.status(403).json({
        success: false,
        message: "Tenant is deactivated"
      });
    }

    const userResult = await pool.query(
      `
      SELECT id, email, password, full_name, role, is_active
      FROM users
      WHERE email = $1 AND tenant_id = $2
      `,
      [email, tenant.id]
    );

    if (userResult.rowCount === 0) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials"
      });
    }

    const user = userResult.rows[0];

    // ❌ Block login if user inactive
    if (!user.is_active) {
      return res.status(403).json({
        success: false,
        message: "Account is deactivated"
      });
    }

    if (!(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials"
      });
    }

    const token = jwt.sign(
      { userId: user.id, tenantId: tenant.id, role: user.role },
      env.jwt.secret,
      { expiresIn: env.jwt.expiresIn }
    );

    return res.json({
      success: true,
      data: {
        user: {
          id: user.id,
          email: user.email,
          fullName: user.full_name,
          role: user.role,
          tenantId: tenant.id
        },
        token
      }
    });
  } catch (error) {
    console.error("LOGIN ERROR:", error);
    return res.status(500).json({
      success: false,
      message: "Login failed"
    });
  }
};

/* ======================================================
   GET /api/auth/me  ✅ FINAL
====================================================== */
export const getCurrentUser = async (req, res) => {
  try {
    const { userId, tenantId } = req.user;

    const userResult = await pool.query(
      `
      SELECT id, email, full_name, role, is_active
      FROM users
      WHERE id = $1
      `,
      [userId]
    );

    if (userResult.rowCount === 0 || !userResult.rows[0].is_active) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized"
      });
    }

    let tenant = null;
    if (tenantId) {
      const tenantResult = await pool.query(
        `
        SELECT id, name, subdomain, is_active
        FROM tenants
        WHERE id = $1
        `,
        [tenantId]
      );

      if (!tenantResult.rows[0]?.is_active) {
        return res.status(403).json({
          success: false,
          message: "Tenant is deactivated"
        });
      }

      tenant = tenantResult.rows[0];
    }

    return res.json({
      success: true,
      data: {
        id: userResult.rows[0].id,
        email: userResult.rows[0].email,
        fullName: userResult.rows[0].full_name,
        role: userResult.rows[0].role,
        tenant_id: tenant?.id || null,
        tenant
      }
    });
  } catch (error) {
    console.error("ME ERROR:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch user"
    });
  }
};

/* ======================================================
   POST /api/auth/logout
====================================================== */
export const logout = async (req, res) => {
  return res.status(200).json({
    success: true,
    message: "Logged out successfully"
  });
};