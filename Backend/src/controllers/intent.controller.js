import Intent from "../models/Intent.js";
import Provider from "../models/Provider.js";

const ALLOWED_CATEGORIES = ["FOOD", "GROCERY", "SERVICE"];

/**
 * =====================
 * Create Intent (USER)
 * =====================
 */
export const createIntent = async (req, res, next) => {
  try {
    const { title, category, budget, deliveryTime, address, note } = req.body;

    if (!title || !category) {
      return next({
        statusCode: 400,
        message: "Title and category are required",
      });
    }

    const normalizedCategory = category.toString().toUpperCase();

    if (!ALLOWED_CATEGORIES.includes(normalizedCategory)) {
      return next({
        statusCode: 400,
        message: "Invalid category",
      });
    }

    const intent = await Intent.create({
      title: title.toString().trim(),
      category: normalizedCategory,
      budget,
      deliveryTime,
      address,
      note,
      userId: req.user._id,
      status: "OPEN",
    });

    return res.status(201).json({
      success: true,
      data: intent,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * =====================
 * Get My Intents (USER)
 * =====================
 */
export const getMyIntents = async (req, res, next) => {
  try {
    const intents = await Intent.find({
      userId: req.user._id,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      data: intents,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * =====================
 * Get Open Intents (PROVIDER) — MARKETPLACE FEED
 * =====================
 */
export const getOpenIntents = async (req, res) => {
  try {
    if (!req.user || !req.user._id) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    // Load APPROVED provider profile
    const provider = await Provider.findOne({
      ownerId: req.user._id,
      status: "APPROVED",
    });

    if (!provider) {
      return res.status(403).json({
        success: false,
        message: "Approved provider access only",
      });
    }

    /**
     * Category matching engine
     */
    let allowedIntentCategories = [];

    switch (provider.category) {
      case "FOOD":
        allowedIntentCategories = ["FOOD", "GROCERY"];
        break;

      case "SERVICE":
        allowedIntentCategories = ["SERVICE"];
        break;

      default:
        allowedIntentCategories = [];
    }

    console.log("🔍 Provider category:", provider.category);
    console.log("🔍 Allowed intent categories:", allowedIntentCategories);

    /**
     * 🔥 REAL MATCHING QUERY (FIXED)
     */
    const intents = await Intent.find({
      status: "OPEN",
      category: { $in: allowedIntentCategories },
    })
      .populate("userId", "phone")
      .sort({ createdAt: -1 });

    console.log("📦 Matched intents count:", intents.length);

    return res.status(200).json({
      success: true,
      data: intents,
    });
  } catch (error) {
    console.error("GET OPEN INTENTS ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch open intents",
    });
  }
};
