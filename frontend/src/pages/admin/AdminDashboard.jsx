import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Users, Store, Package, DollarSign, TrendingUp, Clock, CheckCircle, XCircle, BarChart2, Tag, Settings } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import Navbar from '../../components/common/Navbar';
import api from '../../api/axios';

const StatCard = ({ icon: Icon, label, value, sub, color, delay }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay }}
    className="bg-white dark:bg-gray-900 rounded-2xl shadow-card p-5"
  >
    <div className="flex items-start justify-between">
      <div>
        <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">{label}</p>
        <p className="text-3xl font-black text-gray-900 dark:text-white">{value}</p>
        {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
      </div>
      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${color}`}>
        <Icon className="w-6 h-6 text-white" />
      </div>
    </div>
  </motion.div>
);

const SIDE_LINKS = [
  { icon: BarChart2, label: 'Dashboard', path: '/admin' },
  { icon: Users, label: 'Users', path: '/admin/users' },
  { icon: Store, label: 'Restaurants', path: '/admin/restaurants' },
  { icon: Package, label: 'Orders', path: '/admin/orders' },
  { icon: TrendingUp, label: 'Analytics', path: '/admin/analytics' },
  { icon: Tag, label: 'Coupons', path: '/admin/coupons' },
];

const COLORS = ['#FF6B35', '#4CAF50', '#2196F3', '#9C27B0', '#FF9800'];

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [charts, setCharts] = useState({ orderTrend: [], userGrowth: [] });
  const [loading, setLoading] = useState(true);
  const [pendingRestaurants, setPendingRestaurants] = useState([]);

  useEffect(() => {
    Promise.all([
      api.get('/admin/dashboard'),
      api.get('/admin/restaurants/pending'),
    ]).then(([dashRes, pendRes]) => {
      setStats(dashRes.data.stats);
      setCharts(dashRes.data.charts);
      setPendingRestaurants(pendRes.data.restaurants?.slice(0, 5) || []);
      setLoading(false);
    });
  }, []);

  const handleApprove = async (id, isApproved) => {
    await api.put(`/admin/restaurants/${id}/approve`, { isApproved });
    setPendingRestaurants(prev => prev.filter(r => r._id !== id));
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Navbar />
      <div className="pt-16 flex">
        {/* Sidebar */}
        <div className="w-60 flex-shrink-0 hidden lg:block">
          <div className="fixed top-16 left-0 h-full w-60 bg-white dark:bg-gray-900 border-r border-gray-100 dark:border-gray-800 pt-6 overflow-y-auto">
            <div className="px-4 mb-6">
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Admin Panel</p>
            </div>
            <nav className="space-y-1 px-3">
              {SIDE_LINKS.map(link => (
                <Link key={link.path} to={link.path} className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-600 dark:text-gray-300 hover:bg-primary-50 dark:hover:bg-primary-900/20 hover:text-primary-600 dark:hover:text-primary-400 transition-all font-medium text-sm">
                  <link.icon className="w-4.5 h-4.5" />
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>
        </div>

        {/* Main */}
        <div className="flex-1 min-w-0 p-6 lg:p-8">
          <div className="mb-8">
            <h1 className="text-2xl font-black text-gray-900 dark:text-white">Admin Dashboard</h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1">Overview of your platform</p>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              {[...Array(4)].map((_, i) => <div key={i} className="h-28 shimmer rounded-2xl" />)}
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              <StatCard icon={Users} label="Total Users" value={stats?.totalUsers?.toLocaleString()} color="bg-blue-500" delay={0.1} />
              <StatCard icon={Store} label="Restaurants" value={stats?.totalRestaurants} sub={`${stats?.pendingRestaurants} pending approval`} color="bg-orange-500" delay={0.2} />
              <StatCard icon={Package} label="Total Orders" value={stats?.totalOrders?.toLocaleString()} sub={`${stats?.todayOrders} today`} color="bg-purple-500" delay={0.3} />
              <StatCard icon={DollarSign} label="Revenue" value={`₹${((stats?.totalRevenue || 0) / 1000).toFixed(1)}K`} sub={`₹${((stats?.monthlyRevenue || 0) / 1000).toFixed(1)}K this month`} color="bg-green-500" delay={0.4} />
            </div>
          )}

          <div className="grid lg:grid-cols-2 gap-6 mb-6">
            {/* Orders Chart */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="bg-white dark:bg-gray-900 rounded-2xl shadow-card p-6">
              <h2 className="font-bold text-gray-900 dark:text-white mb-5">Order Trends (30 days)</h2>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={charts.orderTrend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="_id" tick={{ fontSize: 11 }} tickFormatter={v => v?.slice(5)} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }} />
                  <Bar dataKey="orders" fill="#FF6B35" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </motion.div>

            {/* Revenue Chart */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }} className="bg-white dark:bg-gray-900 rounded-2xl shadow-card p-6">
              <h2 className="font-bold text-gray-900 dark:text-white mb-5">Revenue Trends (₹)</h2>
              <ResponsiveContainer width="100%" height={220}>
                <LineChart data={charts.orderTrend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="_id" tick={{ fontSize: 11 }} tickFormatter={v => v?.slice(5)} />
                  <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `₹${(v/1000).toFixed(1)}K`} />
                  <Tooltip contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }} formatter={v => [`₹${v}`, 'Revenue']} />
                  <Line type="monotone" dataKey="revenue" stroke="#FF6B35" strokeWidth={2.5} dot={{ fill: '#FF6B35', strokeWidth: 0, r: 3 }} activeDot={{ r: 5 }} />
                </LineChart>
              </ResponsiveContainer>
            </motion.div>
          </div>

          {/* Pending Restaurants */}
          {pendingRestaurants.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }} className="bg-white dark:bg-gray-900 rounded-2xl shadow-card p-6">
              <div className="flex items-center justify-between mb-5">
                <h2 className="font-bold text-gray-900 dark:text-white">Pending Approvals</h2>
                <Link to="/admin/restaurants" className="text-sm text-primary-500 font-semibold">View All</Link>
              </div>
              <div className="space-y-3">
                {pendingRestaurants.map(r => (
                  <div key={r._id} className="flex items-center gap-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-xl">
                    <div className="flex-1">
                      <p className="font-semibold text-gray-900 dark:text-white text-sm">{r.name}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">{r.owner?.name} • {r.owner?.email}</p>
                      <p className="text-xs text-gray-400 mt-0.5">{r.address?.city}, {r.address?.state}</p>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => handleApprove(r._id, true)} className="flex items-center gap-1.5 px-3 py-1.5 bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 rounded-lg text-xs font-semibold hover:bg-green-100 dark:hover:bg-green-900/40 transition-colors">
                        <CheckCircle className="w-3.5 h-3.5" /> Approve
                      </button>
                      <button onClick={() => handleApprove(r._id, false)} className="flex items-center gap-1.5 px-3 py-1.5 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-lg text-xs font-semibold hover:bg-red-100 dark:hover:bg-red-900/40 transition-colors">
                        <XCircle className="w-3.5 h-3.5" /> Reject
                      </button>
                    </div>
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

export default AdminDashboard;
