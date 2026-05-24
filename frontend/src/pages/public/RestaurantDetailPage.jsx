import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import {
  Star, Clock, Truck, MapPin, Phone, Heart, Share2,
  ChevronDown, Search, Leaf, Filter, Info
} from 'lucide-react';
import { fetchRestaurant } from '../../store/slices/restaurantSlice';
import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';
import FoodCard from '../../components/common/FoodCard';
import { FoodCardSkeleton } from '../../components/common/Skeletons';

const RestaurantDetailPage = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { current: restaurant, menu, loading } = useSelector(s => s.restaurants);
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [vegOnly, setVegOnly] = useState(false);

  useEffect(() => {
    if (id) dispatch(fetchRestaurant(id));
  }, [id, dispatch]);

  if (!loading && !restaurant) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950">
        <div className="text-center">
          <div className="text-6xl mb-4">🍽️</div>
          <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">Restaurant not found</h2>
          <button onClick={() => navigate('/restaurants')} className="btn-primary mt-4">Browse Restaurants</button>
        </div>
      </div>
    );
  }

  // Group menu by category
  const menuByCategory = {};
  menu?.forEach(food => {
    const cat = food.category?.name || 'Other';
    if (!menuByCategory[cat]) menuByCategory[cat] = [];
    menuByCategory[cat].push(food);
  });

  const categories = ['all', ...Object.keys(menuByCategory)];
  const filteredMenu = menu?.filter(food => {
    const matchSearch = !searchQuery || food.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchVeg = !vegOnly || food.isVeg;
    const matchCat = activeCategory === 'all' || food.category?.name === activeCategory;
    return matchSearch && matchVeg && matchCat;
  }) || [];

  const priceSymbol = { budget: '₹ Budget-friendly', moderate: '₹₹ Moderate', expensive: '₹₹₹ Premium' }[restaurant?.priceRange] || '';

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Navbar />
      <div className="pt-16">
        {/* Hero Banner */}
        <div className="relative h-56 md:h-72 overflow-hidden bg-gradient-to-br from-primary-100 to-orange-200 dark:from-gray-800 dark:to-gray-900">
          {restaurant?.coverImage?.url ? (
            <img src={restaurant.coverImage.url} alt={restaurant.name} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-[100px] opacity-30">🍽️</div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
        </div>

        {/* Restaurant Info Card */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-card -mt-16 relative z-10 p-5 md:p-6 mb-6">
            <div className="flex flex-col md:flex-row gap-4">
              {/* Logo */}
              <div className="w-20 h-20 rounded-2xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center overflow-hidden flex-shrink-0 border-4 border-white dark:border-gray-700 shadow-md">
                {restaurant?.logo?.url ? (
                  <img src={restaurant.logo.url} alt={restaurant.name} className="w-full h-full object-cover" />
                ) : (
                  <span className="text-4xl">🍽️</span>
                )}
              </div>

              {/* Details */}
              <div className="flex-1">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h1 className="text-2xl font-black text-gray-900 dark:text-white">{restaurant?.name}</h1>
                      {restaurant?.isPureVeg && (
                        <span className="badge-veg"><Leaf className="w-3 h-3" /> Pure Veg</span>
                      )}
                      <span className={`text-xs px-2 py-1 rounded-lg font-medium ${restaurant?.isOpen ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-red-100 text-red-700'}`}>
                        {restaurant?.isOpen ? '● Open Now' : '● Closed'}
                      </span>
                    </div>
                    <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">{restaurant?.cuisines?.join(', ')}</p>
                    {restaurant?.description && (
                      <p className="text-gray-600 dark:text-gray-400 text-sm mt-2 max-w-xl">{restaurant.description}</p>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <button className="p-2.5 rounded-xl border border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                      <Heart className="w-5 h-5 text-gray-500" />
                    </button>
                    <button className="p-2.5 rounded-xl border border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                      <Share2 className="w-5 h-5 text-gray-500" />
                    </button>
                  </div>
                </div>

                {/* Stats */}
                <div className="flex flex-wrap gap-4 mt-4">
                  <div className="flex items-center gap-2">
                    <div className="bg-green-50 dark:bg-green-900/20 px-3 py-1.5 rounded-xl flex items-center gap-1.5">
                      <Star className="w-4 h-4 fill-green-500 text-green-500" />
                      <span className="font-bold text-green-700 dark:text-green-400">{restaurant?.rating?.toFixed(1) || '4.0'}</span>
                      <span className="text-xs text-green-600 dark:text-green-500">({restaurant?.totalRatings?.toLocaleString()})</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 text-sm text-gray-600 dark:text-gray-400">
                    <Clock className="w-4 h-4" />
                    <span>{restaurant?.avgDeliveryTime} mins</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-sm text-gray-600 dark:text-gray-400">
                    <Truck className="w-4 h-4" />
                    <span>{restaurant?.deliveryCharge === 0 ? 'Free delivery' : `₹${restaurant?.deliveryCharge} delivery`}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-sm text-gray-600 dark:text-gray-400">
                    <Info className="w-4 h-4" />
                    <span>Min order ₹{restaurant?.minOrderAmount}</span>
                  </div>
                  <span className="text-sm text-gray-500 dark:text-gray-400">{priceSymbol}</span>
                </div>

                {restaurant?.freeDeliveryAbove > 0 && (
                  <div className="mt-3 text-xs text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20 px-3 py-1.5 rounded-lg inline-block">
                    🎉 Free delivery on orders above ₹{restaurant.freeDeliveryAbove}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Menu Section */}
          <div className="flex flex-col lg:flex-row gap-6 pb-16">
            {/* Category Sidebar */}
            <div className="lg:w-56 flex-shrink-0">
              <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-card p-3 sticky top-24">
                <h3 className="font-bold text-gray-900 dark:text-white px-3 py-2 text-sm">Menu</h3>
                <div className="space-y-1">
                  {categories.map(cat => (
                    <button
                      key={cat}
                      onClick={() => setActiveCategory(cat)}
                      className={`w-full text-left px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                        activeCategory === cat
                          ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400'
                          : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'
                      }`}
                    >
                      {cat === 'all' ? 'All Items' : cat}
                      <span className="text-xs text-gray-400 ml-1">
                        ({cat === 'all' ? menu?.length : menuByCategory[cat]?.length || 0})
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Food Items */}
            <div className="flex-1">
              {/* Search & Filter Bar */}
              <div className="flex gap-3 mb-5 sticky top-24 bg-gray-50 dark:bg-gray-950 py-2 z-20">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="text"
                    placeholder="Search in menu..."
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
                <button
                  onClick={() => setVegOnly(!vegOnly)}
                  className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl border-2 text-sm font-medium transition-all ${
                    vegOnly
                      ? 'border-green-500 bg-green-50 dark:bg-green-900/20 text-green-600'
                      : 'border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-300'
                  }`}
                >
                  <Leaf className="w-4 h-4" /> Veg
                </button>
              </div>

              {loading ? (
                <div className="space-y-3">
                  {[...Array(6)].map((_, i) => <FoodCardSkeleton key={i} />)}
                </div>
              ) : filteredMenu.length > 0 ? (
                <div className="space-y-3">
                  {filteredMenu.map((food, i) => (
                    <motion.div
                      key={food._id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.03 }}
                    >
                      <FoodCard
                        food={food}
                        restaurantId={restaurant?._id}
                        restaurantName={restaurant?.name}
                      />
                    </motion.div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-16">
                  <div className="text-5xl mb-4">🍽️</div>
                  <h3 className="font-semibold text-gray-700 dark:text-gray-300">No items found</h3>
                  <p className="text-gray-500 text-sm mt-1">Try clearing your filters</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default RestaurantDetailPage;
