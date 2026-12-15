import mongoose from "mongoose";
import Order from "../models/Order.js";
import Provider from "../models/Provider.js";

/**
 * ======================
 * USER → My Orders
 * ======================
 */
export const getMyOrders = async (req, res, next) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.user._id);

    const orders = await Order.find({
      userId,
      status: { $in: ["PLACED", "IN_PROGRESS", "COMPLETED"] },
    })
      .populate("intentId", "title category")
      .populate("providerId", "name category")
      .sort({ createdAt: -1 });

    res.json({ success: true, data: orders });
  } catch (e) {
    next(e);
  }
};

/**
 * =========================
 * PROVIDER → My Orders
 * =========================
 */
export const getProviderOrders = async (req, res, next) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.user._id);

    const provider = await Provider.findOne({
      ownerId: userId,
      status: "APPROVED",
    });

    if (!provider) {
      return res.status(404).json({
        success: false,
        message: "Provider profile not found",
      });
    }

    const orders = await Order.find({
      providerId: provider._id,
      status: { $in: ["PLACED", "IN_PROGRESS", "COMPLETED"] },
    })
      .populate("intentId", "title category")
      .populate("userId", "name")
      .sort({ createdAt: -1 });

    res.json({ success: true, data: orders });
  } catch (error) {
    next(error);
  }
};

/**
 * =================================
 * PROVIDER → Update Order Status
 * =================================
 */
export const updateOrderStatus = async (req, res, next) => {
  try {
    const { orderId } = req.params;
    const { status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(orderId)) {
      return next({
        statusCode: 400,
        message: "Invalid orderId",
      });
    }

    const userId = new mongoose.Types.ObjectId(req.user._id);

    const provider = await Provider.findOne({
      ownerId: userId,
      status: "APPROVED",
    });

    if (!provider) {
      return next({
        statusCode: 403,
        message: "Approved provider access only",
      });
    }

    const allowedStatuses = ["IN_PROGRESS", "COMPLETED"];
    if (!allowedStatuses.includes(status)) {
      return next({
        statusCode: 400,
        message: "Invalid status",
      });
    }

    const order = await Order.findOne({
      _id: orderId,
      providerId: provider._id,
    });

    if (!order) {
      return next({
        statusCode: 404,
        message: "Order not found",
      });
    }

    if (status === "IN_PROGRESS" && order.status !== "PLACED") {
      return next({
        statusCode: 400,
        message: "Order cannot be started",
      });
    }

    if (status === "COMPLETED" && order.status !== "IN_PROGRESS") {
      return next({
        statusCode: 400,
        message: "Order cannot be completed",
      });
    }

    order.status = status;
    await order.save();

    res.status(200).json({
      success: true,
      data: order,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * =================================
 * USER → Rate Order (⭐)
 * =================================
 */
export const rateOrder = async (req, res, next) => {
  try {
    const { orderId } = req.params;
    const { rating, review } = req.body;

    if (!mongoose.Types.ObjectId.isValid(orderId)) {
      return next({
        statusCode: 400,
        message: "Invalid orderId",
      });
    }

    if (!rating || rating < 1 || rating > 5) {
      return next({
        statusCode: 400,
        message: "Rating must be between 1 and 5",
      });
    }

    const userId = new mongoose.Types.ObjectId(req.user._id);

    const order = await Order.findOne({
      _id: orderId,
      userId,
      status: "COMPLETED",
    });

    if (!order) {
      return next({
        statusCode: 404,
        message: "Order not eligible for rating",
      });
    }

    if (order.ratedAt) {
      return next({
        statusCode: 400,
        message: "Order already rated",
      });
    }

    // Save rating on order
    order.rating = rating;
    order.review = review || "";
    await order.save();

    // Update provider reputation
    await Provider.findByIdAndUpdate(order.providerId, {
      $inc: {
        ratingCount: 1,
        ratingTotal: rating,
      },
    });

    res.status(200).json({
      success: true,
      message: "Thank you for your feedback",
    });
  } catch (error) {
    next(error);
  }
};
