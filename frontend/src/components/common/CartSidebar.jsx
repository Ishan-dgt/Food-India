import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Plus, Minus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { setCartOpen } from '../../store/slices/uiSlice';
import { updateQuantity, removeFromCart, selectCartItems, selectCartTotal, selectCartRestaurant } from '../../store/slices/cartSlice';

const CartSidebar = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const cartOpen = useSelector(s => s.ui.cartOpen);
  const items = useSelector(selectCartItems);
  const total = useSelector(selectCartTotal);
  const restaurant = useSelector(selectCartRestaurant);

  const handleCheckout = () => {
    dispatch(setCartOpen(false));
    navigate('/checkout');
  };

  return (
    <>
      {/* Overlay */}
      <AnimatePresence>
        {cartOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => dispatch(setCartOpen(false))}
            className="fixed inset-0 bg-black/50 z-50 backdrop-blur-sm"
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <AnimatePresence>
        {cartOpen && (
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 h-full w-full sm:w-96 bg-white dark:bg-gray-900 z-50 shadow-2xl flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 dark:border-gray-700">
              <div>
                <h2 className="font-bold text-lg text-gray-900 dark:text-white">Your Cart</h2>
                {restaurant.name && (
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">From {restaurant.name}</p>
                )}
              </div>
              <button
                onClick={() => dispatch(setCartOpen(false))}
                className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            {/* Cart Items */}
            <div className="flex-1 overflow-y-auto px-5 py-4">
              {items.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center">
                  <ShoppingBag className="w-20 h-20 text-gray-200 dark:text-gray-700 mb-4" />
                  <h3 className="font-semibold text-gray-700 dark:text-gray-300 text-lg">Your cart is empty</h3>
                  <p className="text-gray-400 text-sm mt-1 mb-6">Add items from a restaurant to get started</p>
                  <button
                    onClick={() => { dispatch(setCartOpen(false)); navigate('/restaurants'); }}
                    className="btn-primary text-sm"
                  >
                    Browse Restaurants
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {items.map((item, idx) => (
                    <motion.div
                      key={`${item._id}-${idx}`}
                      layout
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: 50 }}
                      className="flex gap-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-xl"
                    >
                      {/* Veg/Non-veg indicator */}
                      <div className="flex-shrink-0 mt-1">
                        <div className={`w-4 h-4 border-2 rounded-sm flex items-center justify-center ${item.isVeg ? 'border-green-500' : 'border-red-500'}`}>
                          <div className={`w-2 h-2 rounded-full ${item.isVeg ? 'bg-green-500' : 'bg-red-500'}`} />
                        </div>
                      </div>

                      {/* Item info */}
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm text-gray-900 dark:text-white truncate">{item.name}</p>
                        <p className="text-primary-500 font-semibold text-sm mt-0.5">
                          ₹{(item.price * item.quantity).toFixed(0)}
                        </p>
                        {item.customizations?.length > 0 && (
                          <p className="text-xs text-gray-400 mt-0.5">
                            {item.customizations.map(c => c.selectedOption).join(', ')}
                          </p>
                        )}
                      </div>

                      {/* Quantity controls */}
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => dispatch(updateQuantity({ itemId: item._id, quantity: item.quantity - 1, customizations: item.customizations }))}
                          className="w-7 h-7 rounded-lg bg-primary-100 dark:bg-primary-900/30 text-primary-600 flex items-center justify-center hover:bg-primary-200 transition-colors"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-6 text-center text-sm font-bold text-gray-900 dark:text-white">{item.quantity}</span>
                        <button
                          onClick={() => dispatch(updateQuantity({ itemId: item._id, quantity: item.quantity + 1, customizations: item.customizations }))}
                          className="w-7 h-7 rounded-lg bg-primary-500 text-white flex items-center justify-center hover:bg-primary-600 transition-colors"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      {/* Remove */}
                      <button
                        onClick={() => dispatch(removeFromCart({ itemId: item._id, customizations: item.customizations }))}
                        className="text-gray-400 hover:text-red-500 transition-colors p-1"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="border-t border-gray-100 dark:border-gray-700 px-5 py-4 space-y-3">
                <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400">
                  <span>{items.reduce((s, i) => s + i.quantity, 0)} items</span>
                  <span>Subtotal: <span className="font-semibold text-gray-900 dark:text-white">₹{total}</span></span>
                </div>
                <button
                  onClick={handleCheckout}
                  className="w-full btn-primary flex items-center justify-center gap-2"
                >
                  Proceed to Checkout
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default CartSidebar;
