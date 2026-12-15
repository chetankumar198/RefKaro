import api from "./api";

/* ===== DASHBOARD STATS ===== */
export const getAdminStats = async () => {
  const res = await api.get("/admin/stats");
  return res.data.data;
};

/* ===== PROVIDER APPROVAL ===== */
export const getPendingProviders = async () => {
  const res = await api.get("/admin/providers/pending");
  return res.data.data;
};

export const approveProvider = async (id) => {
  const res = await api.patch(`/admin/providers/${id}/approve`);
  return res.data.data;
};

export const rejectProvider = async (id) => {
  const res = await api.patch(`/admin/providers/${id}/reject`);
  return res.data.data;
};
