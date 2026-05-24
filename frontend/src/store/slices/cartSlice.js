import { createSlice } from '@reduxjs/toolkit';
import toast from 'react-hot-toast';

const loadCartFromStorage = () => {
  try {
    const saved = localStorage.getItem('foodindia_cart');
    return saved ? JSON.parse(saved) : { items: [], restaurantId: null, restaurantName: '' };
  } catch { return { items: [], restaurantId: null, restaurantName: '' }; }
};

const saveCartToStorage = (cart) => {
  try { localStorage.setItem('foodindia_cart', JSON.stringify(cart)); } catch {}
};

const cartSlice = createSlice({
  name: 'cart',
  initialState: loadCartFromStorage(),
  reducers: {
    addToCart: (state, action) => {
      const { food, restaurantId, restaurantName, quantity = 1, customizations = [] } = action.payload;

      // Check if adding from different restaurant
      if (state.restaurantId && state.restaurantId !== restaurantId && state.items.length > 0) {
        // Clear cart if different restaurant
        state.items = [];
        state.restaurantId = restaurantId;
        state.restaurantName = restaurantName;
        toast('Cart cleared - adding from new restaurant', { icon: '🔄' });
      }

      if (!state.restaurantId) {
        state.restaurantId = restaurantId;
        state.restaurantName = restaurantName;
      }

      const existingIdx = state.items.findIndex(
        item => item._id === food._id && JSON.stringify(item.customizations) === JSON.stringify(customizations)
      );

      if (existingIdx >= 0) {
        state.items[existingIdx].quantity += quantity;
      } else {
        state.items.push({
          _id: food._id,
          name: food.name,
          price: food.discountedPrice || food.price,
          image: food.image?.url || '',
          isVeg: food.isVeg,
          quantity,
          customizations,
        });
      }

      saveCartToStorage(state);
      toast.success(`${food.name} added to cart! 🛒`);
    },

    removeFromCart: (state, action) => {
      const { itemId, customizations } = action.payload;
      state.items = state.items.filter(
        item => !(item._id === itemId && JSON.stringify(item.customizations) === JSON.stringify(customizations || []))
      );
      if (state.items.length === 0) {
        state.restaurantId = null;
        state.restaurantName = '';
      }
      saveCartToStorage(state);
    },

    updateQuantity: (state, action) => {
      const { itemId, quantity, customizations } = action.payload;
      const idx = state.items.findIndex(
        item => item._id === itemId && JSON.stringify(item.customizations) === JSON.stringify(customizations || [])
      );
      if (idx >= 0) {
        if (quantity <= 0) {
          state.items.splice(idx, 1);
          if (state.items.length === 0) {
            state.restaurantId = null;
            state.restaurantName = '';
          }
        } else {
          state.items[idx].quantity = quantity;
        }
      }
      saveCartToStorage(state);
    },

    clearCart: (state) => {
      state.items = [];
      state.restaurantId = null;
      state.restaurantName = '';
      saveCartToStorage(state);
    },

    clearCartForNewRestaurant: (state, action) => {
      const { restaurantId, restaurantName } = action.payload;
      state.items = [];
      state.restaurantId = restaurantId;
      state.restaurantName = restaurantName;
      saveCartToStorage(state);
    },
  },
});

// Selectors
export const selectCartItems = (state) => state.cart.items;
export const selectCartTotal = (state) =>
  state.cart.items.reduce((total, item) => total + item.price * item.quantity, 0);
export const selectCartCount = (state) =>
  state.cart.items.reduce((count, item) => count + item.quantity, 0);
export const selectCartRestaurant = (state) => ({
  id: state.cart.restaurantId,
  name: state.cart.restaurantName,
});

export const { addToCart, removeFromCart, updateQuantity, clearCart, clearCartForNewRestaurant } = cartSlice.actions;
export default cartSlice.reducer;
