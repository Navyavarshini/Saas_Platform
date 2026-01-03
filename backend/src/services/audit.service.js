import { pool } from '../config/db.js';
import { v4 as uuidv4 } from 'uuid';

/**
 * Logs an action into audit_logs table
 */
export const logAudit = async ({
  tenantId = null,
  userId = null,
  action,
  entityType = null,
  entityId = null,
  ipAddress = null
}) => {
  try {
    const query = `
      INSERT INTO audit_logs (
        id,
        tenant_id,
        user_id,
        action,
        entity_type,
        entity_id,
        ip_address,
        created_at
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, NOW())
    `;

    const values = [
      uuidv4(),
      tenantId,
      userId,
      action,
      entityType,
      entityId,
      ipAddress
    ];

    await pool.query(query, values);
  } catch (error) {
    // Audit logs should NEVER crash the app
    console.error('❌ Failed to write audit log:', error.message);
  }
};
