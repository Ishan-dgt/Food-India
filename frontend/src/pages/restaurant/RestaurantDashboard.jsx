import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Package, DollarSign, TrendingUp, Clock, ToggleLeft, ToggleRight, ChevronRight, BarChart2, UtensilsCrossed, Bell } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import Navbar from '../../components/common/Navbar';
import api from '../../api/axios';
import toast from 'react-hot-toast';

const STATUS_COLORS = { pending: 'status-pending', confirmed: 'status-confirmed', preparing: 'status-preparing', out_for_delivery: 'status-preparing', delivered: 'status-delivered', cancelled: 'status-cancelled' };
const VALID_TRANSITIONS = { pending: ['confirmed', 'cancelled'], confirmed: ['preparing', 'cancelled'], preparing: ['ready_for_pickup'], ready_for_pickup: ['picked_up'], picked_up: ['out_for_delivery'], out_for_delivery: ['delivered'] };

const RestaurantDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updatingOrder, setUpdatingOrder] = useState(null);

  useEffect(() => {
    api.get('/restaurants/dashboard').then(({ data: d }) => {
      setData(d);
      setLoading(false);
    });
  }, []);

  const handleToggleOpen = async () => {
    const { data: res } = await api.put('/restaurants/toggle-availability');
    setData(prev => ({ ...prev, restaurant: { ...prev.restaurant, isOpen: res.isOpen } }));
    toast.success(res.isOpen ? 'Restaurant is now Open!' : 'Restaurant is now Closed');
  };

  const handleUpdateStatus = async (orderId, status) => {
    setUpdatingOrder(orderId);
    try {
      await api.put(`/orders/${orderId}/status`, { status });
      setData(prev => ({
        ...prev,
        recentOrders: prev.recentOrders.map(o => o._id === orderId ? { ...o, status } : o),
      }));
      toast.success(`Order status updated to ${status.replace(/_/g, ' ')}`);
    } catch (err) {
      toast.error('Failed to update order status');
    } finally { setUpdatingOrder(null); }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
        <Navbar />
        <div className="pt-28 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {[...Array(4)].map((_, i) => <div key={i} className="h-28 shimmer rounded-2xl" />)}
          </div>
          <div className="h-64 shimmer rounded-2xl" />
        </div>
      </div>
    );
  }

  const { restaurant, stats, revenueByDay, recentOrders } = data || {};
  const pendingOrders = recentOrders?.filter(o => ['pending', 'confirmed', 'preparing'].includes(o.status)) || [];

  const SIDE_LINKS = [
    { icon: BarChart2, label: 'Dashboard', path: '/restaurant-dashboard' },
    { icon: UtensilsCrossed, label: 'Menu', path: '/restaurant-menu' },
    { icon: Package, label: 'Orders', path: '/restaurant-orders' },
    { icon: TrendingUp, label: 'Analytics', path: '/restaurant-analytics' },
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Navbar />
      <div className="pt-16 flex">
        {/* Sidebar */}
        <div className="w-56 flex-shrink-0 hidden lg:block">
          <div className="fixed top-16 left-0 h-full w-56 bg-white dark:bg-gray-900 border-r border-gray-100 dark:border-gray-800 pt-6 overflow-y-auto">
            <div className="px-4 mb-4">
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Restaurant</p>
            </div>
            <nav className="space-y-1 px-3">
              {SIDE_LINKS.map(link => (
                <Link key={link.path} to={link.path} className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-600 dark:text-gray-300 hover:bg-primary-50 dark:hover:bg-primary-900/20 hover:text-primary-600 dark:hover:text-primary-400 transition-all font-medium text-sm">
                  <link.icon className="w-4 h-4" />
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 min-w-0 p-6 lg:p-8">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <div>
              <h1 className="text-2xl font-black text-gray-900 dark:text-white">{restaurant?.name || 'Restaurant Dashboard'}</h1>
              <p className="text-gray-500 dark:text-gray-400 mt-1 text-sm">
                {restaurant?.isApproved ? '✅ Approved & Live' : '⏳ Pending Approval'}
              </p>
            </div>

            {/* Open/Closed Toggle */}
            <button
              onClick={handleToggleOpen}
              className={`flex items-center gap-2 px-5 py-3 rounded-2xl font-semibold transition-all shadow-md ${
                restaurant?.isOpen
                  ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 border-2 border-green-300 dark:border-green-700'
                  : 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 border-2 border-red-300 dark:border-red-700'
              }`}
            >
              {restaurant?.isOpen
                ? <><ToggleRight className="w-6 h-6" /> Open Now</>
                : <><ToggleLeft className="w-6 h-6" /> Closed</>
              }
            </button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {[
              { label: 'Total Orders', value: stats?.totalOrders || 0, icon: Package, color: 'bg-blue-500', sub: `${stats?.todayOrders || 0} today` },
              { label: 'Pending Orders', value: stats?.pendingOrders || 0, icon: Clock, color: 'bg-yellow-500', sub: 'Needs attention' },
              { label: 'Total Revenue', value: `₹${((stats?.totalRevenue || 0) / 1000).toFixed(1)}K`, icon: DollarSign, color: 'bg-green-500' },
              { label: 'Rating', value: restaurant?.rating?.toFixed(1) || '0.0', icon: TrendingUp, color: 'bg-purple-500', sub: `${restaurant?.totalRatings || 0} reviews` },
            ].map((stat, i) => (
              <motion.div key={stat.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className="bg-white dark:bg-gray-900 rounded-2xl shadow-card p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">{stat.label}</p>
                    <p className="text-2xl font-black text-gray-900 dark:text-white">{stat.value}</p>
                    {stat.sub && <p className="text-xs text-gray-400 mt-1">{stat.sub}</p>}
                  </div>
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${stat.color}`}>
                    <stat.icon className="w-5 h-5 text-white" />
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          <div className="grid lg:grid-cols-2 gap-6 mb-6">
            {/* Revenue Chart */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="bg-white dark:bg-gray-900 rounded-2xl shadow-card p-6">
              <h2 className="font-bold text-gray-900 dark:text-white mb-5">Revenue (Last 7 days)</h2>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={revenueByDay || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="_id" tick={{ fontSize: 11 }} tickFormatter={v => v?.slice(5)} />
                  <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `₹${v}`} />
                  <Tooltip contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }} formatter={v => [`₹${v}`, 'Revenue']} />
                  <Line type="monotone" dataKey="revenue" stroke="#FF6B35" strokeWidth={2.5} dot={{ fill: '#FF6B35', strokeWidth: 0, r: 4 }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            </motion.div>

            {/* Quick Actions */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }} className="bg-white dark:bg-gray-900 rounded-2xl shadow-card p-6">
              <h2 className="font-bold text-gray-900 dark:text-white mb-5">Quick Actions</h2>
              <div className="space-y-3">
                {[
                  { label: 'Manage Menu', desc: 'Add or edit food items', path: '/restaurant-menu', icon: '🍽️' },
                  { label: 'View All Orders', desc: 'See complete order history', path: '/restaurant-orders', icon: '📦' },
                  { label: 'Analytics', desc: 'Sales reports & insights', path: '/restaurant-analytics', icon: '📊' },
                  { label: 'Restaurant Settings', desc: 'Update timings, info', path: '/restaurant-setup', icon: '⚙️' },
                ].map(action => (
                  <Link key={action.path} to={action.path} className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-xl hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors group">
                    <span className="text-xl">{action.icon}</span>
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-gray-900 dark:text-white group-hover:text-primary-600 dark:group-hover:text-primary-400">{action.label}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">{action.desc}</p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-primary-500 transition-colors" />
                  </Link>
                ))}
              </div>
            </motion.div>
          </div>

          {/* Pending Orders */}
          {pendingOrders.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }} className="bg-white dark:bg-gray-900 rounded-2xl shadow-card p-6 mb-6">
              <div className="flex items-center gap-2 mb-5">
                <Bell className="w-5 h-5 text-primary-500" />
                <h2 className="font-bold text-gray-900 dark:text-white">Pending Orders</h2>
                <span className="w-6 h-6 bg-primary-500 text-white text-xs rounded-full flex items-center justify-center font-bold">{pendingOrders.length}</span>
              </div>
              <div className="space-y-3">
                {pendingOrders.map(order => (
                  <div key={order._id} className="flex items-center gap-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-xl">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="font-semibold text-sm text-gray-900 dark:text-white">#{order.orderId}</p>
                        <span className={`text-xs px-2 py-0.5 rounded-lg ${STATUS_COLORS[order.status]}`}>
                          {order.status?.replace(/_/g, ' ')}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">{order.customer?.name} • ₹{order.pricing?.total}</p>
                    </div>
                    {VALID_TRANSITIONS[order.status]?.filter(s => s !== 'cancelled').map(nextStatus => (
                      <button
                        key={nextStatus}
                        disabled={updatingOrder === order._id}
                        onClick={() => handleUpdateStatus(order._id, nextStatus)}
                        className="px-3 py-1.5 bg-primary-500 hover:bg-primary-600 text-white rounded-lg text-xs font-semibold transition-colors disabled:opacity-50 capitalize"
                      >
                        {nextStatus.replace(/_/g, ' ')}
                      </button>
                    ))}
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RestaurantDashboard;
