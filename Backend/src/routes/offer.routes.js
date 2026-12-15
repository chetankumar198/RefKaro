import express from "express";
import { protect } from "../middlewares/auth.middleware.js";
import {
  requireUser,
  requireProvider,
} from "../middlewares/role.middleware.js";

import {
  createOffer,
  acceptOffer,
  getOffersForIntent,
  getMyIntentOffers,
  rejectOffer, // ✅ ADD THIS
} from "../controllers/offer.controller.js";

const router = express.Router();

/**
 * =====================
 * Offer Routes
 * =====================
 */

// =====================
// PROVIDER
// =====================

// PROVIDER → Create offer for an intent
router.post(
  "/",
  protect,
  requireProvider,
  createOffer
);

// =====================
// USER
// =====================

// USER → 🔥 GLOBAL OFFER INBOX (ALL MY INTENTS)
router.get(
  "/my-intents",
  protect,
  requireUser,
  getMyIntentOffers
);

// USER → Get offers for one specific intent (detail page)
router.get(
  "/intent/:intentId",
  protect,
  requireUser,
  getOffersForIntent
);

// USER → Accept an offer
router.post(
  "/:offerId/accept",
  protect,
  requireUser,
  acceptOffer
);

// 🔥🔥 USER → REJECT / DISCARD an offer
router.post(
  "/:offerId/reject",
  protect,
  requireUser,
  rejectOffer
);

export default router;
