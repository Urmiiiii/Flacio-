# Flacio

Flacio is a plant shop website with a React storefront, an Express API, and a MySQL database. Customers can browse plants, manage a cart or wishlist, and place orders. The checkout also includes a demo payment window for trying the payment flow. Demo payments do not charge money.

## What the project uses

- React, Vite, Tailwind CSS, and React Router for the storefront
- Node.js and Express for the API
- MySQL 8 stored procedures for database operations
- JWT and bcryptjs for sign-in and password handling

## Folder layout

```text
flacio/
├── backend/             API, database schema, and seed script
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── routes/
│   ├── scripts/
│   ├── sql/
│   ├── utils/
│   ├── server.js
│   └── seed.js
├── frontend/            React storefront
│   └── src/
│       ├── components/
│       ├── context/
│       ├── pages/
│       └── utils/
└── package.json         Commands for running the project
```

## Before you start

Install Node.js and MySQL 8. Start the MySQL server before setting up the database.

Copy `backend/.env.example` to `backend/.env`. Open the new file and enter the MySQL username and password for your computer. Keep `.env` private because it contains settings used by the API.

The main settings look like this:

```env
PORT=5000
MYSQL_HOST=127.0.0.1
MYSQL_PORT=3306
MYSQL_USER=root
MYSQL_PASSWORD=your_mysql_password
MYSQL_DATABASE=flacio
JWT_SECRET=replace-with-a-long-random-secret
JWT_EXPIRE=30d
CLIENT_URL=http://localhost:5173
```

## Install and prepare the database

Run these commands from the project folder:

```bash
npm run install:all
npm run db:setup
npm run seed
```

`db:setup` creates the Flacio database tables and stored procedures. `seed` adds sample products, categories, and development accounts. It keeps existing records, so run it once when preparing a fresh database.

The sample accounts are:

- Admin: `admin@flacio.com` with password `admin123`
- Customer: `user@flacio.com` with password `user1234`

These are development credentials. Change them before using the site outside your local environment. You can set custom seed passwords with `SEED_ADMIN_PASSWORD` and `SEED_USER_PASSWORD` in `backend/.env`.

## Run the site

Open two terminals in the project folder.

In the first terminal, start the API:

```bash
cd backend
npm run dev
```

In the second terminal, start the storefront:

```bash
cd frontend
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser. The API runs at port 5000, and the frontend sends API requests to it through Vite.

## Demo payment

At checkout, choose **Demo online payment** to open the payment simulator. Select UPI, Cards, Netbanking, Wallet, or Pay Later. A successful demo creates a paid order in MySQL. A failed demo leaves the cart unchanged. No payment provider account or payment keys are needed.

## Main pages

- `/` — Store home page
- `/shop` — Product browsing and filters
- `/product/:id` — Product details
- `/cart` and `/wishlist` — Saved and selected products
- `/checkout` — Delivery details and payment options
- `/profile` — Customer account and orders
- `/admin` — Product, category, banner, and order management

## API overview

The API is available under `/api`. Main routes include:

- `/api/auth` for registration, sign-in, and profile
- `/api/products` and `/api/categories` for the catalog
- `/api/cart` and `/api/wishlist` for customer selections
- `/api/orders` for order placement and order history
- `/api/banners` and `/api/newsletter` for storefront content
- `/api/health` to check whether the API is running
