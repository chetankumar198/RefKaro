import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const RoleRoute = ({ role, children }) => {
  const {
    user,
    loading,
    isAuthenticated,
    activeRole,
    isAdmin,
  } = useAuth();

  const location = useLocation();

  // ⏳ Wait for auth bootstrap
  if (loading) {
    return (
      <div style={{ textAlign: "center", padding: 40 }}>
        Loading...
      </div>
    );
  }

  // 🔒 Not logged in
  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location.pathname }}
      />
    );
  }

  // 🛡 ADMIN can access everything
  if (isAdmin) {
    return children;
  }

  // ❌ User does not even have this role
  if (!user?.roles?.includes(role)) {
    if (role === "PROVIDER") {
      return <Navigate to="/become-provider" replace />;
    }

    if (role === "USER") {
      return <Navigate to="/provider/dashboard" replace />;
    }

    return <Navigate to="/choose-mode" replace />;
  }

  // 🔄 User has role but is in wrong active mode
  if (activeRole && activeRole !== role) {
    return <Navigate to="/choose-mode" replace />;
  }

  return children;
};

export default RoleRoute;
