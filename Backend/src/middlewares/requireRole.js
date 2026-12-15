import requireRole, {
  requireUser,
  requireProvider,
  requireAdmin,
} from "./role.middleware.js";

/**
 * This file exists only for backward compatibility.
 * All role logic is centralized in role.middleware.js
 */

export default requireRole;
export { requireUser, requireProvider, requireAdmin };
