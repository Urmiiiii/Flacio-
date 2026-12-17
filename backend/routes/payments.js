const express = require('express');
const { protect } = require('../middleware/authMiddleware');
const {
  createRazorpayOrder,
  verifyRazorpayPayment,
  failRazorpayPayment,
} = require('../controllers/paymentController');

const router = express.Router();
router.post('/razorpay/order', protect, createRazorpayOrder);
router.post('/razorpay/verify', protect, verifyRazorpayPayment);
router.post('/razorpay/failure', protect, failRazorpayPayment);

module.exports = router;
