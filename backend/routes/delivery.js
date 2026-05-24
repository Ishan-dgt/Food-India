const express = require('express');
const router = express.Router();
const { DeliveryPartner } = require('../models/index');
const Order = require('../models/Order');
const { protect, authorize } = require('../middleware/auth');

// Register as delivery partner
router.post('/register', protect, async (req, res) => {
  try {
    const existing = await DeliveryPartner.findOne({ user: req.user.id });
    if (existing) return res.status(400).json({ success: false, message: 'Already registered' });
    const partner = await DeliveryPartner.create({ ...req.body, user: req.user.id });
    res.status(201).json({ success: true, partner });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

// Get delivery partner dashboard
router.get('/dashboard', protect, authorize('delivery_partner'), async (req, res) => {
  try {
    const partner = await DeliveryPartner.findOne({ user: req.user.id });
    if (!partner) return res.status(404).json({ success: false, message: 'Profile not found' });

    const assignedOrders = await Order.find({ deliveryPartner: req.user.id, status: { $in: ['picked_up', 'out_for_delivery'] } })
      .populate('restaurant customer', 'name address phone');

    const todayDeliveries = await Order.countDocuments({
      deliveryPartner: req.user.id,
      status: 'delivered',
      actualDeliveryTime: { $gte: new Date(new Date().setHours(0,0,0,0)) },
    });

    res.json({ success: true, partner, assignedOrders, todayDeliveries });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

// Toggle availability
router.put('/availability', protect, authorize('delivery_partner'), async (req, res) => {
  try {
    const partner = await DeliveryPartner.findOne({ user: req.user.id });
    partner.isAvailable = !partner.isAvailable;
    await partner.save();
    res.json({ success: true, isAvailable: partner.isAvailable });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

// Update location
router.put('/location', protect, authorize('delivery_partner'), async (req, res) => {
  try {
    const { lat, lng } = req.body;
    await DeliveryPartner.findOneAndUpdate({ user: req.user.id }, {
      currentLocation: { lat, lng, updatedAt: new Date() }
    });
    const io = req.app.get('io');
    const partner = await DeliveryPartner.findOne({ user: req.user.id });
    if (partner.currentOrder) {
      io.to(`order_${partner.currentOrder}`).emit('location_update', { lat, lng });
    }
    res.json({ success: true });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

module.exports = router;
