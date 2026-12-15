import jwt from "jsonwebtoken";
import admin from "../config/firebase.js";
import User from "../models/User.js";

/* ===============================
   JWT UTILS
================================ */
const signToken = (user) => {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET not configured");
  }

  return jwt.sign(
    {
      userId: user._id.toString(),
      roles: user.roles,
    },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
};

/* ===============================
   REGISTER (EMAIL + PASSWORD + PHONE)
================================ */
export const register = async (req, res) => {
  try {
    const { firebaseUid, email, phone, name, provider } = req.body;

    if (!firebaseUid || !email || !phone) {
      return res.status(400).json({
        success: false,
        message: "firebaseUid, email and phone are required",
      });
    }

    // 🔒 Prevent duplicate phone/email
    const existingUser = await User.findOne({
      $or: [{ firebaseUid }, { phone }, { email }],
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "User already exists. Please login.",
      });
    }

    const user = await User.create({
      firebaseUid,
      email,
      phone,
      name,
      provider: provider || "password",
      roles: ["USER"],
    });

    const token = signToken(user);

    res.cookie("token", token, {
      httpOnly: true,
      secure: false, // true in prod
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
      path: "/",
    });

    return res.status(201).json({
      success: true,
      token,
      user: {
        id: user._id,
        email: user.email,
        phone: user.phone,
        roles: user.roles,
      },
    });
  } catch (error) {
    console.error("REGISTER ERROR:", error);
    return res.status(500).json({
      success: false,
      message: "Signup failed",
    });
  }
};

/* ===============================
   LOGIN (EMAIL / GOOGLE)
================================ */
export const loginWithFirebase = async (req, res) => {
  try {
    const { idToken } = req.body;

    if (!idToken) {
      return res.status(400).json({
        success: false,
        message: "Firebase ID token required",
      });
    }

    const decoded = await admin.auth().verifyIdToken(idToken);

    const firebaseUid = decoded.uid;
    const email = decoded.email || null;
    const name = decoded.name || null;
    const provider = decoded.firebase?.sign_in_provider || "password";

    let user = await User.findOne({ firebaseUid });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Account not found. Please signup first.",
      });
    }

    const token = signToken(user);

    res.cookie("token", token, {
      httpOnly: true,
      secure: false,
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
      path: "/",
    });

    return res.status(200).json({
      success: true,
      token,
      user: {
        id: user._id,
        email: user.email,
        phone: user.phone || null,
        roles: user.roles,
      },
    });
  } catch (error) {
    console.error("AUTH ERROR:", error);
    return res.status(401).json({
      success: false,
      message: "Authentication failed",
    });
  }
};

/* ===============================
   RESOLVE PHONE → EMAIL
================================ */
export const resolvePhone = async (req, res) => {
  try {
    const { phone } = req.body;

    if (!phone) {
      return res.status(400).json({
        success: false,
        message: "Phone number is required",
      });
    }

    const user = await User.findOne({ phone });

    if (!user || !user.email) {
      return res.status(404).json({
        success: false,
        message: "No account found with this phone number",
      });
    }

    return res.status(200).json({
      success: true,
      email: user.email,
    });
  } catch (error) {
    console.error("RESOLVE PHONE ERROR:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to resolve phone number",
    });
  }
};
