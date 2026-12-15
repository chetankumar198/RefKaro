import mongoose from "mongoose";
import User from "./User.js";

const providerSchema = new mongoose.Schema(
  {
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    type: {
      type: String,
      enum: ["RESTAURANT", "COMPANY", "INDIVIDUAL"],
      required: true,
      index: true,
    },

    category: {
      type: String,
      enum: ["FOOD", "GROCERY", "SERVICE"],
      required: true,
      index: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },

    description: {
      type: String,
      trim: true,
      maxlength: 1000,
    },

    services: [
      {
        title: { type: String, required: true },
        description: String,
        basePrice: { type: Number, default: 0 },
        available: { type: Boolean, default: true },
      },
    ],

    location: {
      addressText: { type: String, default: "" },
      lat: { type: Number, default: null },
      lng: { type: Number, default: null },
    },

    contactPhone: { type: String, default: "" },

    onboardingType: {
      type: String,
      enum: ["SELF", "ADMIN"],
      default: "SELF",
    },

    status: {
      type: String,
      enum: ["PENDING", "APPROVED", "REJECTED"],
      default: "PENDING",
      index: true,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

/* Virtual populate owner */
providerSchema.virtual("user", {
  ref: "User",
  localField: "ownerId",
  foreignField: "_id",
  justOne: true,
});

/* Indexes */
providerSchema.index({ ownerId: 1, status: 1 });
providerSchema.index({ category: 1, status: 1 });

/**
 * ============================
 * 🔥 AUTO-SYNC USER ROLE SYSTEM
 * ============================
 * This runs EVERY time provider status is updated
 * Even if updated directly in MongoDB
 */
providerSchema.post("findOneAndUpdate", async function (doc) {
  if (!doc) return;

  // If provider just got approved
  if (doc.status === "APPROVED") {
    await User.findByIdAndUpdate(doc.ownerId, {
      $addToSet: { roles: "PROVIDER" },
    });
  }

  // If provider is rejected or deleted
  if (doc.status === "REJECTED") {
    await User.findByIdAndUpdate(doc.ownerId, {
      $pull: { roles: "PROVIDER" },
    });
  }
});

/**
 * Also protect direct .save() updates
 */
providerSchema.post("save", async function (doc) {
  if (doc.status === "APPROVED") {
    await User.findByIdAndUpdate(doc.ownerId, {
      $addToSet: { roles: "PROVIDER" },
    });
  }

  if (doc.status === "REJECTED") {
    await User.findByIdAndUpdate(doc.ownerId, {
      $pull: { roles: "PROVIDER" },
    });
  }
});

export default mongoose.model("Provider", providerSchema);
