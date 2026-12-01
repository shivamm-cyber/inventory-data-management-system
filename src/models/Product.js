/**
 * =============================================================================
 * INVENTORY AND DATA MANAGEMENT SYSTEM - WEB DEV ASSIGNMENT 3
 * Student Name: SHIVAM | Roll Number: 2501660042
 * =============================================================================
 * Module: src/models/Product.js
 * Mongoose schema definition, validation rules, indexes, and virtual properties.
 * =============================================================================
 */

const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Product name is required"],
      trim: true,
      minlength: [2, "Product name must contain at least 2 characters"],
      maxlength: [100, "Product name cannot exceed 100 characters"]
    },
    sku: {
      type: String,
      required: [true, "SKU is required"],
      unique: true,
      trim: true,
      uppercase: true,
      minlength: [3, "SKU must contain at least 3 characters"]
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      trim: true
    },
    price: {
      type: Number,
      required: [true, "Price is required"],
      min: [0, "Price cannot be negative"]
    },
    quantity: {
      type: Number,
      required: [true, "Quantity is required"],
      min: [0, "Quantity cannot be negative"],
      validate: {
        validator: Number.isInteger,
        message: "Quantity must be a whole number"
      }
    },
    reorderLevel: {
      type: Number,
      required: [true, "Reorder level is required"],
      min: [0, "Reorder level cannot be negative"],
      validate: {
        validator: Number.isInteger,
        message: "Reorder level must be a whole number"
      },
      default: 10
    },
    supplier: {
      type: String,
      trim: true,
      default: "Not specified"
    }
  },
  { timestamps: true }
);

productSchema.index({ category: 1, price: 1 });

productSchema.virtual("stockValue").get(function () {
  return Number((this.price * this.quantity).toFixed(2));
});

productSchema.virtual("isLowStock").get(function () {
  return this.quantity <= this.reorderLevel;
});

productSchema.set("toJSON", { virtuals: true });
productSchema.set("toObject", { virtuals: true });

module.exports = mongoose.model("Product", productSchema);
