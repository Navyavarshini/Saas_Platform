import express from "express";
import { pool } from "../config/db.js";

const router = express.Router();

/**
 * Health check endpoint
 * GET /api/health
 */
router.get("/", async (req, res) => {
  try {
    // Verify database connection
    await pool.query("SELECT 1");

    return res.status(200).json({
      status: "ok",
      database: "connected"
    });
  } catch (error) {
    return res.status(500).json({
      status: "error",
      database: "disconnected"
    });
  }
});

export default router;