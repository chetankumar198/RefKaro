import { useEffect, useState } from "react";
import {
  getPendingProviders,
  approveProvider,
  rejectProvider,
} from "../../services/admin.service";

const ProvidersApproval = () => {
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);

  const loadProviders = async () => {
    try {
      setLoading(true);
      const data = await getPendingProviders();
      setProviders(data || []);
    } catch (err) {
      console.error("Failed to load providers", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProviders();
  }, []);

  const handleApprove = async (id) => {
    setActionLoading(id);
    await approveProvider(id);
    loadProviders();
    setActionLoading(null);
  };

  const handleReject = async (id) => {
    const confirm = window.confirm(
      "Are you sure you want to reject this provider?"
    );
    if (!confirm) return;

    setActionLoading(id);
    await rejectProvider(id);
    loadProviders();
    setActionLoading(null);
  };

  if (loading) {
    return (
      <div className="p-6 text-gray-500 animate-pulse">
        Loading pending providers...
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 bg-gray-50 min-h-screen">
      <h1 className="text-2xl sm:text-3xl font-bold mb-6 text-gray-800">
        Pending Providers
      </h1>

      {providers.length === 0 && (
        <div className="bg-white rounded-xl shadow p-6 text-center text-gray-500">
          No pending providers 🎉
        </div>
      )}

      <div className="space-y-6">
        {providers.map((p) => (
          <div
            key={p._id}
            className="bg-white rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 p-6 animate-fadeIn border"
          >
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">

              {/* Provider Info */}
              <div className="space-y-2">
                <p className="text-lg font-semibold text-gray-900">
                  {p.ownerId?.phone || "No phone"}
                </p>

                <div className="flex gap-2 flex-wrap">
                  <span className="px-3 py-1 text-xs rounded-full bg-blue-100 text-blue-700 font-semibold">
                    {p.category}
                  </span>
                  <span className="px-3 py-1 text-xs rounded-full bg-purple-100 text-purple-700 font-semibold">
                    {p.name}
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-4 w-full md:w-auto justify-end">

                {/* APPROVE */}
                <button
                  onClick={() => handleApprove(p._id)}
                  disabled={actionLoading === p._id}
                  className="
                    !bg-green-600 hover:!bg-green-700
                    !text-black
                    w-14 h-14
                    rounded-xl
                    flex items-center justify-center
                    shadow-lg hover:shadow-green-400/50
                    transition-all duration-300
                    disabled:opacity-50 disabled:cursor-not-allowed
                  "
                  title="Approve Provider"
                >
                  {actionLoading === p._id ? (
                    <span className="animate-spin text-xl">⏳</span>
                  ) : (
                    <span className="text-2xl">✔</span>
                  )}
                </button>

                {/* REJECT */}
                <button
                  onClick={() => handleReject(p._id)}
                  disabled={actionLoading === p._id}
                  className="
                    !bg-red-600 hover:!bg-red-700
                    !text-black
                    w-14 h-14
                    rounded-xl
                    flex items-center justify-center
                    shadow-lg hover:shadow-red-400/50
                    transition-all duration-300
                    disabled:opacity-50 disabled:cursor-not-allowed
                  "
                  title="Reject Provider"
                >
                  {actionLoading === p._id ? (
                    <span className="animate-spin text-xl">⏳</span>
                  ) : (
                    <span className="text-2xl">✖</span>
                  )}
                </button>

              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ProvidersApproval;
