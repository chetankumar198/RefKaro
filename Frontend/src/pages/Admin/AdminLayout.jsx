import { NavLink, Outlet } from "react-router-dom";
import { useState, useEffect } from "react";

const NAVBAR_HEIGHT = 64;

const AdminLayout = () => {
  const [open, setOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  // Track screen size properly
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <div className="min-h-screen flex bg-slate-50">

      {/* Mobile overlay */}
      {isMobile && open && (
        <div
          onClick={() => setOpen(false)}
          className="fixed inset-0 bg-black/40 z-40"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed md:static
          top-[64px] left-0 z-40
          h-[calc(100vh-64px)]
          w-72 shrink-0
          bg-white
          border-r border-gray-200
          shadow-sm
          transition-transform duration-300
          ${
            isMobile
              ? open
                ? "translate-x-0"
                : "-translate-x-full"
              : "translate-x-0"
          }
        `}
      >
        <div className="p-6 space-y-8">

          {/* Header */}
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              🛡 Admin Panel
            </h2>

            {/* Close button — ONLY mobile drawer */}
            {isMobile && open && (
              <button
                onClick={() => setOpen(false)}
                className="
                  w-8 h-8 flex items-center justify-center
                  rounded-full text-gray-500
                  hover:bg-gray-100 transition
                "
              >
                ✕
              </button>
            )}
          </div>

          {/* Navigation */}
          <nav className="space-y-2">
            <AdminLink to="/admin/dashboard" icon="📊">
              Dashboard
            </AdminLink>

            <AdminLink to="/admin/providers" icon="✅">
              Provider Approvals
            </AdminLink>

            <AdminLink to="/admin/users" icon="👥">
              Users
            </AdminLink>

            <AdminLink to="/admin/orders" icon="📦">
              Orders
            </AdminLink>
          </nav>
        </div>
      </aside>

      {/* Main content */}
      <main
        className="
          flex-1
          px-6 pt-6
          md:ml-72
          min-h-[calc(100vh-64px)]
        "
        style={{ marginTop: NAVBAR_HEIGHT }}
      >
        {/* Mobile open button */}
        {isMobile && !open && (
          <div className="mb-6">
            <button
              onClick={() => setOpen(true)}
              className="
                inline-flex items-center gap-2
                px-4 py-2.5
                rounded-lg
                bg-indigo-600
                text-white font-semibold
                shadow hover:bg-indigo-700 transition
              "
            >
              ☰ Admin Menu
            </button>
          </div>
        )}

        <Outlet />
      </main>
    </div>
  );
};

const AdminLink = ({ to, icon, children }) => (
  <NavLink
    to={to}
    className={({ isActive }) =>
      `
        flex items-center gap-3 px-4 py-3 rounded-xl
        text-sm font-semibold transition
        ${
          isActive
            ? "bg-indigo-600 text-white shadow"
            : "text-gray-700 hover:bg-gray-100"
        }
      `
    }
  >
    <span className="text-lg">{icon}</span>
    {children}
  </NavLink>
);

export default AdminLayout;
