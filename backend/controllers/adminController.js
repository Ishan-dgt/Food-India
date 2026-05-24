const User = require('../models/User');
const Restaurant = require('../models/Restaurant');
const Order = require('../models/Order');
const Food = require('../models/Food');
const { Coupon, Notification } = require('../models/index');

// @desc    Get admin dashboard stats
// @route   GET /api/admin/dashboard
exports.getDashboardStats = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const thisMonth = new Date(today.getFullYear(), today.getMonth(), 1);

    const [
      totalUsers, totalRestaurants, totalOrders, totalRevenue,
      todayOrders, pendingRestaurants, activeOrders,
      monthlyRevenue, userGrowth, orderTrend,
    ] = await Promise.all([
      User.countDocuments({ role: 'customer' }),
      Restaurant.countDocuments({ isApproved: true }),
      Order.countDocuments(),
      Order.aggregate([{ $match: { status: 'delivered' } }, { $group: { _id: null, total: { $sum: '$pricing.total' } } }]),
      Order.countDocuments({ createdAt: { $gte: today } }),
      Restaurant.countDocuments({ isApproved: false }),
      Order.countDocuments({ status: { $in: ['confirmed', 'preparing', 'out_for_delivery'] } }),
      Order.aggregate([
        { $match: { status: 'delivered', createdAt: { $gte: thisMonth } } },
        { $group: { _id: null, total: { $sum: '$pricing.total' } } },
      ]),
      User.aggregate([
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: -1 } },
        { $limit: 30 },
      ]),
      Order.aggregate([
        {
          $match: { createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } },
        },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            orders: { $sum: 1 },
            revenue: { $sum: '$pricing.total' },
          },
        },
        { $sort: { _id: 1 } },
      ]),
    ]);

    res.json({
      success: true,
      stats: {
        totalUsers,
        totalRestaurants,
        totalOrders,
        totalRevenue: totalRevenue[0]?.total || 0,
        todayOrders,
        pendingRestaurants,
        activeOrders,
        monthlyRevenue: monthlyRevenue[0]?.total || 0,
      },
      charts: { userGrowth, orderTrend },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all users
// @route   GET /api/admin/users
exports.getAllUsers = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const query = {};
    if (req.query.role) query.role = req.query.role;
    if (req.query.search) {
      query.$or = [
        { name: { $regex: req.query.search, $options: 'i' } },
        { email: { $regex: req.query.search, $options: 'i' } },
      ];
    }
    if (req.query.isBanned === 'true') query.isBanned = true;

    const [users, total] = await Promise.all([
      User.find(query).sort('-createdAt').skip(skip).limit(limit),
      User.countDocuments(query),
    ]);

    res.json({ success: true, users, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Ban/unban user
// @route   PUT /api/admin/users/:id/ban
exports.toggleUserBan = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    if (user.role === 'admin') return res.status(400).json({ success: false, message: 'Cannot ban admin' });

    user.isBanned = !user.isBanned;
    await user.save({ validateBeforeSave: false });

    res.json({ success: true, message: `User ${user.isBanned ? 'banned' : 'unbanned'} successfully` });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get pending restaurant approvals
// @route   GET /api/admin/restaurants/pending
exports.getPendingRestaurants = async (req, res) => {
  try {
    const restaurants = await Restaurant.find({ isApproved: false })
      .populate('owner', 'name email phone')
      .sort('-createdAt');

    res.json({ success: true, restaurants });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Approve/reject restaurant
// @route   PUT /api/admin/restaurants/:id/approve
exports.approveRestaurant = async (req, res) => {
  try {
    const { isApproved, reason } = req.body;
    const restaurant = await Restaurant.findById(req.params.id).populate('owner', 'email name');

    if (!restaurant) return res.status(404).json({ success: false, message: 'Restaurant not found' });

    restaurant.isApproved = isApproved;
    await restaurant.save();

    // Notify restaurant owner
    await Notification.create({
      user: restaurant.owner._id,
      title: isApproved ? 'Restaurant Approved! 🎉' : 'Restaurant Application Update',
      message: isApproved
        ? `Congratulations! Your restaurant "${restaurant.name}" has been approved and is now live on Food India.`
        : `Your restaurant application has been rejected. Reason: ${reason || 'Does not meet our standards'}`,
      type: 'system',
    });

    res.json({ success: true, message: `Restaurant ${isApproved ? 'approved' : 'rejected'} successfully` });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all orders (admin)
// @route   GET /api/admin/orders
exports.getAllOrders = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const query = {};
    if (req.query.status) query.status = req.query.status;

    const [orders, total] = await Promise.all([
      Order.find(query)
        .populate('customer', 'name email')
        .populate('restaurant', 'name')
        .sort('-createdAt')
        .skip(skip)
        .limit(limit),
      Order.countDocuments(query),
    ]);

    res.json({ success: true, orders, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create/manage coupon
// @route   POST /api/admin/coupons
exports.createCoupon = async (req, res) => {
  try {
    const coupon = await Coupon.create(req.body);
    res.status(201).json({ success: true, coupon });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ success: false, message: 'Coupon code already exists' });
    }
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get revenue analytics
// @route   GET /api/admin/analytics
exports.getAnalytics = async (req, res) => {
  try {
    const days = parseInt(req.query.days) || 30;
    const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

    const [
      revenueByDay, topRestaurants, topFoods, ordersByStatus, paymentMethods,
    ] = await Promise.all([
      Order.aggregate([
        { $match: { status: 'delivered', createdAt: { $gte: startDate } } },
        { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, revenue: { $sum: '$pricing.total' }, orders: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ]),
      Order.aggregate([
        { $match: { status: 'delivered', createdAt: { $gte: startDate } } },
        { $group: { _id: '$restaurant', revenue: { $sum: '$pricing.total' }, orders: { $sum: 1 } } },
        { $sort: { revenue: -1 } },
        { $limit: 10 },
        { $lookup: { from: 'restaurants', localField: '_id', foreignField: '_id', as: 'restaurant' } },
        { $unwind: '$restaurant' },
        { $project: { name: '$restaurant.name', revenue: 1, orders: 1 } },
      ]),
      Order.aggregate([
        { $match: { createdAt: { $gte: startDate } } },
        { $unwind: '$items' },
        { $group: { _id: '$items.food', count: { $sum: '$items.quantity' }, name: { $first: '$items.name' } } },
        { $sort: { count: -1 } },
        { $limit: 10 },
      ]),
      Order.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      Order.aggregate([
        { $group: { _id: '$payment.method', count: { $sum: 1 }, revenue: { $sum: '$pricing.total' } } },
      ]),
    ]);

    res.json({ success: true, analytics: { revenueByDay, topRestaurants, topFoods, ordersByStatus, paymentMethods } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
