import dotenv from "dotenv";
dotenv.config();

/**
 * =====================
 * Global Process Errors
 * =====================
 */
process.on("uncaughtException", (error) => {
  console.error("❌ UNCAUGHT EXCEPTION! Shutting down...");
  console.error(error);
  process.exit(1);
});

process.on("unhandledRejection", (reason) => {
  console.error("❌ UNHANDLED REJECTION! Shutting down...");
  console.error(reason);
  process.exit(1);
});

import http from "http";
import { Server } from "socket.io";

import app from "./app.js";
import connectDB from "./config/db.js";
import Offer from "./models/Offer.js";

const PORT = process.env.PORT || 5000;

/**
 * =====================
 * Start Server
 * =====================
 */
const startServer = async () => {
  try {
    await connectDB();

    const httpServer = http.createServer(app);

    /**
     * =====================
     * Socket.IO
     * =====================
     */
    const io = new Server(httpServer, {
      cors: {
        origin: "http://localhost:5173",
        credentials: true,
      },
    });

    // 🔥 Make io available in controllers
    app.use((req, _res, next) => {
      req.io = io;
      next();
    });

    /**
     * =====================
     * Socket Connections
     * =====================
     */
    io.on("connection", (socket) => {
      console.log("🔌 Socket connected:", socket.id);

      socket.on("join:provider", (providerId) => {
        if (!providerId) return;
        socket.join(`provider:${providerId}`);
        console.log("🏪 Provider joined:", providerId);
      });

      socket.on("join:user", (userId) => {
        if (!userId) return;
        socket.join(`user:${userId}`);
        console.log("👤 User joined:", userId);
      });

      socket.on("disconnect", () => {
        console.log("❌ Socket disconnected:", socket.id);
      });
    });

    /**
     * =====================
     * Auto-Expire Offers (every 5s)
     * =====================
     */
    setInterval(async () => {
      const now = new Date();

      const expiredOffers = await Offer.find({
        status: "PENDING",
        expiresAt: { $lte: now },
        notified: false,
      });

      for (const offer of expiredOffers) {
        offer.status = "EXPIRED";
        offer.notified = true;
        await offer.save();

        // 🔔 Notify provider (user did not respond)
        io.to(`provider:${offer.providerId}`).emit(
          "offer:expired",
          {
            offerId: offer._id,
            intentId: offer.intentId,
          }
        );
      }

      if (expiredOffers.length) {
        console.log(
          `⏱ Auto-expired ${expiredOffers.length} offers`
        );
      }
    }, 5000);

    /**
     * =====================
     * Start Listening
     * =====================
     */
    httpServer.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
    });

    /**
     * =====================
     * Graceful Shutdown
     * =====================
     */
    const shutdown = (signal) => {
      console.log(
        `\n🛑 Received ${signal}. Shutting down gracefully...`
      );
      httpServer.close(() => {
        console.log("✅ Server closed");
        process.exit(0);
      });
    };

    process.on("SIGTERM", shutdown);
    process.on("SIGINT", shutdown);
  } catch (error) {
    console.error("❌ Failed to start server:", error);
    process.exit(1);
  }
};

startServer();
