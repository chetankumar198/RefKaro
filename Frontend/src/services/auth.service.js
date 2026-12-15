import api from "./api";

/**
 * =========================
 * DEV Login (phone only)
 * =========================
 */
export const loginUser = async (phone) => {
  if (!phone) {
    throw new Error("Phone number is required");
  }

  const cleanPhone = phone.toString().trim();

  try {
    const res = await api.post("/auth/dev-login", {
      phone: cleanPhone,
    });

    // 🔐 Hard response validation
    if (
      !res.data ||
      res.data.success !== true ||
      !res.data.token ||
      !res.data.user
    ) {
      throw new Error("Invalid login response from server");
    }

    return res.data;
  } catch (error) {
    const message =
      error?.response?.data?.message ||
      error.message ||
      "Login failed";

    throw new Error(message);
  }
};
