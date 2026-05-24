const mongoose = require('mongoose');

// Category Schema
const categorySchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true, trim: true },
  slug: { type: String, required: true, unique: true, lowercase: true },
  image: { public_id: String, url: String },
  icon: String,
  isActive: { type: Boolean, default: true },
  sortOrder: { type: Number, default: 0 },
}, { timestamps: true });

// Review Schema
const reviewSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  restaurant: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant' },
  food: { type: mongoose.Schema.Types.ObjectId, ref: 'Food' },
  order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  title: String,
  comment: { type: String, maxlength: 1000 },
  images: [{ public_id: String, url: String }],
  isVerifiedPurchase: { type: Boolean, default: true },
  likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  isHidden: { type: Boolean, default: false },
  ownerReply: {
    comment: String,
    repliedAt: Date,
  },
}, { timestamps: true });

// Coupon Schema
const couponSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true, uppercase: true },
  title: String,
  description: String,
  type: { type: String, enum: ['percentage', 'flat', 'free_delivery', 'bogo'], required: true },
  value: { type: Number, required: true },
  maxDiscount: Number,
  minOrderAmount: { type: Number, default: 0 },
  maxUses: Number,
  usedCount: { type: Number, default: 0 },
  usedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  perUserLimit: { type: Number, default: 1 },
  validFrom: { type: Date, required: true },
  validUntil: { type: Date, required: true },
  applicableOn: { type: String, enum: ['all', 'specific_restaurants', 'new_users', 'specific_categories'], default: 'all' },
  restaurants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant' }],
  isActive: { type: Boolean, default: true },
  image: String,
  color: String,
}, { timestamps: true });

// Notification Schema
const notificationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  message: { type: String, required: true },
  type: {
    type: String,
    enum: ['order_update', 'promotion', 'system', 'delivery_update', 'payment', 'review'],
    default: 'system',
  },
  data: mongoose.Schema.Types.Mixed,
  isRead: { type: Boolean, default: false },
  readAt: Date,
}, { timestamps: true });

// Delivery Partner Schema
const deliveryPartnerSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  vehicleType: { type: String, enum: ['bicycle', 'motorcycle', 'scooter', 'car'], default: 'motorcycle' },
  vehicleNumber: String,
  licenseNumber: String,
  isAvailable: { type: Boolean, default: false },
  isVerified: { type: Boolean, default: false },
  currentLocation: { lat: Number, lng: Number, updatedAt: Date },
  totalDeliveries: { type: Number, default: 0 },
  totalEarnings: { type: Number, default: 0 },
  rating: { type: Number, default: 0, min: 0, max: 5 },
  currentOrder: { type: mongoose.Schema.Types.ObjectId, ref: 'Order' },
  bankDetails: {
    accountNumber: String,
    ifscCode: String,
    accountHolderName: String,
    bankName: String,
  },
  documents: {
    aadhar: String,
    pan: String,
    drivingLicense: String,
  },
}, { timestamps: true });

module.exports = {
  Category: mongoose.model('Category', categorySchema),
  Review: mongoose.model('Review', reviewSchema),
  Coupon: mongoose.model('Coupon', couponSchema),
  Notification: mongoose.model('Notification', notificationSchema),
  DeliveryPartner: mongoose.model('DeliveryPartner', deliveryPartnerSchema),
};
