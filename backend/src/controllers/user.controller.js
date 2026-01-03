import { pool } from "../config/db.js";
import { v4 as uuidv4 } from "uuid";
import bcrypt from "bcrypt";
import { logAudit } from "../services/audit.service.js";

/* =====================================================
   ADD USER
===================================================== */
export const addUserToTenant = async (req, res) => {
  try {
    const { tenantId } = req.params;
    const { userId, role, tenantId: tokenTenantId } = req.user;

    if (role !== "tenant_admin") {
      return res.status(403).json({ success: false, message: "Not authorized" });
    }

    if (tenantId !== tokenTenantId) {
      return res.status(403).json({ success: false, message: "Tenant mismatch" });
    }

    const { email, password, fullName, role: newRole = "user" } = req.body;

    if (!email || !password || !fullName) {
      return res.status(400).json({ success: false, message: "Missing fields" });
    }

    const exists = await pool.query(
      `SELECT 1 FROM users WHERE email=$1 AND tenant_id=$2`,
      [email, tenantId]
    );

    if (exists.rowCount > 0) {
      return res.status(409).json({ success: false, message: "Email already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUserId = uuidv4();

    const result = await pool.query(
      `
      INSERT INTO users (
        id, tenant_id, email, password, full_name, role, is_active, created_at
      )
      VALUES ($1,$2,$3,$4,$5,$6,true,NOW())
      RETURNING id, email, full_name, role, is_active, created_at
      `,
      [newUserId, tenantId, email, hashedPassword, fullName, newRole]
    );

    await logAudit({
      tenantId,
      userId,
      action: "CREATE_USER",
      entityType: "user",
      entityId: newUserId,
      ipAddress: req.ip
    });

    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (err) {
    console.error("CREATE USER ERROR:", err);
    res.status(500).json({ success: false, message: "Create user failed" });
  }
};

/* =====================================================
   LIST USERS
===================================================== */
export const listUsersByTenant = async (req, res) => {
  try {
    const { tenantId } = req.params;
    const { tenantId: tokenTenantId } = req.user;

    if (tenantId !== tokenTenantId) {
      return res.status(403).json({ success: false, message: "Unauthorized" });
    }

    const result = await pool.query(
      `
      SELECT id, email, full_name, role, is_active, created_at
      FROM users
      WHERE tenant_id=$1
      ORDER BY created_at DESC
      `,
      [tenantId]
    );

    res.json({ success: true, data: { users: result.rows } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false });
  }
};

/* =====================================================
   UPDATE USER DETAILS (NAME + EMAIL)
===================================================== */
export const updateUserDetails = async (req, res) => {
  try {
    const { tenantId, userId } = req.params;
    const { fullName, email } = req.body;

    const result = await pool.query(
      `
      UPDATE users
      SET full_name=$1, email=$2
      WHERE id=$3 AND tenant_id=$4
      RETURNING id, full_name, email
      `,
      [fullName, email, userId, tenantId]
    );

    if (!result.rowCount) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    res.json({ success: true, data: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false });
  }
};

/* =====================================================
   UPDATE USER STATUS (ACTIVATE / DEACTIVATE)
===================================================== */
export const updateUserStatus = async (req, res) => {
  try {
    const { tenantId, userId } = req.params;
    const { isActive } = req.body;

    const result = await pool.query(
      `
      UPDATE users
      SET is_active=$1
      WHERE id=$2 AND tenant_id=$3
      RETURNING id
      `,
      [isActive, userId, tenantId]
    );

    if (!result.rowCount) {
      return res.status(404).json({ success: false });
    }

    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false });
  }
};

/* =====================================================
   UPDATE USER ROLE
===================================================== */
export const updateUserRole = async (req, res) => {
  try {
    const { tenantId, userId } = req.params;
    const { newRole } = req.body;

    const result = await pool.query(
      `
      UPDATE users
      SET role=$1
      WHERE id=$2 AND tenant_id=$3
      RETURNING id
      `,
      [newRole, userId, tenantId]
    );

    if (!result.rowCount) {
      return res.status(404).json({ success: false });
    }

    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false });
  }
};

/* =====================================================
   DELETE USER (SOFT DELETE)
===================================================== */
export const deleteUser = async (req, res) => {
  try {
    const { tenantId, userId } = req.params;

    await pool.query(
      `
      UPDATE users
      SET is_active=false
      WHERE id=$1 AND tenant_id=$2
      `,
      [userId, tenantId]
    );

    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false });
  }
};