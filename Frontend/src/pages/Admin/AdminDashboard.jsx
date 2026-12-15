import { useEffect, useState } from "react";
import { getAdminStats } from "../../services/admin.service";

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    getAdminStats().then(setStats);
  }, []);

  if (!stats) {
    return (
      <div className="p-4 sm:p-6 lg:p-8 min-h-screen relative z-10">
        <p className="text-gray-600 animate-pulse text-lg">
          Loading analytics...
        </p>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 min-h-screen relative z-10">
      <h1 className="text-2xl sm:text-3xl font-bold mb-10 text-gray-900">
        Admin Analytics
      </h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-8">
        <Stat
          label="Total Users"
          value={stats.users}
          gradient="from-blue-500 to-indigo-600"
          icon="👥"
        />
        <Stat
          label="Providers"
          value={stats.providers}
          gradient="from-emerald-500 to-teal-600"
          icon="🏪"
        />
        <Stat
          label="Pending Approvals"
          value={stats.pendingProviders}
          gradient="from-amber-500 to-orange-600"
          icon="⏳"
        />
        <Stat
          label="Orders"
          value={stats.orders}
          gradient="from-pink-500 to-rose-600"
          icon="📦"
        />
      </div>
    </div>
  );
};

const Stat = ({ label, value, gradient, icon }) => (
  <div
    className="
      relative overflow-hidden rounded-2xl p-6
      bg-white/70 backdrop-blur-xl
      shadow-lg hover:shadow-2xl
      border border-white/40
      transition-all duration-300
      group hover:-translate-y-1
    "
  >
    {/* Animated Glow Background */}
    <div
      className={`
        absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100
        bg-gradient-to-r ${gradient}
        blur-2xl transition-all duration-500
      `}
    />

    <div className="relative z-10 flex items-center justify-between">
      <div>
        <p className="text-sm font-semibold text-gray-500 mb-1">
          {label}
        </p>
        <p className="text-3xl font-extrabold text-gray-900">
          {value}
        </p>
      </div>

      <div
        className={`
          w-14 h-14 flex items-center justify-center
          rounded-xl text-2xl text-white shadow-xl
          bg-gradient-to-br ${gradient}
        `}
      >
        {icon}
      </div>
    </div>
  </div>
);

export default AdminDashboard;
