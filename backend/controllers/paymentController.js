const Order = require('../models/Order');
const crypto = require('crypto');

// Initialize Razorpay (lazy to handle missing env)
const getRazorpay = () => {
  const Razorpay = require('razorpay');
  return new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });
};

// @desc    Create Razorpay order
// @route   POST /api/payments/create-razorpay-order
exports.createRazorpayOrder = async (req, res) => {
  try {
    const { orderId } = req.body;
    const order = await Order.findById(orderId);

    if (!order || order.customer.toString() !== req.user.id) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    const razorpay = getRazorpay();
    const razorpayOrder = await razorpay.orders.create({
      amount: order.pricing.total * 100, // paise
      currency: 'INR',
      receipt: order.orderId,
      notes: {
        orderId: order._id.toString(),
        customerId: req.user.id,
      },
    });

    order.payment.razorpayOrderId = razorpayOrder.id;
    await order.save();

    res.json({
      success: true,
      razorpayOrder,
      order: { _id: order._id, orderId: order.orderId, total: order.pricing.total },
      key: process.env.RAZORPAY_KEY_ID,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Verify Razorpay payment
// @route   POST /api/payments/verify-razorpay
exports.verifyRazorpayPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, orderId } = req.body;

    // Verify signature
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    if (expectedSignature !== razorpay_signature) {
      return res.status(400).json({ success: false, message: 'Payment verification failed' });
    }

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    order.payment.status = 'completed';
    order.payment.transactionId = razorpay_payment_id;
    order.payment.razorpayPaymentId = razorpay_payment_id;
    order.payment.paidAt = new Date();
    await order.save();

    // Emit socket event
    const io = req.app.get('io');
    io.to(`restaurant_${order.restaurant}`).emit('payment_received', { orderId: order._id });

    res.json({ success: true, message: 'Payment verified successfully', order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Process wallet payment
// @route   POST /api/payments/wallet
exports.walletPayment = async (req, res) => {
  try {
    const { orderId } = req.body;
    const User = require('../models/User');
    const user = await User.findById(req.user.id);
    const order = await Order.findById(orderId);

    if (!order || order.customer.toString() !== req.user.id) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    if (user.wallet.balance < order.pricing.total) {
      return res.status(400).json({ success: false, message: 'Insufficient wallet balance' });
    }

    // Deduct from wallet
    user.wallet.balance -= order.pricing.total;
    user.wallet.transactions.push({
      amount: order.pricing.total,
      type: 'debit',
      description: `Payment for order #${order.orderId}`,
    });
    await user.save({ validateBeforeSave: false });

    order.payment.status = 'completed';
    order.payment.method = 'wallet';
    order.payment.paidAt = new Date();
    await order.save();

    res.json({ success: true, message: 'Wallet payment successful', newBalance: user.wallet.balance });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get payment history
// @route   GET /api/payments/history
exports.getPaymentHistory = async (req, res) => {
  try {
    const orders = await Order.find({
      customer: req.user.id,
      'payment.status': 'completed',
    })
      .populate('restaurant', 'name logo')
      .select('orderId pricing.total payment createdAt status')
      .sort('-createdAt')
      .limit(50);

    res.json({ success: true, orders });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Validate coupon
// @route   POST /api/payments/validate-coupon
exports.validateCoupon = async (req, res) => {
  try {
    const { code, orderAmount, restaurantId } = req.body;
    const { Coupon } = require('../models/index');

    const coupon = await Coupon.findOne({
      code: code.toUpperCase(),
      isActive: true,
      validFrom: { $lte: new Date() },
      validUntil: { $gte: new Date() },
    });

    if (!coupon) {
      return res.status(400).json({ success: false, message: 'Invalid or expired coupon' });
    }

    if (orderAmount < coupon.minOrderAmount) {
      return res.status(400).json({
        success: false,
        message: `Minimum order amount for this coupon is ₹${coupon.minOrderAmount}`,
      });
    }

    const userUsed = coupon.usedBy.filter(id => id.toString() === req.user.id).length;
    if (coupon.maxUses && coupon.usedCount >= coupon.maxUses) {
      return res.status(400).json({ success: false, message: 'Coupon usage limit reached' });
    }
    if (userUsed >= coupon.perUserLimit) {
      return res.status(400).json({ success: false, message: 'You have already used this coupon' });
    }

    let discount = 0;
    if (coupon.type === 'percentage') {
      discount = Math.min((orderAmount * coupon.value) / 100, coupon.maxDiscount || Infinity);
    } else if (coupon.type === 'flat') {
      discount = Math.min(coupon.value, orderAmount);
    }

    res.json({
      success: true,
      coupon: {
        code: coupon.code,
        title: coupon.title,
        type: coupon.type,
        value: coupon.value,
        discount: Math.round(discount),
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
