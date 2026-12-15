import express from "express";
import {
  loginWithFirebase,
  resolvePhone,
  register,
} from "../controllers/auth.controller.js";

const router = express.Router();

/**
 * Signup (Email + Password + Phone)
 */
router.post("/register", register);

/**
 * Login (Email / Password / Google)
 */
router.post("/login", loginWithFirebase);

/**
 * Phone → Email resolver
 */
router.post("/resolve-phone", resolvePhone);

export default router;
