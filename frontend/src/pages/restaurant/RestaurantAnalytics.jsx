// RestaurantAnalytics.jsx
import React, { useEffect, useState } from 'react';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import Navbar from '../../components/common/Navbar';
import api from '../../api/axios';

const RestaurantAnalytics = () => {
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get('/restaurants/dashboard').then(({ data: d }) => setData(d));
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Navbar />
      <div className="pt-20 pb-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <h1 className="text-2xl font-black text-gray-900 dark:text-white mb-8">Analytics</h1>
          {data ? (
            <div className="grid lg:grid-cols-2 gap-6">
              <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-card p-6">
                <h2 className="font-bold text-gray-900 dark:text-white mb-5">Revenue (Last 7 days)</h2>
                <ResponsiveContainer width="100%" height={220}>
                  <LineChart data={data.revenueByDay || []}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="_id" tick={{ fontSize: 11 }} tickFormatter={v => v?.slice(5)} />
                    <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `₹${v}`} />
                    <Tooltip formatter={v => [`₹${v}`, 'Revenue']} contentStyle={{ borderRadius: 12, border: 'none' }} />
                    <Line type="monotone" dataKey="revenue" stroke="#FF6B35" strokeWidth={2.5} dot={{ fill: '#FF6B35', r: 4 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-card p-6">
                <h2 className="font-bold text-gray-900 dark:text-white mb-5">Orders per Day</h2>
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={data.revenueByDay || []}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="_id" tick={{ fontSize: 11 }} tickFormatter={v => v?.slice(5)} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip contentStyle={{ borderRadius: 12, border: 'none' }} />
                    <Bar dataKey="orders" fill="#4CAF50" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-card p-6 lg:col-span-2">
                <h2 className="font-bold text-gray-900 dark:text-white mb-5">Summary</h2>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {[
                    { label: 'Total Orders', value: data.stats?.totalOrders || 0 },
                    { label: "Today's Orders", value: data.stats?.todayOrders || 0 },
                    { label: 'Total Revenue', value: `₹${((data.stats?.totalRevenue || 0) / 1000).toFixed(1)}K` },
                    { label: 'Rating', value: data.restaurant?.rating?.toFixed(1) || '0.0' },
                  ].map(s => (
                    <div key={s.label} className="text-center p-4 bg-gray-50 dark:bg-gray-800 rounded-xl">
                      <p className="text-2xl font-black text-primary-500">{s.value}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{s.label}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="grid lg:grid-cols-2 gap-6">
              {[...Array(4)].map((_, i) => <div key={i} className="h-64 shimmer rounded-2xl" />)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RestaurantAnalytics;
