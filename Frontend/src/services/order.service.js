import api from "./api";

/**
 * =========================
 * USER ORDERS
 * =========================
 */
export const getMyOrders = async () => {
  const res = await api.get("/orders/me");

  if (!res.data?.success) {
    throw new Error("Failed to load orders");
  }

  return res.data.data;
};

/**
 * =========================
 * PROVIDER ORDERS
 * =========================
 */
export const getProviderOrders = async () => {
  const res = await api.get("/orders/provider");

  if (!res.data?.success) {
    throw new Error("Failed to load provider orders");
  }

  return res.data.data;
};

/**
 * =========================
 * PROVIDER UPDATE STATUS
 * =========================
 */
export const updateOrderStatus = async (orderId, status) => {
  const res = await api.patch(
    `/orders/provider/${orderId}/status`,
    { status }
  );

  if (!res.data?.success) {
    throw new Error("Failed to update order status");
  }

  return res.data.data;
};
