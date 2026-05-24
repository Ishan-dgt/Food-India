// routes/foods.js
const express = require('express');
const router = express.Router();
const Food = require('../models/Food');
const Restaurant = require('../models/Restaurant');
const { protect, authorize } = require('../middleware/auth');

// Get foods by restaurant
router.get('/restaurant/:restaurantId', async (req, res) => {
  try {
    const foods = await Food.find({ restaurant: req.params.restaurantId, isAvailable: true })
      .populate('category', 'name slug');
    res.json({ success: true, foods });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Search foods
router.get('/search', async (req, res) => {
  try {
    const { q, isVeg, maxPrice } = req.query;
    const query = { isAvailable: true };
    if (q) query.$text = { $search: q };
    if (isVeg === 'true') query.isVeg = true;
    if (maxPrice) query.price = { $lte: parseFloat(maxPrice) };
    const foods = await Food.find(query).populate('restaurant', 'name logo rating').limit(20);
    res.json({ success: true, foods });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Add food (restaurant owner)
router.post('/', protect, authorize('restaurant_owner'), async (req, res) => {
  try {
    const restaurant = await Restaurant.findOne({ owner: req.user.id });
    if (!restaurant) return res.status(404).json({ success: false, message: 'Restaurant not found' });
    const food = await Food.create({ ...req.body, restaurant: restaurant._id });
    res.status(201).json({ success: true, food });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Update food
router.put('/:id', protect, authorize('restaurant_owner', 'admin'), async (req, res) => {
  try {
    const food = await Food.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!food) return res.status(404).json({ success: false, message: 'Food not found' });
    res.json({ success: true, food });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Delete food
router.delete('/:id', protect, authorize('restaurant_owner', 'admin'), async (req, res) => {
  try {
    await Food.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Food item deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Toggle food availability
router.put('/:id/toggle', protect, authorize('restaurant_owner'), async (req, res) => {
  try {
    const food = await Food.findById(req.params.id);
    if (!food) return res.status(404).json({ success: false, message: 'Food not found' });
    food.isAvailable = !food.isAvailable;
    await food.save();
    res.json({ success: true, isAvailable: food.isAvailable });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
