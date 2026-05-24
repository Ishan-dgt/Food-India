// AdminRestaurants.jsx
import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle, XCircle, Store, Search } from 'lucide-react';
import Navbar from '../../components/common/Navbar';
import api from '../../api/axios';
import toast from 'react-hot-toast';

const AdminRestaurants = () => {
  const [restaurants, setRestaurants] = useState([]);
  const [filter, setFilter] = useState('pending');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const endpoint = filter === 'pending' ? '/admin/restaurants/pending' : '/restaurants?limit=50';
    api.get(endpoint).then(({ data }) => {
      setRestaurants(data.restaurants || []);
      setLoading(false);
    });
  }, [filter]);

  const handleApprove = async (id, isApproved) => {
    await api.put(`/admin/restaurants/${id}/approve`, { isApproved });
    setRestaurants(prev => prev.filter(r => r._id !== id));
    toast.success(isApproved ? 'Restaurant approved!' : 'Restaurant rejected');
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Navbar />
      <div className="pt-20 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <h1 className="text-2xl font-black text-gray-900 dark:text-white mb-6">Manage Restaurants</h1>
          <div className="flex gap-2 mb-6">
            {['pending', 'all'].map(f => (
              <button key={f} onClick={() => setFilter(f)} className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${filter === f ? 'bg-primary-500 text-white' : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-300'}`}>
                {f === 'pending' ? 'Pending Approval' : 'All Restaurants'}
              </button>
            ))}
          </div>
          {loading ? (
            <div className="space-y-4">{[...Array(5)].map((_, i) => <div key={i} className="h-24 shimmer rounded-2xl" />)}</div>
          ) : restaurants.length === 0 ? (
            <div className="text-center py-16"><Store className="w-12 h-12 text-gray-300 dark:text-gray-700 mx-auto mb-3" /><p className="text-gray-500">No restaurants found</p></div>
          ) : (
            <div className="space-y-3">
              {restaurants.map((r, i) => (
                <motion.div key={r._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="bg-white dark:bg-gray-900 rounded-2xl shadow-card p-5 flex items-center gap-4">
                  <div className="w-14 h-14 rounded-xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-2xl flex-shrink-0">🍽️</div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-gray-900 dark:text-white">{r.name}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{r.cuisines?.join(', ')}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{r.address?.city}, {r.address?.state} • Owner: {r.owner?.name}</p>
                  </div>
                  <span className={`text-xs font-medium px-2.5 py-1 rounded-lg ${r.isApproved ? 'bg-green-50 text-green-600 dark:bg-green-900/20 dark:text-green-400' : 'bg-yellow-50 text-yellow-600 dark:bg-yellow-900/20 dark:text-yellow-400'}`}>
                    {r.isApproved ? 'Approved' : 'Pending'}
                  </span>
                  {!r.isApproved && (
                    <div className="flex gap-2">
                      <button onClick={() => handleApprove(r._id, true)} className="flex items-center gap-1.5 px-3 py-1.5 bg-green-50 dark:bg-green-900/20 text-green-600 rounded-lg text-xs font-semibold hover:bg-green-100 transition-colors">
                        <CheckCircle className="w-3.5 h-3.5" /> Approve
                      </button>
                      <button onClick={() => handleApprove(r._id, false)} className="flex items-center gap-1.5 px-3 py-1.5 bg-red-50 dark:bg-red-900/20 text-red-600 rounded-lg text-xs font-semibold hover:bg-red-100 transition-colors">
                        <XCircle className="w-3.5 h-3.5" /> Reject
                      </button>
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminRestaurants;
