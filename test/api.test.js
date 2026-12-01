/**
 * =============================================================================
 * INVENTORY AND DATA MANAGEMENT SYSTEM - WEB DEV ASSIGNMENT 3
 * Student Name: SHIVAM | Roll Number: 2501660042
 * =============================================================================
 * Module: test/api.test.js
 * Automated verification tests for Express routing, schema validation,
 * input error handling, and controller behavior.
 * Run: npm test
 * =============================================================================
 */

const assert = require("node:assert/strict");
const http = require("node:http");
const mongoose = require("mongoose");
const Product = require("../src/models/Product");
const app = require("../src/app");

function request(server, method, path, body = null) {
  return new Promise((resolve, reject) => {
    const addr = server.address();
    const headers = { "Content-Type": "application/json" };
    const req = http.request(
      {
        hostname: "127.0.0.1",
        port: addr.port,
        path,
        method,
        headers
      },
      (res) => {
        let raw = "";
        res.on("data", (chunk) => (raw += chunk));
        res.on("end", () => {
          try {
            resolve({ status: res.statusCode, body: JSON.parse(raw) });
          } catch {
            resolve({ status: res.statusCode, raw });
          }
        });
      }
    );
    req.on("error", reject);
    if (body !== null) {
      req.write(typeof body === "string" ? body : JSON.stringify(body));
    }
    req.end();
  });
}

