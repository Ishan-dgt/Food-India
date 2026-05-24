const mongoose = require('mongoose');

const restaurantSchema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: [true, 'Restaurant name is required'], trim: true },
  description: { type: String, maxlength: 500 },
  cuisines: [{ type: String }],
  categories: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Category' }],
  images: [{
    public_id: String,
    url: String,
  }],
  logo: {
    public_id: String,
    url: { type: String, default: '' },
  },
  coverImage: {
    public_id: String,
    url: { type: String, default: '' },
  },
  address: {
    addressLine1: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    pincode: { type: String, required: true },
    lat: Number,
    lng: Number,
  },
  contact: {
    phone: String,
    email: String,
    website: String,
  },
  timings: {
    monday: { open: String, close: String, isOpen: Boolean },
    tuesday: { open: String, close: String, isOpen: Boolean },
    wednesday: { open: String, close: String, isOpen: Boolean },
    thursday: { open: String, close: String, isOpen: Boolean },
    friday: { open: String, close: String, isOpen: Boolean },
    saturday: { open: String, close: String, isOpen: Boolean },
    sunday: { open: String, close: String, isOpen: Boolean },
  },
  isOpen: { type: Boolean, default: true },
  isApproved: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true },
  isFeatured: { type: Boolean, default: false },
  isPureVeg: { type: Boolean, default: false },
  priceRange: { type: String, enum: ['budget', 'moderate', 'expensive'], default: 'moderate' },
  avgDeliveryTime: { type: Number, default: 30 },
  minOrderAmount: { type: Number, default: 100 },
  deliveryCharge: { type: Number, default: 30 },
  freeDeliveryAbove: { type: Number, default: 300 },
  rating: { type: Number, default: 0, min: 0, max: 5 },
  totalRatings: { type: Number, default: 0 },
  totalOrders: { type: Number, default: 0 },
  totalRevenue: { type: Number, default: 0 },
  bankDetails: {
    accountNumber: String,
    ifscCode: String,
    accountHolderName: String,
    bankName: String,
  },
  gstNumber: String,
  fssaiNumber: String,
  tags: [String],
}, { timestamps: true });

restaurantSchema.index({ 'address.lat': 1, 'address.lng': 1 });
restaurantSchema.index({ name: 'text', cuisines: 'text', tags: 'text' });

module.exports = mongoose.model('Restaurant', restaurantSchema);
