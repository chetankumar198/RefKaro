import mongoose from "mongoose";
import User from "../models/User.js";

/**
 * =====================
 * Get My Profile
 * =====================
 */
export const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select(
      "name phone email roles addresses"
    );

    if (!user) {
      return next({
        statusCode: 404,
        message: "User not found",
      });
    }

    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * =====================
 * Update My Profile
 * =====================
 */
export const updateProfile = async (req, res, next) => {
  try {
    const { name, email } = req.body;

    const updateData = {};

    if (name) updateData.name = name.toString().trim();
    if (email) updateData.email = email.toString().trim().toLowerCase();

    const user = await User.findByIdAndUpdate(
      req.user._id,
      updateData,
      { new: true, runValidators: true }
    ).select("name phone email roles addresses");

    if (!user) {
      return next({
        statusCode: 404,
        message: "User not found",
      });
    }

    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * =====================
 * Add Address
 * =====================
 */
export const addAddress = async (req, res, next) => {
  try {
    const { label, addressText, lat, lng, isDefault } = req.body;

    if (!label || !addressText) {
      return next({
        statusCode: 400,
        message: "Label and addressText are required",
      });
    }

    const user = await User.findById(req.user._id);

    if (!user) {
      return next({
        statusCode: 404,
        message: "User not found",
      });
    }

    if (isDefault) {
      user.addresses.forEach((a) => (a.isDefault = false));
    }

    user.addresses.push({
      label: label.toString().trim(),
      addressText: addressText.toString().trim(),
      lat,
      lng,
      isDefault: !!isDefault,
    });

    await user.save();

    res.status(200).json({
      success: true,
      data: user.addresses,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * =====================
 * Update Address
 * =====================
 */
export const updateAddress = async (req, res, next) => {
  try {
    const { addressId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(addressId)) {
      return next({
        statusCode: 400,
        message: "Invalid address id",
      });
    }

    const { label, addressText, lat, lng, isDefault } = req.body;

    const user = await User.findById(req.user._id);

    if (!user) {
      return next({
        statusCode: 404,
        message: "User not found",
      });
    }

    const address = user.addresses.id(addressId);

    if (!address) {
      return next({
        statusCode: 404,
        message: "Address not found",
      });
    }

    if (isDefault) {
      user.addresses.forEach((a) => (a.isDefault = false));
    }

    if (label !== undefined) address.label = label.toString().trim();
    if (addressText !== undefined)
      address.addressText = addressText.toString().trim();
    if (lat !== undefined) address.lat = lat;
    if (lng !== undefined) address.lng = lng;
    if (isDefault !== undefined) address.isDefault = !!isDefault;

    await user.save();

    res.status(200).json({
      success: true,
      data: user.addresses,
    });
  } catch (error) {
    next(error);
  }
};
