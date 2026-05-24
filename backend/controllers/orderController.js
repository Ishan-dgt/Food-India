const Order = require('../models/Order');
const Food = require('../models/Food');
const Restaurant = require('../models/Restaurant');
const { Coupon, Notification } = require('../models/index');

// @desc    Create new order
// @route   POST /api/orders
exports.createOrder = async (req, res) => {
  try {
    const { restaurantId, items, deliveryAddress, paymentMethod, couponCode, tip, specialInstructions } = req.body;

    const restaurant = await Restaurant.findById(restaurantId);
    if (!restaurant || !restaurant.isApproved || !restaurant.isActive) {
      return res.status(400).json({ success: false, message: 'Restaurant not available' });
    }

    // Build order items with prices
    let subtotal = 0;
    const orderItems = [];

    for (const item of items) {
      const food = await Food.findById(item.foodId);
      if (!food || !food.isAvailable) {
        return res.status(400).json({ success: false, message: `${food?.name || 'Item'} is not available` });
      }

      const itemPrice = food.discountedPrice || food.price;
      const customizationPrice = item.customizations?.reduce((sum, c) => sum + (c.additionalPrice || 0), 0) || 0;
      const totalItemPrice = (itemPrice + customizationPrice) * item.quantity;
      subtotal += totalItemPrice;

      orderItems.push({
        food: food._id,
        name: food.name,
        price: itemPrice,
        quantity: item.quantity,
        customizations: item.customizations || [],
        totalPrice: totalItemPrice,
      });
    }

    if (subtotal < restaurant.minOrderAmount) {
      return res.status(400).json({
        success: false,
        message: `Minimum order amount is ₹${restaurant.minOrderAmount}`,
      });
    }

    // Calculate charges
    const deliveryCharge = subtotal >= restaurant.freeDeliveryAbove ? 0 : restaurant.deliveryCharge;
    const taxAmount = Math.round(subtotal * 0.05); // 5% GST
    let discount = 0;

    // Apply coupon
    let couponData = null;
    if (couponCode) {
      const coupon = await Coupon.findOne({
        code: couponCode.toUpperCase(),
        isActive: true,
        validFrom: { $lte: new Date() },
        validUntil: { $gte: new Date() },
      });

      if (coupon) {
        const userUsed = coupon.usedBy.filter(id => id.toString() === req.user.id.toString()).length;
        if (userUsed < coupon.perUserLimit && subtotal >= coupon.minOrderAmount) {
          if (coupon.type === 'percentage') {
            discount = Math.min((subtotal * coupon.value) / 100, coupon.maxDiscount || Infinity);
          } else if (coupon.type === 'flat') {
            discount = Math.min(coupon.value, subtotal);
          } else if (coupon.type === 'free_delivery') {
            discount = deliveryCharge;
          }
          couponData = { code: coupon.code, discount: Math.round(discount) };
        }
      }
    }

    const total = subtotal + deliveryCharge + taxAmount - Math.round(discount) + (tip || 0);

    const order = await Order.create({
      customer: req.user.id,
      restaurant: restaurantId,
      items: orderItems,
      deliveryAddress,
      status: 'pending',
      statusHistory: [{ status: 'pending', timestamp: new Date() }],
      pricing: {
        subtotal,
        deliveryCharge,
        taxAmount,
        discount: Math.round(discount),
        tip: tip || 0,
        total: Math.round(total),
      },
      payment: { method: paymentMethod || 'cod', status: 'pending' },
      coupon: couponData,
      specialInstructions,
      estimatedDeliveryTime: new Date(Date.now() + restaurant.avgDeliveryTime * 60 * 1000),
    });

    // Update coupon usage
    if (couponCode && couponData) {
      await Coupon.findOneAndUpdate(
        { code: couponCode.toUpperCase() },
        { $inc: { usedCount: 1 }, $push: { usedBy: req.user.id } }
      );
    }

    await order.populate(['customer', 'restaurant', 'items.food']);

    // Notify restaurant via socket
    const io = req.app.get('io');
    io.to(`restaurant_${restaurantId}`).emit('new_order', order);

    // Create notification for customer
    await Notification.create({
      user: req.user.id,
      title: 'Order Placed!',
      message: `Your order #${order.orderId} has been placed. Waiting for restaurant confirmation.`,
      type: 'order_update',
      data: { orderId: order._id },
    });

    res.status(201).json({ success: true, order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get user orders
// @route   GET /api/orders/my-orders
exports.getMyOrders = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const query = { customer: req.user.id };
    if (req.query.status) query.status = req.query.status;

    const [orders, total] = await Promise.all([
      Order.find(query)
        .populate('restaurant', 'name logo address')
        .populate('items.food', 'name image')
        .sort('-createdAt')
        .skip(skip)
        .limit(limit),
      Order.countDocuments(query),
    ]);

    res.json({
      success: true,
      orders,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single order
// @route   GET /api/orders/:id
exports.getOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('restaurant', 'name logo address contact')
      .populate('customer', 'name phone')
      .populate('deliveryPartner', 'name phone')
      .populate('items.food', 'name image price');

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    // Check authorization
    const isOwner = order.customer._id.toString() === req.user.id;
    const isRestaurant = order.restaurant.owner?.toString() === req.user.id;
    const isDeliveryPartner = order.deliveryPartner?._id?.toString() === req.user.id;
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isRestaurant && !isDeliveryPartner && !isAdmin) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    res.json({ success: true, order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update order status (restaurant/admin)
// @route   PUT /api/orders/:id/status
exports.updateOrderStatus = async (req, res) => {
  try {
    const { status, note } = req.body;
    const order = await Order.findById(req.params.id).populate('restaurant customer');

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    const validTransitions = {
      pending: ['confirmed', 'cancelled'],
      confirmed: ['preparing', 'cancelled'],
      preparing: ['ready_for_pickup'],
      ready_for_pickup: ['picked_up'],
      picked_up: ['out_for_delivery'],
      out_for_delivery: ['delivered'],
    };

    if (!validTransitions[order.status]?.includes(status)) {
      return res.status(400).json({ success: false, message: `Cannot transition from ${order.status} to ${status}` });
    }

    order.status = status;
    order.statusHistory.push({ status, timestamp: new Date(), note });

    if (status === 'delivered') {
      order.actualDeliveryTime = new Date();
      if (order.payment.method === 'cod') {
        order.payment.status = 'completed';
        order.payment.paidAt = new Date();
      }
      // Update restaurant stats
      await Restaurant.findByIdAndUpdate(order.restaurant._id, {
        $inc: { totalOrders: 1, totalRevenue: order.pricing.total },
      });
    }

    await order.save();

    // Emit socket event
    const io = req.app.get('io');
    io.to(`order_${order._id}`).emit('order_status_update', { status, orderId: order._id });
    io.to(`user_${order.customer._id}`).emit('order_status_update', { status, orderId: order._id });

    // Create notification
    const statusMessages = {
      confirmed: 'Your order has been confirmed by the restaurant!',
      preparing: 'Your order is being prepared!',
      ready_for_pickup: 'Your order is ready and waiting for pickup!',
      picked_up: 'Your order has been picked up by the delivery partner!',
      out_for_delivery: 'Your order is out for delivery!',
      delivered: 'Your order has been delivered. Enjoy your meal! 🎉',
      cancelled: 'Your order has been cancelled.',
    };

    if (statusMessages[status]) {
      await Notification.create({
        user: order.customer._id,
        title: `Order ${status.replace(/_/g, ' ').toUpperCase()}`,
        message: statusMessages[status],
        type: 'order_update',
        data: { orderId: order._id },
      });
    }

    res.json({ success: true, order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Cancel order
// @route   PUT /api/orders/:id/cancel
exports.cancelOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    if (!['pending', 'confirmed'].includes(order.status)) {
      return res.status(400).json({ success: false, message: 'Order cannot be cancelled at this stage' });
    }

    order.status = 'cancelled';
    order.cancellation = {
      reason: req.body.reason,
      cancelledBy: 'customer',
      cancelledAt: new Date(),
    };
    order.statusHistory.push({ status: 'cancelled', timestamp: new Date(), note: req.body.reason });

    // Refund if paid
    if (order.payment.status === 'completed' && order.payment.method !== 'cod') {
      order.refund = { amount: order.pricing.total, status: 'pending' };
    }

    await order.save();

    const io = req.app.get('io');
    io.to(`restaurant_${order.restaurant}`).emit('order_cancelled', { orderId: order._id });

    res.json({ success: true, message: 'Order cancelled successfully', order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Rate order
// @route   POST /api/orders/:id/rate
exports.rateOrder = async (req, res) => {
  try {
    const { foodRating, deliveryRating, review } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order || order.customer.toString() !== req.user.id) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    if (order.status !== 'delivered') {
      return res.status(400).json({ success: false, message: 'Can only rate delivered orders' });
    }

    order.rating = { food: foodRating, delivery: deliveryRating, review, ratedAt: new Date() };
    await order.save();

    // Update restaurant rating
    const allRatedOrders = await Order.find({
      restaurant: order.restaurant,
      'rating.food': { $exists: true },
    });
    const avgRating = allRatedOrders.reduce((sum, o) => sum + o.rating.food, 0) / allRatedOrders.length;
    await Restaurant.findByIdAndUpdate(order.restaurant, {
      rating: Math.round(avgRating * 10) / 10,
      totalRatings: allRatedOrders.length,
    });

    res.json({ success: true, message: 'Order rated successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get restaurant orders
// @route   GET /api/orders/restaurant
exports.getRestaurantOrders = async (req, res) => {
  try {
    const restaurant = await require('../models/Restaurant').findOne({ owner: req.user.id });
    if (!restaurant) {
      return res.status(404).json({ success: false, message: 'Restaurant not found' });
    }

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const query = { restaurant: restaurant._id };
    if (req.query.status) query.status = req.query.status;

    const [orders, total] = await Promise.all([
      Order.find(query)
        .populate('customer', 'name phone')
        .populate('items.food', 'name image')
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
