import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Edit2, Trash2, Toggle, Search, Leaf, Flame, Award, X, Save } from 'lucide-react';
import Navbar from '../../components/common/Navbar';
import api from '../../api/axios';
import toast from 'react-hot-toast';

const defaultForm = {
  name: '', description: '', price: '', discountedPrice: '',
  isVeg: true, isAvailable: true, isBestseller: false, isSpicy: false,
  preparationTime: 20, servingSize: '', tags: '',
};

const MenuManagement = () => {
  const [foods, setFoods] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingFood, setEditingFood] = useState(null);
  const [form, setForm] = useState(defaultForm);
  const [search, setSearch] = useState('');
  const [saving, setSaving] = useState(false);
  const [restaurantId, setRestaurantId] = useState(null);
  const [restaurantName, setRestaurantName] = useState('');

  useEffect(() => {
    Promise.all([
      api.get('/restaurants/dashboard'),
      api.get('/categories'),
    ]).then(([dashRes, catRes]) => {
      const restId = dashRes.data.restaurant?._id;
      setRestaurantId(restId);
      setRestaurantName(dashRes.data.restaurant?.name || '');
      setCategories(catRes.data.categories || []);
      if (restId) {
        api.get(`/foods/restaurant/${restId}`).then(({ data }) => {
          setFoods(data.foods || []);
          setLoading(false);
        });
      } else {
        setLoading(false);
      }
    });
  }, []);

  const openAddForm = () => {
    setEditingFood(null);
    setForm(defaultForm);
    setShowForm(true);
  };

  const openEditForm = (food) => {
    setEditingFood(food);
    setForm({
      name: food.name,
      description: food.description || '',
      price: food.price,
      discountedPrice: food.discountedPrice || '',
      category: food.category?._id || '',
      isVeg: food.isVeg,
      isAvailable: food.isAvailable,
      isBestseller: food.isBestseller,
      isSpicy: food.isSpicy,
      preparationTime: food.preparationTime || 20,
      servingSize: food.servingSize || '',
      tags: food.tags?.join(', ') || '',
    });
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.price) { toast.error('Name and price are required'); return; }
    setSaving(true);
    try {
      const payload = {
        ...form,
        price: Number(form.price),
        discountedPrice: form.discountedPrice ? Number(form.discountedPrice) : undefined,
        preparationTime: Number(form.preparationTime),
        tags: form.tags ? form.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
      };

      if (editingFood) {
        const { data } = await api.put(`/foods/${editingFood._id}`, payload);
        setFoods(prev => prev.map(f => f._id === editingFood._id ? data.food : f));
        toast.success('Food item updated!');
      } else {
        const { data } = await api.post('/foods', payload);
        setFoods(prev => [data.food, ...prev]);
        toast.success('Food item added!');
      }
      setShowForm(false);
      setEditingFood(null);
      setForm(defaultForm);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save food item');
    } finally { setSaving(false); }
  };

  const handleDelete = async (foodId) => {
    if (!confirm('Delete this food item?')) return;
    try {
      await api.delete(`/foods/${foodId}`);
      setFoods(prev => prev.filter(f => f._id !== foodId));
      toast.success('Food item deleted');
    } catch { toast.error('Failed to delete'); }
  };

  const handleToggleAvailability = async (foodId, current) => {
    try {
      await api.put(`/foods/${foodId}/toggle`);
      setFoods(prev => prev.map(f => f._id === foodId ? { ...f, isAvailable: !f.isAvailable } : f));
      toast.success(`Item ${current ? 'hidden' : 'visible'}`);
    } catch { toast.error('Failed to toggle'); }
  };

  const filteredFoods = foods.filter(f =>
    !search || f.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Navbar />
      <div className="pt-20 pb-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <div>
              <h1 className="text-2xl font-black text-gray-900 dark:text-white">Menu Management</h1>
              <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">{restaurantName} · {foods.length} items</p>
            </div>
            <button onClick={openAddForm} className="btn-primary flex items-center gap-2">
              <Plus className="w-4 h-4" /> Add Food Item
            </button>
          </div>

          {/* Search */}
          <div className="relative mb-6 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              placeholder="Search menu items..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="input-field pl-9 text-sm"
            />
          </div>

          {/* Add/Edit Form */}
          <AnimatePresence>
            {showForm && (
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="bg-white dark:bg-gray-900 rounded-2xl shadow-card p-6 mb-6"
              >
                <div className="flex items-center justify-between mb-6">
                  <h2 className="font-bold text-xl text-gray-900 dark:text-white">
                    {editingFood ? 'Edit Food Item' : 'Add New Food Item'}
                  </h2>
                  <button onClick={() => { setShowForm(false); setEditingFood(null); }} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Name */}
                  <div className="sm:col-span-2">
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Food Name *</label>
                    <input type="text" placeholder="e.g. Chicken Biryani" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required className="input-field" />
                  </div>

                  {/* Description */}
                  <div className="sm:col-span-2">
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Description</label>
                    <textarea rows={2} placeholder="Describe the dish..." value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} className="input-field resize-none" />
                  </div>

                  {/* Price */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Price (₹) *</label>
                    <input type="number" min="0" placeholder="e.g. 250" value={form.price} onChange={e => setForm(f => ({ ...f, price: e.target.value }))} required className="input-field" />
                  </div>

                  {/* Discounted Price */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Discounted Price (₹)</label>
                    <input type="number" min="0" placeholder="Optional" value={form.discountedPrice} onChange={e => setForm(f => ({ ...f, discountedPrice: e.target.value }))} className="input-field" />
                  </div>

                  {/* Category */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Category</label>
                    <select value={form.category || ''} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} className="input-field">
                      <option value="">Select category</option>
                      {categories.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                    </select>
                  </div>

                  {/* Prep Time */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Preparation Time (mins)</label>
                    <input type="number" min="1" value={form.preparationTime} onChange={e => setForm(f => ({ ...f, preparationTime: e.target.value }))} className="input-field" />
                  </div>

                  {/* Serving Size */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Serving Size</label>
                    <input type="text" placeholder="e.g. Serves 2, 300g" value={form.servingSize} onChange={e => setForm(f => ({ ...f, servingSize: e.target.value }))} className="input-field" />
                  </div>

                  {/* Tags */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Tags (comma separated)</label>
                    <input type="text" placeholder="e.g. spicy, popular, new" value={form.tags} onChange={e => setForm(f => ({ ...f, tags: e.target.value }))} className="input-field" />
                  </div>

                  {/* Toggles */}
                  <div className="sm:col-span-2 grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {[
                      { key: 'isVeg', label: 'Vegetarian', color: 'green' },
                      { key: 'isSpicy', label: 'Spicy', color: 'red' },
                      { key: 'isBestseller', label: 'Bestseller', color: 'yellow' },
                      { key: 'isAvailable', label: 'Available', color: 'blue' },
                    ].map(toggle => (
                      <button
                        key={toggle.key}
                        type="button"
                        onClick={() => setForm(f => ({ ...f, [toggle.key]: !f[toggle.key] }))}
                        className={`flex items-center justify-center gap-2 py-2.5 rounded-xl border-2 text-sm font-medium transition-all ${
                          form[toggle.key]
                            ? `border-${toggle.color}-500 bg-${toggle.color}-50 dark:bg-${toggle.color}-900/20 text-${toggle.color}-600 dark:text-${toggle.color}-400`
                            : 'border-gray-200 dark:border-gray-600 text-gray-500 dark:text-gray-400'
                        }`}
                      >
                        <div className={`w-4 h-4 rounded-sm border-2 flex items-center justify-center ${form[toggle.key] ? `border-${toggle.color}-500 bg-${toggle.color}-500` : 'border-gray-300'}`}>
                          {form[toggle.key] && <span className="text-white text-xs">✓</span>}
                        </div>
                        {toggle.label}
                      </button>
                    ))}
                  </div>

                  {/* Submit */}
                  <div className="sm:col-span-2 flex justify-end gap-3 pt-2">
                    <button type="button" onClick={() => { setShowForm(false); setEditingFood(null); }} className="px-5 py-2.5 border border-gray-200 dark:border-gray-600 rounded-xl text-sm font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                      Cancel
                    </button>
                    <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2 disabled:opacity-60">
                      <Save className="w-4 h-4" />
                      {saving ? 'Saving...' : editingFood ? 'Update Item' : 'Add Item'}
                    </button>
                  </div>
                </form>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Food Items Grid */}
          {loading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[...Array(6)].map((_, i) => <div key={i} className="h-44 shimmer rounded-2xl" />)}
            </div>
          ) : filteredFoods.length === 0 ? (
            <div className="text-center py-20">
              <div className="text-6xl mb-4">🍽️</div>
              <h3 className="font-semibold text-gray-700 dark:text-gray-300 text-lg mb-2">No food items yet</h3>
              <p className="text-gray-500 dark:text-gray-400 mb-6 text-sm">Add your first menu item to get started</p>
              <button onClick={openAddForm} className="btn-primary">Add First Item</button>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredFoods.map((food, i) => (
                <motion.div
                  key={food._id}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04 }}
                  className={`bg-white dark:bg-gray-900 rounded-2xl shadow-card overflow-hidden transition-all ${!food.isAvailable ? 'opacity-60' : ''}`}
                >
                  {/* Food Image */}
                  <div className="relative h-36 bg-gradient-to-br from-orange-50 to-orange-100 dark:from-gray-800 dark:to-gray-700 overflow-hidden">
                    {food.image?.url ? (
                      <img src={food.image.url} alt={food.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-5xl">🍽️</div>
                    )}
                    {!food.isAvailable && (
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                        <span className="bg-white text-gray-800 text-xs font-bold px-3 py-1.5 rounded-xl">Hidden</span>
                      </div>
                    )}
                    {/* Badges */}
                    <div className="absolute top-2 left-2 flex gap-1">
                      <div className={`w-5 h-5 border-2 rounded-sm flex items-center justify-center bg-white ${food.isVeg ? 'border-green-500' : 'border-red-500'}`}>
                        <div className={`w-2.5 h-2.5 rounded-full ${food.isVeg ? 'bg-green-500' : 'bg-red-500'}`} />
                      </div>
                    </div>
                    {food.isBestseller && (
                      <div className="absolute top-2 right-2 bg-yellow-400 text-yellow-900 text-xs font-bold px-2 py-1 rounded-lg flex items-center gap-1">
                        <Award className="w-3 h-3" /> Best
                      </div>
                    )}
                  </div>

                  {/* Content */}
                  <div className="p-4">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <h3 className="font-bold text-gray-900 dark:text-white text-sm leading-tight line-clamp-1">{food.name}</h3>
                      {food.isSpicy && <Flame className="w-4 h-4 text-red-500 flex-shrink-0" />}
                    </div>

                    {food.description && (
                      <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-1 mb-2">{food.description}</p>
                    )}

                    <div className="flex items-center gap-2 mb-3">
                      <span className="font-bold text-gray-900 dark:text-white">
                        ₹{food.discountedPrice || food.price}
                      </span>
                      {food.discountedPrice && (
                        <span className="text-xs text-gray-400 line-through">₹{food.price}</span>
                      )}
                    </div>

                    {/* Category & Prep time */}
                    <div className="flex items-center gap-3 text-xs text-gray-400 mb-3">
                      {food.category?.name && (
                        <span className="bg-gray-100 dark:bg-gray-700 px-2 py-0.5 rounded-lg">{food.category.name}</span>
                      )}
                      <span>⏱ {food.preparationTime} mins</span>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleToggleAvailability(food._id, food.isAvailable)}
                        className={`flex-1 py-2 rounded-xl text-xs font-semibold transition-colors border ${
                          food.isAvailable
                            ? 'border-green-300 bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 hover:bg-green-100'
                            : 'border-gray-300 bg-gray-50 dark:bg-gray-800 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700'
                        }`}
                      >
                        {food.isAvailable ? '● Available' : '○ Hidden'}
                      </button>
                      <button
                        onClick={() => openEditForm(food)}
                        className="p-2 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-xl hover:bg-blue-100 dark:hover:bg-blue-900/40 transition-colors"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(food._id)}
                        className="p-2 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-xl hover:bg-red-100 dark:hover:bg-red-900/40 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MenuManagement;
