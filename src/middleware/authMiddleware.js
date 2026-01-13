// backend/src/middleware/authMiddleware.js
import jwt from "jsonwebtoken"// JWT
// Bí mật JWT
const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key-change-in-production"

// Middleware xác thực người dùng
export const authMiddleware = (req, res, next) => {
  try {
    // Lấy token từ cookie
    const token = req.cookies.auth_token
    // Nếu không có token, trả về lỗi
    if (!token) {
      return res.status(401).json({ error: "Unauthorized" })
    }
    // Giải mã token
    const decoded = jwt.verify(token, JWT_SECRET)
    // Gán userId vào req để sử dụng trong các controller
    req.userId = decoded.userId
    next()
  } catch (error) {
    return res.status(401).json({ error: "Invalid token" })
  }
}


