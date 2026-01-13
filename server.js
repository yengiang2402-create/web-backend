// backend/server.js
import express from "express";// Khung ứng dụng web
import cors from "cors";// Cho phép chia sẻ tài nguyên chéo nguồn
import cookieParser from "cookie-parser";// Phân tích cookie
import dotenv from "dotenv";//  Quản lý biến môi trường
dotenv.config(); // Load biến môi trường từ .env

// Import hàm kiểm tra kết nối DB

import { testConnection } from "./src/config/database.js";

// Import routes
import authRoutes from "./src/routes/auth.js";
import assignmentRoutes from "./src/routes/assignments.js";
import documentRoutes from "./src/routes/documents.js";
import userRoutes from "./src/routes/user.js";
import testRoutes from "./src/routes/test.js";
import morgan from "morgan";

// Tạo ứng dụng Express
const app = express();
// Cổng server
const PORT = process.env.PORT || 5000;

// ✅ CORS cho frontend cross-site cookie
app.use(cors({
  origin: "https://smartedu-nine.vercel.app", // domain frontend của bạn
  credentials: true, // bắt buộc để gửi cookie
}));
// Ghi log yêu cầu HTTP
app.use(morgan("dev"))
// Phân tích JSON và cookie
app.use(express.json());
// Phân tích cookie
app.use(cookieParser());

// Test route
app.get("/", (req, res) => {
  res.json({ message: "Backend OK!" });
});

// Health check route
app.get("/api/health", (req, res) => {
  res.status(200).json({ status: "OK" });
});


// API group
app.use("/api/auth", authRoutes);
app.use("/api/assignments", assignmentRoutes);
app.use("/api/documents", documentRoutes);
app.use("/api/user", userRoutes);
app.use("/api/test", testRoutes);

// Phục vụ file tĩnh từ thư mục uploads
app.use("/uploads", express.static("uploads"));

// Khởi động server
app.listen(PORT, async () => {
  console.log(`🚀 Server running on port ${PORT}`);

  // Kiểm tra kết nối DB khi server khởi động
  await testConnection();
});
