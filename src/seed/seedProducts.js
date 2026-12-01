/**
 * =============================================================================
 * INVENTORY AND DATA MANAGEMENT SYSTEM - WEB DEV ASSIGNMENT 3
 * Student Name: SHIVAM | Roll Number: 2501660042
 * =============================================================================
 * Module: src/seed/seedProducts.js
 * Populates MongoDB with realistic sample inventory products (normal & low-stock).
 * Run: npm run seed
 * =============================================================================
 */

require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("../config/db");
const Product = require("../models/Product");

const sampleProducts = [
  {
    name: "Gel Pen Pack of 15",
    sku: "STNY-PN-713",
    category: "Stationery",
    price: 120,
    quantity: 48,
    reorderLevel: 20,
    supplier: "Cello Pens"
  },
  {
    name: "A4 Ruled Spiral Notebook (300 Pages)",
    sku: "STNY-NB-204",
    category: "Stationery",
    price: 95,
    quantity: 8,
    reorderLevel: 15,
    supplier: "Classmate India"
  },
  {
    name: "Wireless Ergonomic Optical Mouse",
    sku: "ELEC-MS-401",
    category: "Electronics",
    price: 699,
    quantity: 25,
    reorderLevel: 10,
    supplier: "LogiTech Distributors"
  },
  {
    name: "USB-C 7-in-1 Multiport Hub",
    sku: "ELEC-HB-882",
    category: "Electronics",
    price: 1499,
    quantity: 4,
    reorderLevel: 8,
    supplier: "Anker Direct"
  },
  {
    name: "Mechanical Keyboard (Blue Switches)",
    sku: "ELEC-KB-510",
    category: "Electronics",
    price: 2499,
    quantity: 14,
    reorderLevel: 5,
    supplier: "Keychron Supplies"
  },
  {
    name: "Whiteboard Dry-Erase Markers (Set of 6)",
    sku: "OFFC-MK-112",
    category: "Office Supplies",
    price: 180,
    quantity: 6,
    reorderLevel: 12,
    supplier: "Camlin Corp"
  },
  {
    name: "Heavy-Duty Metal Stapler + 1000 Pins",
    sku: "OFFC-ST-309",
    category: "Office Supplies",
    price: 250,
    quantity: 32,
    reorderLevel: 10,
    supplier: "Kangaro Office"
  },
  {
    name: "Adjustable Aluminum Laptop Stand",
    sku: "HDWR-LS-615",
    category: "Hardware",
    price: 899,
    quantity: 18,
    reorderLevel: 8,
    supplier: "Portronics"
  }
];

async function seedDatabase() {
  try {
    await connectDB();

    let inserted = 0;
    let skipped = 0;

    for (const item of sampleProducts) {
      const exists = await Product.findOne({ sku: item.sku });
      if (exists) {
        skipped += 1;
      } else {
        await Product.create(item);
        inserted += 1;
      }
    }

    console.log(`Seed complete -> Inserted: ${inserted}, Already present (skipped): ${skipped}`);
  } catch (error) {
    console.error("Seeding failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
}

seedDatabase();
