// SearchPage.jsx
import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search } from 'lucide-react';
import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';
import RestaurantCard from '../../components/common/RestaurantCard';
import { RestaurantCardSkeleton } from '../../components/common/Skeletons';
import api from '../../api/axios';

const SearchPage = () => {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!query) { setLoading(false); return; }
    setLoading(true);
    api.get(`/restaurants?search=${encodeURIComponent(query)}&limit=20`).then(({ data }) => {
      setRestaurants(data.restaurants || []);
      setLoading(false);
    });
  }, [query]);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Navbar />
      <div className="pt-20 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8">
            <h1 className="text-2xl font-black text-gray-900 dark:text-white mb-1">
              {query ? `Search results for "${query}"` : 'Search Restaurants'}
            </h1>
            {!loading && query && (
              <p className="text-gray-500 dark:text-gray-400 text-sm">{restaurants.length} result{restaurants.length !== 1 ? 's' : ''} found</p>
            )}
          </div>

          {!query ? (
            <div className="text-center py-20">
              <Search className="w-20 h-20 text-gray-200 dark:text-gray-700 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-700 dark:text-gray-300 mb-2">Start searching</h3>
              <p className="text-gray-500 dark:text-gray-400">Search for restaurants, cuisines, or dishes</p>
            </div>
          ) : loading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[...Array(8)].map((_, i) => <RestaurantCardSkeleton key={i} />)}
            </div>
          ) : restaurants.length > 0 ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {restaurants.map((r, i) => <RestaurantCard key={r._id} restaurant={r} index={i} />)}
            </div>
          ) : (
            <div className="text-center py-20">
              <div className="text-6xl mb-4">🔍</div>
              <h3 className="text-xl font-semibold text-gray-700 dark:text-gray-300 mb-2">No results found</h3>
              <p className="text-gray-500 dark:text-gray-400">Try searching for something else</p>
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default SearchPage;
