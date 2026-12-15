const requireRole = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next({
        statusCode: 401,
        message: "Not authenticated",
      });
    }

    const userRoles = Array.isArray(req.user.roles)
      ? req.user.roles
      : [req.user.roles];

    const hasRole = allowedRoles.some((role) =>
      userRoles.includes(role)
    );

    if (!hasRole) {
      return next({
        statusCode: 403,
        message: "You do not have permission to perform this action",
      });
    }

    next();
  };
};

export default requireRole;

export const requireUser = requireRole("USER", "ADMIN");
export const requireProvider = requireRole("PROVIDER", "ADMIN");
export const requireAdmin = requireRole("ADMIN");
