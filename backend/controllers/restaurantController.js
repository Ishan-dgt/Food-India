const Restaurant = require('../models/Restaurant');
const Food = require('../models/Food');
const Order = require('../models/Order');

// @desc    Get all restaurants (public)
// @route   GET /api/restaurants
exports.getRestaurants = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 12;
    const skip = (page - 1) * limit;

    const query = { isApproved: true, isActive: true };

    if (req.query.search) {
      query.$text = { $search: req.query.search };
    }
    if (req.query.cuisine) query.cuisines = { $in: req.query.cuisine.split(',') };
    if (req.query.isVeg === 'true') query.isPureVeg = true;
    if (req.query.priceRange) query.priceRange = req.query.priceRange;
    if (req.query.rating) query.rating = { $gte: parseFloat(req.query.rating) };

    let sortObj = { isFeatured: -1, rating: -1 };
    if (req.query.sort === 'delivery_time') sortObj = { avgDeliveryTime: 1 };
    else if (req.query.sort === 'rating') sortObj = { rating: -1 };
    else if (req.query.sort === 'price_low') sortObj = { minOrderAmount: 1 };

    const [restaurants, total] = await Promise.all([
      Restaurant.find(query)
        .select('-bankDetails -gstNumber -fssaiNumber')
        .sort(sortObj)
        .skip(skip)
        .limit(limit),
      Restaurant.countDocuments(query),
    ]);

    res.json({
      success: true,
      restaurants,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single restaurant
// @route   GET /api/restaurants/:id
exports.getRestaurant = async (req, res) => {
  try {
    const restaurant = await Restaurant.findById(req.params.id)
      .select('-bankDetails -gstNumber -fssaiNumber')
      .populate('owner', 'name email');

    if (!restaurant || !restaurant.isActive) {
      return res.status(404).json({ success: false, message: 'Restaurant not found' });
    }

    const menu = await Food.find({ restaurant: restaurant._id, isAvailable: true })
      .populate('category', 'name slug');

    res.json({ success: true, restaurant, menu });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create restaurant
// @route   POST /api/restaurants
exports.createRestaurant = async (req, res) => {
  try {
    const existing = await Restaurant.findOne({ owner: req.user.id });
    if (existing) {
      return res.status(400).json({ success: false, message: 'You already have a restaurant registered' });
    }

    const restaurant = await Restaurant.create({ ...req.body, owner: req.user.id });
    res.status(201).json({ success: true, restaurant });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update restaurant
// @route   PUT /api/restaurants/:id
exports.updateRestaurant = async (req, res) => {
  try {
    let restaurant = await Restaurant.findById(req.params.id);

    if (!restaurant) {
      return res.status(404).json({ success: false, message: 'Restaurant not found' });
    }

    if (restaurant.owner.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    // Don't allow changing owner or approval status (admin only)
    const { owner, isApproved, ...updateData } = req.body;
    restaurant = await Restaurant.findByIdAndUpdate(req.params.id, updateData, { new: true, runValidators: true });

    res.json({ success: true, restaurant });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get my restaurant dashboard
// @route   GET /api/restaurants/dashboard
exports.getMyRestaurant = async (req, res) => {
  try {
    const restaurant = await Restaurant.findOne({ owner: req.user.id });
    if (!restaurant) {
      return res.status(404).json({ success: false, message: 'No restaurant found' });
    }

    // Stats
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [totalOrders, todayOrders, pendingOrders, totalRevenue, recentOrders] = await Promise.all([
      Order.countDocuments({ restaurant: restaurant._id }),
      Order.countDocuments({ restaurant: restaurant._id, createdAt: { $gte: today } }),
      Order.countDocuments({ restaurant: restaurant._id, status: { $in: ['pending', 'confirmed', 'preparing'] } }),
      Order.aggregate([
        { $match: { restaurant: restaurant._id, status: 'delivered' } },
        { $group: { _id: null, total: { $sum: '$pricing.total' } } },
      ]),
      Order.find({ restaurant: restaurant._id })
        .populate('customer', 'name phone')
        .sort('-createdAt')
        .limit(10),
    ]);

    // Revenue by day (last 7 days)
    const revenueByDay = await Order.aggregate([
      {
        $match: {
          restaurant: restaurant._id,
          status: 'delivered',
          createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
        },
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          revenue: { $sum: '$pricing.total' },
          orders: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    res.json({
      success: true,
      restaurant,
      stats: {
        totalOrders,
        todayOrders,
        pendingOrders,
        totalRevenue: totalRevenue[0]?.total || 0,
      },
      revenueByDay,
      recentOrders,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Toggle restaurant availability
// @route   PUT /api/restaurants/toggle-availability
exports.toggleAvailability = async (req, res) => {
  try {
    const restaurant = await Restaurant.findOne({ owner: req.user.id });
    if (!restaurant) {
      return res.status(404).json({ success: false, message: 'Restaurant not found' });
    }

    restaurant.isOpen = !restaurant.isOpen;
    await restaurant.save();

    res.json({ success: true, isOpen: restaurant.isOpen });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
