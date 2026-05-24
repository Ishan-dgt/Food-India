const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  food: { type: mongoose.Schema.Types.ObjectId, ref: 'Food', required: true },
  name: String,
  price: Number,
  quantity: { type: Number, required: true, min: 1 },
  customizations: [{
    name: String,
    selectedOption: String,
    additionalPrice: Number,
  }],
  totalPrice: Number,
});

const orderSchema = new mongoose.Schema({
  orderId: { type: String, unique: true },
  customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  restaurant: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true },
  deliveryPartner: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  items: [orderItemSchema],
  deliveryAddress: {
    addressLine1: String,
    addressLine2: String,
    city: String,
    state: String,
    pincode: String,
    lat: Number,
    lng: Number,
  },
  status: {
    type: String,
    enum: [
      'pending',
      'confirmed',
      'preparing',
      'ready_for_pickup',
      'picked_up',
      'out_for_delivery',
      'delivered',
      'cancelled',
      'refunded',
    ],
    default: 'pending',
  },
  statusHistory: [{
    status: String,
    timestamp: { type: Date, default: Date.now },
    note: String,
  }],
  pricing: {
    subtotal: Number,
    deliveryCharge: Number,
    taxAmount: Number,
    discount: Number,
    tip: { type: Number, default: 0 },
    total: Number,
  },
  payment: {
    method: { type: String, enum: ['upi', 'card', 'netbanking', 'cod', 'wallet'], default: 'cod' },
    status: { type: String, enum: ['pending', 'completed', 'failed', 'refunded'], default: 'pending' },
    transactionId: String,
    razorpayOrderId: String,
    razorpayPaymentId: String,
    paidAt: Date,
  },
  coupon: {
    code: String,
    discount: Number,
  },
  deliverySlot: {
    date: Date,
    time: String,
  },
  estimatedDeliveryTime: Date,
  actualDeliveryTime: Date,
  specialInstructions: String,
  rating: {
    food: { type: Number, min: 1, max: 5 },
    delivery: { type: Number, min: 1, max: 5 },
    review: String,
    ratedAt: Date,
  },
  cancellation: {
    reason: String,
    cancelledBy: { type: String, enum: ['customer', 'restaurant', 'admin', 'system'] },
    cancelledAt: Date,
  },
  refund: {
    amount: Number,
    status: { type: String, enum: ['pending', 'processed'] },
    processedAt: Date,
  },
}, { timestamps: true });

// Auto-generate order ID
orderSchema.pre('save', async function (next) {
  if (!this.orderId) {
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = Math.random().toString(36).substr(2, 4).toUpperCase();
    this.orderId = `FI-${timestamp}-${random}`;
  }
  next();
});

module.exports = mongoose.model('Order', orderSchema);
