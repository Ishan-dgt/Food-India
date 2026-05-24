import React, { useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, useInView } from 'framer-motion';
import { Search, MapPin, Star, Clock, Truck, ChevronRight, ArrowRight, Zap, Shield, Gift } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchRestaurants } from '../../store/slices/restaurantSlice';
import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';
import RestaurantCard from '../../components/common/RestaurantCard';
import { RestaurantCardSkeleton } from '../../components/common/Skeletons';

const CATEGORIES = [
  { name: 'Biryani', emoji: '🍛', color: '#FF6B35', bg: '#FFF0EB' },
  { name: 'Pizza', emoji: '🍕', color: '#E91E63', bg: '#FCE4EC' },
  { name: 'Burger', emoji: '🍔', color: '#FF9800', bg: '#FFF3E0' },
  { name: 'Chinese', emoji: '🥡', color: '#4CAF50', bg: '#E8F5E9' },
  { name: 'South Indian', emoji: '🥘', color: '#9C27B0', bg: '#F3E5F5' },
  { name: 'Desserts', emoji: '🍰', color: '#F44336', bg: '#FFEBEE' },
  { name: 'Beverages', emoji: '🥤', color: '#2196F3', bg: '#E3F2FD' },
  { name: 'Healthy', emoji: '🥗', color: '#8BC34A', bg: '#F1F8E9' },
];

const STATS = [
  { value: '500+', label: 'Restaurants', icon: '🏪' },
  { value: '30 min', label: 'Avg Delivery', icon: '⚡' },
  { value: '1M+', label: 'Happy Customers', icon: '😊' },
  { value: '50+', label: 'Cities', icon: '🌆' },
];

const WHY_US = [
  { icon: <Zap className="w-7 h-7" />, title: 'Lightning Fast', desc: 'Orders delivered in 30 minutes or less to your doorstep' },
  { icon: <Shield className="w-7 h-7" />, title: 'Safe & Hygienic', desc: 'All restaurants are verified and meet our hygiene standards' },
  { icon: <Gift className="w-7 h-7" />, title: 'Best Deals', desc: 'Exclusive coupons and offers every day for all users' },
];

const AnimatedSection = ({ children, className = '' }) => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 40 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, ease: 'easeOut' }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

