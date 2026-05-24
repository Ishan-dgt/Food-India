const express = require('express');
const router = express.Router();
const { createOrder, getMyOrders, getOrder, updateOrderStatus, cancelOrder, rateOrder, getRestaurantOrders } = require('../controllers/orderController');
const { protect, authorize } = require('../middleware/auth');

router.post('/', protect, authorize('customer'), createOrder);
router.get('/my-orders', protect, getMyOrders);
router.get('/restaurant', protect, authorize('restaurant_owner'), getRestaurantOrders);
router.get('/:id', protect, getOrder);
router.put('/:id/status', protect, authorize('restaurant_owner', 'delivery_partner', 'admin'), updateOrderStatus);
router.put('/:id/cancel', protect, cancelOrder);
router.post('/:id/rate', protect, authorize('customer'), rateOrder);

module.exports = router;
