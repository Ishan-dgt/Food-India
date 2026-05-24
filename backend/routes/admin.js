const express = require('express');
const router = express.Router();
const { getDashboardStats, getAllUsers, toggleUserBan, getPendingRestaurants, approveRestaurant, getAllOrders, createCoupon, getAnalytics } = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');
const { Coupon } = require('../models/index');

router.use(protect, authorize('admin'));

router.get('/dashboard', getDashboardStats);
router.get('/users', getAllUsers);
router.put('/users/:id/ban', toggleUserBan);
router.get('/restaurants/pending', getPendingRestaurants);
router.put('/restaurants/:id/approve', approveRestaurant);
router.get('/orders', getAllOrders);
router.get('/analytics', getAnalytics);
router.get('/coupons', async (req, res) => {
  try {
    const coupons = await Coupon.find().sort('-createdAt');
    res.json({ success: true, coupons });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});
router.post('/coupons', createCoupon);
router.put('/coupons/:id', async (req, res) => {
  try {
    const coupon = await Coupon.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ success: true, coupon });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});
router.delete('/coupons/:id', async (req, res) => {
  try {
    await Coupon.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Coupon deleted' });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

module.exports = router;
