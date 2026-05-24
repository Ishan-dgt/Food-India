import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Tag, Plus, Trash2, X } from 'lucide-react';
import Navbar from '../../components/common/Navbar';
import api from '../../api/axios';
import toast from 'react-hot-toast';

const defaultForm = { code: '', title: '', description: '', type: 'percentage', value: '', maxDiscount: '', minOrderAmount: '', validFrom: '', validUntil: '', perUserLimit: 1, color: '#FF6B35' };

const AdminCoupons = () => {
  const [coupons, setCoupons] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(defaultForm);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('/admin/coupons').then(({ data }) => setCoupons(data.coupons));
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.post('/admin/coupons', form);
      setCoupons(prev => [data.coupon, ...prev]);
      setShowForm(false);
      setForm(defaultForm);
      toast.success('Coupon created!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create coupon');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this coupon?')) return;
    await api.delete(`/admin/coupons/${id}`);
    setCoupons(prev => prev.filter(c => c._id !== id));
    toast.success('Coupon deleted');
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Navbar />
      <div className="pt-20 pb-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl font-black text-gray-900 dark:text-white">Manage Coupons</h1>
            <button onClick={() => setShowForm(!showForm)} className="btn-primary flex items-center gap-2 text-sm">
              <Plus className="w-4 h-4" /> Create Coupon
            </button>
          </div>

          {showForm && (
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="bg-white dark:bg-gray-900 rounded-2xl shadow-card p-6 mb-6">
              <div className="flex items-center justify-between mb-5">
                <h2 className="font-bold text-gray-900 dark:text-white">New Coupon</h2>
                <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
              </div>
              <form onSubmit={handleCreate} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  { key: 'code', label: 'Coupon Code *', placeholder: 'e.g. SAVE50', required: true },
                  { key: 'title', label: 'Title *', placeholder: 'e.g. 50% Off First Order', required: true },
                  { key: 'value', label: 'Value *', placeholder: '%  or flat ₹', type: 'number', required: true },
                  { key: 'maxDiscount', label: 'Max Discount (₹)', placeholder: 'Leave empty for no limit', type: 'number' },
                  { key: 'minOrderAmount', label: 'Min Order Amount', placeholder: '0', type: 'number' },
                  { key: 'perUserLimit', label: 'Per User Limit', placeholder: '1', type: 'number' },
                  { key: 'validFrom', label: 'Valid From *', type: 'datetime-local', required: true },
                  { key: 'validUntil', label: 'Valid Until *', type: 'datetime-local', required: true },
                ].map(field => (
                  <div key={field.key}>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">{field.label}</label>
                    <input
                      type={field.type || 'text'}
                      placeholder={field.placeholder}
                      value={form[field.key]}
                      onChange={e => setForm(f => ({ ...f, [field.key]: e.target.value }))}
                      required={field.required}
                      className="input-field text-sm"
                    />
                  </div>
                ))}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Type *</label>
                  <select value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))} className="input-field text-sm">
                    {['percentage', 'flat', 'free_delivery'].map(t => <option key={t} value={t}>{t.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Description</label>
                  <input type="text" placeholder="Short description" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} className="input-field text-sm" />
                </div>
                <div className="sm:col-span-2 flex justify-end gap-3 mt-2">
                  <button type="button" onClick={() => setShowForm(false)} className="px-5 py-2.5 border border-gray-200 dark:border-gray-600 rounded-xl text-sm font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">Cancel</button>
                  <button type="submit" disabled={saving} className="btn-primary text-sm py-2.5 px-6 disabled:opacity-60">
                    {saving ? 'Creating...' : 'Create Coupon'}
                  </button>
                </div>
              </form>
            </motion.div>
          )}

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {coupons.map((coupon, i) => (
              <motion.div key={coupon._id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="bg-white dark:bg-gray-900 rounded-2xl shadow-card overflow-hidden border-l-4" style={{ borderLeftColor: coupon.color || '#FF6B35' }}>
                <div className="p-5">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h3 className="font-bold text-gray-900 dark:text-white text-sm">{coupon.title}</h3>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{coupon.description}</p>
                    </div>
                    <button onClick={() => handleDelete(coupon._id)} className="text-gray-400 hover:text-red-500 transition-colors p-1 flex-shrink-0">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="inline-block bg-gray-100 dark:bg-gray-700 px-3 py-1 rounded-lg mb-3">
                    <span className="font-black text-sm tracking-widest text-gray-900 dark:text-white">{coupon.code}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5 text-xs text-gray-500 dark:text-gray-400">
                    <span>Type: <strong className="text-gray-700 dark:text-gray-300 capitalize">{coupon.type.replace(/_/g, ' ')}</strong></span>
                    <span>Value: <strong className="text-gray-700 dark:text-gray-300">{coupon.type === 'percentage' ? `${coupon.value}%` : `₹${coupon.value}`}</strong></span>
                    <span>Used: <strong className="text-gray-700 dark:text-gray-300">{coupon.usedCount}</strong></span>
                    <span>Min: <strong className="text-gray-700 dark:text-gray-300">₹{coupon.minOrderAmount}</strong></span>
                    <span className="col-span-2">Expires: <strong className="text-gray-700 dark:text-gray-300">{new Date(coupon.validUntil).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</strong></span>
                  </div>
                  <div className="mt-3">
                    <span className={`text-xs font-medium px-2 py-1 rounded-lg ${coupon.isActive && new Date(coupon.validUntil) > new Date() ? 'bg-green-50 text-green-600 dark:bg-green-900/20 dark:text-green-400' : 'bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-400'}`}>
                      {coupon.isActive && new Date(coupon.validUntil) > new Date() ? '● Active' : '● Expired'}
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
          {coupons.length === 0 && (
            <div className="text-center py-16">
              <Tag className="w-12 h-12 text-gray-200 dark:text-gray-700 mx-auto mb-3" />
              <p className="text-gray-500 dark:text-gray-400">No coupons created yet</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminCoupons;
