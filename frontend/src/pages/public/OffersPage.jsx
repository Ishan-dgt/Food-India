// OffersPage.jsx
import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Tag, Copy, Check } from 'lucide-react';
import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';
import api from '../../api/axios';
import toast from 'react-hot-toast';

const OffersPage = () => {
  const [coupons, setCoupons] = useState([]);
  const [copied, setCopied] = useState('');

  useEffect(() => {
    api.get('/coupons').then(({ data }) => setCoupons(data.coupons || [])).catch(() => {});
  }, []);

  const handleCopy = (code) => {
    navigator.clipboard.writeText(code);
    setCopied(code);
    toast.success(`"${code}" copied to clipboard!`);
    setTimeout(() => setCopied(''), 2000);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Navbar />
      <div className="pt-20 pb-16">
        {/* Hero */}
        <div className="bg-gradient-to-r from-primary-500 to-primary-700 py-16 text-center text-white mb-12">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="text-5xl mb-4">🎁</div>
            <h1 className="text-4xl font-black mb-3">Exclusive Offers</h1>
            <p className="text-primary-100 text-lg max-w-xl mx-auto">Save big with our limited-time deals and coupon codes</p>
          </motion.div>
        </div>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          {coupons.length === 0 ? (
            <div className="text-center py-16">
              <Tag className="w-16 h-16 text-gray-200 dark:text-gray-700 mx-auto mb-4" />
              <h3 className="font-semibold text-gray-600 dark:text-gray-300 text-xl mb-2">No offers available right now</h3>
              <p className="text-gray-400 text-sm">Check back soon for amazing deals!</p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-5">
              {coupons.map((coupon, i) => (
                <motion.div key={coupon._id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }} className="bg-white dark:bg-gray-900 rounded-2xl shadow-card overflow-hidden">
                  <div className="h-2" style={{ background: coupon.color || '#FF6B35' }} />
                  <div className="p-6">
                    <div className="flex items-start gap-3 mb-4">
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: `${coupon.color || '#FF6B35'}20` }}>
                        <Tag className="w-5 h-5" style={{ color: coupon.color || '#FF6B35' }} />
                      </div>
                      <div>
                        <h3 className="font-bold text-gray-900 dark:text-white">{coupon.title}</h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{coupon.description}</p>
                      </div>
                    </div>
                    <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-3 mb-4">
                      <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Min order: ₹{coupon.minOrderAmount} • Expires {new Date(coupon.validUntil).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 border-2 border-dashed border-gray-200 dark:border-gray-600 rounded-xl px-4 py-2.5 text-center">
                        <span className="font-black tracking-widest text-gray-900 dark:text-white">{coupon.code}</span>
                      </div>
                      <button onClick={() => handleCopy(coupon.code)} className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-sm text-white transition-colors" style={{ background: coupon.color || '#FF6B35' }}>
                        {copied === coupon.code ? <><Check className="w-4 h-4" /> Copied!</> : <><Copy className="w-4 h-4" /> Copy</>}
                      </button>
                    </div>
                  </div>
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

export default OffersPage;
