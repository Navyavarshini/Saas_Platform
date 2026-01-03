import { pool } from '../config/db.js';
import { v4 as uuidv4 } from 'uuid';

export const logAudit = async ({
  tenantId,
  userId,
  action,
  entityType,
  entityId,
  ipAddress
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
      userId || null,
      action,
      entityType,
      entityId,
      ipAddress || null
    ];

    await pool.query(query, values);
  } catch (error) {
    console.error('Audit log failed:', error.message);
  }
};
