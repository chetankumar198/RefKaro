import express from "express";
import { protect } from "../middlewares/auth.middleware.js";
import {
  requireUser,
  requireProvider,
} from "../middlewares/role.middleware.js";

import {
  getMyOrders,
  getProviderOrders,
  updateOrderStatus,
  rateOrder,
} from "../controllers/order.controller.js";

const router = express.Router();

/**
 * =====================
 * Order Routes
 * =====================
 */

// USER → Get my orders
router.get(
  "/me",
  protect,
  requireUser,
  getMyOrders
);

// PROVIDER → Get my orders
router.get(
  "/provider",
  protect,
  requireProvider,
  getProviderOrders
);

// PROVIDER → Update status of my order only
router.patch(
  "/provider/:orderId/status",
  protect,
  requireProvider,
  updateOrderStatus
);

// USER → Rate completed order ⭐
router.post(
  "/:orderId/rate",
  protect,
  requireUser,
  rateOrder
);

export default router;
