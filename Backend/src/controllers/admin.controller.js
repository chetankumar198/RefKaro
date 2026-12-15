import User from "../models/User.js";
import Provider from "../models/Provider.js";
import Order from "../models/Order.js";

/* ===============================
   ADMIN STATS
================================ */
export const getAdminStats = async (req, res) => {
  try {
    const users = await User.countDocuments();
    const providers = await Provider.countDocuments();
    const pendingProviders = await Provider.countDocuments({ status: "PENDING" });
    const orders = await Order.countDocuments();

    return res.status(200).json({
      success: true,
      data: {
        users,
        providers,
        pendingProviders,
        orders,
      },
    });
  } catch (error) {
    console.error("Admin Stats Error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

/* ===============================
   GET PENDING PROVIDERS
================================ */
export const getPendingProviders = async (req, res) => {
  try {
    const providers = await Provider.find({ status: "PENDING" })
      .populate("ownerId", "name email phone");

    res.status(200).json({ success: true, data: providers });
  } catch (error) {
    console.error("Pending Providers Error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

/* ===============================
   APPROVE PROVIDER (CRITICAL FIX)
================================ */
export const approveProvider = async (req, res) => {
  try {
    const provider = await Provider.findByIdAndUpdate(
      req.params.id,
      { status: "APPROVED" },
      { new: true }
    );

    if (!provider) {
      return res.status(404).json({
        success: false,
        message: "Provider not found",
      });
    }

    /**
     * 🔥 SYNC USER ROLE WITH PROVIDER STATUS
     */
    await User.findByIdAndUpdate(provider.ownerId, {
      $addToSet: { roles: "PROVIDER" }, // prevents duplicates
    });

    res.status(200).json({
      success: true,
      message: "Provider approved and role upgraded",
      data: provider,
    });
  } catch (error) {
    console.error("Approve Provider Error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

/* ===============================
   REJECT PROVIDER
================================ */
export const rejectProvider = async (req, res) => {
  try {
    const provider = await Provider.findByIdAndUpdate(
      req.params.id,
      { status: "REJECTED" },
      { new: true }
    );

    if (!provider) {
      return res.status(404).json({
        success: false,
        message: "Provider not found",
      });
    }

    /**
     * Optional safety: remove provider role if exists
     */
    await User.findByIdAndUpdate(provider.ownerId, {
      $pull: { roles: "PROVIDER" },
    });

    res.status(200).json({
      success: true,
      message: "Provider rejected",
      data: provider,
    });
  } catch (error) {
    console.error("Reject Provider Error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};
