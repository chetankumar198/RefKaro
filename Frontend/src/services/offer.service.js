import api from "./api";

/**
 * =========================
 * Create Offer (PROVIDER)
 * =========================
 */
export const createOffer = async ({ intentId, price, message }) => {
  if (!intentId) throw new Error("intentId is required");
  if (price === undefined || price === null)
    throw new Error("price is required");

  try {
    const res = await api.post("/offer", {
      intentId,
      price,
      message,
    });

    if (!res.data || res.data.success !== true) {
      throw new Error("Invalid create offer response");
    }

    return res.data.data;
  } catch (error) {
    throw new Error(
      error?.response?.data?.message ||
        error.message ||
        "Failed to create offer"
    );
  }
};

/**
 * =========================
 * 🔥 USER INBOX — ALL OFFERS FOR MY INTENTS
 * =========================
 */
export const getMyIntentOffers = async () => {
  try {
    const res = await api.get("/offer/my-intents");

    if (!res.data || res.data.success !== true) {
      throw new Error("Invalid my offers response");
    }

    return res.data.data;
  } catch (error) {
    throw new Error(
      error?.response?.data?.message ||
        "Failed to load my offers"
    );
  }
};

/**
 * =========================
 * Get Offers for Single Intent (DETAIL PAGE)
 * =========================
 */
export const getOffersForIntent = async (intentId) => {
  if (!intentId) throw new Error("intentId is required");

  try {
    const res = await api.get(`/offer/intent/${intentId}`);

    if (!res.data || res.data.success !== true) {
      throw new Error("Invalid offers response");
    }

    return res.data.data;
  } catch (error) {
    throw new Error(
      error?.response?.data?.message ||
        "Failed to load offers"
    );
  }
};

/**
 * =========================
 * Accept Offer (USER)
 * =========================
 */
export const acceptOffer = async (offerId) => {
  if (!offerId) throw new Error("offerId is required");

  try {
    const res = await api.post(`/offer/${offerId}/accept`);

    if (!res.data || res.data.success !== true) {
      throw new Error("Invalid accept response");
    }

    return res.data.data;
  } catch (error) {
    throw new Error(
      error?.response?.data?.message ||
        "Failed to accept offer"
    );
  }
};
/**
 * =========================
 * Reject Offer (USER)
 * =========================
 */
export const rejectOffer = async (offerId) => {
  if (!offerId) throw new Error("offerId is required");

  try {
    const res = await api.post(`/offer/${offerId}/reject`);

    if (!res.data || res.data.success !== true) {
      throw new Error("Invalid reject response");
    }

    return true;
  } catch (error) {
    throw new Error(
      error?.response?.data?.message ||
        "Failed to reject offer"
    );
  }
};
