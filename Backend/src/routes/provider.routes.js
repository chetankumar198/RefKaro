import express from "express";
import {
  registerProvider,
  getMyProviderProfile,
  updateProvider,
  getMyOrders,
  deleteMyProvider,
} from "../controllers/provider.controller.js";

import { protect } from "../middlewares/auth.middleware.js";
import { requireProvider, requireUser } from "../middlewares/role.middleware.js";

const router = express.Router();

/**
 * =====================
 * Provider Routes
 * =====================
 */

// USER → Register as provider (one-time upgrade)
router.post(
  "/register",
  protect,
  requireUser,
  registerProvider
);

// PROVIDER → Get my provider profile
router.get(
  "/me",
  protect,
  requireProvider,
  getMyProviderProfile
);

// PROVIDER → Update my provider profile
router.put(
  "/me",
  protect,
  requireProvider,
  updateProvider
);

// PROVIDER → Get my orders
router.get(
  "/orders",
  protect,
  requireProvider,
  getMyOrders
);

// PROVIDER → Delete my provider profile
router.delete(
  "/me",
  protect,
  requireProvider,
  deleteMyProvider
);

export default router;
