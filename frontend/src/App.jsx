import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Provider } from 'react-redux';
import { Toaster } from 'react-hot-toast';
import { store } from './store/store';
import ProtectedRoute from './components/common/ProtectedRoute';
import PageLoader from './components/common/PageLoader';

// Lazy-loaded pages
const HomePage = lazy(() => import('./pages/public/HomePage'));
const RestaurantsPage = lazy(() => import('./pages/public/RestaurantsPage'));
const RestaurantDetailPage = lazy(() => import('./pages/public/RestaurantDetailPage'));
const SearchPage = lazy(() => import('./pages/public/SearchPage'));
const OffersPage = lazy(() => import('./pages/public/OffersPage'));
const AboutPage = lazy(() => import('./pages/public/AboutPage'));
const ContactPage = lazy(() => import('./pages/public/ContactPage'));
const BlogPage = lazy(() => import('./pages/public/BlogPage'));

// Auth pages
const LoginPage = lazy(() => import('./pages/auth/LoginPage'));
const RegisterPage = lazy(() => import('./pages/auth/RegisterPage'));
const ForgotPasswordPage = lazy(() => import('./pages/auth/ForgotPasswordPage'));
const ResetPasswordPage = lazy(() => import('./pages/auth/ResetPasswordPage'));
const VerifyEmailPage = lazy(() => import('./pages/auth/VerifyEmailPage'));

// Customer pages
const CustomerDashboard = lazy(() => import('./pages/customer/CustomerDashboard'));
const ProfilePage = lazy(() => import('./pages/customer/ProfilePage'));
const OrdersPage = lazy(() => import('./pages/customer/OrdersPage'));
const OrderDetailPage = lazy(() => import('./pages/customer/OrderDetailPage'));
const CartPage = lazy(() => import('./pages/customer/CartPage'));
const CheckoutPage = lazy(() => import('./pages/customer/CheckoutPage'));
const WalletPage = lazy(() => import('./pages/customer/WalletPage'));
const WishlistPage = lazy(() => import('./pages/customer/WishlistPage'));
const CouponsPage = lazy(() => import('./pages/customer/CouponsPage'));

// Restaurant owner pages
const RestaurantDashboard = lazy(() => import('./pages/restaurant/RestaurantDashboard'));
const RestaurantSetup = lazy(() => import('./pages/restaurant/RestaurantSetup'));
const MenuManagement = lazy(() => import('./pages/restaurant/MenuManagement'));
const OrderManagement = lazy(() => import('./pages/restaurant/OrderManagement'));
const RestaurantAnalytics = lazy(() => import('./pages/restaurant/RestaurantAnalytics'));

// Admin pages
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));
const AdminUsers = lazy(() => import('./pages/admin/AdminUsers'));
const AdminRestaurants = lazy(() => import('./pages/admin/AdminRestaurants'));
const AdminOrders = lazy(() => import('./pages/admin/AdminOrders'));
const AdminAnalytics = lazy(() => import('./pages/admin/AdminAnalytics'));
const AdminCoupons = lazy(() => import('./pages/admin/AdminCoupons'));

// Delivery pages
const DeliveryDashboard = lazy(() => import('./pages/delivery/DeliveryDashboard'));

function App() {
  return (
    <Provider store={store}>
      <Router>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3000,
            style: {
              fontFamily: 'Poppins, sans-serif',
              borderRadius: '12px',
              fontSize: '14px',
            },
            success: { iconTheme: { primary: '#FF6B35', secondary: '#fff' } },
          }}
        />
        <Suspense fallback={<PageLoader />}>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<HomePage />} />
            <Route path="/restaurants" element={<RestaurantsPage />} />
            <Route path="/restaurant/:id" element={<RestaurantDetailPage />} />
            <Route path="/search" element={<SearchPage />} />
            <Route path="/offers" element={<OffersPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/blog" element={<BlogPage />} />

            {/* Auth Routes */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password/:token" element={<ResetPasswordPage />} />
            <Route path="/verify-email" element={<VerifyEmailPage />} />

            {/* Customer Routes */}
            <Route path="/dashboard" element={<ProtectedRoute role="customer"><CustomerDashboard /></ProtectedRoute>} />
            <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
            <Route path="/orders" element={<ProtectedRoute><OrdersPage /></ProtectedRoute>} />
            <Route path="/orders/:id" element={<ProtectedRoute><OrderDetailPage /></ProtectedRoute>} />
            <Route path="/cart" element={<ProtectedRoute role="customer"><CartPage /></ProtectedRoute>} />
            <Route path="/checkout" element={<ProtectedRoute role="customer"><CheckoutPage /></ProtectedRoute>} />
            <Route path="/wallet" element={<ProtectedRoute role="customer"><WalletPage /></ProtectedRoute>} />
            <Route path="/wishlist" element={<ProtectedRoute role="customer"><WishlistPage /></ProtectedRoute>} />
            <Route path="/coupons" element={<ProtectedRoute role="customer"><CouponsPage /></ProtectedRoute>} />

            {/* Restaurant Owner Routes */}
            <Route path="/restaurant-dashboard" element={<ProtectedRoute role="restaurant_owner"><RestaurantDashboard /></ProtectedRoute>} />
            <Route path="/restaurant-setup" element={<ProtectedRoute role="restaurant_owner"><RestaurantSetup /></ProtectedRoute>} />
            <Route path="/restaurant-menu" element={<ProtectedRoute role="restaurant_owner"><MenuManagement /></ProtectedRoute>} />
            <Route path="/restaurant-orders" element={<ProtectedRoute role="restaurant_owner"><OrderManagement /></ProtectedRoute>} />
            <Route path="/restaurant-analytics" element={<ProtectedRoute role="restaurant_owner"><RestaurantAnalytics /></ProtectedRoute>} />

            {/* Admin Routes */}
            <Route path="/admin" element={<ProtectedRoute role="admin"><AdminDashboard /></ProtectedRoute>} />
            <Route path="/admin/users" element={<ProtectedRoute role="admin"><AdminUsers /></ProtectedRoute>} />
            <Route path="/admin/restaurants" element={<ProtectedRoute role="admin"><AdminRestaurants /></ProtectedRoute>} />
            <Route path="/admin/orders" element={<ProtectedRoute role="admin"><AdminOrders /></ProtectedRoute>} />
            <Route path="/admin/analytics" element={<ProtectedRoute role="admin"><AdminAnalytics /></ProtectedRoute>} />
            <Route path="/admin/coupons" element={<ProtectedRoute role="admin"><AdminCoupons /></ProtectedRoute>} />

            {/* Delivery Routes */}
            <Route path="/delivery-dashboard" element={<ProtectedRoute role="delivery_partner"><DeliveryDashboard /></ProtectedRoute>} />

            {/* Catch-all */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </Router>
    </Provider>
  );
}

export default App;
