import api from "./api";

/**
 * Create Intent
 */
export const createIntent = async (payload) => {
  const res = await api.post("/intent", payload);

  if (!res.data?.success) {
    throw new Error(res.data?.message || "Create intent failed");
  }

  return res.data.data;
};

/**
 * Get Open Intents (Provider)
 */
export const getOpenIntents = async () => {
  const res = await api.get("/intent/open");

  console.log("INTENT SERVICE RAW:", res);

  if (!res.data?.success) {
    throw new Error(res.data?.message || "Load open intents failed");
  }

  // ✅ ALWAYS return pure array
  return Array.isArray(res.data.data) ? res.data.data : [];
};

/**
 * Get My Intents
 */
export const getMyIntents = async () => {
  const res = await api.get("/intent/me");

  if (!res.data?.success) {
    throw new Error(res.data?.message || "Load my intents failed");
  }

  return res.data.data;
};
