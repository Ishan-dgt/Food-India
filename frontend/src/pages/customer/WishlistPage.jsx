// WishlistPage.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Heart } from 'lucide-react';
import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';
import RestaurantCard from '../../components/common/RestaurantCard';

const WishlistPage = () => {
  const { user } = useSelector(s => s.auth);
  const favorites = user?.favorites || [];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Navbar />
      <div className="pt-20 pb-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <h1 className="text-2xl font-black text-gray-900 dark:text-white mb-6 flex items-center gap-2">
            <Heart className="w-7 h-7 text-red-500 fill-red-500" /> My Wishlist
          </h1>
          {favorites.length === 0 ? (
            <div className="text-center py-20">
              <Heart className="w-16 h-16 text-gray-200 dark:text-gray-700 mx-auto mb-4" />
              <h3 className="font-semibold text-gray-700 dark:text-gray-300 text-lg mb-2">No favorites yet</h3>
              <p className="text-gray-500 dark:text-gray-400 mb-6 text-sm">Save your favorite restaurants here</p>
              <Link to="/restaurants" className="btn-primary">Browse Restaurants</Link>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {favorites.map((restaurant, i) => (
                <RestaurantCard key={restaurant._id || i} restaurant={restaurant} index={i} />
              ))}
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default WishlistPage;
