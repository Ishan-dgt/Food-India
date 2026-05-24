// ContactPage.jsx
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, Phone, MapPin, Send } from 'lucide-react';
import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';
import toast from 'react-hot-toast';

const ContactPage = () => {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const handleSubmit = (e) => { e.preventDefault(); toast.success('Message sent! We\'ll get back to you soon.'); setForm({ name: '', email: '', subject: '', message: '' }); };

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950">
      <Navbar />
      <div className="pt-20">
        <div className="bg-gradient-to-br from-orange-50 to-white dark:from-gray-900 dark:to-gray-950 py-16 text-center">
          <h1 className="text-4xl font-black text-gray-900 dark:text-white mb-3">Contact <span className="gradient-text">Us</span></h1>
          <p className="text-gray-500 dark:text-gray-400">We'd love to hear from you. Send us a message and we'll respond shortly.</p>
        </div>

        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid md:grid-cols-2 gap-10">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Get in Touch</h2>
              <div className="space-y-5">
                {[
                  { icon: Mail, label: 'Email', value: 'support@foodindia.com', href: 'mailto:support@foodindia.com' },
                  { icon: Phone, label: 'Phone', value: '+91 800 123 4567', href: 'tel:+918001234567' },
                  { icon: MapPin, label: 'Address', value: 'Mumbai, Maharashtra, India 400001', href: null },
                ].map(item => (
                  <div key={item.label} className="flex items-start gap-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-2xl">
                    <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900/30 rounded-xl flex items-center justify-center flex-shrink-0">
                      <item.icon className="w-5 h-5 text-primary-500" />
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900 dark:text-white text-sm">{item.label}</p>
                      {item.href ? <a href={item.href} className="text-primary-500 hover:underline text-sm">{item.value}</a> : <p className="text-gray-500 dark:text-gray-400 text-sm">{item.value}</p>}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-card p-6">
              <form onSubmit={handleSubmit} className="space-y-4">
                {[
                  { key: 'name', label: 'Your Name', type: 'text', placeholder: 'John Doe' },
                  { key: 'email', label: 'Email Address', type: 'email', placeholder: 'john@example.com' },
                  { key: 'subject', label: 'Subject', type: 'text', placeholder: 'How can we help?' },
                ].map(field => (
                  <div key={field.key}>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">{field.label}</label>
                    <input type={field.type} placeholder={field.placeholder} value={form[field.key]} onChange={e => setForm(f => ({ ...f, [field.key]: e.target.value }))} required className="input-field" />
                  </div>
                ))}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Message</label>
                  <textarea rows={4} placeholder="Your message..." value={form.message} onChange={e => setForm(f => ({ ...f, message: e.target.value }))} required className="input-field resize-none" />
                </div>
                <button type="submit" className="w-full btn-primary flex items-center justify-center gap-2">
                  <Send className="w-4 h-4" /> Send Message
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default ContactPage;
