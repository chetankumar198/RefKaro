import mongoose from "mongoose";

const orderSchema = new mongoose.Schema(
  {
    intentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Intent",
      required: true,
      immutable: true,
    },

    offerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Offer",
      required: true,
      unique: true,
      immutable: true,
      index: true,
    },

    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      immutable: true,
      index: true,
    },

    providerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Provider",
      required: true,
      immutable: true,
      index: true,
    },

    price: {
      type: Number,
      required: true,
      min: 0,
    },

    status: {
      type: String,
      enum: ["PLACED", "IN_PROGRESS", "COMPLETED", "CANCELLED"],
      default: "PLACED",
      index: true,
    },

    /* =========================
       ⭐ Rating & Review
       ========================= */

    rating: {
      type: Number,
      min: 1,
      max: 5,
      index: true,
    },

    review: {
      type: String,
      trim: true,
      maxlength: 500,
    },

    ratedAt: {
      type: Date,
    },
  },
  { timestamps: true }
);

/**
 * =========================
 * Safe lifecycle enforcement
 * =========================
 */
orderSchema.pre("save", async function () {
  // ---------- STATUS TRANSITION ----------
  if (this.isModified("status")) {
    const prev = await this.constructor
      .findById(this._id)
      .select("status");

    if (prev) {
      const allowedTransitions = {
        PLACED: ["IN_PROGRESS", "CANCELLED"],
        IN_PROGRESS: ["COMPLETED", "CANCELLED"],
        COMPLETED: [],
        CANCELLED: [],
      };

      const from = prev.status;
      const to = this.status;

      if (!allowedTransitions[from].includes(to)) {
        throw new Error(
          `Invalid order status transition: ${from} → ${to}`
        );
      }
    }
  }

  // ---------- RATING SAFETY ----------
  if (this.isModified("rating")) {
    if (this.status !== "COMPLETED") {
      throw new Error(
        "Rating is allowed only after order completion"
      );
    }

    if (this.ratedAt) {
      throw new Error(
        "Order has already been rated"
      );
    }

    this.ratedAt = new Date();
  }
});

/**
 * =========================
 * Indexes
 * =========================
 */
orderSchema.index({ userId: 1, status: 1 });
orderSchema.index({ providerId: 1, status: 1 });
orderSchema.index({ intentId: 1 }, { unique: true });
orderSchema.index({ providerId: 1, rating: 1 });

export default mongoose.model("Order", orderSchema);
