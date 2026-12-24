const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const productRoutes = require('./routes/products');
const cartRoutes = require('./routes/cart');
const wishlistRoutes = require('./routes/wishlist');
const orderRoutes = require('./routes/orders');
const bannerRoutes = require('./routes/banners');
const categoryRoutes = require('./routes/categories');
const newsletterRoutes = require('./routes/newsletter');
const { errorHandler } = require('./middleware/errorMiddleware');
const { pool } = require('./config/database');
const { ensureLocalMysql } = require('./utils/ensureLocalMysql');

const app = express();

// Security & middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      scriptSrc: ["'self'", 'https://checkout.razorpay.com'],
      frameSrc: ["'self'", 'https://api.razorpay.com', 'https://checkout.razorpay.com', 'https://*.razorpay.com'],
      connectSrc: ["'self'", 'https://api.razorpay.com', 'https://*.razorpay.com'],
    },
  },
}));
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173').split(',').map((url) => url.trim());
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error('Origin is not allowed by CORS'));
  },
  credentials: true,
}));
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/wishlist', wishlistRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/banners', bannerRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/newsletter', newsletterRoutes);

// Health check
app.get('/api/health', (req, res) => res.json({ status: 'OK', message: 'Flacio API running' }));

// Error handler
app.use(errorHandler);

// Ensure local MySQL is running, then check connection and start the API.
const PORT = process.env.PORT || 5001;

ensureLocalMysql()
  .then(() => pool.query('SELECT 1'))
  .then(() => {
    console.log('✅ MySQL connected');
    app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error('❌ MySQL connection error:', err.message);
    console.error('Set MYSQL_HOST, MYSQL_PORT, MYSQL_USER, MYSQL_PASSWORD and MYSQL_DATABASE in backend/.env.');
    process.exit(1);
  });
