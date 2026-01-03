import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { pool } from '../config/db.js';

export const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'No token provided'
      });
    }

    const token = authHeader.split(' ')[1];

    // 1️⃣ Verify JWT
    const decoded = jwt.verify(token, env.jwt.secret);

    // 2️⃣ Fetch user from DB
    const userResult = await pool.query(
      `
      SELECT id, tenant_id, role, is_active
      FROM users
      WHERE id = $1
      `,
      [decoded.userId]
    );

    if (userResult.rowCount === 0) {
      return res.status(401).json({
        success: false,
        message: 'User not found'
      });
    }

    const user = userResult.rows[0];

    // 3️⃣ Block inactive users
    if (!user.is_active) {
      return res.status(403).json({
        success: false,
        message: 'User account is deactivated'
      });
    }

    // 4️⃣ If tenant user → verify tenant is active
    if (user.tenant_id) {
      const tenantResult = await pool.query(
        `
        SELECT id, status
        FROM tenants
        WHERE id = $1
        `,
        [user.tenant_id]
      );

      if (
        tenantResult.rowCount === 0 ||
        tenantResult.rows[0].status !== 'active'
      ) {
        return res.status(403).json({
          success: false,
          message: 'Tenant is not active'
        });
      }
    }

    // 5️⃣ Attach verified user to request
    req.user = {
      userId: user.id,
      tenantId: user.tenant_id,
      role: user.role
    };

    next();
  } catch (error) {
    console.error('Auth error:', error.message);
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired token'
    });
  }
};