import Provider from "../models/Provider.js";
import User from "../models/User.js";
import Order from "../models/Order.js";

/**
 * SYSTEM-WIDE CATEGORY STANDARD
 */
const PROVIDER_CATEGORIES = ["FOOD", "ELECTRICIAN", "PLUMBER"];

/**
 * =========================
 * Register as Provider (USER → PENDING PROVIDER)
 * =========================
 */
export const registerProvider = async (req, res, next) => {
  try {
    let { category, description } = req.body;

    if (!category) {
      return next({
        statusCode: 400,
        message: "Category is required",
      });
    }

    category = category.toString().toUpperCase();

    if (!PROVIDER_CATEGORIES.includes(category)) {
      return next({
        statusCode: 400,
        message: "Invalid category",
      });
    }

    const existingProvider = await Provider.findOne({
      ownerId: req.user._id,
    });

    if (existingProvider) {
      return next({
        statusCode: 409,
        message: "Already registered as provider",
      });
    }

    const provider = await Provider.create({
      ownerId: req.user._id,
      type: "INDIVIDUAL",
      category,
      name: req.user.name || "Provider",
      description: description || "",
      contactPhone: req.user.phone || "",
      onboardingType: "SELF",
      status: "PENDING",
    });

    res.status(201).json({
      success: true,
      data: provider,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * =========================
 * Get My Provider Profile
 * =========================
 */
export const getMyProviderProfile = async (req, res, next) => {
  try {
    const provider = await Provider.findOne({
      ownerId: req.user._id,
    });

    if (!provider) {
      return next({
        statusCode: 404,
        message: "Provider not found",
      });
    }

    res.status(200).json({
      success: true,
      data: provider,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * =========================
 * Update My Provider Profile
 * =========================
 */
export const updateProvider = async (req, res, next) => {
  try {
    const forbiddenFields = ["ownerId", "status", "onboardingType", "_id"];
    forbiddenFields.forEach((field) => delete req.body[field]);

    const provider = await Provider.findOneAndUpdate(
      { ownerId: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );

    if (!provider) {
      return next({
        statusCode: 404,
        message: "Provider not found",
      });
    }

    res.status(200).json({
      success: true,
      data: provider,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * =========================
 * Provider → My Orders
 * =========================
 */
export const getMyOrders = async (req, res, next) => {
  try {
    const provider = await Provider.findOne({
      ownerId: req.user._id,
    });

    if (!provider) {
      return next({
        statusCode: 403,
        message: "Provider profile not found",
      });
    }

    const orders = await Order.find({
      providerId: provider._id,
    })
      .populate("intentId")
      .populate("userId", "phone")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: orders,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * =========================
 * Delete My Provider Profile
 * =========================
 */
export const deleteMyProvider = async (req, res, next) => {
  try {
    const provider = await Provider.findOneAndDelete({
      ownerId: req.user._id,
    });

    if (!provider) {
      return next({
        statusCode: 404,
        message: "Provider not found",
      });
    }

    // Remove PROVIDER role safely
    await User.findByIdAndUpdate(req.user._id, {
      $pull: { roles: "PROVIDER" },
    });

    res.status(200).json({
      success: true,
      message: "Provider deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};
