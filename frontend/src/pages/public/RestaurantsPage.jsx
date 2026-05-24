import React, { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { SlidersHorizontal, Search, Leaf, X, ChevronDown } from 'lucide-react';
import { fetchRestaurants, setFilters } from '../../store/slices/restaurantSlice';
import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';
import RestaurantCard from '../../components/common/RestaurantCard';
import { RestaurantCardSkeleton } from '../../components/common/Skeletons';

const CUISINES = ['North Indian', 'South Indian', 'Chinese', 'Biryani', 'Pizza', 'Burger', 'Fast Food', 'Desserts', 'Healthy', 'Italian', 'Mughlai', 'Thai'];
const SORT_OPTIONS = [
  { value: 'default', label: 'Relevance' },
  { value: 'rating', label: 'Rating' },
  { value: 'delivery_time', label: 'Fastest Delivery' },
  { value: 'price_low', label: 'Price: Low to High' },
];

const RestaurantsPage = () => {
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams();
  const { list, loading, pagination } = useSelector(s => s.restaurants);
  const [localSearch, setLocalSearch] = useState(searchParams.get('search') || '');
  const [selectedCuisines, setSelectedCuisines] = useState(searchParams.get('cuisine') ? [searchParams.get('cuisine')] : []);
  const [isVeg, setIsVeg] = useState(false);
  const [sort, setSort] = useState('default');
  const [rating, setRating] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [page, setPage] = useState(1);

  const loadRestaurants = useCallback(() => {
    const params = {
      page,
      limit: 12,
      ...(localSearch && { search: localSearch }),
      ...(selectedCuisines.length && { cuisine: selectedCuisines.join(',') }),
      ...(isVeg && { isVeg: true }),
      ...(sort !== 'default' && { sort }),
      ...(rating && { rating }),
    };
    dispatch(fetchRestaurants(params));
  }, [dispatch, page, localSearch, selectedCuisines, isVeg, sort, rating]);

  useEffect(() => {
    loadRestaurants();
  }, [loadRestaurants]);

  const toggleCuisine = (cuisine) => {
    setSelectedCuisines(prev =>
      prev.includes(cuisine) ? prev.filter(c => c !== cuisine) : [...prev, cuisine]
    );
    setPage(1);
  };

  const clearFilters = () => {
    setLocalSearch('');
    setSelectedCuisines([]);
    setIsVeg(false);
    setSort('default');
    setRating('');
    setPage(1);
  };

  const activeFiltersCount = selectedCuisines.length + (isVeg ? 1 : 0) + (rating ? 1 : 0);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Navbar />
      <div className="pt-20 pb-16">
        {/* Header */}
        <div className="bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800 sticky top-16 z-30">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex items-center gap-3">
              {/* Search */}
              <div className="flex-1 relative max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search restaurants or cuisines..."
                  value={localSearch}
                  onChange={e => { setLocalSearch(e.target.value); setPage(1); }}
                  className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>

              {/* Sort */}
              <div className="relative hidden md:block">
                <select
                  value={sort}
                  onChange={e => { setSort(e.target.value); setPage(1); }}
                  className="appearance-none px-4 py-2.5 pr-8 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary-500 cursor-pointer"
                >
                  {SORT_OPTIONS.map(opt => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
                <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 pointer-events-none" />
              </div>

              {/* Veg Toggle */}
              <button
                onClick={() => { setIsVeg(!isVeg); setPage(1); }}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border-2 text-sm font-medium transition-all ${
                  isVeg
                    ? 'border-green-500 bg-green-50 dark:bg-green-900/20 text-green-600'
                    : 'border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-300'
                }`}
              >
                <Leaf className="w-4 h-4" /> Pure Veg
              </button>

              {/* Filters Button */}
              <button
                onClick={() => setShowFilters(!showFilters)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border-2 text-sm font-medium transition-all ${
                  activeFiltersCount > 0
                    ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20 text-primary-600'
                    : 'border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-300'
                }`}
              >
                <SlidersHorizontal className="w-4 h-4" />
                Filters
                {activeFiltersCount > 0 && (
                  <span className="w-5 h-5 bg-primary-500 text-white text-xs rounded-full flex items-center justify-center">
                    {activeFiltersCount}
                  </span>
                )}
              </button>
            </div>

            {/* Cuisine chips */}
            {showFilters && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-4 pb-2"
              >
                <div className="flex flex-wrap gap-2">
                  {CUISINES.map(cuisine => (
                    <button
                      key={cuisine}
                      onClick={() => toggleCuisine(cuisine)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all border ${
                        selectedCuisines.includes(cuisine)
                          ? 'bg-primary-500 text-white border-primary-500'
                          : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-600 hover:border-primary-300'
                      }`}
                    >
                      {cuisine}
                    </button>
                  ))}
                  {activeFiltersCount > 0 && (
                    <button
                      onClick={clearFilters}
                      className="px-3 py-1.5 rounded-xl text-xs font-medium text-red-500 border border-red-200 hover:bg-red-50 transition-all flex items-center gap-1"
                    >
                      <X className="w-3 h-3" /> Clear all
                    </button>
                  )}
                </div>
              </motion.div>
            )}
          </div>
        </div>

        {/* Main Content */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                {localSearch ? `Results for "${localSearch}"` : 'All Restaurants'}
              </h1>
              {pagination && (
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  {pagination.total} restaurants found
                </p>
              )}
            </div>
          </div>

          {/* Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {loading
              ? [...Array(12)].map((_, i) => <RestaurantCardSkeleton key={i} />)
              : list.length > 0
                ? list.map((r, i) => <RestaurantCard key={r._id} restaurant={r} index={i} />)
                : (
                  <div className="col-span-full text-center py-20">
                    <div className="text-6xl mb-4">🔍</div>
                    <h3 className="text-xl font-semibold text-gray-700 dark:text-gray-300 mb-2">No restaurants found</h3>
                    <p className="text-gray-500 dark:text-gray-400 mb-6">Try adjusting your filters or search query</p>
                    <button onClick={clearFilters} className="btn-primary">Clear Filters</button>
                  </div>
                )
            }
          </div>

          {/* Pagination */}
          {pagination && pagination.pages > 1 && (
            <div className="flex justify-center gap-2 mt-10">
              {[...Array(pagination.pages)].map((_, i) => (
                <button
                  key={i}
                  onClick={() => setPage(i + 1)}
                  className={`w-10 h-10 rounded-xl font-medium text-sm transition-all ${
                    page === i + 1
                      ? 'bg-primary-500 text-white shadow-orange'
                      : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-700 hover:border-primary-300'
                  }`}
                >
                  {i + 1}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default RestaurantsPage;
