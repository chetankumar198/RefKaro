import express from "express";
import {
  createIntent,
  getMyIntents,
  getOpenIntents,
} from "../controllers/intent.controller.js";

import { protect } from "../middlewares/auth.middleware.js";
import {
  requireUser,
  requireProvider,
} from "../middlewares/role.middleware.js";

const router = express.Router();

/**
 * =====================
 * Intent Routes
 * =====================
 */

// USER → Create intent
router.post(
  "/",
  protect,
  requireUser,
  createIntent
);

// USER → Get my intents
router.get(
  "/me",
  protect,
  requireUser,
  getMyIntents
);

// PROVIDER → Get open intents
router.get(
  "/open",
  protect,
  requireProvider,
  getOpenIntents
);

export default router;
