import User from "../models/User.js"
// Thư viện mã hóa mật khẩu và tạo token
import bcrypt from "bcrypt"
// JWT
import jwt from "jsonwebtoken"

// Bí mật JWT
const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key-change-in-production"

// Đăng ký người dùng
export const register = async (req, res) => {
  try {
    const { email, password, confirmPassword, name, role, gender, birth_date } = req.body

    // Kiểm tra dữ liệu đầu vào
    if (!email || !password || !name) {
      return res.status(400).json({ error: "Missing required fields" })
    }
    // Kiểm tra mật khẩu xác nhận
    if (password !== confirmPassword) {
      return res.status(400).json({ error: "Passwords do not match" })
    }

    // Kiểm tra email đã tồn tại
    const existingUser = await User.findByEmail(email)
    if (existingUser) {
      return res.status(400).json({ error: "Email already exists" })
    }

    // Mã hóa mật khẩu
    const hashedPassword = await bcrypt.hash(password, 10)

    // Tạo user mới
    const newUser = await User.create({
      email,
      password: hashedPassword,
      name,
      role: role || "student",
      gender,
      birth_date,
    })

    // Tạo token
    const token = jwt.sign({ userId: newUser.id }, JWT_SECRET, { expiresIn: "7d" })
    // Lưu token trong cookie
    res.cookie("auth_token", token, {// cấu hình cookie
      httpOnly: true,// không cho truy cập từ JS phía client
      secure: process.env.NODE_ENV === "production",// chỉ gửi cookie qua HTTPS trong production
      sameSite: "lax",// chống CSRF
      maxAge: 7 * 24 * 60 * 60 * 1000,// 7 days
    })
    // Trả về thông tin user (không kèm mật khẩu)
    res.status(201).json({ user: newUser })
  } catch (error) {
    console.error("Register error:", error)
    res.status(500).json({ error: "Internal server error" })
  }
}

// Đăng nhập người dùng
export const login = async (req, res) => {
  try {
    const { email, password } = req.body
    // Kiểm tra dữ liệu đầu vào
    if (!email || !password) {
      return res.status(400).json({ error: "Missing email or password" })
    }

    // Tìm user theo email
    const user = await User.findByEmail(email)
    if (!user) {
      return res.status(401).json({ error: "Invalid credentials" })
    }

    // Kiểm tra mật khẩu
    const isValid = await bcrypt.compare(password, user.password)
    if (!isValid) {
      return res.status(401).json({ error: "Invalid credentials" })
    }

    // Tạo token
    const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: "7d" })

    res.cookie("auth_token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    })
    // Trả về thông tin user (không kèm mật khẩu)
    const { password: _pass, ...userWithoutPassword } = user
    res.json({ user: userWithoutPassword })
  } catch (error) {
    console.error("Login error:", error)
    res.status(500).json({ error: "Internal server error" })
  }
}

// Lấy thông tin user hiện tại
export const getCurrentUser = async (req, res) => {
  try {
    const user = await User.findById(req.userId)
    if (!user) {
      return res.status(404).json({ error: "User not found" })
    }
    res.json({ user })
  } catch (error) {
    console.error("Get user error:", error)
    res.status(500).json({ error: "Internal server error" })
  }
}

// Đăng xuất
export const logout = (req, res) => {
  res.clearCookie("auth_token")
  res.json({ success: true })
}
