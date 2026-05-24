import { createSlice } from '@reduxjs/toolkit';

const getInitialDarkMode = () => {
  const stored = localStorage.getItem('darkMode');
  if (stored !== null) return stored === 'true';
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
};

const uiSlice = createSlice({
  name: 'ui',
  initialState: {
    darkMode: getInitialDarkMode(),
    cartOpen: false,
    mobileMenuOpen: false,
    searchOpen: false,
    notificationsOpen: false,
  },
  reducers: {
    toggleDarkMode: (state) => {
      state.darkMode = !state.darkMode;
      localStorage.setItem('darkMode', state.darkMode);
      if (state.darkMode) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    },
    setDarkMode: (state, action) => {
      state.darkMode = action.payload;
      localStorage.setItem('darkMode', action.payload);
      if (action.payload) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    },
    toggleCart: (state) => { state.cartOpen = !state.cartOpen; },
    setCartOpen: (state, action) => { state.cartOpen = action.payload; },
    toggleMobileMenu: (state) => { state.mobileMenuOpen = !state.mobileMenuOpen; },
    setMobileMenuOpen: (state, action) => { state.mobileMenuOpen = action.payload; },
    toggleSearch: (state) => { state.searchOpen = !state.searchOpen; },
    toggleNotifications: (state) => { state.notificationsOpen = !state.notificationsOpen; },
    setNotificationsOpen: (state, action) => { state.notificationsOpen = action.payload; },
  },
});

export const {
  toggleDarkMode, setDarkMode, toggleCart, setCartOpen,
  toggleMobileMenu, setMobileMenuOpen, toggleSearch,
  toggleNotifications, setNotificationsOpen,
} = uiSlice.actions;
export default uiSlice.reducer;
