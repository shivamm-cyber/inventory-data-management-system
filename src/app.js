/**
 * =============================================================================
 * INVENTORY AND DATA MANAGEMENT SYSTEM - WEB DEV ASSIGNMENT 3
 * Student Name: SHIVAM | Roll Number: 2501660042
 * =============================================================================
 * Module: src/app.js
 * Express application setup, middleware registration, and API route mounting.
 * =============================================================================
 */

const express = require("express");
const mongoose = require("mongoose");
const productRoutes = require("./routes/productRoutes");
const notFound = require("./middleware/notFound");
const errorHandler = require("./middleware/errorHandler");

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/", (req, res) => {
  res.status(200).json({
    message: "Inventory and Data Management System API",
    student: "SHIVAM",
    rollNo: "2501660042",
    status: "running",
    endpoints: {
      health: "/api/health",
      products: "/api/products",
      lowStock: "/api/products/low-stock",
      summary: "/api/products/summary"
    }
  });
});

app.get("/api/health", (req, res) => {
  const dbStates = {
    0: "disconnected",
    1: "connected",
    2: "connecting",
    3: "disconnecting"
  };

  res.status(200).json({
    success: true,
    status: "ok",
    database: dbStates[mongoose.connection.readyState] || "unknown",
    uptimeSeconds: Math.round(process.uptime()),
    timestamp: new Date().toISOString()
  });
});

app.use("/api/products", productRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
