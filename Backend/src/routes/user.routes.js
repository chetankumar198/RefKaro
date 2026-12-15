import express from "express";
import {
  getProfile,
  updateProfile,
  addAddress,
  updateAddress,
} from "../controllers/user.controller.js";

import { protect } from "../middlewares/auth.middleware.js";
import { requireUser } from "../middlewares/role.middleware.js";

const router = express.Router();

/**
 * =====================
 * User Routes
 * =====================
 */

// USER → My profile
router.get(
  "/me",
  protect,
  requireUser,
  getProfile
);

// USER → Update my profile
router.put(
  "/me",
  protect,
  requireUser,
  updateProfile
);

// USER → Add address
router.post(
  "/me/address",
  protect,
  requireUser,
  addAddress
);

// USER → Update address
router.put(
  "/me/address/:addressId",
  protect,
  requireUser,
  updateAddress
);

export default router;
