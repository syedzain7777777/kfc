// server.js
const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const { Pool } = require("pg");

const app = express();
app.use(cors());
app.use(bodyParser.json());

const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASS,
  port: process.env.DB_PORT,
  ssl: { rejectUnauthorized: false }, // required for Render Postgres
});

// Test DB connection endpoint
app.get("/test-db", async (req, res) => {
  try {
    const result = await pool.query("SELECT NOW()");
    res.json({ dbTime: result.rows[0] });
  } catch (err) {
    console.error("DB connection error:", err);
    res.status(500).send("Database connection failed");
  }
});

// POST /customer - add new customer
app.post("/customer", async (req, res) => {
  const { username, quantity, price } = req.body;

  if (!username || !quantity || !price) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  try {
    const result = await pool.query(
      "INSERT INTO customer(username, quantity, price) VALUES($1, $2, $3) RETURNING *",
      [username, quantity, price]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error("Error inserting customer:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// Root endpoint
app.get("/", (req, res) => {
  res.send("KFC Backend is running!");
});

// Start server
const PORT = process.env.PORT || 8080;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
