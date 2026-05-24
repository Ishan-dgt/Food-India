// reviews.js
const express = require('express');
const router = express.Router();
const { Review } = require('../models/index');
const { protect, authorize } = require('../middleware/auth');

router.get('/restaurant/:restaurantId', async (req, res) => {
  try {
    const reviews = await Review.find({ restaurant: req.params.restaurantId, isHidden: false })
      .populate('user', 'name avatar').sort('-createdAt').limit(20);
    res.json({ success: true, reviews });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

router.post('/', protect, authorize('customer'), async (req, res) => {
  try {
    const review = await Review.create({ ...req.body, user: req.user.id });
    await review.populate('user', 'name avatar');
    res.status(201).json({ success: true, review });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

module.exports = router;
