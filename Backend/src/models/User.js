import mongoose from "mongoose";

const addressSchema = new mongoose.Schema(
  {
    label: {
      type: String,
      trim: true,
      maxlength: 50,
      required: true,
    },
    addressText: {
      type: String,
      trim: true,
      maxlength: 500,
      required: true,
    },
    lat: {
      type: Number,
      min: -90,
      max: 90,
    },
    lng: {
      type: Number,
      min: -180,
      max: 180,
    },
    isDefault: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

const userSchema = new mongoose.Schema(
  {
    firebaseUid: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },

    name: {
      type: String,
      trim: true,
      maxlength: 100,
    },

    /**
     * 🔥 PHONE IS OPTIONAL (COLLECT LATER)
     */
    phone: {
      type: String,
      trim: true,
      unique: true,
      sparse: true,   // ✅ allows multiple nulls
      index: true,
      default: null,  // ✅ no validation error
    },

    email: {
      type: String,
      trim: true,
      lowercase: true,
      unique: true,
      sparse: true,
      index: true,
    },

    roles: {
      type: [String],
      enum: ["USER", "PROVIDER", "ADMIN"],
      default: ["USER"],
      index: true,
    },

    addresses: {
      type: [addressSchema],
      default: [],
    },
  },
  { timestamps: true }
);

/**
 * =========================
 * Ensure only one default address
 * =========================
 */
userSchema.pre("save", function () {
  if (this.addresses?.length) {
    let foundDefault = false;

    this.addresses = this.addresses.map((addr) => {
      if (addr.isDefault) {
        if (foundDefault) addr.isDefault = false;
        foundDefault = true;
      }
      return addr;
    });
  }
});

/**
 * =========================
 * Normalize phone number
 * =========================
 */
userSchema.pre("save", function () {
  if (this.phone) {
    this.phone = this.phone.replace(/\s+/g, "");
  }
});

const User = mongoose.model("User", userSchema);
export default User;
