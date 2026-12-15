import mongoose from "mongoose";

const offerSchema = new mongoose.Schema(
  {
    intentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Intent",
      required: true,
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

    message: {
      type: String,
      trim: true,
      maxlength: 500,
    },

    status: {
      type: String,
      enum: ["PENDING", "ACCEPTED", "REJECTED", "EXPIRED"],
      default: "PENDING",
      index: true,
    },

    expiresAt: {
      type: Date,
      required: true,
    },
    notified: {
  type: Boolean,
  default: false,
},

  },
  { timestamps: true }
);

/**
 * =========================
 * Safe status transition guard (Mongoose v7 compatible)
 * =========================
 */
offerSchema.pre("save", async function () {
  if (!this.isModified("status")) return;

  const allowedTransitions = {
    PENDING: ["ACCEPTED", "REJECTED", "EXPIRED"],
    ACCEPTED: [],
    REJECTED: [],
    EXPIRED: [],
  };

  if (this.isNew) return;

  const prev = await this.constructor.findById(this._id).select("status");

  if (
    prev &&
    !allowedTransitions[prev.status].includes(this.status)
  ) {
    throw new Error(
      `Invalid offer status transition: ${prev.status} → ${this.status}`
    );
  }
});

/**
 * =========================
 * Indexes
 * =========================
 */

// One offer per provider per intent
offerSchema.index(
  { intentId: 1, providerId: 1 },
  {
    unique: true,
    partialFilterExpression: { status: "PENDING" },
  }
);

offerSchema.index({ intentId: 1, status: 1 });
offerSchema.index({ providerId: 1, createdAt: -1 });
offerSchema.index({ userId: 1, status: 1 });

// TTL auto delete expired pending offers
offerSchema.index(
  { expiresAt: 1 },
  {
    expireAfterSeconds: 0,
    partialFilterExpression: { status: "PENDING" },
  }
);

export default mongoose.model("Offer", offerSchema);
