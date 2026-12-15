import express from "express";
import { protect } from "../middlewares/auth.middleware.js";
import { requireAdmin } from "../middlewares/role.middleware.js";

import Provider from "../models/Provider.js";
import User from "../models/User.js";

const router = express.Router();

/**
 * ===============================
 * ADMIN DASHBOARD STATS
 * GET /api/admin/stats
 * ===============================
 */
router.get("/stats", protect, requireAdmin, async (req, res, next) => {
  try {
    const users = await User.countDocuments();
    const providers = await Provider.countDocuments({ status: "APPROVED" });
    const pendingProviders = await Provider.countDocuments({
      status: "PENDING",
    });

    res.json({
      success: true,
      data: {
        users,
        providers,
        pendingProviders,
        orders: 0,
      },
    });
  } catch (err) {
    next(err);
  }
});

/**
 * ===============================
 * GET PENDING PROVIDERS
 * GET /api/admin/providers/pending
 * ===============================
 */
router.get(
  "/providers/pending",
  protect,
  requireAdmin,
  async (req, res, next) => {
    try {
      const providers = await Provider.find({ status: "PENDING" }).populate(
        "ownerId",
        "phone"
      );

      res.json({
        success: true,
        data: providers,
      });
    } catch (err) {
      next(err);
    }
  }
);

/**
 * ===============================
 * APPROVE PROVIDER
 * PATCH /api/admin/providers/:id/approve
 * ===============================
 */
router.patch(
  "/providers/:id/approve",
  protect,
  requireAdmin,
  async (req, res, next) => {
    try {
      const provider = await Provider.findById(req.params.id);

      if (!provider) {
        return next({
          statusCode: 404,
          message: "Provider not found",
        });
      }

      provider.status = "APPROVED";
      await provider.save();

      // Upgrade user role to PROVIDER
      await User.findByIdAndUpdate(provider.ownerId, {
        $addToSet: { roles: "PROVIDER" },
      });

      res.json({ success: true, data: provider });
    } catch (err) {
      next(err);
    }
  }
);

/**
 * ===============================
 * REJECT PROVIDER
 * PATCH /api/admin/providers/:id/reject
 * ===============================
 */
router.patch(
  "/providers/:id/reject",
  protect,
  requireAdmin,
  async (req, res, next) => {
    try {
      const provider = await Provider.findById(req.params.id);

      if (!provider) {
        return next({
          statusCode: 404,
          message: "Provider not found",
        });
      }

      provider.status = "REJECTED";
      await provider.save();

      res.json({ success: true, data: provider });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
