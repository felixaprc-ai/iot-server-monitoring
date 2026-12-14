
const { Pool } = require("pg");
require("dotenv").config();

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: {
        rejectUnauthorized: false
    }
});

pool.on("connect", () => {
    console.log("Database Neon berhasil terhubung!");
});

pool.on("error", (err) => {
    console.error("Database error:", err.message);
});

module.exports = pool;
