import "dotenv/config";
import app from "./app.js";
import db from "./models/index.js";
import seedAdmin from "./seeds/adminSeeder.js";
import seedTeacher from "./seeds/teacherSeeder.js";

// Application Configuration
const PORT = Number(process.env.PORT) || 4000;
const HOST = "0.0.0.0";

// Server Instance
let server;
let isShuttingDown = false;

// Global Error Handler
process.on("uncaughtException", (err) => {
  console.error("💥 UNCAUGHT EXCEPTION:", err);
  process.exit(1);
});

process.on("unhandledRejection", (reason) => {
  console.error("💥 UNHANDLED REJECTION:", reason);
  process.exit(1);
});

// Graceful Shutdown
async function shutdown(signal) {
  if (isShuttingDown) return;
  isShuttingDown = true;

  console.log(`\n${signal} received. Shutting down...`);

  const forceExit = setTimeout(() => {
    console.error("Forced shutdown.");
    process.exit(1);
  }, 10000);

  forceExit.unref();

  try {
    // Close HTTP Server
    if (server) {
      await new Promise((resolve, reject) => {
        server.close((err) => {
          if (err) reject(err);
          else resolve();
        });
      });

      console.log("✅ HTTP Server closed");
    }

    // Close Database Connection
    await db.sequelize.close();
    console.log("✅ Database connection closed");

    clearTimeout(forceExit);
    console.log("👋 Application shutdown complete");

    process.exit(0);
  } catch (err) {
    console.error("❌ Shutdown error:", err);
    process.exit(1);
  }
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));

// Start Application
async function start() {
  try {
    console.log("==========================================");
    console.log("Starting Rekam Perilaku API...");
    console.log("==========================================");

    // Database Authentication
    await db.sequelize.authenticate();
    console.log("✅ Database connected");

    // Database Synchronization
    await db.sequelize.sync();
    console.log("✅ Database synced");

    // Initial Account Seeders
    await seedAdmin(db);
    await seedTeacher(db);

    // Start HTTP Server
    server = app.listen(PORT, HOST, () => {
      console.log("==========================================");
      console.log("🚀 SERVER RUNNING");
      console.log(`LOCAL     = http://localhost:${PORT}`);
      console.log(`TAILSCALE = http://${process.env.TAILSCALE_HOST}:${PORT}`);
      console.log(`ENV       = ${process.env.NODE_ENV || "development"}`);
      console.log("==========================================");
    });
  } catch (err) {
    console.error("❌ SERVER STARTUP ERROR:", err);

    await db.sequelize.close().catch(() => {});
    process.exit(1);
  }
}

start();
