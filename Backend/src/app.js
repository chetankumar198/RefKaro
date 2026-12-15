import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

import authRoutes from "./routes/auth.routes.js";
import userRoutes from "./routes/user.routes.js";
import providerRoutes from "./routes/provider.routes.js";
import intentRoutes from "./routes/intent.routes.js";
import offerRoutes from "./routes/offer.routes.js";
import orderRoutes from "./routes/order.routes.js";
import adminRoutes from "./routes/admin.routes.js";

import errorMiddleware from "./middlewares/error.middleware.js";

const app = express();

/**
 * =====================
 * Middleware
 * =====================
 */

/**
 * ✅ CORRECT CORS CONFIG FOR COOKIE AUTH
 */
app.use(
  cors({
    origin: [
      "http://localhost:5173",
      process.env.CLIENT_URL,
    ],
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

/**
 * ✅ MUST be before routes
 */
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
app.use(cookieParser());

/**
 * =====================
 * Health Check
 * =====================
 */
app.get("/ping", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Server is running",
  });
});

/**
 * =====================
 * API Routes
 * =====================
 */
app.use("/api/auth", authRoutes);
app.use("/api/user", userRoutes);
app.use("/api/provider", providerRoutes);
app.use("/api/intent", intentRoutes);
app.use("/api/offer", offerRoutes);
app.use("/api/orders", orderRoutes);

app.use("/api/admin", adminRoutes);

/**
 * =====================
 * 404 Handler
 * =====================
 */
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`,
  });
});

/**
 * =====================
 * Global Error Middleware
 * =====================
 */
app.use(errorMiddleware);

export default app;