async function runTests() {
  // Stub Mongoose model methods for isolated controller & routing verification
  const sampleId = new mongoose.Types.ObjectId().toString();
  const sampleDoc = {
    _id: sampleId,
    name: "Gel Pen Pack of 15",
    sku: "STNY-PN-713",
    category: "Stationery",
    price: 120,
    quantity: 48,
    reorderLevel: 20,
    supplier: "Cello Pens",
    stockValue: 5760,
    isLowStock: false
  };

  const origCreate = Product.create;
  const origFind = Product.find;
  const origCount = Product.countDocuments;
  const origFindById = Product.findById;
  const origFindByIdAndUpdate = Product.findByIdAndUpdate;
  const origFindByIdAndDelete = Product.findByIdAndDelete;
  const origAggregate = Product.aggregate;
  const origFindOneAndUpdate = Product.findOneAndUpdate;
  const origExists = Product.exists;

  Product.create = async (payload) => {
    const doc = new Product(payload);
    await doc.validate();
    return { ...doc.toObject(), _id: sampleId };
  };

  Product.find = () => {
    const chain = {
      sort() { return chain; },
      skip() { return chain; },
      limit() { return Promise.resolve([sampleDoc]); }
    };
    // Support awaiting Product.find(...).sort(...) directly (for /low-stock)
    chain.then = (resolve, reject) => Promise.resolve([sampleDoc]).then(resolve, reject);
    return chain;
  };
  Product.countDocuments = async () => 1;
  Product.findById = async (id) => (id === sampleId ? sampleDoc : null);
  Product.findByIdAndUpdate = async (id, updates) =>
    id === sampleId ? { ...sampleDoc, ...updates } : null;
  Product.findByIdAndDelete = async (id) => (id === sampleId ? sampleDoc : null);
  Product.aggregate = async () => [
    {
      category: "Stationery",
      totalItems: 1,
      totalQuantity: 48,
      totalStockValue: 5760,
      avgPrice: 120
    }
  ];
  Product.findOneAndUpdate = async (query) => {
    if (query._id !== sampleId) return null;
    if (query.quantity.$gte > sampleDoc.quantity) return null;
    return { ...sampleDoc, quantity: sampleDoc.quantity + 10 };
  };
  Product.exists = async ({ _id }) => (_id === sampleId ? { _id } : null);

  const server = app.listen(0);
  let passed = 0;

  try {
    // 1. Root welcome endpoint
    const rootRes = await request(server, "GET", "/");
    assert.equal(rootRes.status, 200);
    assert.equal(rootRes.body.student, "SHIVAM");
    assert.equal(rootRes.body.rollNo, "2501660042");
    passed++;

    // 2. Health endpoint
    const healthRes = await request(server, "GET", "/api/health");
    assert.equal(healthRes.status, 200);
    assert.equal(healthRes.body.success, true);
    passed++;

    // 3. Schema validation virtuals
    const modelInstance = new Product({
      name: "Test Item",
      sku: "tst-001",
      category: "Hardware",
      price: 50,
      quantity: 5,
      reorderLevel: 10
    });
    assert.equal(modelInstance.sku, "TST-001");
    assert.equal(modelInstance.stockValue, 250);
    assert.equal(modelInstance.isLowStock, true);
    passed++;

    // 4. Create product (valid + validation error)
    const createOk = await request(server, "POST", "/api/products", {
      name: "Gel Pen Pack of 15",
      sku: "STNY-PN-713",
      category: "Stationery",
      price: 120,
      quantity: 48,
      reorderLevel: 20,
      supplier: "Cello Pens"
    });
    assert.equal(createOk.status, 201);
    assert.equal(createOk.body.sku, "STNY-PN-713");

    const createEmpty = await request(server, "POST", "/api/products", {});
    assert.equal(createEmpty.status, 400);
    passed++;

    // 5. List products + invalid query guards
    const listOk = await request(server, "GET", "/api/products?category=Stationery&sort=-price&page=1&limit=5");
    assert.equal(listOk.status, 200);
    assert.equal(listOk.body.total, 1);

    const badSort = await request(server, "GET", "/api/products?sort=hackerField");
    assert.equal(badSort.status, 400);

    const badPriceRange = await request(server, "GET", "/api/products?minPrice=500&maxPrice=100");
    assert.equal(badPriceRange.status, 400);
    passed++;

    // 6. Get by ID (valid & invalid ObjectId)
    const getOk = await request(server, "GET", `/api/products/${sampleId}`);
    assert.equal(getOk.status, 200);
    const badId = await request(server, "GET", "/api/products/not-an-objectid");
    assert.equal(badId.status, 400);
    passed++;

    // 7. Update & Stock adjustment
    const putOk = await request(server, "PUT", `/api/products/${sampleId}`, { price: 140 });
    assert.equal(putOk.status, 200);
    assert.equal(putOk.body.price, 140);

    const stockOk = await request(server, "PATCH", `/api/products/${sampleId}/stock`, { change: 10 });
    assert.equal(stockOk.status, 200);
    assert.equal(stockOk.body.product.quantity, 58);

    const stockBad = await request(server, "PATCH", `/api/products/${sampleId}/stock`, { change: 0 });
    assert.equal(stockBad.status, 400);
    passed++;

    // 8. Low-stock & Summary aggregation routes
    const lowStock = await request(server, "GET", "/api/products/low-stock");
    assert.equal(lowStock.status, 200);
    assert.equal(lowStock.body.count, 1);

    const summary = await request(server, "GET", "/api/products/summary");
    assert.equal(summary.status, 200);
    assert.equal(summary.body.categories, 1);
    passed++;

    // 9. Delete & 404 Not Found middleware
    const delOk = await request(server, "DELETE", `/api/products/${sampleId}`);
    assert.equal(delOk.status, 200);

    const notFoundRes = await request(server, "GET", "/api/unknown-route");
    assert.equal(notFoundRes.status, 404);
    assert.equal(notFoundRes.body.success, false);
    passed++;

    console.log(`All ${passed} API & model verification test groups PASSED!`);
  } finally {
    Product.create = origCreate;
    Product.find = origFind;
    Product.countDocuments = origCount;
    Product.findById = origFindById;
    Product.findByIdAndUpdate = origFindByIdAndUpdate;
    Product.findByIdAndDelete = origFindByIdAndDelete;
    Product.aggregate = origAggregate;
    Product.findOneAndUpdate = origFindOneAndUpdate;
    Product.exists = origExists;
    server.close();
  }
}

runTests().catch((err) => {
  console.error("Test failure:", err);
  process.exit(1);
});
