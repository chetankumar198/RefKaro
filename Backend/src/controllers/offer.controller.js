import mongoose from "mongoose";
import Offer from "../models/Offer.js";
import Order from "../models/Order.js";
import Intent from "../models/Intent.js";
import Provider from "../models/Provider.js";

/**
 * ================================
 * Create Offer (PROVIDER → INTENT)
 * ================================
 */
export const createOffer = async (req, res, next) => {
  try {
    const { intentId, price, message } = req.body;

    if (!intentId || price === undefined) {
      return next({ statusCode: 400, message: "intentId and price are required" });
    }

    const intent = await Intent.findOne({
      _id: intentId,
      status: "OPEN",
    });

    if (!intent) {
      return next({ statusCode: 409, message: "Intent not available" });
    }

    const provider = await Provider.findOne({
      ownerId: req.user._id,
      status: "APPROVED",
    });

    if (!provider) {
      return next({ statusCode: 403, message: "Provider not approved" });
    }

    // 🔥 FORCE EXPIRE OLD OFFERS
    await Offer.updateMany(
      {
        intentId,
        providerId: provider._id,
        status: "PENDING",
        expiresAt: { $lte: new Date() },
      },
      { status: "EXPIRED" }
    );

    // ❌ Block only ACTIVE pending offer
    const exists = await Offer.findOne({
      intentId,
      providerId: provider._id,
      status: "PENDING",
      expiresAt: { $gt: new Date() },
    });

    if (exists) {
      return next({ statusCode: 409, message: "Offer already sent" });
    }

    const offer = await Offer.create({
      intentId,
      userId: intent.userId,
      providerId: provider._id,
      price,
      message,
      expiresAt: new Date(Date.now() + 90 * 1000), // 🔥 90 sec
      status: "PENDING",
    });

    // 🔔 Notify user
    req.io?.to(`user:${intent.userId}`).emit("offer:new", offer);

    res.status(201).json({ success: true, data: offer });
  } catch (error) {
    next(error);
  }
};


/**
 * ======================================
 * Accept Offer (USER → CREATE ORDER)
 * ======================================
 */
export const acceptOffer = async (req, res, next) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const offer = await Offer.findById(req.params.offerId).session(session);

    if (!offer) {
      throw { statusCode: 404, message: "Offer not found" };
    }

    const intent = await Intent.findById(offer.intentId).session(session);

    if (!intent || intent.userId.toString() !== req.user._id.toString()) {
      throw { statusCode: 403, message: "Not authorized" };
    }

    if (intent.status !== "OPEN") {
      throw { statusCode: 409, message: "Intent already closed" };
    }

    // 1. Accept this offer
    offer.status = "ACCEPTED";
    await offer.save({ session });

    // 2. Reject others
    await Offer.updateMany(
      { intentId: offer.intentId, _id: { $ne: offer._id } },
      { status: "REJECTED" },
      { session }
    );

    // 3. Close intent
    intent.status = "CLOSED";
    await intent.save({ session });

    // 4. Create order
    const order = await Order.create(
      [
        {
          intentId: offer.intentId,
          offerId: offer._id,
          userId: offer.userId,
          providerId: offer.providerId,
          price: offer.price,
          status: "PLACED",
        },
      ],
      { session }
    );

    await session.commitTransaction();

    res.status(200).json({
      success: true,
      message: "Offer accepted & order created",
      data: order[0],
    });
  } catch (error) {
    await session.abortTransaction();
    next(error);
  } finally {
    session.endSession();
  }
};


/**
 * ======================================
 * 🔥 GET ALL MY OFFERS (USER INBOX)
 * ======================================
 */
export const getMyIntentOffers = async (req, res, next) => {
  try {
    const offers = await Offer.find({
      userId: req.user._id, // ✅ FIXED (direct & correct)
      status: "PENDING",
      expiresAt: { $gt: new Date() },
    })
      .populate("providerId", "name category contactPhone")
      .populate("intentId", "title budget category")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: offers,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * ======================================
 * Get Offers for Single Intent (DETAIL)
 * ======================================
 */
export const getOffersForIntent = async (req, res, next) => {
  try {
    const { intentId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(intentId)) {
      return next({
        statusCode: 400,
        message: "Invalid intentId",
      });
    }

    const intent = await Intent.findOne({
      _id: intentId,
      userId: req.user._id,
    });

    if (!intent) {
      return next({
        statusCode: 404,
        message: "Intent not found",
      });
    }

    const offers = await Offer.find({
      intentId,
      status: "PENDING",
      expiresAt: { $gt: new Date() },
    })
      .sort({ price: 1 })
      .populate("providerId", "name category contactPhone");

    res.status(200).json({
      success: true,
      data: offers,
    });
  } catch (error) {
    next(error);
  }
};
export const rejectOffer = async (req, res) => {
  const userId = req.user._id;
  const { offerId } = req.params; // ✅ FIXED

  const offer = await Offer.findOne({
    _id: offerId,
    userId,
    status: "PENDING",
  });

  if (!offer) {
    return res.status(404).json({
      success: false,
      message: "Offer not found or already processed",
    });
  }

  offer.status = "REJECTED";
  await offer.save();

  return res.json({
    success: true,
    message: "Offer rejected",
    data: offer,
  });
};
