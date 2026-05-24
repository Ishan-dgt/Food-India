// RestaurantSetup.jsx
import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Save, MapPin, Phone, Clock } from 'lucide-react';
import Navbar from '../../components/common/Navbar';
import api from '../../api/axios';
import toast from 'react-hot-toast';

const RestaurantSetup = () => {
  const [form, setForm] = useState({
    name: '', description: '', cuisines: '',
    address: { addressLine1: '', city: '', state: '', pincode: '' },
    contact: { phone: '', email: '' },
    minOrderAmount: 100, deliveryCharge: 30, freeDeliveryAbove: 400, avgDeliveryTime: 30,
    priceRange: 'moderate', isPureVeg: false,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('/restaurants/dashboard').then(({ data }) => {
      if (data.restaurant) {
        const r = data.restaurant;
        setForm({
          name: r.name || '', description: r.description || '',
          cuisines: r.cuisines?.join(', ') || '',
          address: r.address || { addressLine1: '', city: '', state: '', pincode: '' },
          contact: r.contact || { phone: '', email: '' },
          minOrderAmount: r.minOrderAmount || 100,
          deliveryCharge: r.deliveryCharge || 30,
          freeDeliveryAbove: r.freeDeliveryAbove || 400,
          avgDeliveryTime: r.avgDeliveryTime || 30,
          priceRange: r.priceRange || 'moderate',
          isPureVeg: r.isPureVeg || false,
          _id: r._id,
        });
      }
      setLoading(false);
    });
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        cuisines: form.cuisines.split(',').map(c => c.trim()).filter(Boolean),
      };
      if (form._id) {
        await api.put(`/restaurants/${form._id}`, payload);
      } else {
        await api.post('/restaurants', payload);
      }
      toast.success('Restaurant details saved!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save');
    } finally { setSaving(false); }
  };

  const update = (field, value) => setForm(f => ({ ...f, [field]: value }));
  const updateNested = (parent, field, value) => setForm(f => ({ ...f, [parent]: { ...f[parent], [field]: value } }));

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Navbar />
      <div className="pt-20 pb-16">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
          <h1 className="text-2xl font-black text-gray-900 dark:text-white mb-8">Restaurant Settings</h1>
          {loading ? <div className="h-96 shimmer rounded-2xl" /> : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-card p-6 space-y-4">
                <h2 className="font-bold text-gray-900 dark:text-white">Basic Information</h2>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Restaurant Name *</label>
                  <input type="text" value={form.name} onChange={e => update('name', e.target.value)} required className="input-field" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Description</label>
                  <textarea rows={3} value={form.description} onChange={e => update('description', e.target.value)} className="input-field resize-none" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Cuisines (comma separated)</label>
                  <input type="text" placeholder="e.g. North Indian, Chinese, Biryani" value={form.cuisines} onChange={e => update('cuisines', e.target.value)} className="input-field" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Price Range</label>
                    <select value={form.priceRange} onChange={e => update('priceRange', e.target.value)} className="input-field">
                      {['budget', 'moderate', 'expensive'].map(p => <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>)}
                    </select>
                  </div>
                  <div className="flex items-center gap-3 pt-6">
                    <input type="checkbox" id="pureVeg" checked={form.isPureVeg} onChange={e => update('isPureVeg', e.target.checked)} className="w-4 h-4 accent-green-500" />
                    <label htmlFor="pureVeg" className="text-sm font-medium text-gray-700 dark:text-gray-300">Pure Vegetarian</label>
                  </div>
                </div>
              </div>

              <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-card p-6 space-y-4">
                <h2 className="font-bold text-gray-900 dark:text-white flex items-center gap-2"><MapPin className="w-4 h-4 text-primary-500" /> Address</h2>
                <input type="text" placeholder="Address Line 1 *" value={form.address.addressLine1} onChange={e => updateNested('address', 'addressLine1', e.target.value)} className="input-field" />
                <div className="grid grid-cols-3 gap-3">
                  <input type="text" placeholder="City *" value={form.address.city} onChange={e => updateNested('address', 'city', e.target.value)} className="input-field" />
                  <input type="text" placeholder="State" value={form.address.state} onChange={e => updateNested('address', 'state', e.target.value)} className="input-field" />
                  <input type="text" placeholder="Pincode" maxLength={6} value={form.address.pincode} onChange={e => updateNested('address', 'pincode', e.target.value)} className="input-field" />
                </div>
              </div>

              <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-card p-6 space-y-4">
                <h2 className="font-bold text-gray-900 dark:text-white flex items-center gap-2"><Phone className="w-4 h-4 text-primary-500" /> Contact</h2>
                <div className="grid grid-cols-2 gap-4">
                  <input type="tel" placeholder="Phone number" value={form.contact.phone} onChange={e => updateNested('contact', 'phone', e.target.value)} className="input-field" />
                  <input type="email" placeholder="Email address" value={form.contact.email} onChange={e => updateNested('contact', 'email', e.target.value)} className="input-field" />
                </div>
              </div>

              <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-card p-6 space-y-4">
                <h2 className="font-bold text-gray-900 dark:text-white flex items-center gap-2"><Clock className="w-4 h-4 text-primary-500" /> Delivery Settings</h2>
                <div className="grid grid-cols-2 gap-4">
                  {[
                    { key: 'minOrderAmount', label: 'Min Order (₹)' },
                    { key: 'deliveryCharge', label: 'Delivery Charge (₹)' },
                    { key: 'freeDeliveryAbove', label: 'Free Delivery Above (₹)' },
                    { key: 'avgDeliveryTime', label: 'Avg Delivery Time (mins)' },
                  ].map(f => (
                    <div key={f.key}>
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">{f.label}</label>
                      <input type="number" min="0" value={form[f.key]} onChange={e => update(f.key, Number(e.target.value))} className="input-field" />
                    </div>
                  ))}
                </div>
              </div>

              <button type="submit" disabled={saving} className="w-full btn-primary py-4 flex items-center justify-center gap-2 disabled:opacity-60 text-base">
                <Save className="w-5 h-5" />
                {saving ? 'Saving...' : 'Save Restaurant Settings'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default RestaurantSetup;
