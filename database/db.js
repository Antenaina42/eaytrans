try {
  require("dotenv").config();
} catch {
  // Ignore if dotenv is not needed in production environment
}

const mysql = require("mysql2/promise");

if (!process.env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL is not defined. Please configure it in Hostinger Environment Variables or .env."
  );
}

const pool = mysql.createPool(process.env.DATABASE_URL);

// Test the connection when executed directly: node database/db.js
if (require.main === module) {
  pool
    .query("SELECT 1")
    .then(() => {
      console.log("Connected to MySQL");
      return pool.end();
    })
    .catch((err) => {
      console.error("Connection error:", err);
      process.exit(1);
    });
}

module.exports = pool;
