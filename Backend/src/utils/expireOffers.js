import Offer from "../models/Offer.js";

export const expireOffers = async (io) => {
  const now = new Date();

  const expiredOffers = await Offer.find({
    status: "PENDING",
    expiresAt: { $lte: now },
  });

  for (const offer of expiredOffers) {
    offer.status = "EXPIRED";
    await offer.save();

    // 🔔 Notify provider
    io?.to(`provider:${offer.providerId}`).emit(
      "offer:expired",
      {
        intentId: offer.intentId,
        offerId: offer._id,
      }
    );
  }

  return expiredOffers.length;
};
