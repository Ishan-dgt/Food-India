import React from 'react';
import { Link } from 'react-router-dom';
import { Facebook, Twitter, Instagram, Youtube, Mail, Phone, MapPin, ArrowRight } from 'lucide-react';

const Footer = () => {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-gray-900 text-gray-300 pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
          {/* Brand */}
          <div>
            <Link to="/" className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 bg-gradient-to-br from-orange-400 to-primary-600 rounded-xl flex items-center justify-center">
                <span className="text-white font-black text-lg">F</span>
              </div>
              <span className="font-black text-xl text-white">Food India</span>
            </Link>
            <p className="text-sm text-gray-400 leading-relaxed mb-5">
              India's fastest growing food delivery platform. Order from the best restaurants near you and get food delivered in 30 minutes.
            </p>
            <div className="flex gap-3">
              {[Facebook, Twitter, Instagram, Youtube].map((Icon, i) => (
                <a key={i} href="#" className="w-9 h-9 bg-gray-800 hover:bg-primary-500 rounded-xl flex items-center justify-center transition-colors group">
                  <Icon className="w-4 h-4 text-gray-400 group-hover:text-white" />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-bold text-white mb-5">Quick Links</h3>
            <ul className="space-y-3">
              {[
                { label: 'Home', path: '/' },
                { label: 'Restaurants', path: '/restaurants' },
                { label: 'Offers & Deals', path: '/offers' },
                { label: 'About Us', path: '/about' },
                { label: 'Blog', path: '/blog' },
                { label: 'Contact Us', path: '/contact' },
              ].map(link => (
                <li key={link.path}>
                  <Link to={link.path} className="text-sm text-gray-400 hover:text-primary-400 transition-colors flex items-center gap-1.5 group">
                    <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 -ml-4 group-hover:ml-0 transition-all" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* For Partners */}
          <div>
            <h3 className="font-bold text-white mb-5">For Partners</h3>
            <ul className="space-y-3">
              {[
                { label: 'Partner with Us', path: '/register' },
                { label: 'Restaurant Dashboard', path: '/restaurant-dashboard' },
                { label: 'Delivery Partner', path: '/register' },
                { label: 'Privacy Policy', path: '/privacy' },
                { label: 'Terms & Conditions', path: '/terms' },
                { label: 'FAQ', path: '/faq' },
              ].map((link, i) => (
                <li key={i}>
                  <Link to={link.path} className="text-sm text-gray-400 hover:text-primary-400 transition-colors flex items-center gap-1.5 group">
                    <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 -ml-4 group-hover:ml-0 transition-all" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & Newsletter */}
          <div>
            <h3 className="font-bold text-white mb-5">Stay Connected</h3>
            <div className="space-y-3 mb-6">
              <a href="mailto:support@foodindia.com" className="flex items-center gap-3 text-sm text-gray-400 hover:text-primary-400 transition-colors">
                <Mail className="w-4 h-4 flex-shrink-0" />
                support@foodindia.com
              </a>
              <a href="tel:+918001234567" className="flex items-center gap-3 text-sm text-gray-400 hover:text-primary-400 transition-colors">
                <Phone className="w-4 h-4 flex-shrink-0" />
                +91 800 123 4567
              </a>
              <span className="flex items-start gap-3 text-sm text-gray-400">
                <MapPin className="w-4 h-4 flex-shrink-0 mt-0.5" />
                Mumbai, Maharashtra, India - 400001
              </span>
            </div>
            <h4 className="font-semibold text-white text-sm mb-2">Newsletter</h4>
            <div className="flex gap-2">
              <input
                type="email"
                placeholder="Your email"
                className="flex-1 px-3 py-2 rounded-lg bg-gray-800 border border-gray-700 text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
              <button className="px-3 py-2 bg-primary-500 hover:bg-primary-600 text-white rounded-lg text-sm transition-colors">
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* App Badges */}
        <div className="border-t border-gray-800 pt-8 mb-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-sm text-gray-500">Download our app for the best experience</p>
            <div className="flex gap-3">
              {['App Store', 'Google Play'].map(store => (
                <a key={store} href="#" className="flex items-center gap-2 bg-gray-800 hover:bg-gray-700 px-4 py-2 rounded-xl transition-colors border border-gray-700">
                  <span className="text-white text-sm font-medium">{store}</span>
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom */}
        <div className="border-t border-gray-800 pt-6 flex flex-col md:flex-row items-center justify-between gap-3">
          <p className="text-sm text-gray-500">© {year} Food India. All rights reserved.</p>
          <div className="flex gap-4 text-xs text-gray-500">
            <Link to="/privacy" className="hover:text-gray-300 transition-colors">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-gray-300 transition-colors">Terms of Service</Link>
            <Link to="/faq" className="hover:text-gray-300 transition-colors">FAQ</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
