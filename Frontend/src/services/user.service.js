import api from "./api";

/**
 * =========================
 * Get My Profile
 * =========================
 */
export const getProfile = async () => {
  try {
    const res = await api.get("/user/me");

    if (!res.data || res.data.success !== true) {
      throw new Error("Invalid profile response");
    }

    return res.data.data;
  } catch (error) {
    const message =
      error?.response?.data?.message ||
      error.message ||
      "Failed to load profile";

    throw new Error(message);
  }
};

/**
 * =========================
 * Update My Profile
 * =========================
 */
export const updateProfile = async (data) => {
  try {
    const res = await api.put("/user/me", data);

    if (!res.data || res.data.success !== true) {
      throw new Error("Invalid update profile response");
    }

    return res.data.data;
  } catch (error) {
    const message =
      error?.response?.data?.message ||
      error.message ||
      "Failed to update profile";

    throw new Error(message);
  }
};

/**
 * =========================
 * Add Address
 * =========================
 */
export const addAddress = async (data) => {
  try {
    const res = await api.post("/user/me/address", data);

    if (!res.data || res.data.success !== true) {
      throw new Error("Invalid add address response");
    }

    return res.data.data;
  } catch (error) {
    const message =
      error?.response?.data?.message ||
      error.message ||
      "Failed to add address";

    throw new Error(message);
  }
};

/**
 * =========================
 * Update Address
 * =========================
 */
export const updateAddress = async (id, data) => {
  if (!id) throw new Error("Address id is required");

  try {
    const res = await api.put(`/user/me/address/${id}`, data);

    if (!res.data || res.data.success !== true) {
      throw new Error("Invalid update address response");
    }

    return res.data.data;
  } catch (error) {
    const message =
      error?.response?.data?.message ||
      error.message ||
      "Failed to update address";

    throw new Error(message);
  }
};
