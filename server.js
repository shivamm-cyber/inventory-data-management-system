/**
 * =============================================================================
 * INVENTORY AND DATA MANAGEMENT SYSTEM - WEB DEV ASSIGNMENT 3
 * Student Name: SHIVAM | Roll Number: 2501660042
 * =============================================================================
 * Module: server.js
 * Application entry point with DB bootstrap and graceful shutdown.
 * =============================================================================
 */

require("dotenv").config();

const mongoose = require("mongoose");
const app = require("./src/app");
const connectDB = require("./src/config/db");

const PORT = process.env.PORT || 5000;

let server;

async function startServer() {
  try {
    await connectDB();
    server = app.listen(PORT, () => {
      console.log(`Inventory API running at http://localhost:${PORT}`);
      console.log(`Student: SHIVAM | Roll No: 2501660042`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
}

async function shutdown(signal) {
  console.log(`\n${signal} received. Shutting down gracefully...`);
  if (server) {
    server.close(async () => {
      await mongoose.connection.close();
      console.log("HTTP server and MongoDB connection closed.");
      process.exit(0);
    });
  } else {
    process.exit(0);
  }
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

startServer();
