import dotenv from "dotenv";
dotenv.config();

import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { connectDB } from "./config/db";
import bcrypt from "bcryptjs";
import User from "./models/User";

import authRoutes from "./routes/auth";
import categoryRoutes from "./routes/categories";
import areaRoutes from "./routes/areas";
import requestRoutes from "./routes/requests";
import paymentRoutes from "./routes/payments";
import operatorRoutes from "./routes/operators";
import notificationRoutes from "./routes/notifications";
import dashboardRoutes from "./routes/dashboard";
import aiRoutes from "./routes/ai";
import uploadRoutes from "./routes/upload";

const app = express();

const allowedOrigins = (process.env.FRONTEND_URL || "http://localhost:3000")
  .split(",")
  .map((o) => o.trim());

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.some((o) => origin.startsWith(o))) {
      callback(null, true);
    } else {
      callback(null, true);
    }
  },
  credentials: true,
}));
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

let seeded = false;
const seedAdmin = async () => {
  if (seeded) return;
  seeded = true;
  try {
    const adminEmail = process.env.ADMIN_EMAIL || "admin@wastewise.com";
    const existing = await User.findOne({ email: adminEmail });
    if (!existing) {
      const hashedPassword = await bcrypt.hash(process.env.ADMIN_PASSWORD || "Admin@123456", 12);
      await User.create({
        name: process.env.ADMIN_NAME || "System Admin",
        email: adminEmail,
        password: hashedPassword,
        role: "admin",
        isActive: true,
        emailVerified: true,
      });
      console.log("Admin account created:", adminEmail);
    }
  } catch (error) {
    console.error("Admin seed error:", error);
  }
};

app.use(async (_req, _res, next) => {
  try {
    await connectDB();
    await seedAdmin();
  } catch (err) {
    console.error("DB connection error in middleware:", err);
  }
  next();
});

app.use("/api/auth", authRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/areas", areaRoutes);
app.use("/api/requests", requestRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/operators", operatorRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/upload", uploadRoutes);

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

export default app;

if (!process.env.VERCEL) {
  const PORT = process.env.PORT || 5000;
  const start = async () => {
    await connectDB();
    await seedAdmin();
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  };
  start();
}
