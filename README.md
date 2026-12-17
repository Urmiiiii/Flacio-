# 🌿 Flacio – Plants & Gardening E-Commerce Store

A full-stack e-commerce application inspired by the **Flacio Shopify theme** with a clean, botanical design.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React (Vite) + Tailwind CSS v4 + React Router DOM |
| State | React Context API (Auth, Cart, Wishlist, Products) |
| Backend | Node.js + Express.js |
| Database | MySQL 8 + stored procedures |
| Auth | JWT + bcryptjs |

## Project Structure

```
Flacio/
├── backend/           # Express API
│   ├── controllers/   # Route controllers
│   ├── middleware/    # Auth & error middleware
│   ├── sql/           # MySQL schema and stored procedures
│   ├── scripts/       # Database setup helpers
│   ├── routes/        # API routes
│   ├── seed.js        # Database seeder
│   ├── server.js      # Entry point
│   └── .env           # Environment variables
├── frontend/          # React app
│   ├── src/
│   │   ├── context/   # Auth, Cart, Wishlist, Product contexts
│   │   ├── components/
│   │   │   ├── layout/  # Navbar, Footer, CartDrawer
│   │   │   └── ui/      # ProductCard, StarRating, etc.
│   │   ├── pages/     # All page components
│   │   │   └── admin/ # Admin dashboard
│   │   └── utils/     # API client, helpers
│   └── index.html
└── package.json       # Root scripts
```

## Quick Start

### 1. Prerequisites
- Node.js v18+
- MySQL 8 running locally (default port 3306)

### Environment
Copy `backend/.env.example` to `backend/.env` before starting the API. Set your MySQL credentials there, and keep the file private.

```env
PORT=5000
MYSQL_HOST=127.0.0.1
MYSQL_PORT=3306
MYSQL_USER=root
MYSQL_PASSWORD=
MYSQL_DATABASE=flacio
JWT_SECRET=replace-with-a-long-random-secret
JWT_EXPIRE=30d
CLIENT_URL=http://localhost:5173
```

### 2. Install Dependencies
```bash
# Backend
cd backend
npm install

# Frontend  
cd ../frontend
npm install
```

### 3. Set up and seed the MySQL database
```bash
cd backend
npm run db:setup
npm run seed
```
The setup command creates the database, tables, and stored procedures. The seed command adds sample data without clearing existing records. It creates:
- **Admin**: `admin@flacio.com` / `admin123`
- **User**: `user@flacio.com` / `user1234`
- 15 sample products (plants, pots, care accessories)
- Product categories derived from the sample products

### 4. Start Development Servers

**Terminal 1 — Backend (port 5000):**
```bash
cd backend
npm run dev
```

**Terminal 2 — Frontend (port 5173):**
```bash
cd frontend
npm run dev
```

Then open: **http://localhost:5173**

## API Endpoints

| Method | Endpoint | Access |
|--------|----------|--------|
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| GET | `/api/auth/profile` | Protected |
| PUT | `/api/auth/profile` | Protected |
| GET | `/api/products` | Public |
| GET | `/api/products/:id` | Public |
| POST | `/api/products` | Admin |
| PUT | `/api/products/:id` | Admin |
| DELETE | `/api/products/:id` | Admin |
| GET | `/api/cart` | Protected |
| POST | `/api/cart` | Protected |
| PUT | `/api/cart/:productId` | Protected |
| DELETE | `/api/cart/:productId` | Protected |
| GET | `/api/wishlist` | Protected |
| POST | `/api/wishlist/:productId` | Protected |
| GET | `/api/categories` | Public |
| POST / PUT / DELETE | `/api/categories/:id` | Admin |
| POST | `/api/newsletter` | Public |
| POST | `/api/orders` | Protected; checks live stock and server prices |
| GET | `/api/orders/mine` | Protected |

## Pages

| Route | Page |
|-------|------|
| `/` | Home (Hero slider, Categories, Featured Products) |
| `/shop` | Shop (Filters sidebar, Product grid, Pagination) |
| `/product/:id` | Product Detail (Gallery, Add to Cart, Related) |
| `/cart` | Cart Page |
| `/wishlist` | Wishlist (guest and signed-in accounts) |
| `/checkout` | Delivery details and order placement |
| `/checkout/success/:id` | Order confirmation |
| `/login` | Login |
| `/register` | Register |
| `/profile` | User Profile (Protected) |
| `/pages/:slug` | Store information and support pages |
| `/admin` | Admin Dashboard (Admin only, products, categories, banners and orders) |
