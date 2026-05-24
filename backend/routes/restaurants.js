const express = require('express');
const router = express.Router();
const { getRestaurants, getRestaurant, createRestaurant, updateRestaurant, getMyRestaurant, toggleAvailability } = require('../controllers/restaurantController');
const { protect, authorize, optionalAuth } = require('../middleware/auth');

router.get('/', optionalAuth, getRestaurants);
router.get('/dashboard', protect, authorize('restaurant_owner'), getMyRestaurant);
router.put('/toggle-availability', protect, authorize('restaurant_owner'), toggleAvailability);
router.get('/:id', optionalAuth, getRestaurant);
router.post('/', protect, authorize('restaurant_owner'), createRestaurant);
router.put('/:id', protect, authorize('restaurant_owner', 'admin'), updateRestaurant);

module.exports = router;
