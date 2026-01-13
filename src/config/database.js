import pg from "pg";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env
dotenv.config({ path: path.join(__dirname, "../../.env") });

const { Pool } = pg;

// Pool kết nối
export const pool = new Pool({
  connectionString: process.env.DATABASE_URL, // dùng DATABASE_URL
  ssl: {
    rejectUnauthorized: false // bắt buộc khi dùng Postgres Render
  }
});

// Test connection
export const testConnection = async () => {
  try {
    const res = await pool.query("SELECT NOW()");
    console.log("✅ Connected to PostgreSQL at:", res.rows[0].now);
  } catch (err) {
    console.error("❌ DB Connection Failed:", err.message);
  }
};
