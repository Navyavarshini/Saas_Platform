import express from "express";
import {
  getTenantDetails,
  updateTenant,
  listTenants,
  updateTenantStatus   // ✅ ADD THIS
} from "../controllers/tenant.controller.js";
import { authMiddleware } from "../middleware/auth.middleware.js";

const router = express.Router();

/* ================= LIST TENANTS (SUPER ADMIN) ================= */
router.get("/", authMiddleware, listTenants);

/* ================= GET TENANT DETAILS ================= */
router.get("/:tenantId", authMiddleware, getTenantDetails);

/* ================= UPDATE TENANT (NAME / SUBDOMAIN ETC) ================= */
router.put("/:tenantId", authMiddleware, updateTenant);

/* ================= ACTIVATE / DEACTIVATE TENANT ================= */
router.patch(
  "/:tenantId/status",
  authMiddleware,
  updateTenantStatus   // ✅ REQUIRED FOR ACTIVATE BUTTON
);

export default router;