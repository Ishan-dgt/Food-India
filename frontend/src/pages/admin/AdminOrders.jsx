// AdminOrders.jsx
import React, { useEffect, useState } from 'react';
import Navbar from '../../components/common/Navbar';
import api from '../../api/axios';
import { Package } from 'lucide-react';

const STATUS_COLOR = { pending: 'status-pending', confirmed: 'status-confirmed', preparing: 'status-preparing', delivered: 'status-delivered', cancelled: 'status-cancelled', out_for_delivery: 'status-preparing' };

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => {
    setLoading(true);
    api.get(`/admin/orders?${statusFilter ? `status=${statusFilter}` : ''}&limit=30`).then(({ data }) => {
      setOrders(data.orders);
      setLoading(false);
    });
  }, [statusFilter]);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Navbar />
      <div className="pt-20 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <h1 className="text-2xl font-black text-gray-900 dark:text-white mb-6">Manage Orders</h1>
          <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
            {['', 'pending', 'preparing', 'out_for_delivery', 'delivered', 'cancelled'].map(s => (
              <button key={s} onClick={() => setStatusFilter(s)} className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${statusFilter === s ? 'bg-primary-500 text-white' : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-300'}`}>
                {s ? s.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()) : 'All Orders'}
              </button>
            ))}
          </div>
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-gray-800">
                  <tr>
                    {['Order ID', 'Customer', 'Restaurant', 'Amount', 'Payment', 'Status', 'Date'].map(h => (
                      <th key={h} className="text-left px-5 py-3 text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
                  {loading ? [...Array(8)].map((_, i) => (
                    <tr key={i}>{[...Array(7)].map((_, j) => <td key={j} className="px-5 py-4"><div className="h-4 shimmer rounded" /></td>)}</tr>
                  )) : orders.map(order => (
                    <tr key={order._id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                      <td className="px-5 py-4 text-sm font-mono font-medium text-gray-900 dark:text-white">{order.orderId}</td>
                      <td className="px-5 py-4 text-sm text-gray-600 dark:text-gray-400">{order.customer?.name}</td>
                      <td className="px-5 py-4 text-sm text-gray-600 dark:text-gray-400">{order.restaurant?.name}</td>
                      <td className="px-5 py-4 text-sm font-semibold text-gray-900 dark:text-white">₹{order.pricing?.total}</td>
                      <td className="px-5 py-4"><span className="text-xs font-medium px-2 py-1 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 capitalize">{order.payment?.method}</span></td>
                      <td className="px-5 py-4"><span className={`text-xs font-medium px-2.5 py-1 rounded-lg capitalize ${STATUS_COLOR[order.status] || 'status-pending'}`}>{order.status?.replace(/_/g, ' ')}</span></td>
                      <td className="px-5 py-4 text-xs text-gray-500 dark:text-gray-400">{new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {orders.length === 0 && !loading && (
              <div className="text-center py-12 text-gray-500"><Package className="w-10 h-10 mx-auto mb-2 opacity-30" />No orders found</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminOrders;
