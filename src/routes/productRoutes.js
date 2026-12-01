/**
 * =============================================================================
 * INVENTORY AND DATA MANAGEMENT SYSTEM - WEB DEV ASSIGNMENT 3
 * Student Name: SHIVAM | Roll Number: 2501660042
 * =============================================================================
 * Module: src/routes/productRoutes.js
 * Route definitions mapping HTTP endpoints to controller actions.
 * =============================================================================
 */

const express = require("express");
const router = express.Router();
const productController = require("../controllers/productController");

// Keep report routes before /:id to avoid treating their names as IDs.
router.get("/low-stock", productController.getLowStockProducts);
router.get("/summary", productController.getCategorySummary);

router.route("/")
  .post(productController.createProduct)
  .get(productController.getProducts);

router.route("/:id")
  .get(productController.getProductById)
  .put(productController.updateProduct)
  .delete(productController.deleteProduct);

router.patch("/:id/stock", productController.adjustStock);

module.exports = router;
