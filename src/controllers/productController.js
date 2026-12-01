/**
 * =============================================================================
 * INVENTORY AND DATA MANAGEMENT SYSTEM - WEB DEV ASSIGNMENT 3
 * Student Name: SHIVAM | Roll Number: 2501660042
 * =============================================================================
 * Module: src/controllers/productController.js
 * RESTful controller handlers for product CRUD, filtering, stock, and reports.
 * =============================================================================
 */

const mongoose = require("mongoose");
const Product = require("../models/Product");

const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

function isValidObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

// POST /api/products - Create a product
exports.createProduct = asyncHandler(async (req, res) => {
  if (!req.body || Object.keys(req.body).length === 0) {
    return res.status(400).json({
      success: false,
      message: "Request body is required to create a product"
    });
  }

  const product = await Product.create(req.body);
  res.status(201).json(product);
});

// GET /api/products - Get products with filtering, sorting and pagination
exports.getProducts = asyncHandler(async (req, res) => {
  const {
    category,
    search,
    minPrice,
    maxPrice,
    sort = "-createdAt",
    page = 1,
    limit = 10
  } = req.query;

  const filter = {};

  if (category) {
    filter.category = new RegExp(`^${escapeRegex(String(category).trim())}$`, "i");
  }

  if (search) {
    const safeSearch = escapeRegex(String(search).trim());
    filter.$or = [
      { name: new RegExp(safeSearch, "i") },
      { sku: new RegExp(safeSearch, "i") },
      { supplier: new RegExp(safeSearch, "i") }
    ];
  }

  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.price = {};
    if (minPrice !== undefined) {
      const parsedMin = Number(minPrice);
      if (!Number.isFinite(parsedMin) || parsedMin < 0) {
        return res.status(400).json({
          success: false,
          message: "minPrice must be a valid non-negative number"
        });
      }
      filter.price.$gte = parsedMin;
    }
    if (maxPrice !== undefined) {
      const parsedMax = Number(maxPrice);
      if (!Number.isFinite(parsedMax) || parsedMax < 0) {
        return res.status(400).json({
          success: false,
          message: "maxPrice must be a valid non-negative number"
        });
      }
      filter.price.$lte = parsedMax;
    }
    if (
      filter.price.$gte !== undefined &&
      filter.price.$lte !== undefined &&
      filter.price.$gte > filter.price.$lte
    ) {
      return res.status(400).json({
        success: false,
        message: "minPrice cannot be greater than maxPrice"
      });
    }
  }

  const pageNumber = Math.max(parseInt(page, 10) || 1, 1);
  const pageSize = Math.min(Math.max(parseInt(limit, 10) || 10, 1), 100);

  const allowedSortFields = [
    "name",
    "price",
    "quantity",
    "reorderLevel",
    "category",
    "createdAt",
    "updatedAt"
  ];
  const sortStr = String(sort || "-createdAt");
  const sortField = sortStr.startsWith("-") ? sortStr.slice(1) : sortStr;
  if (!allowedSortFields.includes(sortField)) {
    return res.status(400).json({
      success: false,
      message: `Invalid sort field. Allowed fields: ${allowedSortFields.join(", ")}`
    });
  }

  const sortOption = {};
  sortOption[sortField] = sortStr.startsWith("-") ? -1 : 1;

  const [products, total] = await Promise.all([
    Product.find(filter)
      .sort(sortOption)
      .skip((pageNumber - 1) * pageSize)
      .limit(pageSize),
    Product.countDocuments(filter)
  ]);

  res.status(200).json({
    success: true,
    total,
    page: pageNumber,
    totalPages: Math.ceil(total / pageSize),
    count: products.length,
    products
  });
});

// GET /api/products/:id - Get one product
exports.getProductById = asyncHandler(async (req, res) => {
  if (!isValidObjectId(req.params.id)) {
    return res.status(400).json({ success: false, message: "Invalid product ID format" });
  }

  const product = await Product.findById(req.params.id);
  if (!product) {
    return res.status(404).json({ success: false, message: "Product not found" });
  }
  res.status(200).json(product);
});

// PUT /api/products/:id - Update product details
exports.updateProduct = asyncHandler(async (req, res) => {
  if (!isValidObjectId(req.params.id)) {
    return res.status(400).json({ success: false, message: "Invalid product ID format" });
  }

  const body = req.body && typeof req.body === "object" ? req.body : {};
  const allowedFields = [
    "name",
    "sku",
    "category",
    "price",
    "quantity",
    "reorderLevel",
    "supplier"
  ];
  const updates = {};

  for (const field of allowedFields) {
    if (body[field] !== undefined) updates[field] = body[field];
  }

  if (Object.keys(updates).length === 0) {
    return res.status(400).json({
      success: false,
      message: "Provide at least one valid field to update"
    });
  }

  const product = await Product.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true
  });

  if (!product) {
    return res.status(404).json({ success: false, message: "Product not found" });
  }
  res.status(200).json(product);
});

// DELETE /api/products/:id - Delete product
exports.deleteProduct = asyncHandler(async (req, res) => {
  if (!isValidObjectId(req.params.id)) {
    return res.status(400).json({ success: false, message: "Invalid product ID format" });
  }

  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) {
    return res.status(404).json({ success: false, message: "Product not found" });
  }

  res.status(200).json({
    success: true,
    message: "Product deleted successfully",
    id: product._id
  });
});

// GET /api/products/low-stock - Low-stock report
exports.getLowStockProducts = asyncHandler(async (req, res) => {
  const lowStockItems = await Product.find({
    $expr: { $lte: ["$quantity", "$reorderLevel"] }
  }).sort({ quantity: 1 });

  res.status(200).json({
    success: true,
    count: lowStockItems.length,
    lowStockItems
  });
});

// GET /api/products/summary - Category-wise aggregation report
exports.getCategorySummary = asyncHandler(async (req, res) => {
  const summary = await Product.aggregate([
    {
      $group: {
        _id: "$category",
        totalItems: { $sum: 1 },
        totalQuantity: { $sum: "$quantity" },
        totalStockValue: { $sum: { $multiply: ["$price", "$quantity"] } },
        avgPrice: { $avg: "$price" }
      }
    },
    { $sort: { _id: 1 } },
    {
      $project: {
        _id: 0,
        category: "$_id",
        totalItems: 1,
        totalQuantity: 1,
        totalStockValue: { $round: ["$totalStockValue", 2] },
        avgPrice: { $round: ["$avgPrice", 2] }
      }
    }
  ]);

  res.status(200).json({
    success: true,
    categories: summary.length,
    summary
  });
});

// PATCH /api/products/:id/stock - Increase/decrease stock safely
exports.adjustStock = asyncHandler(async (req, res) => {
  if (!isValidObjectId(req.params.id)) {
    return res.status(400).json({ success: false, message: "Invalid product ID format" });
  }

  const change = Number(req.body?.change);

  if (!Number.isInteger(change) || change === 0) {
    return res.status(400).json({
      success: false,
      message: "change must be a non-zero integer (positive to add, negative to sell)"
    });
  }

  const product = await Product.findOneAndUpdate(
    { _id: req.params.id, quantity: { $gte: Math.max(0, -change) } },
    { $inc: { quantity: change } },
    { new: true, runValidators: true }
  );

  if (!product) {
    const exists = await Product.exists({ _id: req.params.id });
    if (!exists) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }
    return res.status(400).json({
      success: false,
      message: "Insufficient stock for this operation"
    });
  }

  res.status(200).json({
    success: true,
    message: "Stock updated successfully",
    product
  });
});

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
