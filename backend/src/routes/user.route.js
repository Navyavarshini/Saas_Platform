import express from "express";
import {
  addUserToTenant,
  listUsersByTenant,
  updateUserDetails,
  updateUserStatus,
  updateUserRole,
  deleteUser
} from "../controllers/user.controller.js";

import { authMiddleware } from "../middleware/auth.middleware.js";
import { rbacMiddleware } from "../middleware/rbac.middleware.js";

const router = express.Router();

/* ================= CREATE USER ================= */
router.post(
  "/tenants/:tenantId/users",
  authMiddleware,
  rbacMiddleware(["tenant_admin"]),
  addUserToTenant
);

/* ================= LIST USERS ================= */
router.get(
  "/tenants/:tenantId/users",
  authMiddleware,
  rbacMiddleware(["tenant_admin"]),
  listUsersByTenant
);

/* ================= UPDATE USER DETAILS ================= */
router.put(
  "/tenants/:tenantId/users/:userId",
  authMiddleware,
  rbacMiddleware(["tenant_admin"]),
  updateUserDetails
);

/* ================= UPDATE USER STATUS ================= */
router.patch(
  "/tenants/:tenantId/users/:userId/status",
  authMiddleware,
  rbacMiddleware(["tenant_admin"]),
  updateUserStatus
);

/* ================= UPDATE USER ROLE ================= */
router.patch(
  "/tenants/:tenantId/users/:userId/role",
  authMiddleware,
  rbacMiddleware(["tenant_admin"]),
  updateUserRole
);

/* ================= DEACTIVATE USER (SOFT DELETE) ================= */
router.delete(
  "/tenants/:tenantId/users/:userId",
  authMiddleware,
  rbacMiddleware(["tenant_admin"]),
  deleteUser
);

export default router;