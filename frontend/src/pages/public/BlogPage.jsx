import React from 'react';
import { motion } from 'framer-motion';
import { Clock, User, ArrowRight } from 'lucide-react';
import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';

const BLOGS = [
  { id: 1, title: '10 Must-Try Street Foods in Mumbai', excerpt: 'Mumbai is a food lover\'s paradise. From vada pav to pav bhaji, explore the iconic street foods that define the city.', category: 'Food Guide', author: 'Priya Sharma', date: 'Dec 10, 2024', readTime: '5 min', emoji: '🍽️', color: '#FF6B35' },
  { id: 2, title: 'The Rise of Cloud Kitchens in India', excerpt: 'How technology is transforming the restaurant industry with delivery-only kitchens and what it means for food lovers.', category: 'Industry', author: 'Rahul Kumar', date: 'Dec 8, 2024', readTime: '7 min', emoji: '☁️', color: '#2196F3' },
  { id: 3, title: 'Healthy Eating: Best Salads to Order Online', excerpt: 'Making healthy choices while ordering online is easier than ever. Here are our top picks for nutritious meals.', category: 'Health', author: 'Anjali Singh', date: 'Dec 5, 2024', readTime: '4 min', emoji: '🥗', color: '#4CAF50' },
  { id: 4, title: 'Biryani Wars: Mumbai vs Hyderabad vs Kolkata', excerpt: 'Three cities, three styles, one legendary dish. We explore the differences and what makes each biryani unique.', category: 'Food Guide', author: 'Arjun Patel', date: 'Dec 2, 2024', readTime: '8 min', emoji: '🍛', color: '#FF9800' },
  { id: 5, title: 'Tips for Ordering Food During Monsoon Season', excerpt: 'Rain cravings are real! Here are the best dishes to order and safety tips for food delivery during monsoons.', category: 'Tips', author: 'Neha Gupta', date: 'Nov 28, 2024', readTime: '3 min', emoji: '🌧️', color: '#9C27B0' },
  { id: 6, title: 'Festive Season Food Guide 2024', excerpt: 'From Diwali sweets to Christmas cakes, discover the best places to order festive treats this holiday season.', category: 'Seasonal', author: 'Vikas Menon', date: 'Nov 25, 2024', readTime: '6 min', emoji: '🎉', color: '#E91E63' },
];

const BlogPage = () => (
  <div className="min-h-screen bg-white dark:bg-gray-950">
    <Navbar />
    <div className="pt-20">
      <div className="bg-gradient-to-br from-orange-50 to-white dark:from-gray-900 dark:to-gray-950 py-16 text-center">
        <h1 className="text-4xl font-black text-gray-900 dark:text-white mb-3">Food India <span className="gradient-text">Blog</span></h1>
        <p className="text-gray-500 dark:text-gray-400 max-w-xl mx-auto">Food stories, recipes, guides, and everything food from across India</p>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Featured */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-gradient-to-r from-primary-500 to-primary-700 rounded-3xl p-8 md:p-10 mb-10 text-white cursor-pointer hover:shadow-xl transition-shadow">
          <span className="bg-white/20 px-3 py-1 rounded-full text-sm font-semibold mb-4 inline-block">Featured</span>
          <h2 className="text-3xl font-black mb-3 max-w-lg">The Ultimate Guide to Indian Cuisine: 50 Dishes You Must Try</h2>
          <p className="text-primary-100 mb-6 max-w-xl">From North to South, East to West — a comprehensive journey through India's diverse culinary landscape.</p>
          <div className="flex items-center gap-4 text-primary-100 text-sm">
            <span className="flex items-center gap-1.5"><User className="w-4 h-4" /> Food India Team</span>
            <span className="flex items-center gap-1.5"><Clock className="w-4 h-4" /> 15 min read</span>
            <button className="ml-auto bg-white text-primary-600 px-5 py-2 rounded-xl font-bold text-sm hover:bg-primary-50 transition-colors flex items-center gap-2">
              Read <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </motion.div>

        {/* Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {BLOGS.map((blog, i) => (
            <motion.div key={blog.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }} whileHover={{ y: -4 }} className="bg-white dark:bg-gray-900 rounded-2xl shadow-card overflow-hidden cursor-pointer group">
              <div className="h-44 flex items-center justify-center text-7xl" style={{ background: `${blog.color}15` }}>{blog.emoji}</div>
              <div className="p-5">
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-lg" style={{ background: `${blog.color}15`, color: blog.color }}>{blog.category}</span>
                  <span className="text-xs text-gray-400 flex items-center gap-1"><Clock className="w-3 h-3" /> {blog.readTime}</span>
                </div>
                <h3 className="font-bold text-gray-900 dark:text-white mb-2 leading-tight group-hover:text-primary-500 transition-colors">{blog.title}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2 mb-4">{blog.excerpt}</p>
                <div className="flex items-center justify-between text-xs text-gray-400">
                  <span>{blog.author}</span>
                  <span>{blog.date}</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
    <Footer />
  </div>
);

export default BlogPage;
