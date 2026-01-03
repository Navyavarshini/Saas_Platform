import express from "express";
import { listAuditLogs } from "../controllers/audit.controller.js";
import { authMiddleware } from "../middleware/auth.middleware.js";
import { rbacMiddleware } from "../middleware/rbac.middleware.js";

const router = express.Router();

/**
 * API — List Audit Logs (Tenant Admin / Super Admin)
 * GET /api/tenants/:tenantId/audit-logs
 */
router.get(
  "/tenants/:tenantId/audit-logs",
  authMiddleware,
  rbacMiddleware(["tenant_admin", "super_admin"]),
  listAuditLogs
);

export default router;