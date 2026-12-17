# Flacio API (MySQL)

The Express API uses MySQL 8 and stored procedures for its application data reads and writes.

## Setup

1. Install Node.js and start a local MySQL 8 server.
2. Copy `.env.example` to `.env` and set `MYSQL_HOST`, `MYSQL_PORT`, `MYSQL_USER`, `MYSQL_PASSWORD`, and `MYSQL_DATABASE` for your MySQL installation. Keep your JWT secret private.
3. From this directory, install packages and create the database tables and procedures:

   ```sh
   npm install
   npm run db:setup
   ```

   The MySQL user needs permission to create the configured database, tables, and stored procedures. `db:setup` creates the database if needed and installs the schema in `sql/schema.sql`.

4. Add the sample catalog and development accounts, then start the API:

   ```sh
   npm run seed
   npm run dev
   ```

   You can set `SEED_ADMIN_PASSWORD` and `SEED_USER_PASSWORD` in `.env`. Defaults are `admin123` and `user1234` for local development. Seeding preserves existing rows; sample products are inserted again if repeated, so run it once on a fresh database.

5. In another terminal, start the Vite frontend from `../frontend` with `npm run dev`.

## Razorpay test mode

Create/sign in to your Razorpay account yourself, switch the Dashboard to **Test Mode**, and generate API keys under the test-mode settings. Put the `Key Id` in `RAZORPAY_KEY_ID` and the `Key Secret` in `RAZORPAY_KEY_SECRET` in `.env`. The server refuses to start checkout unless the key ID begins with `rzp_test_`. Never put the secret in frontend code or share it in chat. Standard Checkout creates the payment order on the server, verifies the callback signature, checks the payment and amount with Razorpay, and only then marks the MySQL order paid. Test payments do not move real money.

The API listens on `http://localhost:5000`; `GET /api/health` is the health endpoint. The schema setup is idempotent for tables and replaces the stored procedures when rerun. Existing MongoDB records are not automatically copied; export/import them separately if you need to preserve that data.
