import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { updateQuantity, removeFromCart, selectCartItems, selectCartTotal, selectCartRestaurant } from '../../store/slices/cartSlice';
import Navbar from '../../components/common/Navbar';

const CartPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const items = useSelector(selectCartItems);
  const total = useSelector(selectCartTotal);
  const restaurant = useSelector(selectCartRestaurant);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Navbar />
      <div className="pt-20 pb-16">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
          <h1 className="text-2xl font-black text-gray-900 dark:text-white mb-2">Your Cart</h1>
          {restaurant.name && <p className="text-gray-500 dark:text-gray-400 mb-6 text-sm">From {restaurant.name}</p>}

          {items.length === 0 ? (
            <div className="text-center py-20">
              <ShoppingBag className="w-20 h-20 text-gray-200 dark:text-gray-700 mx-auto mb-4" />
              <h3 className="font-semibold text-gray-700 dark:text-gray-300 text-xl mb-2">Your cart is empty</h3>
              <p className="text-gray-400 text-sm mb-6">Add items from a restaurant to get started</p>
              <button onClick={() => navigate('/restaurants')} className="btn-primary">Browse Restaurants</button>
            </div>
          ) : (
            <div className="space-y-4">
              {items.map((item, idx) => (
                <motion.div key={`${item._id}-${idx}`} layout className="bg-white dark:bg-gray-900 rounded-2xl shadow-card p-4 flex gap-4">
                  <div className="w-20 h-16 rounded-xl bg-gray-100 dark:bg-gray-800 overflow-hidden flex items-center justify-center flex-shrink-0">
                    {item.image ? <img src={item.image} alt={item.name} className="w-full h-full object-cover" /> : <span className="text-3xl">🍽️</span>}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-1.5 mb-1">
                          <div className={`w-3.5 h-3.5 border-2 rounded-sm flex items-center justify-center ${item.isVeg ? 'border-green-500' : 'border-red-500'}`}>
                            <div className={`w-2 h-2 rounded-full ${item.isVeg ? 'bg-green-500' : 'bg-red-500'}`} />
                          </div>
                        </div>
                        <p className="font-semibold text-gray-900 dark:text-white">{item.name}</p>
                        <p className="text-primary-500 font-bold mt-0.5">₹{item.price * item.quantity}</p>
                      </div>
                      <button onClick={() => dispatch(removeFromCart({ itemId: item._id, customizations: item.customizations }))} className="text-gray-400 hover:text-red-500 transition-colors p-1 flex-shrink-0">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="flex items-center gap-2 mt-3">
                      <button onClick={() => dispatch(updateQuantity({ itemId: item._id, quantity: item.quantity - 1 }))} className="w-8 h-8 rounded-lg bg-primary-100 dark:bg-primary-900/30 text-primary-600 flex items-center justify-center hover:bg-primary-200 transition-colors">
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-8 text-center font-bold text-gray-900 dark:text-white">{item.quantity}</span>
                      <button onClick={() => dispatch(updateQuantity({ itemId: item._id, quantity: item.quantity + 1 }))} className="w-8 h-8 rounded-lg bg-primary-500 text-white flex items-center justify-center hover:bg-primary-600 transition-colors">
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}

              <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-card p-5 mt-2">
                <div className="flex justify-between text-base font-bold text-gray-900 dark:text-white mb-4">
                  <span>Subtotal ({items.reduce((s, i) => s + i.quantity, 0)} items)</span>
                  <span className="text-primary-500">₹{total}</span>
                </div>
                <motion.button
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={() => navigate('/checkout')}
                  className="w-full btn-primary flex items-center justify-center gap-2 py-4"
                >
                  Proceed to Checkout <ArrowRight className="w-5 h-5" />
                </motion.button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CartPage;
