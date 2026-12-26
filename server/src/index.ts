import dotenv from "dotenv";
dotenv.config();

import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { connectDB } from "./config/db";
import bcrypt from "bcryptjs";
import User from "./models/User";
import Area from "./models/Area";
import Category from "./models/Category";
import CollectionRequest from "./models/CollectionRequest";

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
    await seedAreas();
    await seedSampleRequests();
  } catch (error) {
    console.error("Admin seed error:", error);
  }
};

const seedAreas = async () => {
  const count = await Area.countDocuments();
  if (count > 0) return;
  const areas = [
    { name: "Dhanmondi", city: "Dhaka", description: "Dhanmondi residential area" },
    { name: "Gulshan", city: "Dhaka", description: "Gulshan diplomatic zone" },
    { name: "Banani", city: "Dhaka", description: "Banani commercial area" },
    { name: "Mirpur", city: "Dhaka", description: "Mirpur residential zone" },
    { name: "Uttara", city: "Dhaka", description: "Uttara sector area" },
    { name: "Mohammadpur", city: "Dhaka", description: "Mohammadpur residential" },
    { name: "Motijheel", city: "Dhaka", description: "Motijheel commercial district" },
    { name: "Agrabad", city: "Chittagong", description: "Agrabad commercial area" },
    { name: "Nasirabad", city: "Chittagong", description: "Nasirabad housing" },
    { name: "GEC Circle", city: "Chittagong", description: "GEC area" },
    { name: "Shahjalal Upashahar", city: "Sylhet", description: "Sylhet residential" },
    { name: "Zindabazar", city: "Sylhet", description: "Zindabazar commercial" },
    { name: "Shaheb Bazar", city: "Rajshahi", description: "Rajshahi city center" },
    { name: "Sonadanga", city: "Khulna", description: "Khulna residential" },
    { name: "Choumuhani", city: "Noakhali", description: "Noakhali town center" },
  ];
  await Area.insertMany(areas);
  console.log("Areas seeded:", areas.length);
};

const seedSampleRequests = async () => {
  const count = await CollectionRequest.countDocuments();
  if (count > 0) return;
  const customer = await User.findOne({ email: "customer@wastewise.com" });
  const operator = await User.findOne({ email: "operator@wastewise.com" });
  const categories = await Category.find();
  const areas = await Area.find();
  if (!customer || !operator || categories.length === 0 || areas.length === 0) return;

  const cat1 = categories[0];
  const cat2 = categories.length > 1 ? categories[1] : categories[0];
  const area1 = areas[0];
  const area2 = areas.length > 1 ? areas[1] : areas[0];
  const now = new Date();
  const tomorrow = new Date(now.getTime() + 86400000);
  const nextWeek = new Date(now.getTime() + 7 * 86400000);

  const requests = [
    {
      requestNumber: "WW-2026-0001",
      customer: customer._id,
      operator: operator._id,
      wasteItems: [{ category: cat1._id, categoryName: cat1.name, estimatedWeight: 5, actualWeight: 4.8, pricePerKg: cat1.pricePerKg }],
      pickupAddress: "House 12, Road 5, Dhanmondi, Dhaka",
      area: area1._id,
      areaName: `${area1.name} - ${area1.city}`,
      preferredDate: now,
      preferredTimeSlot: "Morning (8:00 AM - 12:00 PM)",
      scheduledDate: now,
      scheduledTimeSlot: "Morning (8:00 AM - 12:00 PM)",
      collectionDate: now,
      estimatedFee: 5 * cat1.pricePerKg,
      finalFee: 4.8 * cat1.pricePerKg,
      status: "COMPLETED",
      paymentStatus: "PAID",
    },
    {
      requestNumber: "WW-2026-0002",
      customer: customer._id,
      operator: operator._id,
      wasteItems: [{ category: cat2._id, categoryName: cat2.name, estimatedWeight: 3, pricePerKg: cat2.pricePerKg }],
      pickupAddress: "Apt 4B, Gulshan Avenue, Dhaka",
      area: area2._id,
      areaName: `${area2.name} - ${area2.city}`,
      preferredDate: tomorrow,
      preferredTimeSlot: "Afternoon (12:00 PM - 4:00 PM)",
      scheduledDate: tomorrow,
      scheduledTimeSlot: "Afternoon (12:00 PM - 4:00 PM)",
      estimatedFee: 3 * cat2.pricePerKg,
      status: "SCHEDULED",
      paymentStatus: "UNPAID",
    },
    {
      requestNumber: "WW-2026-0003",
      customer: customer._id,
      wasteItems: [
        { category: cat1._id, categoryName: cat1.name, estimatedWeight: 10, pricePerKg: cat1.pricePerKg },
        { category: cat2._id, categoryName: cat2.name, estimatedWeight: 2, pricePerKg: cat2.pricePerKg },
      ],
      pickupAddress: "Sector 7, Uttara, Dhaka",
      area: areas.length > 4 ? areas[4]._id : area1._id,
      areaName: areas.length > 4 ? `${areas[4].name} - ${areas[4].city}` : `${area1.name} - ${area1.city}`,
      preferredDate: nextWeek,
      preferredTimeSlot: "Evening (4:00 PM - 8:00 PM)",
      estimatedFee: 10 * cat1.pricePerKg + 2 * cat2.pricePerKg,
      status: "REQUESTED",
      paymentStatus: "UNPAID",
    },
  ];

  await CollectionRequest.insertMany(requests);
  console.log("Sample requests seeded:", requests.length);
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
