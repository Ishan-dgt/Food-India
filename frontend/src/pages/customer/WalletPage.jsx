// WalletPage.jsx
import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { Wallet, ArrowUpRight, ArrowDownLeft, Plus } from 'lucide-react';
import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';
import api from '../../api/axios';

const WalletPage = () => {
  const { user } = useSelector(s => s.auth);
  const [history, setHistory] = useState([]);

  useEffect(() => {
    api.get('/users/wallet').then(({ data }) => {
      setHistory(data.wallet?.transactions || []);
    });
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Navbar />
      <div className="pt-20 pb-16">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
          <h1 className="text-2xl font-black text-gray-900 dark:text-white mb-6">My Wallet</h1>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-gradient-to-br from-green-400 to-green-600 rounded-3xl p-8 text-white mb-6"
          >
            <Wallet className="w-10 h-10 mb-4 opacity-80" />
            <p className="text-green-100 mb-1">Available Balance</p>
            <p className="text-5xl font-black mb-6">₹{user?.wallet?.balance || 0}</p>
            <div className="flex gap-3">
              <button className="flex-1 bg-white/20 hover:bg-white/30 py-3 rounded-2xl font-semibold transition-colors flex items-center justify-center gap-2">
                <Plus className="w-4 h-4" /> Add Money
              </button>
            </div>
          </motion.div>

          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-card p-6">
            <h2 className="font-bold text-lg text-gray-900 dark:text-white mb-4">Transaction History</h2>
            {history.length === 0 ? (
              <p className="text-gray-500 dark:text-gray-400 text-sm text-center py-8">No transactions yet</p>
            ) : (
              <div className="space-y-3">
                {history.slice().reverse().map((tx, i) => (
                  <div key={i} className="flex items-center gap-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-xl">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${tx.type === 'credit' ? 'bg-green-100 dark:bg-green-900/30' : 'bg-red-100 dark:bg-red-900/30'}`}>
                      {tx.type === 'credit'
                        ? <ArrowDownLeft className="w-5 h-5 text-green-600 dark:text-green-400" />
                        : <ArrowUpRight className="w-5 h-5 text-red-600 dark:text-red-400" />}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-gray-900 dark:text-white">{tx.description}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                        {new Date(tx.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </p>
                    </div>
                    <span className={`font-bold ${tx.type === 'credit' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                      {tx.type === 'credit' ? '+' : '-'}₹{tx.amount}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default WalletPage;
