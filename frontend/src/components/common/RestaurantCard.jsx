// RestaurantCard.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Star, Clock, Truck, Heart, Leaf, Zap } from 'lucide-react';

const RestaurantCard = ({ restaurant, index = 0 }) => {
  const {
    _id, name, cuisines, logo, coverImage, rating, totalRatings,
    avgDeliveryTime, deliveryCharge, freeDeliveryAbove, minOrderAmount,
    isPureVeg, isFeatured, priceRange, isOpen,
  } = restaurant;

  const priceSymbol = { budget: '₹', moderate: '₹₹', expensive: '₹₹₹' }[priceRange] || '₹₹';
  const placeholderBg = ['#FF6B35', '#FF8C61', '#e84e1b', '#c23b12'][index % 4];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.4 }}
      whileHover={{ y: -4 }}
      className="card group cursor-pointer relative"
    >
      <Link to={`/restaurant/${_id}`}>
        {/* Cover Image */}
        <div className="relative h-44 overflow-hidden">
          {coverImage?.url ? (
            <img
              src={coverImage.url}
              alt={name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
          ) : (
            <div
              className="w-full h-full flex items-center justify-center text-6xl"
              style={{ background: `linear-gradient(135deg, ${placeholderBg}22, ${placeholderBg}44)` }}
            >
              🍽️
            </div>
          )}

          {/* Overlay badges */}
          <div className="absolute top-3 left-3 flex gap-2">
            {isFeatured && (
              <span className="bg-primary-500 text-white text-xs font-bold px-2 py-1 rounded-lg flex items-center gap-1">
                <Zap className="w-3 h-3" /> Featured
              </span>
            )}
            {isPureVeg && (
              <span className="bg-green-500 text-white text-xs font-bold px-2 py-1 rounded-lg flex items-center gap-1">
                <Leaf className="w-3 h-3" /> Pure Veg
              </span>
            )}
          </div>

          {/* Closed overlay */}
          {!isOpen && (
            <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
              <span className="bg-white text-gray-800 font-bold px-4 py-2 rounded-xl text-sm">Currently Closed</span>
            </div>
          )}

          {/* Wishlist button */}
          <button
            onClick={(e) => { e.preventDefault(); }}
            className="absolute top-3 right-3 w-8 h-8 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-white transition-colors"
          >
            <Heart className="w-4 h-4 text-gray-500 hover:text-red-500 transition-colors" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4">
          <div className="flex items-start justify-between gap-2 mb-1">
            <h3 className="font-bold text-gray-900 dark:text-white text-base leading-tight line-clamp-1">{name}</h3>
            <div className="flex items-center gap-1 bg-green-50 dark:bg-green-900/30 px-2 py-0.5 rounded-lg flex-shrink-0">
              <Star className="w-3.5 h-3.5 fill-green-500 text-green-500" />
              <span className="text-xs font-bold text-green-700 dark:text-green-400">{rating?.toFixed(1) || '4.0'}</span>
            </div>
          </div>

          <p className="text-sm text-gray-500 dark:text-gray-400 mb-3 line-clamp-1">
            {cuisines?.join(', ')} • {priceSymbol}
          </p>

          <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 pt-3 border-t border-gray-100 dark:border-gray-700">
            <div className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              <span>{avgDeliveryTime} mins</span>
            </div>
            <div className="flex items-center gap-1">
              <Truck className="w-3.5 h-3.5" />
              <span>{deliveryCharge === 0 ? 'Free delivery' : `₹${deliveryCharge} delivery`}</span>
            </div>
            <span className="text-gray-400">Min ₹{minOrderAmount}</span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
};

export default RestaurantCard;
