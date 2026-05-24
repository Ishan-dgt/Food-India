import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { User, Mail, Phone, MapPin, Save, Plus, Trash2, Camera, Lock } from 'lucide-react';
import { updateProfile } from '../../store/slices/authSlice';
import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';
import api from '../../api/axios';
import toast from 'react-hot-toast';

const ProfilePage = () => {
  const dispatch = useDispatch();
  const { user, loading } = useSelector(s => s.auth);
  const [form, setForm] = useState({ name: user?.name || '', phone: user?.phone || '' });
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [newAddress, setNewAddress] = useState({ label: 'Home', addressLine1: '', city: '', state: '', pincode: '' });
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleProfileSave = (e) => {
    e.preventDefault();
    dispatch(updateProfile(form));
  };

  const handleAddAddress = async () => {
    if (!newAddress.addressLine1 || !newAddress.city || !newAddress.pincode) {
      toast.error('Please fill all required fields'); return;
    }
    try {
      setSaving(true);
      await api.post('/users/addresses', newAddress);
      toast.success('Address added!');
      setShowAddressForm(false);
      setNewAddress({ label: 'Home', addressLine1: '', city: '', state: '', pincode: '' });
    } catch (err) {
      toast.error('Failed to add address');
    } finally { setSaving(false); }
  };

  const handleDeleteAddress = async (addressId) => {
    try {
      await api.delete(`/users/addresses/${addressId}`);
      toast.success('Address removed');
    } catch { toast.error('Failed to remove address'); }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirmPassword) { toast.error('Passwords do not match'); return; }
    try {
      await api.put('/auth/update-password', { currentPassword: passwordForm.currentPassword, newPassword: passwordForm.newPassword });
      toast.success('Password updated successfully');
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setShowPasswordForm(false);
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to update password'); }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Navbar />
      <div className="pt-20 pb-16">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
          <h1 className="text-2xl font-black text-gray-900 dark:text-white mb-8">My Profile</h1>

          {/* Avatar */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-card p-6 mb-5">
            <div className="flex items-center gap-5">
              <div className="relative">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white font-black text-3xl overflow-hidden shadow-orange">
                  {user?.avatar?.url ? (
                    <img src={user.avatar.url} alt={user.name} className="w-full h-full object-cover" />
                  ) : user?.name?.charAt(0).toUpperCase()}
                </div>
                <button className="absolute -bottom-2 -right-2 w-8 h-8 bg-white dark:bg-gray-800 rounded-full shadow-md flex items-center justify-center border border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                  <Camera className="w-3.5 h-3.5 text-gray-600 dark:text-gray-300" />
                </button>
              </div>
              <div>
                <h2 className="font-bold text-xl text-gray-900 dark:text-white">{user?.name}</h2>
                <p className="text-gray-500 dark:text-gray-400 text-sm">{user?.email}</p>
                <span className={`text-xs px-2 py-0.5 rounded-md font-medium mt-1 inline-block ${user?.isVerified ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-yellow-100 text-yellow-700'}`}>
                  {user?.isVerified ? '✓ Verified' : '⚠ Not Verified'}
                </span>
              </div>
            </div>
          </div>

          {/* Personal Info */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-card p-6 mb-5">
            <h2 className="font-bold text-lg text-gray-900 dark:text-white mb-5">Personal Information</h2>
            <form onSubmit={handleProfileSave} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Full Name</label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input type="text" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className="input-field pl-10" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input type="email" value={user?.email} disabled className="input-field pl-10 bg-gray-50 dark:bg-gray-700 cursor-not-allowed opacity-70" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Phone Number</label>
                <div className="relative">
                  <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input type="tel" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} maxLength={10} className="input-field pl-10" />
                </div>
              </div>
              <button type="submit" disabled={loading} className="btn-primary flex items-center gap-2 disabled:opacity-60">
                <Save className="w-4 h-4" /> Save Changes
              </button>
            </form>
          </div>

          {/* Saved Addresses */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-card p-6 mb-5">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-bold text-lg text-gray-900 dark:text-white">Saved Addresses</h2>
              <button onClick={() => setShowAddressForm(!showAddressForm)} className="btn-secondary text-sm py-2">
                <Plus className="w-4 h-4 inline mr-1" /> Add New
              </button>
            </div>

            {user?.addresses?.length === 0 && !showAddressForm && (
              <p className="text-gray-500 dark:text-gray-400 text-sm">No saved addresses yet</p>
            )}

            <div className="space-y-3">
              {user?.addresses?.map((addr, i) => (
                <div key={addr._id || i} className="flex items-start gap-3 p-4 bg-gray-50 dark:bg-gray-800 rounded-xl">
                  <MapPin className="w-5 h-5 text-primary-500 flex-shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <p className="font-semibold text-sm text-gray-900 dark:text-white">{addr.label}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                      {addr.addressLine1}, {addr.city}, {addr.state} - {addr.pincode}
                    </p>
                  </div>
                  <button onClick={() => handleDeleteAddress(addr._id)} className="text-gray-400 hover:text-red-500 transition-colors p-1">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            {showAddressForm && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-4 p-4 border-2 border-primary-200 dark:border-primary-800 rounded-xl space-y-3"
              >
                <select value={newAddress.label} onChange={e => setNewAddress(a => ({ ...a, label: e.target.value }))} className="input-field text-sm">
                  {['Home', 'Work', 'Other'].map(l => <option key={l}>{l}</option>)}
                </select>
                <input placeholder="Address Line 1 *" value={newAddress.addressLine1} onChange={e => setNewAddress(a => ({ ...a, addressLine1: e.target.value }))} className="input-field text-sm" />
                <div className="grid grid-cols-2 gap-3">
                  <input placeholder="City *" value={newAddress.city} onChange={e => setNewAddress(a => ({ ...a, city: e.target.value }))} className="input-field text-sm" />
                  <input placeholder="State" value={newAddress.state} onChange={e => setNewAddress(a => ({ ...a, state: e.target.value }))} className="input-field text-sm" />
                </div>
                <input placeholder="Pincode *" maxLength={6} value={newAddress.pincode} onChange={e => setNewAddress(a => ({ ...a, pincode: e.target.value }))} className="input-field text-sm" />
                <div className="flex gap-3">
                  <button onClick={handleAddAddress} disabled={saving} className="btn-primary text-sm py-2 flex-1">
                    {saving ? 'Saving...' : 'Save Address'}
                  </button>
                  <button onClick={() => setShowAddressForm(false)} className="flex-1 py-2 border border-gray-200 dark:border-gray-600 rounded-xl text-sm font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                    Cancel
                  </button>
                </div>
              </motion.div>
            )}
          </div>

          {/* Change Password */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-card p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-lg text-gray-900 dark:text-white">Change Password</h2>
              <button onClick={() => setShowPasswordForm(!showPasswordForm)} className="text-sm text-primary-500 font-semibold">
                {showPasswordForm ? 'Cancel' : 'Change'}
              </button>
            </div>
            {showPasswordForm && (
              <form onSubmit={handlePasswordChange} className="space-y-4">
                {[
                  { key: 'currentPassword', label: 'Current Password' },
                  { key: 'newPassword', label: 'New Password' },
                  { key: 'confirmPassword', label: 'Confirm New Password' },
                ].map(field => (
                  <div key={field.key}>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">{field.label}</label>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                      <input type="password" value={passwordForm[field.key]} onChange={e => setPasswordForm(f => ({ ...f, [field.key]: e.target.value }))} className="input-field pl-10" required />
                    </div>
                  </div>
                ))}
                <button type="submit" className="btn-primary text-sm py-2.5">Update Password</button>
              </form>
            )}
            {!showPasswordForm && <p className="text-sm text-gray-500 dark:text-gray-400">Keep your account secure with a strong password</p>}
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default ProfilePage;
