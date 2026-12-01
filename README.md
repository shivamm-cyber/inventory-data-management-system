# Inventory and Data Management System — Web Dev Assignment 3

**Student Name:** SHIVAM  
**University Roll No:** 2501660042  
**Tech Stack:** Node.js, Express.js, MongoDB, Mongoose, dotenv

A RESTful backend API for managing product inventory, safe atomic stock adjustments, advanced search/filtering/pagination, low-stock alerts, and category-wise aggregation analytics.

---

## 1. Requirements

- Node.js (v18+ / LTS recommended)
- MongoDB Community Server running locally, or a MongoDB Atlas connection string
- Postman (collection included in `postman-examples.json`)

---

## 2. Setup & Run Locally

1. Clone the repository and open the folder:

   ```bash
   git clone https://github.com/shivamm-cyber/inventory-data-management-system.git
   cd inventory-data-management-system
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Create your environment file by copying `.env.example` to `.env`:

   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/inventory_management
   NODE_ENV=development
   ```

4. *(Optional)* Seed sample inventory data (8 products across 4 categories, including low-stock items):

   ```bash
   npm run seed
   ```

5. Start the API server:

   ```bash
   npm start
   ```

6. Open `http://localhost:5000` in your browser or Postman. You will see the API welcome payload with student metadata and endpoint list.

> **Note:** Make sure MongoDB is running before executing `npm start` or `npm run seed`.

---

## 3. Running Automated Verification Tests

Run the automated test suite (no external test framework required):

```bash
npm test
```

---

## 4. API Endpoints

Base URL: `http://localhost:5000`

| Method | Endpoint | Purpose |
| :--- | :--- | :--- |
| `GET` | `/` | API welcome & endpoint directory |
| `GET` | `/api/health` | Service & MongoDB connection health check |
| `POST` | `/api/products` | Create a new product |
| `GET` | `/api/products` | List products (filter, search, sort, paginate) |
| `GET` | `/api/products/:id` | Fetch a single product by ID |
| `PUT` | `/api/products/:id` | Update product details |
| `DELETE` | `/api/products/:id` | Delete a product |
| `PATCH` | `/api/products/:id/stock` | Atomically increase/decrease stock (prevents negative stock) |
| `GET` | `/api/products/low-stock` | Report items where `quantity <= reorderLevel` |
| `GET` | `/api/products/summary` | Category-wise MongoDB aggregation report |

---

## 5. Postman & Query Examples

Import `postman-examples.json` directly into Postman, or test the query parameters below:

### Create a Product (`POST /api/products`)

```json
{
  "name": "Gel Pen Pack of 15",
  "sku": "STNY-PN-713",
  "category": "Stationery",
  "price": 120,
  "quantity": 48,
  "reorderLevel": 20,
  "supplier": "Cello Pens"
}
```

### Filtering, Searching, Sorting & Pagination

```text
GET http://localhost:5000/api/products?category=Stationery
GET http://localhost:5000/api/products?search=pen
GET http://localhost:5000/api/products?minPrice=50&maxPrice=500
GET http://localhost:5000/api/products?sort=price
GET http://localhost:5000/api/products?sort=-price
GET http://localhost:5000/api/products?page=1&limit=5
GET http://localhost:5000/api/products?category=Stationery&sort=-price&page=1&limit=5
```

### Adjust Stock (`PATCH /api/products/:id/stock`)

Add 10 units (`{"change": 10}`) or deduct 5 units (`{"change": -5}`). Atomic MongoDB query prevents stock from dropping below `0`.

---

## 6. Project Structure

```text
inventory-data-management-system/
├── src/
│   ├── config/
│   │   └── db.js                   # MongoDB connection setup
│   ├── controllers/
│   │   └── productController.js    # CRUD, filtering, stock & aggregation logic
│   ├── middleware/
│   │   ├── errorHandler.js         # Centralized JSON/Mongoose error handling
│   │   └── notFound.js             # 404 route fallback
│   ├── models/
│   │   └── Product.js              # Mongoose schema, validation, indexes & virtuals
│   ├── routes/
│   │   └── productRoutes.js        # Express router endpoints
│   └── seed/
│       └── seedProducts.js         # Idempotent sample inventory seeder
├── test/
│   └── api.test.js                 # Automated API & schema verification tests
├── .env.example                    # Environment variable template
├── .gitignore                      # Ignores node_modules and .env
├── package.json
├── postman-examples.json           # Full Postman v2.1 collection
├── README.md
└── server.js                       # App bootstrap & graceful shutdown
```

---

## 7. Concepts Demonstrated

- Mongoose schema design, validation, indexes, and virtual fields (`stockValue`, `isLowStock`)
- MongoDB connection lifecycle and graceful shutdown
- RESTful CRUD with explicit ObjectId and query validation
- Dynamic filtering, regex search, multi-field sorting, and pagination
- MongoDB aggregation pipeline (`$group`, `$sort`, `$project`, `$round`)
- Atomic conditional stock adjustment (`$inc` with `$gte` guard)
- Centralized error handling and clean separation of concerns
