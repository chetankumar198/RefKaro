import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useEffect } from "react";

const ProviderLayout = ({ children }) => {
  const { user, activeRole, setActiveRole, loading } =
    useAuth();

  useEffect(() => {
    if (
      user?.roles?.includes("PROVIDER") &&
      activeRole !== "PROVIDER"
    ) {
      setActiveRole("PROVIDER");
    }
  }, [user, activeRole, setActiveRole]);

  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  if (!user.roles?.includes("PROVIDER")) {
    return (
      <Navigate to="/become-provider" replace />
    );
  }

  return (
    <main className="provider-root">
      <div className="provider-container">
        {children}
      </div>

      <style>{css}</style>
    </main>
  );
};

export default ProviderLayout;

/* ================= STYLES ================= */

const css = `
.provider-root {
  min-height: 100vh;
  padding: 24px 12px 120px;
  background:
    radial-gradient(900px 400px at 15% -10%, rgba(49,46,129,.35), transparent 60%),
    radial-gradient(600px 400px at 90% 10%, rgba(15,118,110,.35), transparent 60%),
    #020617;
  color: #e5e7eb;
}

.provider-container {
  max-width: 900px;
  margin: 0 auto;
}

/* Headings */
.provider-container h1,
.provider-container h2 {
  color: #f9fafb;
}
`;
