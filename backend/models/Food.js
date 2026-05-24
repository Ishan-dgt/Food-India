const mongoose = require('mongoose');

const customizationSchema = new mongoose.Schema({
  name: String,
  type: { type: String, enum: ['single', 'multiple'] },
  required: { type: Boolean, default: false },
  options: [{
    name: String,
    price: { type: Number, default: 0 },
  }],
});

const foodSchema = new mongoose.Schema({
  restaurant: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true },
  name: { type: String, required: [true, 'Food name is required'], trim: true },
  description: { type: String, maxlength: 500 },
  price: { type: Number, required: [true, 'Price is required'], min: 0 },
  discountedPrice: { type: Number, min: 0 },
  category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category' },
  image: {
    public_id: String,
    url: { type: String, default: '' },
  },
  isVeg: { type: Boolean, default: true },
  isAvailable: { type: Boolean, default: true },
  isBestseller: { type: Boolean, default: false },
  isSpicy: { type: Boolean, default: false },
  tags: [String],
  ingredients: [String],
  allergens: [String],
  nutritionInfo: {
    calories: Number,
    protein: Number,
    carbs: Number,
    fat: Number,
  },
  customizations: [customizationSchema],
  preparationTime: { type: Number, default: 20 },
  servingSize: String,
  rating: { type: Number, default: 0, min: 0, max: 5 },
  totalRatings: { type: Number, default: 0 },
  totalOrders: { type: Number, default: 0 },
}, { timestamps: true });

foodSchema.index({ name: 'text', description: 'text', tags: 'text' });

module.exports = mongoose.model('Food', foodSchema);
