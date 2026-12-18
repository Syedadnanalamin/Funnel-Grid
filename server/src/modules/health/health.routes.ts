import { Router } from "express";
import { pool } from "../../config/db";

const router = Router();

/** GET /api/v1/health — liveness + database reachability */
router.get("/health", async (_req, res) => {
  let database: "up" | "down" = "up";
  try {
    await pool.query("SELECT 1");
  } catch {
    database = "down";
  }

  res.status(database === "up" ? 200 : 503).json({
    success: database === "up",
    message: database === "up" ? "Server is healthy" : "Database unreachable",
    data: { status: database === "up" ? "ok" : "degraded", database, uptime: process.uptime() },
  });
});

export const healthRoutes = router;
