import api from "./api";

const USER_KEY = "user";

/**
 * =========================
 * Register as Provider
 * =========================
 */
export const registerProvider = async (data) => {
  try {
    const res = await api.post("/provider/register", data);

    if (!res.data || res.data.success !== true) {
      throw new Error("Invalid register provider response");
    }

    // 🔄 FORCE ROLE RESYNC
    const profile = await api.get("/user/me");

    if (profile.data?.success === true) {
      localStorage.setItem(USER_KEY, JSON.stringify(profile.data.data));
    }

    return res.data.data;
  } catch (error) {
    const message =
      error?.response?.data?.message ||
      error.message ||
      "Failed to register as provider";

    throw new Error(message);
  }
};

/**
 * =========================
 * Get My Provider Profile
 * =========================
 */
export const getMyProvider = async () => {
  try {
    const res = await api.get("/provider/me");

    if (!res.data || res.data.success !== true) {
      throw new Error("Invalid provider profile response");
    }

    return res.data.data;
  } catch (error) {
    if (error?.response?.status === 404) {
      return null;
    }

    const message =
      error?.response?.data?.message ||
      error.message ||
      "Failed to load provider profile";

    throw new Error(message);
  }
};

/**
 * =========================
 * Get My Provider Orders
 * =========================
 */
export const getProviderOrders = async () => {
  try {
    const res = await api.get("/order/provider");

    if (!res.data || res.data.success !== true) {
      throw new Error("Invalid provider orders response");
    }

    return res.data.data;
  } catch (error) {
    const message =
      error?.response?.data?.message ||
      error.message ||
      "Failed to load provider orders";

    throw new Error(message);
  }
};

/**
 * =========================
 * Delete My Provider Profile
 * =========================
 */
export const deleteProvider = async () => {
  try {
    const res = await api.delete("/provider/me");

    if (!res.data || res.data.success !== true) {
      throw new Error("Invalid delete provider response");
    }

    // 🔄 FORCE ROLE RESYNC
    const profile = await api.get("/user/me");

    if (profile.data?.success === true) {
      localStorage.setItem(USER_KEY, JSON.stringify(profile.data.data));
    }

    return true;
  } catch (error) {
    const message =
      error?.response?.data?.message ||
      error.message ||
      "Failed to delete provider profile";

    throw new Error(message);
  }
};
