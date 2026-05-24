// AdminAnalytics.jsx
import React, { useEffect, useState } from 'react';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import Navbar from '../../components/common/Navbar';
import api from '../../api/axios';

const COLORS = ['#FF6B35', '#4CAF50', '#2196F3', '#9C27B0', '#FF9800', '#F44336'];

const AdminAnalytics = () => {
  const [analytics, setAnalytics] = useState(null);
  const [days, setDays] = useState(30);

  useEffect(() => {
    api.get(`/admin/analytics?days=${days}`).then(({ data }) => setAnalytics(data.analytics));
  }, [days]);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Navbar />
      <div className="pt-20 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-between mb-8">
            <h1 className="text-2xl font-black text-gray-900 dark:text-white">Analytics</h1>
            <select value={days} onChange={e => setDays(Number(e.target.value))} className="input-field w-36 text-sm">
              {[7, 14, 30, 90].map(d => <option key={d} value={d}>Last {d} days</option>)}
            </select>
          </div>

          {analytics && (
            <div className="grid lg:grid-cols-2 gap-6">
              <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-card p-6">
                <h2 className="font-bold text-gray-900 dark:text-white mb-5">Revenue by Day</h2>
                <ResponsiveContainer width="100%" height={220}>
                  <LineChart data={analytics.revenueByDay}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="_id" tick={{ fontSize: 10 }} tickFormatter={v => v?.slice(5)} />
                    <YAxis tick={{ fontSize: 10 }} tickFormatter={v => `₹${(v/1000).toFixed(0)}K`} />
                    <Tooltip formatter={v => [`₹${v}`, 'Revenue']} contentStyle={{ borderRadius: 12, border: 'none' }} />
                    <Line type="monotone" dataKey="revenue" stroke="#FF6B35" strokeWidth={2.5} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-card p-6">
                <h2 className="font-bold text-gray-900 dark:text-white mb-5">Orders by Status</h2>
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie data={analytics.ordersByStatus} dataKey="count" nameKey="_id" cx="50%" cy="50%" outerRadius={80} label={({ _id, percent }) => `${_id} ${(percent * 100).toFixed(0)}%`}>
                      {analytics.ordersByStatus?.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-card p-6">
                <h2 className="font-bold text-gray-900 dark:text-white mb-5">Top Restaurants</h2>
                <div className="space-y-3">
                  {analytics.topRestaurants?.slice(0, 6).map((r, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <span className="w-6 h-6 rounded-full bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 text-xs font-bold flex items-center justify-center flex-shrink-0">{i + 1}</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">{r.name}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">{r.orders} orders</p>
                      </div>
                      <span className="text-sm font-bold text-primary-500">₹{(r.revenue / 1000).toFixed(1)}K</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-card p-6">
                <h2 className="font-bold text-gray-900 dark:text-white mb-5">Payment Methods</h2>
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={analytics.paymentMethods}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="_id" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip contentStyle={{ borderRadius: 12, border: 'none' }} />
                    <Bar dataKey="count" fill="#FF6B35" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminAnalytics;
