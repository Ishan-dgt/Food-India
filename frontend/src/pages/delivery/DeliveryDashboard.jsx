import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Bike, MapPin, DollarSign, Package, ToggleLeft, ToggleRight, Navigation } from 'lucide-react';
import Navbar from '../../components/common/Navbar';
import api from '../../api/axios';
import toast from 'react-hot-toast';

const DeliveryDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  useEffect(() => {
    api.get('/delivery/dashboard').then(({ data: d }) => {
      setData(d);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const handleToggleAvailability = async () => {
    setUpdatingStatus(true);
    try {
      const { data: res } = await api.put('/delivery/availability');
      setData(prev => ({ ...prev, partner: { ...prev.partner, isAvailable: res.isAvailable } }));
      toast.success(res.isAvailable ? 'You are now Online!' : 'You are now Offline');
    } finally { setUpdatingStatus(false); }
  };

  const handleUpdateOrderStatus = async (orderId, status) => {
    try {
      await api.put(`/orders/${orderId}/status`, { status });
      setData(prev => ({
        ...prev,
        assignedOrders: prev.assignedOrders.map(o => o._id === orderId ? { ...o, status } : o),
      }));
      toast.success(`Order marked as ${status.replace(/_/g, ' ')}`);
    } catch { toast.error('Failed to update order'); }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
        <Navbar />
        <div className="pt-28 max-w-2xl mx-auto px-4 space-y-4">
          {[...Array(3)].map((_, i) => <div key={i} className="h-32 shimmer rounded-2xl" />)}
        </div>
      </div>
    );
  }

  const { partner, assignedOrders = [], todayDeliveries = 0 } = data || {};

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Navbar />
      <div className="pt-20 pb-16">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
          <h1 className="text-2xl font-black text-gray-900 dark:text-white mb-6">Delivery Dashboard</h1>

          {/* Status Toggle */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className={`rounded-2xl p-6 mb-6 text-white ${
              partner?.isAvailable
                ? 'bg-gradient-to-r from-green-400 to-green-600'
                : 'bg-gradient-to-r from-gray-500 to-gray-600'
            }`}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="font-semibold text-white/80 mb-1">Your Status</p>
                <p className="text-2xl font-black">{partner?.isAvailable ? '🟢 Online' : '⚫ Offline'}</p>
                <p className="text-white/70 text-sm mt-1">
                  {partner?.isAvailable ? 'You can receive delivery requests' : 'Go online to receive orders'}
                </p>
              </div>
              <button
                onClick={handleToggleAvailability}
                disabled={updatingStatus}
                className="bg-white/20 hover:bg-white/30 p-4 rounded-2xl transition-colors disabled:opacity-50"
              >
                {partner?.isAvailable
                  ? <ToggleRight className="w-8 h-8" />
                  : <ToggleLeft className="w-8 h-8" />
                }
              </button>
            </div>
          </motion.div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 mb-6">
            {[
              { icon: Package, label: "Today's Deliveries", value: todayDeliveries, color: 'bg-blue-500' },
              { icon: DollarSign, label: 'Total Earnings', value: `₹${((partner?.totalEarnings || 0) / 1000).toFixed(1)}K`, color: 'bg-green-500' },
              { icon: Bike, label: 'Total Deliveries', value: partner?.totalDeliveries || 0, color: 'bg-purple-500' },
            ].map((stat, i) => (
              <motion.div key={stat.label} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className="bg-white dark:bg-gray-900 rounded-2xl shadow-card p-4 text-center">
                <div className={`w-10 h-10 rounded-xl ${stat.color} flex items-center justify-center mx-auto mb-2`}>
                  <stat.icon className="w-5 h-5 text-white" />
                </div>
                <p className="text-xl font-black text-gray-900 dark:text-white">{stat.value}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{stat.label}</p>
              </motion.div>
            ))}
          </div>

          {/* Assigned Orders */}
          {assignedOrders.length > 0 ? (
            <div className="space-y-4">
              <h2 className="font-bold text-gray-900 dark:text-white">Active Deliveries</h2>
              {assignedOrders.map(order => (
                <motion.div key={order._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-white dark:bg-gray-900 rounded-2xl shadow-card p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <p className="font-bold text-gray-900 dark:text-white font-mono text-sm">#{order.orderId}</p>
                      <span className={`text-xs font-medium px-2.5 py-1 rounded-lg mt-1 inline-block capitalize ${
                        order.status === 'out_for_delivery' ? 'status-preparing' : 'status-confirmed'
                      }`}>
                        {order.status?.replace(/_/g, ' ')}
                      </span>
                    </div>
                    <span className="font-bold text-primary-500">₹{order.pricing?.total}</span>
                  </div>

                  <div className="space-y-2 mb-4">
                    <div className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-400">
                      <div className="w-5 h-5 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <div className="w-2 h-2 rounded-full bg-green-500" />
                      </div>
                      <span>{order.restaurant?.name} · {order.restaurant?.address?.city}</span>
                    </div>
                    <div className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-400">
                      <MapPin className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
                      <span>{order.deliveryAddress?.addressLine1}, {order.deliveryAddress?.city}</span>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    {order.status === 'picked_up' && (
                      <button
                        onClick={() => handleUpdateOrderStatus(order._id, 'out_for_delivery')}
                        className="flex-1 py-2.5 bg-primary-500 hover:bg-primary-600 text-white rounded-xl text-sm font-semibold transition-colors"
                      >
                        Out for Delivery
                      </button>
                    )}
                    {order.status === 'out_for_delivery' && (
                      <button
                        onClick={() => handleUpdateOrderStatus(order._id, 'delivered')}
                        className="flex-1 py-2.5 bg-green-500 hover:bg-green-600 text-white rounded-xl text-sm font-semibold transition-colors"
                      >
                        Mark Delivered ✓
                      </button>
                    )}
                    <button className="flex items-center gap-2 px-4 py-2.5 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-xl text-sm font-semibold hover:bg-blue-100 transition-colors">
                      <Navigation className="w-4 h-4" /> Navigate
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 bg-white dark:bg-gray-900 rounded-2xl shadow-card">
              <Bike className="w-16 h-16 text-gray-200 dark:text-gray-700 mx-auto mb-4" />
              <h3 className="font-semibold text-gray-700 dark:text-gray-300 mb-2">
                {partner?.isAvailable ? 'Waiting for orders...' : 'Go online to receive orders'}
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {partner?.isAvailable ? 'New delivery requests will appear here' : 'Toggle your status to start receiving deliveries'}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DeliveryDashboard;
