/**
 * Tenant isolation middleware
 * - Ensures users can access only their own tenant data
 * - Super admin is allowed to bypass tenant restriction
 */
export const enforceTenantIsolation = (req, res, next) => {
  const user = req.user;

  // Safety check
  if (!user) {
    return res.status(401).json({
      success: false,
      message: 'Unauthorized access',
      data: null
    });
  }

  // Super admin can access all tenants
  if (user.role === 'super_admin') {
    return next();
  }

  const tenantIdFromUser = user.tenantId;
  const tenantIdFromParams = req.params.tenantId;

  // If route contains tenantId param, enforce match
  if (tenantIdFromParams && tenantIdFromParams !== tenantIdFromUser) {
    return res.status(403).json({
      success: false,
      message: 'Forbidden: Tenant data access violation',
      data: null
    });
  }

  next();
};
