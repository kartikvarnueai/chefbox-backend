# ChefBox Restaurant Backend

A comprehensive restaurant management backend API built with **Node.js**, **Express**, **Sequelize**, and **PostgreSQL**.

---

## 📋 Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Quick Start](#quick-start)
- [Environment Setup](#environment-setup)
- [Database Setup](#database-setup)
- [Running the Server](#running-the-server)
- [API Documentation](#api-documentation)
- [Project Architecture](#project-architecture)
- [Models Overview](#models-overview)
- [API Endpoints](#api-endpoints)
- [Authentication](#authentication)
- [Query Parameters](#query-parameters)
- [Response Format](#response-format)
- [Error Handling](#error-handling)
- [Default Credentials](#default-credentials)

---

## ✨ Features

- **25+ Database Models** - Complete restaurant data schema
- **RESTful API** - Full CRUD operations for all resources
- **JWT Authentication** - Secure token-based auth
- **Pagination** - Built-in pagination with meta info
- **Search & Filter** - Multi-field search and filtering
- **Sorting** - Sort by any field
- **Soft Delete** - Delete with restore capability
- **Bulk Operations** - Bulk create records
- **Audit Trail** - CreatedBy, ModifiedBy tracking
- **PostgreSQL** - Robust relational database

---

## 🛠 Tech Stack

| Technology | Purpose |
|------------|---------|
| Node.js | Runtime |
| Express.js | Web framework |
| Sequelize | ORM |
| PostgreSQL | Database |
| JWT | Authentication |
| bcryptjs | Password hashing |
| nodemon | Development server |

---

## 📦 Prerequisites

- **Node.js** v16+ (Download: https://nodejs.org)
- **PostgreSQL** v12+ (Download: https://www.postgresql.org/download/)
- **npm** or **yarn**
- **Postman** (optional, for API testing)

---

## 🚀 Quick Start

```bash
# 1. Clone and navigate
cd "Restaurant Backend"

# 2. Install dependencies
npm install

# 3. Setup environment (copy and edit)
cp .env.template .env
# Edit .env with your database credentials

# 4. Create database
# In PostgreSQL, create database: restaurant_db

# 5. Seed database with sample data
npm run seed

# 6. Start development server
npm run dev

# 7. Server running at http://localhost:4000
```

---

## ⚙️ Environment Setup

Create a `.env` file in the root directory:

```env
# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=restaurant_db
DB_USER=postgres
DB_PASS=your_password_here

# JWT
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRES_IN=7d

# Server
PORT=4000
API_PREFIX=/api
```

---

## 🗄️ Database Setup

### 1. Create PostgreSQL Database

```sql
-- Connect to PostgreSQL and run:
CREATE DATABASE restaurant_db;
```

### 2. Run Migrations (Auto-sync)

The server automatically syncs models on startup using `sequelize.sync({ alter: true })`.

### 3. Seed Data

```bash
npm run seed
```

This creates:
- Admin user (admin@local / password123)
- Sample branches, menu items, orders, etc.

---

## 🖥️ Running the Server

### Development (with hot-reload)
```bash
npm run dev
```

### Production
```bash
npm start
```

### Seed Database
```bash
npm run seed
```

Server will be available at: **http://localhost:4000**

---

## 📚 API Documentation

Import the Postman collection for complete API documentation:

**File:** `Restaurant_Backend_API.postman_collection.json`

### Quick Test
```bash
# Login
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@local","password":"password123"}'

# List menu items
curl http://localhost:4000/api/menu-items
```

---

## 🏗️ Project Architecture

The ChefBox Backend follows a **Service-Oriented Generic Resource Pattern**. It is designed for rapid development by providing a central engine that can expose any database model as a fully functional REST API with minimal configuration.

### Core Architectural Patterns

1.  **Generic Resource Engine**: 
    - The `resourceRouter` (`src/routes/resourceRoutes.js`) dynamically generates routes for any model.
    - The `crudService` (`src/services/crudService.js`) provides a unified interface for database operations involving complex filters, pagination, and soft-deletion.
    - This allows 80% of the API to be boilerplate-free, while remaining 20% can be customized via "logic overrides" within the router.

2.  **Layered Responsibility**:
    - **Models Layer**: Defines the schema and data relationships (Sequelize).
    - **Service Layer**: Handles data extraction, business logic, and database transactions.
    - **Controller Layer**: Manages request/response lifecycle and HTTP-specific logic.
    - **Middleware Layer**: Enforces security (JWT), roles, and data validation before logic execution.

---

## 📁 Detailed File Guide

### Root Directory
- `.env`: Local environment configuration (DB, JWT, Port).
- `Dockerfile`: Containerization configuration.
- `sync-db.js`: Utility to force/alter sync the database schema.
- `ChefBox_API_Complete...json`: Postman collection for API testing.

### `src/` - Source Code
- `server.js`: entry point; initializes DB connection and starts the HTTP server.
- `app.js`: Express application setup; configures middleware, security headers, and routes.

#### `src/config/`
- `config.js`: Centralized access to environment variables.
- `database.js`: Sequelize instance initialization and connection pool settings.

#### `src/controllers/`
- `crudController.js`: Generic bridge between HTTP requests and the `crudService`.
- `authController.js`: Handles complex authentication flows (Login, Register, OTP, Password Reset).
- `orderController.js`: Manages the multi-step order lifecycle (Draft -> Items -> KOT).
- `reportsController.js`: Logic for data aggregation and export generation.

#### `src/middlewares/`
- `authMiddleware.js`: JWT validation and user identity injection.
- `roleMiddleware.js`: Permission-based access control.
- `validate.js`: Request body validation using `express-validator`.
- `errorHandler.js`: Unified error response formatting.

#### `src/models/`
- `index.js`: **The Brain**. Loads all models and defines Every relationship/association in the system.
- `user.js`, `order.js`, etc.: Individual Sequelize model definitions.

#### `src/routes/`
- `index.js`: Master router that namespaces and registers all module-specific routes.
- `resourceRoutes.js`: Central engine for generating standardized CRUD endpoints.
- `authRoutes.js` / `adminAuthRoutes.js`: Specialized authentication endpoints.

#### `src/services/`
- `crudService.js`: Robust data access layer with built-in search, sort, and pagination logic.
- `userService.js`: Specialized logic for user profile management.

#### `src/utils/`
- `excelGenerator.js`: Utility for creating reports in .xlsx format.
- `importValidators.js`: Schema-based validation for bulk data uploads.
- `helpers.js`: miscellaneous helper functions (date formatting, ID generators).

#### `src/seeders/`
- `seedData.js`: Main bootstrap script for populating a fresh database.
- `chefboxSeedData.js`: Extended dataset for the ChefBox schema implementation.

---

## 📊 Models Overview

| Category | Models |
|----------|--------|
| **Core** | User, Branch, Customer, Employee |
| **Menu** | Category, MenuItem, MenuItemVariant, MenuItemAddon |
| **Orders** | Order, OrderItem, Driver |
| **Bookings** | Booking, Reservation |
| **User Features** | UserAddress, PaymentMethod, CartItem, UserFavorite |
| **Promotions** | Coupon, UserCouponUsage, Promotion |
| **Admin** | AdminRole, AuditLog, ActivityLog |
| **Analytics** | Analytics, AppSettings |
| **Inventory** | InventoryCategory, InventoryItem |
| **Others** | Notification, Transaction |

---

## 🔌 API Endpoints

All endpoints are prefixed with `/api`

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/login` | Login user |
| POST | `/auth/register` | Register user |

### Generic Resource Endpoints
Each resource supports the following endpoints:

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/{resource}` | List all with pagination | ❌ |
| GET | `/{resource}/count` | Get count | ❌ |
| GET | `/{resource}/:id` | Get by ID | ❌ |
| GET | `/{resource}/:id/exists` | Check existence | ❌ |
| POST | `/{resource}` | Create | ✅ |
| POST | `/{resource}/bulk` | Bulk create | ✅ |
| PUT | `/{resource}/:id` | Full update | ✅ |
| PATCH | `/{resource}/:id` | Partial update | ✅ |
| DELETE | `/{resource}/:id` | Soft delete | ✅ |
| DELETE | `/{resource}/:id/permanent` | Hard delete | ✅ |
| POST | `/{resource}/:id/restore` | Restore | ✅ |

### Available Resources
```
/users              /branches           /customers
/employees          /menu-items         /categories
/menu-item-variants /menu-item-addons   /orders
/order-items        /drivers            /coupons
/bookings           /reservations       /notifications
/user-addresses     /payment-methods    /cart-items
/user-favorites     /admin-roles        /analytics
/app-settings       /inventory-items    /inventory-categories
/activity-logs      /audit-logs-new     /user-coupon-usage
/transactions       /promotions
```

---

## 🔐 Authentication

### Login & Get Token
```bash
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@local","password":"password123"}'
```

Response:
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": { "Id": 1, "Email": "admin@local", "Name": "Admin" }
}
```

### Use Token in Requests
```bash
curl http://localhost:4000/api/users \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

---

## 🔍 Query Parameters

### Pagination
```
GET /api/menu-items?page=1&limit=10
```

### Search
```
GET /api/menu-items?search=pizza
```
Searches across: Name, Email, Description, Title, OrderNumber, Code

### Sorting
```
GET /api/menu-items?sortBy=Name&sortOrder=asc
```

### Filtering
```
GET /api/orders?OrderStatus=pending&BranchId=1
```
Any model field can be used as a filter.

### Combined Example
```
GET /api/menu-items?page=1&limit=5&search=pizza&sortBy=Price&sortOrder=desc&IsAvailable=true
```

---

## 📦 Response Format

### Success Response (List)
```json
{
  "success": true,
  "message": "OK",
  "data": {
    "rows": [...],
    "meta": {
      "page": 1,
      "limit": 10,
      "total": 100,
      "totalPages": 10,
      "hasNextPage": true,
      "hasPrevPage": false
    }
  }
}
```

### Success Response (Single)
```json
{
  "success": true,
  "message": "OK",
  "data": { "Id": 1, "Name": "..." }
}
```

### Error Response
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    { "field": "Email", "message": "Email already exists" }
  ]
}
```

---

## ❌ Error Handling

| Status Code | Description |
|-------------|-------------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request / Validation Error |
| 401 | Unauthorized |
| 404 | Not Found |
| 500 | Internal Server Error |

---

## 🔑 Default Credentials

| User | Email | Password |
|------|-------|----------|
| Admin | admin@local | password123 |

---

## 📝 Development

### Adding a New Model

1. Create model file in `src/models/`:
```javascript
export default (sequelize, DataTypes) => {
  const Model = sequelize.define('Model', {
    Id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    Name: { type: DataTypes.STRING, allowNull: false },
    // ... fields
    IsDeleted: { type: DataTypes.BOOLEAN, defaultValue: false }
  }, {
    tableName: 'Models',
    timestamps: false,
    defaultScope: { where: { IsDeleted: false } }
  });
  return Model;
};
```

2. Import in `src/models/index.js`:
```javascript
import ModelDef from './model.js';
models.Model = ModelDef(sequelize, DataTypes);
```

3. Add route in `src/routes/index.js`:
```javascript
router.use('/models', resourceRouter('Model'));
```

4. Restart server - endpoint `/api/models` is now available!

---

## 📄 License

MIT

---

## 🤝 Support

For issues or questions, please refer to the Postman collection or create an issue.
