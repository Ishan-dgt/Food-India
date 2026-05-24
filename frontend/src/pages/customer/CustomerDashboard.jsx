import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { Package, Heart, Wallet, MapPin, Star, ArrowRight, Clock } from 'lucide-react';
import { fetchMyOrders } from '../../store/slices/orderSlice';
import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';

const StatCard = ({ icon, label, value, link, color, delay }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay }}
    whileHover={{ y: -3 }}
    className="card p-6"
  >
    <Link to={link} className="block">
      <div className={`w-12 h-12 rounded-2xl ${color} flex items-center justify-center mb-4`}>
        {icon}
      </div>
      <p className="text-3xl font-black text-gray-900 dark:text-white mb-1">{value}</p>
      <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">{label}</p>
      <div className="flex items-center gap-1 mt-3 text-primary-500 text-sm font-medium">
        View all <ArrowRight className="w-3.5 h-3.5" />
      </div>
    </Link>
  </motion.div>
);

const getStatusColor = (status) => {
  const colors = {
    pending: 'status-pending',
    confirmed: 'status-confirmed',
    preparing: 'status-preparing',
    out_for_delivery: 'status-preparing',
    delivered: 'status-delivered',
    cancelled: 'status-cancelled',
  };
  return colors[status] || 'status-pending';
};