const HomePage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { list: restaurants, loading } = useSelector(s => s.restaurants);
  const [searchQuery, setSearchQuery] = React.useState('');

  useEffect(() => {
    dispatch(fetchRestaurants({ limit: 8 }));
  }, [dispatch]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
  };

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950">
      <Navbar />

      {/* HERO */}
      <section className="relative min-h-screen flex items-center overflow-hidden bg-gradient-to-br from-orange-50 via-white to-orange-50 dark:from-gray-900 dark:via-gray-950 dark:to-gray-900 pt-20">
        {/* Background decoration */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-96 h-96 bg-primary-200 dark:bg-primary-900/20 rounded-full blur-3xl opacity-40" />
          <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-orange-200 dark:bg-orange-900/20 rounded-full blur-3xl opacity-30" />
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 60, repeat: Infinity, ease: 'linear' }}
            className="absolute top-20 right-10 w-72 h-72 border border-primary-200 dark:border-primary-800/30 rounded-full opacity-30"
          />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="grid lg:grid-cols-2 gap-12 items-center py-16">
            {/* Left Content */}
            <motion.div
              initial={{ opacity: 0, x: -60 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
            >
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="inline-flex items-center gap-2 bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 px-4 py-2 rounded-full text-sm font-medium mb-6 border border-primary-100 dark:border-primary-800"
              >
                <span className="w-2 h-2 bg-primary-500 rounded-full animate-pulse" />
                🚀 Now available in 50+ cities across India
              </motion.div>

              <h1 className="text-5xl md:text-6xl lg:text-7xl font-black leading-tight mb-6">
                <span className="text-gray-900 dark:text-white">Order </span>
                <span className="gradient-text">Delicious</span>
                <br />
                <span className="text-gray-900 dark:text-white">Food, </span>
                <span className="text-primary-500">Fast!</span>
              </h1>

              <p className="text-lg text-gray-500 dark:text-gray-400 mb-8 max-w-lg leading-relaxed">
                Discover the best restaurants near you and get your favorite food delivered in just 30 minutes. Over 500+ restaurants, thousands of dishes to choose from.
              </p>

              {/* Search */}
              <form onSubmit={handleSearch} className="flex gap-3 mb-8">
                <div className="flex-1 relative">
                  <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="text"
                    placeholder="Search for food or restaurants..."
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    className="w-full pl-12 pr-4 py-4 rounded-2xl border-2 border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:border-primary-500 text-base shadow-card transition-all"
                  />
                </div>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  className="px-6 py-4 bg-gradient-to-r from-primary-500 to-primary-600 text-white font-bold rounded-2xl shadow-orange hover:shadow-lg transition-all"
                >
                  <Search className="w-5 h-5" />
                </motion.button>
              </form>

              {/* Quick links */}
              <div className="flex flex-wrap gap-2">
                {['Biryani', 'Pizza', 'Burger', 'Chinese'].map(cat => (
                  <button
                    key={cat}
                    onClick={() => navigate(`/restaurants?cuisine=${cat}`)}
                    className="px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-xl text-sm font-medium text-gray-600 dark:text-gray-300 hover:border-primary-500 hover:text-primary-500 transition-all"
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </motion.div>

            {/* Right - Hero Illustration */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.3, ease: 'easeOut' }}
              className="hidden lg:flex justify-center relative"
            >
              <div className="relative w-[420px] h-[420px]">
                {/* Main circle */}
                <div className="absolute inset-0 bg-gradient-to-br from-primary-100 to-orange-100 dark:from-primary-900/30 dark:to-orange-900/30 rounded-full" />
                <div className="absolute inset-0 flex items-center justify-center text-[200px]">🍛</div>

                {/* Floating cards */}
                {[
                  { text: '⭐ 4.9 Rating', pos: 'top-6 left-0', delay: 0.5 },
                  { text: '🚀 30 min delivery', pos: 'bottom-6 right-0', delay: 0.7 },
                  { text: '🎉 50% OFF', pos: 'top-6 right-0', delay: 0.9 },
                ].map(card => (
                  <motion.div
                    key={card.text}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: card.delay }}
                    className={`absolute ${card.pos} glass px-4 py-2 rounded-2xl text-sm font-semibold text-gray-800 dark:text-white shadow-lg animate-float`}
                    style={{ animationDelay: `${card.delay}s` }}
                  >
                    {card.text}
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* STATS */}
      <section className="py-12 bg-primary-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {STATS.map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                viewport={{ once: true }}
                className="text-center text-white"
              >
                <div className="text-3xl mb-1">{stat.icon}</div>
                <div className="text-3xl font-black">{stat.value}</div>
                <div className="text-primary-100 text-sm font-medium">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CATEGORIES */}
      <AnimatedSection className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="section-title">What are you <span className="gradient-text">craving?</span></h2>
            <p className="text-gray-500 dark:text-gray-400 mt-2">Explore our wide variety of cuisines</p>
          </div>
          <Link to="/restaurants" className="hidden md:flex items-center gap-2 text-primary-500 font-semibold hover:gap-3 transition-all">
            View all <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-4 sm:grid-cols-4 md:grid-cols-8 gap-4">
          {CATEGORIES.map((cat, i) => (
            <motion.button
              key={cat.name}
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
              whileHover={{ y: -4, scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate(`/restaurants?cuisine=${cat.name}`)}
              className="flex flex-col items-center gap-2 p-3 rounded-2xl hover:shadow-md transition-all group"
            >
              <div
                className="w-14 h-14 rounded-2xl flex items-center justify-center text-3xl group-hover:scale-110 transition-transform shadow-sm"
                style={{ backgroundColor: cat.bg }}
              >
                {cat.emoji}
              </div>
              <span className="text-xs font-semibold text-gray-700 dark:text-gray-300 text-center leading-tight">{cat.name}</span>
            </motion.button>
          ))}
        </div>
      </AnimatedSection>

      {/* FEATURED RESTAURANTS */}
      <AnimatedSection className="py-16 bg-gray-50 dark:bg-gray-900/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="section-title">Featured <span className="gradient-text">Restaurants</span></h2>
              <p className="text-gray-500 dark:text-gray-400 mt-2">Hand-picked restaurants with amazing reviews</p>
            </div>
            <Link to="/restaurants" className="hidden md:flex items-center gap-2 text-primary-500 font-semibold hover:gap-3 transition-all">
              View all <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {loading
              ? [...Array(8)].map((_, i) => <RestaurantCardSkeleton key={i} />)
              : restaurants.slice(0, 8).map((r, i) => <RestaurantCard key={r._id} restaurant={r} index={i} />)
            }
          </div>

          <div className="text-center mt-10">
            <Link to="/restaurants">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="btn-secondary inline-flex items-center gap-2"
              >
                View All Restaurants <ArrowRight className="w-4 h-4" />
              </motion.button>
            </Link>
          </div>
        </div>
      </AnimatedSection>

      {/* WHY FOOD INDIA */}
      <AnimatedSection className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="section-title mb-3">Why choose <span className="gradient-text">Food India?</span></h2>
          <p className="text-gray-500 dark:text-gray-400 max-w-xl mx-auto">We're committed to giving you the best food delivery experience in India</p>
        </div>
        <div className="grid md:grid-cols-3 gap-8">
          {WHY_US.map((item, i) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15 }}
              className="text-center p-8 rounded-3xl bg-gradient-to-b from-orange-50 to-white dark:from-gray-800 dark:to-gray-900 border border-orange-100 dark:border-gray-700 hover:shadow-card-hover transition-all group"
            >
              <div className="w-16 h-16 bg-gradient-to-br from-primary-500 to-primary-600 rounded-2xl flex items-center justify-center text-white mx-auto mb-5 group-hover:scale-110 transition-transform shadow-orange">
                {item.icon}
              </div>
              <h3 className="font-bold text-xl text-gray-900 dark:text-white mb-3">{item.title}</h3>
              <p className="text-gray-500 dark:text-gray-400 leading-relaxed">{item.desc}</p>
            </motion.div>
          ))}
        </div>
      </AnimatedSection>

      {/* CTA BANNER */}
      <AnimatedSection className="py-16 bg-gradient-to-r from-primary-500 to-primary-700 mx-4 sm:mx-8 lg:mx-16 rounded-3xl mb-16">
        <div className="text-center px-4">
          <motion.div
            animate={{ rotate: [0, 5, -5, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="text-6xl mb-6"
          >
            🎉
          </motion.div>
          <h2 className="text-4xl font-black text-white mb-4">Get 50% off your first order!</h2>
          <p className="text-primary-100 text-lg mb-8">Use code <strong className="text-white bg-white/20 px-2 py-1 rounded-lg">WELCOME50</strong> at checkout</p>
          <Link to="/register">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="bg-white text-primary-600 font-bold px-8 py-4 rounded-2xl hover:bg-primary-50 transition-colors shadow-lg inline-flex items-center gap-2"
            >
              Order Now <ArrowRight className="w-5 h-5" />
            </motion.button>
          </Link>
        </div>
      </AnimatedSection>

      <Footer />
    </div>
  );
};

export default HomePage;
