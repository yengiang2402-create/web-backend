// backend/server.js
import express from "express";
import session from "express-session"; // ✅ thêm import session
import cors from "cors";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";
import morgan from "morgan";

dotenv.config();

import { testConnection } from "./src/config/database.js";
import authRoutes from "./src/routes/auth.js";
import assignmentRoutes from "./src/routes/assignments.js";
import documentRoutes from "./src/routes/documents.js";
import userRoutes from "./src/routes/user.js";
import testRoutes from "./src/routes/test.js";

const app = express();
const PORT = process.env.PORT || 5000;

// -------------------------
// Middleware
// -------------------------

// 1️⃣ CORS: phải đứng trước session và cookieParser
app.use(cors({
  origin: "https://smartedu-nine.vercel.app", // domain frontend
  credentials: true, // cho phép gửi cookie
}));

// 2️⃣ Cookie parser
app.use(cookieParser());

// 3️⃣ Session
app.use(session({
  secret: process.env.SESSION_SECRET || "mysecretkey",
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production", // true trên HTTPS
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    maxAge: 24 * 60 * 60 * 1000 // 1 ngày
  }
}));

// 4️⃣ Body parser
app.use(express.json());

// 5️⃣ HTTP logger
app.use(morgan("dev"));

// -------------------------
// Routes
// -------------------------

// Test route
app.get("/", (req, res) => {
  res.json({ message: "Backend OK!" });
});

// Health check
app.get("/api/health", (req, res) => {
  res.status(200).json({ status: "OK" });
});

// API group
app.use("/api/auth", authRoutes);
app.use("/api/assignments", assignmentRoutes);
app.use("/api/documents", documentRoutes);
app.use("/api/user", userRoutes);
app.use("/api/test", testRoutes);

// Phục vụ file tĩnh
app.use("/uploads", express.static("uploads"));

// -------------------------
// Start server
// -------------------------
app.listen(PORT, async () => {
  console.log(`🚀 Server running on port ${PORT}`);
  await testConnection();
});
