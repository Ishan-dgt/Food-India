import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Tag, Copy, Check } from 'lucide-react';
import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';
import api from '../../api/axios';
import toast from 'react-hot-toast';

const CouponsPage = () => {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState('');

  useEffect(() => {
    api.get('/coupons').then(({ data }) => { setCoupons(data.coupons); setLoading(false); });
  }, []);

  const handleCopy = (code) => {
    navigator.clipboard.writeText(code);
    setCopied(code);
    toast.success(`Code "${code}" copied!`);
    setTimeout(() => setCopied(''), 2000);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Navbar />
      <div className="pt-20 pb-16">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
          <h1 className="text-2xl font-black text-gray-900 dark:text-white mb-6">Offers & Coupons 🎁</h1>
          {loading ? (
            <div className="grid sm:grid-cols-2 gap-4">
              {[...Array(4)].map((_, i) => <div key={i} className="h-36 shimmer rounded-2xl" />)}
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-4">
              {coupons.map((coupon, i) => (
                <motion.div
                  key={coupon._id}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.07 }}
                  className="bg-white dark:bg-gray-900 rounded-2xl shadow-card overflow-hidden border-l-4"
                  style={{ borderLeftColor: coupon.color || '#FF6B35' }}
                >
                  <div className="p-5">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="font-bold text-gray-900 dark:text-white text-sm">{coupon.title}</h3>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{coupon.description}</p>
                      </div>
                      <Tag className="w-5 h-5 flex-shrink-0" style={{ color: coupon.color || '#FF6B35' }} />
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">
                      Min order ₹{coupon.minOrderAmount} • Valid till {new Date(coupon.validUntil).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                    </p>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 border-2 border-dashed border-gray-200 dark:border-gray-600 rounded-xl px-3 py-2 text-center">
                        <span className="font-black text-sm tracking-widest text-gray-900 dark:text-white">{coupon.code}</span>
                      </div>
                      <button
                        onClick={() => handleCopy(coupon.code)}
                        className="w-10 h-10 rounded-xl flex items-center justify-center transition-colors"
                        style={{ background: `${coupon.color || '#FF6B35'}20` }}
                      >
                        {copied === coupon.code
                          ? <Check className="w-4 h-4" style={{ color: coupon.color || '#FF6B35' }} />
                          : <Copy className="w-4 h-4" style={{ color: coupon.color || '#FF6B35' }} />
                        }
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

export default CouponsPage;