const CustomerDashboard = () => {
  const dispatch = useDispatch();
  const { user } = useSelector(s => s.auth);
  const { list: orders, loading } = useSelector(s => s.orders);

  useEffect(() => {
    dispatch(fetchMyOrders({ limit: 5 }));
  }, [dispatch]);

  const activeOrder = orders.find(o => ['pending', 'confirmed', 'preparing', 'out_for_delivery'].includes(o.status));
  const completedOrders = orders.filter(o => o.status === 'delivered').length;

  const quickLinks = [
    { label: 'My Orders', path: '/orders', icon: <Package className="w-5 h-5 text-blue-500" />, value: orders.length, color: 'bg-blue-50 dark:bg-blue-900/20', delay: 0.1 },
    { label: 'Wishlist', path: '/wishlist', icon: <Heart className="w-5 h-5 text-red-500" />, value: user?.wishlist?.length || 0, color: 'bg-red-50 dark:bg-red-900/20', delay: 0.2 },
    { label: 'Wallet Balance', path: '/wallet', icon: <Wallet className="w-5 h-5 text-green-500" />, value: `₹${user?.wallet?.balance || 0}`, color: 'bg-green-50 dark:bg-green-900/20', delay: 0.3 },
    { label: 'Saved Addresses', path: '/profile', icon: <MapPin className="w-5 h-5 text-purple-500" />, value: user?.addresses?.length || 0, color: 'bg-purple-50 dark:bg-purple-900/20', delay: 0.4 },
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Navbar />
      <div className="pt-20 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Welcome Header */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8 pt-8"
          >
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white font-black text-2xl shadow-orange overflow-hidden">
                {user?.avatar?.url ? (
                  <img src={user.avatar.url} alt={user.name} className="w-full h-full object-cover" />
                ) : user?.name?.charAt(0).toUpperCase()}
              </div>
              <div>
                <h1 className="text-3xl font-black text-gray-900 dark:text-white">
                  Hey, {user?.name?.split(' ')[0]}! 👋
                </h1>
                <p className="text-gray-500 dark:text-gray-400">Ready to order some delicious food?</p>
              </div>
            </div>
          </motion.div>

          {/* Active Order Banner */}
          {activeOrder && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-gradient-to-r from-primary-500 to-primary-600 rounded-2xl p-5 mb-8 text-white"
            >
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
                    <span className="text-sm font-semibold opacity-90">Order in progress</span>
                  </div>
                  <h3 className="font-bold text-lg">{activeOrder.restaurant?.name}</h3>
                  <p className="text-primary-100 text-sm mt-1">
                    Status: <span className="font-semibold text-white capitalize">{activeOrder.status?.replace(/_/g, ' ')}</span>
                  </p>
                </div>
                <Link
                  to={`/orders/${activeOrder._id}`}
                  className="bg-white/20 hover:bg-white/30 px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors flex items-center gap-2"
                >
                  Track Order <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </motion.div>
          )}

          {/* Stats Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {quickLinks.map(link => (
              <StatCard key={link.path} icon={link.icon} label={link.label} value={link.value} link={link.path} color={link.color} delay={link.delay} />
            ))}
          </div>

          {/* Recent Orders */}
          <div className="grid lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-card p-6">
                <div className="flex items-center justify-between mb-5">
                  <h2 className="font-bold text-xl text-gray-900 dark:text-white">Recent Orders</h2>
                  <Link to="/orders" className="text-sm text-primary-500 font-semibold hover:text-primary-600">View All</Link>
                </div>

                {loading ? (
                  <div className="space-y-3">
                    {[...Array(3)].map((_, i) => (
                      <div key={i} className="h-20 shimmer rounded-xl" />
                    ))}
                  </div>
                ) : orders.length === 0 ? (
                  <div className="text-center py-10">
                    <div className="text-5xl mb-3">🛒</div>
                    <p className="text-gray-500 dark:text-gray-400 mb-4">No orders yet</p>
                    <Link to="/restaurants" className="btn-primary text-sm">Order Now</Link>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {orders.slice(0, 5).map((order) => (
                      <Link key={order._id} to={`/orders/${order._id}`}>
                        <motion.div
                          whileHover={{ x: 3 }}
                          className="flex items-center gap-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                        >
                          <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900/30 rounded-xl flex items-center justify-center text-xl flex-shrink-0">
                            🍽️
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold text-gray-900 dark:text-white text-sm truncate">{order.restaurant?.name}</p>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                              {order.items?.length} items • ₹{order.pricing?.total}
                            </p>
                          </div>
                          <div className="text-right flex-shrink-0">
                            <span className={`text-xs font-medium px-2.5 py-1 rounded-lg ${getStatusColor(order.status)}`}>
                              {order.status?.replace(/_/g, ' ')}
                            </span>
                            <p className="text-xs text-gray-400 mt-1">
                              {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                            </p>
                          </div>
                        </motion.div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Quick Actions + Wallet */}
            <div className="space-y-5">
              {/* Wallet */}
              <div className="bg-gradient-to-br from-green-400 to-green-600 rounded-2xl p-6 text-white">
                <Wallet className="w-8 h-8 mb-3 opacity-80" />
                <p className="text-green-100 text-sm mb-1">Wallet Balance</p>
                <p className="text-3xl font-black">₹{user?.wallet?.balance || 0}</p>
                <Link to="/wallet" className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold bg-white/20 hover:bg-white/30 px-3 py-1.5 rounded-lg transition-colors">
                  View Wallet <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              {/* Coupons */}
              <div className="bg-gradient-to-br from-purple-400 to-purple-600 rounded-2xl p-6 text-white">
                <div className="text-3xl mb-2">🎁</div>
                <p className="font-bold text-lg mb-1">Exclusive Offers</p>
                <p className="text-purple-100 text-sm mb-4">Grab amazing deals and coupons</p>
                <Link to="/coupons" className="inline-flex items-center gap-1.5 text-sm font-semibold bg-white/20 hover:bg-white/30 px-3 py-1.5 rounded-lg transition-colors">
                  View Coupons <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              {/* Quick Order */}
              <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-card p-5">
                <h3 className="font-bold text-gray-900 dark:text-white mb-4">Quick Actions</h3>
                <div className="space-y-2">
                  <Link to="/restaurants" className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-xl hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors group">
                    <span className="text-xl">🍕</span>
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300 group-hover:text-primary-600 dark:group-hover:text-primary-400">Order Food</span>
                    <ArrowRight className="w-4 h-4 text-gray-400 ml-auto" />
                  </Link>
                  <Link to="/orders" className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-xl hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors group">
                    <span className="text-xl">📦</span>
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300 group-hover:text-primary-600 dark:group-hover:text-primary-400">Track Orders</span>
                    <ArrowRight className="w-4 h-4 text-gray-400 ml-auto" />
                  </Link>
                  <Link to="/profile" className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-xl hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors group">
                    <span className="text-xl">👤</span>
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300 group-hover:text-primary-600 dark:group-hover:text-primary-400">Edit Profile</span>
                    <ArrowRight className="w-4 h-4 text-gray-400 ml-auto" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default CustomerDashboard;
