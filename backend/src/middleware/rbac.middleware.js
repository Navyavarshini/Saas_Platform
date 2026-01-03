export const rbacMiddleware = (allowedRoles = []) => {
  return (req, res, next) => {
    try {
      const { role } = req.user;

      if (!allowedRoles.includes(role)) {
        return res.status(403).json({
          success: false,
          message: 'Access denied',
          data: null
        });
      }

      next();
    } catch (error) {
      return res.status(403).json({
        success: false,
        message: 'Access denied',
        data: null
      });
    }
  };
};
