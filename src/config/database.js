import pg from "pg";// PostgreSQL client
import dotenv from "dotenv";// Load .env
import path from "path";//Đường dẫn hệ thống
import { fileURLToPath } from "url";// __dirname trong ES module

const __filename = fileURLToPath(import.meta.url);// __filename trong ES module
const __dirname = path.dirname(__filename);// __dirname trong ES module

// Load .env
dotenv.config({ path: path.join(__dirname, "../../.env") });

const { Pool } = pg;
// Tạo pool kết nối
export const pool = new Pool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  user: process.env.DB_USER,       // postgres
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,   // my-web
});

// Hàm kiểm tra kết nối DB
export const testConnection = async () => {
  try {
    const res = await pool.query("SELECT NOW()");
    console.log("✅ Connected to PostgreSQL at:", res.rows[0].now);
  } catch (err) {
    console.error("❌ DB Connection Failed:", err.message);
  }
};
