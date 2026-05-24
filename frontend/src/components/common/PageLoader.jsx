import React from 'react';
import { motion } from 'framer-motion';

const PageLoader = () => (
  <div className="fixed inset-0 bg-white dark:bg-gray-900 flex items-center justify-center z-[100]">
    <div className="text-center">
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
        className="w-12 h-12 border-4 border-primary-200 border-t-primary-500 rounded-full mx-auto mb-4"
      />
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex items-center gap-2"
      >
        <div className="w-7 h-7 bg-gradient-to-br from-orange-400 to-primary-600 rounded-lg flex items-center justify-center">
          <span className="text-white font-black text-sm">F</span>
        </div>
        <span className="font-black text-lg">
          <span className="text-primary-500">Food</span>
          <span className="text-gray-900 dark:text-white"> India</span>
        </span>
      </motion.div>
    </div>
  </div>
);

export default PageLoader;
