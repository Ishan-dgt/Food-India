// OrdersPage.jsx
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { Package, ChevronRight, Filter } from 'lucide-react';
import { fetchMyOrders } from '../../store/slices/orderSlice';
import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';
import { OrderCardSkeleton } from '../../components/common/Skeletons';

const STATUS_TABS = ['all', 'pending', 'preparing', 'delivered', 'cancelled'];

const getStatusColor = (status) => {
  const m = { pending: 'status-pending', confirmed: 'status-confirmed', preparing: 'status-preparing', out_for_delivery: 'status-preparing', delivered: 'status-delivered', cancelled: 'status-cancelled' };
  return m[status] || 'status-pending';
};

const OrdersPage = () => {
  const dispatch = useDispatch();
  const { list: orders, loading } = useSelector(s => s.orders);
  const [activeTab, setActiveTab] = useState('all');

  useEffect(() => {
    const params = activeTab !== 'all' ? { status: activeTab } : {};
    dispatch(fetchMyOrders(params));
  }, [dispatch, activeTab]);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Navbar />
      <div className="pt-20 pb-16">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
          <h1 className="text-2xl font-black text-gray-900 dark:text-white mb-6">My Orders</h1>

          {/* Tabs */}
          <div className="flex gap-2 overflow-x-auto pb-2 mb-6 scrollbar-none">
            {STATUS_TABS.map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${
                  activeTab === tab
                    ? 'bg-primary-500 text-white shadow-orange'
                    : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-600'
                }`}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>

          {/* Orders List */}
          {loading ? (
            <div className="space-y-4">
              {[...Array(4)].map((_, i) => <OrderCardSkeleton key={i} />)}
            </div>
          ) : orders.length === 0 ? (
            <div className="text-center py-16">
              <Package className="w-16 h-16 text-gray-200 dark:text-gray-700 mx-auto mb-4" />
              <h3 className="font-semibold text-gray-700 dark:text-gray-300 text-lg mb-2">No orders yet</h3>
              <p className="text-gray-500 dark:text-gray-400 mb-6 text-sm">Your order history will appear here</p>
              <Link to="/restaurants" className="btn-primary">Start Ordering</Link>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order, i) => (
                <motion.div
                  key={order._id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <Link to={`/orders/${order._id}`}>
                    <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-card p-5 hover:shadow-card-hover transition-all">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <p className="font-bold text-gray-900 dark:text-white">{order.restaurant?.name}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                            {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                          </p>
                        </div>
                        <span className={`text-xs font-medium px-2.5 py-1 rounded-lg capitalize ${getStatusColor(order.status)}`}>
                          {order.status?.replace(/_/g, ' ')}
                        </span>
                      </div>
                      <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">
                        {order.items?.map(i => i.name).join(', ').substring(0, 60)}...
                      </p>
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="font-bold text-gray-900 dark:text-white">₹{order.pricing?.total}</span>
                          <span className="text-xs text-gray-400 ml-2">{order.items?.length} items</span>
                        </div>
                        <span className="flex items-center gap-1 text-primary-500 text-sm font-semibold">
                          View Details <ChevronRight className="w-4 h-4" />
                        </span>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default OrdersPage;
