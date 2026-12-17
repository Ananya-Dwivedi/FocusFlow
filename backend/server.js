import "dotenv/config";
import app from "./app.js";
import pool from "./config/db.js";

const PORT = process.env.PORT || 5000;
let server;
let isShuttingDown = false;

function validateRequiredEnv() {
  const missing = [];

  if (!process.env.JWT_SECRET?.trim()) {
    missing.push("JWT_SECRET");
  }

  const hasDatabaseUrl = Boolean(process.env.DATABASE_URL?.trim());
  if (!hasDatabaseUrl) {
    if (!process.env.PGHOST?.trim()) missing.push("PGHOST");
    if (!process.env.PGUSER?.trim()) missing.push("PGUSER");
    if (!process.env.PGDATABASE?.trim()) missing.push("PGDATABASE");
  }

  if (missing.length > 0) {
    console.error(
      `Startup aborted. Missing required environment variable(s): ${missing.join(", ")}`,
    );
    process.exit(1);
  }
}

const shutdown = (signal) => {
  if (isShuttingDown) return;
  isShuttingDown = true;

  console.log(`${signal} received. Shutting down FocusFlow server...`);

  const forceExitTimer = setTimeout(() => {
    console.error("Graceful shutdown timed out. Forcing exit.");
    process.exit(1);
  }, 10000);
  forceExitTimer.unref();

  const closePoolAndExit = async (exitCode = 0) => {
    try {
      await pool.end();
      console.log("PostgreSQL pool closed.");
      process.exit(exitCode);
    } catch (poolError) {
      console.error("Error closing PostgreSQL pool:", poolError.message);
      process.exit(1);
    }
  };

  if (server) {
    server.close(async (closeError) => {
      if (closeError) {
        console.error("Error closing HTTP server:", closeError.message);
        await closePoolAndExit(1);
        return;
      }

      console.log("HTTP server closed.");
      await closePoolAndExit(0);
    });
  } else {
    closePoolAndExit(0);
  }
};

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

const startServer = async () => {
  validateRequiredEnv();

  try {
    const result = await pool.query("SELECT NOW()");

    console.log("PostgreSQL connected successfully!");
    console.log("Database time:", result.rows[0].now);

    server = app.listen(PORT, () => {
      console.log(`FocusFlow server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Database connection failed:", error);
    process.exit(1);
  }
};

startServer();
