import mongoose from "mongoose";

const intentSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    category: {
      type: String,
      enum: ["FOOD", "GROCERY", "SERVICE"],
      required: true,
      index: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    budget: {
      type: Number,
      min: 0,
      default: 0,
    },

    deliveryTime: {
      type: String,
      trim: true,
      default: "",
    },

    // ✅ Proper sub-schema (prevents phantom required bug)
    address: {
      label: {
        type: String,
        trim: true,
        default: "",
      },
      addressText: {
        type: String,
        trim: true,
        default: "",
      },
      lat: {
        type: Number,
        min: -90,
        max: 90,
        default: null,
      },
      lng: {
        type: Number,
        min: -180,
        max: 180,
        default: null,
      },
    },

    note: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },

  status: {
  type: String,
  enum: ["OPEN", "IN_PROGRESS", "CLOSED"],
  default: "OPEN",
  index: true,
},



  },
  { timestamps: true }
);

// Compound index for marketplace matching
intentSchema.index({ category: 1, status: 1 });

export default mongoose.model("Intent", intentSchema);
