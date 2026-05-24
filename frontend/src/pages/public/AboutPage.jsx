// AboutPage.jsx
import React from 'react';
import { motion } from 'framer-motion';
import { Users, Store, Package, MapPin } from 'lucide-react';
import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';

const AboutPage = () => (
  <div className="min-h-screen bg-white dark:bg-gray-950">
    <Navbar />
    <div className="pt-20">
      <div className="bg-gradient-to-br from-orange-50 to-white dark:from-gray-900 dark:to-gray-950 py-20 text-center">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-5xl font-black text-gray-900 dark:text-white mb-4">About <span className="gradient-text">Food India</span></h1>
          <p className="text-xl text-gray-500 dark:text-gray-400 max-w-2xl mx-auto leading-relaxed">
            We're on a mission to connect food lovers with the best restaurants across India, making delicious food accessible to everyone.
          </p>
        </motion.div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid md:grid-cols-2 gap-12 items-center mb-16">
          <div>
            <h2 className="text-3xl font-black text-gray-900 dark:text-white mb-6">Our Story</h2>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-4">
              Founded in 2024, Food India started with a simple idea: make it easy for everyone to enjoy great food from the comfort of their homes. We started in Mumbai and have now expanded to 50+ cities across India.
            </p>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              We believe that food is more than sustenance — it's culture, comfort, and connection. Our platform brings together hundreds of restaurants, thousands of dishes, and millions of food lovers.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {[
              { icon: Users, label: '1M+ Customers', color: 'bg-blue-50 dark:bg-blue-900/20', iconColor: 'text-blue-500' },
              { icon: Store, label: '500+ Restaurants', color: 'bg-orange-50 dark:bg-orange-900/20', iconColor: 'text-orange-500' },
              { icon: Package, label: '5M+ Orders', color: 'bg-green-50 dark:bg-green-900/20', iconColor: 'text-green-500' },
              { icon: MapPin, label: '50+ Cities', color: 'bg-purple-50 dark:bg-purple-900/20', iconColor: 'text-purple-500' },
            ].map((item, i) => (
              <motion.div key={item.label} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.1 }} className={`${item.color} rounded-2xl p-5 text-center`}>
                <item.icon className={`w-8 h-8 ${item.iconColor} mx-auto mb-2`} />
                <p className="font-bold text-gray-900 dark:text-white text-sm">{item.label}</p>
              </motion.div>
            ))}
          </div>
        </div>

        <div className="text-center py-12 bg-gradient-to-r from-primary-500 to-primary-600 rounded-3xl text-white">
          <h2 className="text-3xl font-black mb-4">Join Our Team</h2>
          <p className="text-primary-100 mb-6 max-w-lg mx-auto">We're always looking for passionate people to join our mission of revolutionizing food delivery in India.</p>
          <button className="bg-white text-primary-600 font-bold px-8 py-3 rounded-2xl hover:bg-primary-50 transition-colors">View Open Positions</button>
        </div>
      </div>
    </div>
    <Footer />
  </div>
);

export default AboutPage;
