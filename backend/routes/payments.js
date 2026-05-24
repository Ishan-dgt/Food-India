// routes/payments.js
const express = require('express');
const router = express.Router();
const { createRazorpayOrder, verifyRazorpayPayment, walletPayment, getPaymentHistory, validateCoupon } = require('../controllers/paymentController');
const { protect } = require('../middleware/auth');

router.post('/create-razorpay-order', protect, createRazorpayOrder);
router.post('/verify-razorpay', protect, verifyRazorpayPayment);
router.post('/wallet', protect, walletPayment);
router.get('/history', protect, getPaymentHistory);
router.post('/validate-coupon', protect, validateCoupon);

module.exports = router;
