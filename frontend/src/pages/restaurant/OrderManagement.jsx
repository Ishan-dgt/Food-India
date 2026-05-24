import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Package, RefreshCw, Filter } from 'lucide-react';
import Navbar from '../../components/common/Navbar';
import api from '../../api/axios';
import toast from 'react-hot-toast';

const STATUS_COLORS = {
  pending: 'status-pending',
  confirmed: 'status-confirmed',
  preparing: 'status-preparing',
  ready_for_pickup: 'status-preparing',
  out_for_delivery: 'status-preparing',
  delivered: 'status-delivered',
  cancelled: 'status-cancelled',
};

const NEXT_ACTIONS = {
  pending: [{ label: 'Accept', status: 'confirmed', color: 'bg-green-500 hover:bg-green-600 text-white' }, { label: 'Reject', status: 'cancelled', color: 'bg-red-100 hover:bg-red-200 text-red-600' }],
  confirmed: [{ label: 'Start Preparing', status: 'preparing', color: 'bg-primary-500 hover:bg-primary-600 text-white' }],
  preparing: [{ label: 'Mark Ready', status: 'ready_for_pickup', color: 'bg-blue-500 hover:bg-blue-600 text-white' }],
};

const OrderManagement = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [updatingOrder, setUpdatingOrder] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const fetchOrders = async (showRefresh = false) => {
    if (showRefresh) setRefreshing(true);
    else setLoading(true);
    try {
      const params = statusFilter ? `status=${statusFilter}&limit=30` : 'limit=30';
      const { data } = await api.get(`/orders/restaurant?${params}`);
      setOrders(data.orders || []);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { fetchOrders(); }, [statusFilter]);

  const handleUpdateStatus = async (orderId, status) => {
    setUpdatingOrder(orderId);
    try {
      await api.put(`/orders/${orderId}/status`, { status });
      setOrders(prev => prev.map(o => o._id === orderId ? { ...o, status } : o));
      toast.success(`Order ${status.replace(/_/g, ' ')}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update');
    } finally { setUpdatingOrder(null); }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Navbar />
      <div className="pt-20 pb-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl font-black text-gray-900 dark:text-white">Order Management</h1>
            <button
              onClick={() => fetchOrders(true)}
              className={`p-2.5 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors ${refreshing ? 'animate-spin' : ''}`}
            >
              <RefreshCw className="w-5 h-5" />
            </button>
          </div>

          {/* Status Tabs */}
          <div className="flex gap-2 overflow-x-auto pb-2 mb-6">
            {['', 'pending', 'confirmed', 'preparing', 'delivered', 'cancelled'].map(s => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all flex-shrink-0 ${
                  statusFilter === s
                    ? 'bg-primary-500 text-white shadow-orange'
                    : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-600'
                }`}
              >
                {s === '' ? 'All Orders' : s.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                {s === 'pending' && orders.filter(o => o.status === 'pending').length > 0 && (
                  <span className="ml-1.5 bg-red-500 text-white text-xs rounded-full px-1.5 py-0.5">
                    {orders.filter(o => o.status === 'pending').length}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Orders */}
          {loading ? (
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => <div key={i} className="h-36 shimmer rounded-2xl" />)}
            </div>
          ) : orders.length === 0 ? (
            <div className="text-center py-20">
              <Package className="w-16 h-16 text-gray-200 dark:text-gray-700 mx-auto mb-4" />
              <h3 className="font-semibold text-gray-700 dark:text-gray-300 text-lg mb-2">No orders found</h3>
              <p className="text-gray-500 dark:text-gray-400 text-sm">Orders will appear here when customers place them</p>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order, i) => (
                <motion.div
                  key={order._id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04 }}
                  className={`bg-white dark:bg-gray-900 rounded-2xl shadow-card p-5 border-l-4 ${
                    order.status === 'pending' ? 'border-l-yellow-400' :
                    order.status === 'confirmed' ? 'border-l-blue-400' :
                    order.status === 'preparing' ? 'border-l-orange-400' :
                    order.status === 'delivered' ? 'border-l-green-400' :
                    order.status === 'cancelled' ? 'border-l-red-400' :
                    'border-l-gray-200'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                    {/* Order Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-2 flex-wrap">
                        <span className="font-bold text-gray-900 dark:text-white font-mono text-sm">#{order.orderId}</span>
                        <span className={`text-xs font-medium px-2.5 py-1 rounded-lg capitalize ${STATUS_COLORS[order.status]}`}>
                          {order.status?.replace(/_/g, ' ')}
                        </span>
                        <span className="text-xs text-gray-500 dark:text-gray-400">
                          {new Date(order.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                          {' • '}
                          {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                        </span>
                      </div>

                      {/* Customer Info */}
                      <div className="flex items-center gap-2 mb-2">
                        <div className="w-7 h-7 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-primary-600 font-bold text-xs">
                          {order.customer?.name?.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <span className="text-sm font-medium text-gray-800 dark:text-gray-200">{order.customer?.name}</span>
                          {order.customer?.phone && (
                            <a href={`tel:${order.customer.phone}`} className="text-xs text-primary-500 ml-2 hover:underline">{order.customer.phone}</a>
                          )}
                        </div>
                      </div>

                      {/* Items */}
                      <div className="flex flex-wrap gap-1.5 mb-2">
                        {order.items?.map((item, idx) => (
                          <span key={idx} className="text-xs bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 px-2.5 py-1 rounded-lg">
                            {item.name} × {item.quantity}
                          </span>
                        ))}
                      </div>

                      {/* Price & Payment */}
                      <div className="flex items-center gap-3 text-sm">
                        <span className="font-bold text-primary-500">₹{order.pricing?.total}</span>
                        <span className="text-gray-400">·</span>
                        <span className="text-gray-500 dark:text-gray-400 capitalize text-xs bg-gray-100 dark:bg-gray-700 px-2 py-0.5 rounded-lg">
                          {order.payment?.method?.replace(/_/g, ' ')}
                        </span>
                        <span className={`text-xs px-2 py-0.5 rounded-lg ${order.payment?.status === 'completed' ? 'bg-green-100 text-green-600 dark:bg-green-900/20 dark:text-green-400' : 'bg-yellow-100 text-yellow-600 dark:bg-yellow-900/20 dark:text-yellow-400'}`}>
                          {order.payment?.status}
                        </span>
                      </div>

                      {/* Special Instructions */}
                      {order.specialInstructions && (
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-2 bg-yellow-50 dark:bg-yellow-900/10 px-3 py-1.5 rounded-lg border border-yellow-100 dark:border-yellow-800/30">
                          📝 {order.specialInstructions}
                        </p>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex sm:flex-col gap-2 sm:min-w-[130px]">
                      {NEXT_ACTIONS[order.status]?.map(action => (
                        <button
                          key={action.status}
                          disabled={updatingOrder === order._id}
                          onClick={() => handleUpdateStatus(order._id, action.status)}
                          className={`px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors disabled:opacity-50 ${action.color}`}
                        >
                          {updatingOrder === order._id ? '...' : action.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default OrderManagement;
