// routes/users.js
const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { protect } = require('../middleware/auth');

router.get('/profile', protect, async (req, res) => {
  const user = await User.findById(req.user.id).populate('favorites', 'name logo rating');
  res.json({ success: true, user });
});

router.put('/profile', protect, async (req, res) => {
  try {
    const allowed = ['name', 'phone', 'avatar'];
    const updates = {};
    allowed.forEach(f => { if (req.body[f] !== undefined) updates[f] = req.body[f]; });
    const user = await User.findByIdAndUpdate(req.user.id, updates, { new: true, runValidators: true });
    res.json({ success: true, user });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

router.post('/addresses', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (req.body.isDefault) user.addresses.forEach(a => a.isDefault = false);
    user.addresses.push(req.body);
    await user.save({ validateBeforeSave: false });
    res.json({ success: true, addresses: user.addresses });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

router.delete('/addresses/:addressId', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    user.addresses = user.addresses.filter(a => a._id.toString() !== req.params.addressId);
    await user.save({ validateBeforeSave: false });
    res.json({ success: true, addresses: user.addresses });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

router.post('/favorites/:restaurantId', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    const idx = user.favorites.indexOf(req.params.restaurantId);
    if (idx > -1) user.favorites.splice(idx, 1);
    else user.favorites.push(req.params.restaurantId);
    await user.save({ validateBeforeSave: false });
    res.json({ success: true, favorites: user.favorites });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

router.get('/wallet', protect, async (req, res) => {
  const user = await User.findById(req.user.id).select('wallet');
  res.json({ success: true, wallet: user.wallet });
});

module.exports = router;
