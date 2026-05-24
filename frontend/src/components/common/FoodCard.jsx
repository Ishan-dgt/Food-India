import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { Plus, Minus, Star, Flame, Award } from 'lucide-react';
import { addToCart, updateQuantity, selectCartItems } from '../../store/slices/cartSlice';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

const FoodCard = ({ food, restaurantId, restaurantName }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const cartItems = useSelector(selectCartItems);
  const { isAuthenticated, user } = useSelector(s => s.auth);
  const cartItem = cartItems.find(i => i._id === food._id);
  const [imgError, setImgError] = useState(false);

  const handleAdd = () => {
    if (!isAuthenticated) { navigate('/login'); return; }
    if (user?.role !== 'customer') { toast.error('Only customers can order food'); return; }
    dispatch(addToCart({ food, restaurantId, restaurantName }));
  };

  const handleIncrease = () => {
    dispatch(updateQuantity({ itemId: food._id, quantity: cartItem.quantity + 1 }));
  };

  const handleDecrease = () => {
    dispatch(updateQuantity({ itemId: food._id, quantity: cartItem.quantity - 1 }));
  };

  const discountPercent = food.discountedPrice
    ? Math.round(((food.price - food.discountedPrice) / food.price) * 100)
    : 0;

  return (
    <motion.div
      whileHover={{ y: -2, boxShadow: '0 8px 30px rgba(0,0,0,0.12)' }}
      className="flex gap-3 p-4 bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 transition-all"
    >
      {/* Info */}
      <div className="flex-1 min-w-0">
        {/* Veg indicator */}
        <div className="flex items-center gap-2 mb-1.5">
          <div className={`w-4 h-4 border-2 rounded-sm flex items-center justify-center flex-shrink-0 ${food.isVeg ? 'border-green-500' : 'border-red-500'}`}>
            <div className={`w-2 h-2 rounded-full ${food.isVeg ? 'bg-green-500' : 'bg-red-500'}`} />
          </div>
          {food.isBestseller && (
            <span className="text-xs text-yellow-600 dark:text-yellow-400 font-medium flex items-center gap-1">
              <Award className="w-3 h-3" /> Bestseller
            </span>
          )}
          {food.isSpicy && (
            <span className="text-xs text-red-500 flex items-center gap-1">
              <Flame className="w-3 h-3" /> Spicy
            </span>
          )}
        </div>

        <h4 className="font-semibold text-gray-900 dark:text-white text-sm leading-tight mb-1">{food.name}</h4>

        {food.description && (
          <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2 mb-2">{food.description}</p>
        )}

        {/* Price */}
        <div className="flex items-center gap-2">
          <span className="font-bold text-gray-900 dark:text-white">
            ₹{food.discountedPrice || food.price}
          </span>
          {discountPercent > 0 && (
            <>
              <span className="text-xs text-gray-400 line-through">₹{food.price}</span>
              <span className="text-xs bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 px-1.5 py-0.5 rounded font-medium">
                {discountPercent}% off
              </span>
            </>
          )}
        </div>

        {food.rating > 0 && (
          <div className="flex items-center gap-1 mt-1">
            <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
            <span className="text-xs text-gray-500">{food.rating?.toFixed(1)}</span>
            <span className="text-xs text-gray-400">({food.totalRatings})</span>
          </div>
        )}
      </div>

      {/* Image + Add Button */}
      <div className="flex flex-col items-center gap-2 flex-shrink-0">
        <div className="relative w-24 h-20 rounded-xl overflow-hidden bg-gray-100 dark:bg-gray-700">
          {food.image?.url && !imgError ? (
            <img
              src={food.image.url}
              alt={food.name}
              className="w-full h-full object-cover"
              onError={() => setImgError(true)}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-3xl">🍽️</div>
          )}
          {!food.isAvailable && (
            <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
              <span className="text-white text-xs font-bold text-center px-1">Not Available</span>
            </div>
          )}
        </div>

        {food.isAvailable && (
          cartItem ? (
            <div className="flex items-center gap-1.5">
              <button
                onClick={handleDecrease}
                className="w-7 h-7 rounded-lg bg-primary-100 dark:bg-primary-900/30 text-primary-600 flex items-center justify-center hover:bg-primary-200 transition-colors"
              >
                <Minus className="w-3 h-3" />
              </button>
              <motion.span
                key={cartItem.quantity}
                initial={{ scale: 1.3 }}
                animate={{ scale: 1 }}
                className="w-6 text-center font-bold text-sm text-primary-600"
              >
                {cartItem.quantity}
              </motion.span>
              <button
                onClick={handleIncrease}
                className="w-7 h-7 rounded-lg bg-primary-500 text-white flex items-center justify-center hover:bg-primary-600 transition-colors"
              >
                <Plus className="w-3 h-3" />
              </button>
            </div>
          ) : (
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={handleAdd}
              className="w-24 py-1.5 bg-primary-500 hover:bg-primary-600 text-white text-xs font-semibold rounded-lg transition-colors flex items-center justify-center gap-1"
            >
              <Plus className="w-3 h-3" /> ADD
            </motion.button>
          )
        )}
      </div>
    </motion.div>
  );
};

export default FoodCard;
