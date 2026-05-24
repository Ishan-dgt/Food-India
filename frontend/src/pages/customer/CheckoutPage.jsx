import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { MapPin, CreditCard, Tag, Bike, ChevronRight, Plus, Check, Trash2 } from 'lucide-react';
import { placeOrder } from '../../store/slices/orderSlice';
import { clearCart, selectCartItems, selectCartTotal, selectCartRestaurant } from '../../store/slices/cartSlice';
import Navbar from '../../components/common/Navbar';
import api from '../../api/axios';
import toast from 'react-hot-toast';

const PAYMENT_METHODS = [
  { id: 'upi', label: 'UPI', icon: '📱', desc: 'Pay via UPI app' },
  { id: 'card', label: 'Card', icon: '💳', desc: 'Debit/Credit card' },
  { id: 'wallet', label: 'Wallet', icon: '👛', desc: 'Food India Wallet' },
  { id: 'cod', label: 'Cash on Delivery', icon: '💵', desc: 'Pay at delivery' },
];

const TIPS = [0, 20, 30, 50];

const CheckoutPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const items = useSelector(selectCartItems);
  const subtotal = useSelector(selectCartTotal);
  const restaurant = useSelector(selectCartRestaurant);
  const { user } = useSelector(s => s.auth);
  const { placing } = useSelector(s => s.orders);

  const [selectedAddress, setSelectedAddress] = useState(user?.addresses?.[0] || null);
  const [showAddressForm, setShowAddressForm] = useState(!user?.addresses?.length);
  const [newAddress, setNewAddress] = useState({ label: 'Home', addressLine1: '', city: '', state: '', pincode: '' });
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [couponCode, setCouponCode] = useState('');
  const [couponData, setCouponData] = useState(null);
  const [couponLoading, setCouponLoading] = useState(false);
  const [tip, setTip] = useState(0);
  const [instructions, setInstructions] = useState('');

  const deliveryCharge = subtotal >= 400 ? 0 : 40;
  const taxAmount = Math.round(subtotal * 0.05);
  const discount = couponData?.discount || 0;
  const total = subtotal + deliveryCharge + taxAmount - discount + tip;

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;
    setCouponLoading(true);
    try {
      const { data } = await api.post('/payments/validate-coupon', {
        code: couponCode,
        orderAmount: subtotal,
        restaurantId: restaurant.id,
      });
      setCouponData(data.coupon);
      toast.success(`Coupon applied! You save ₹${data.coupon.discount}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid coupon');
      setCouponData(null);
    } finally {
      setCouponLoading(false);
    }
  };

  const handlePlaceOrder = async () => {
    if (!selectedAddress && !newAddress.addressLine1) {
      toast.error('Please select or add a delivery address');
      return;
    }
    if (!items.length) {
      toast.error('Your cart is empty');
      return;
    }

    const address = selectedAddress || newAddress;
    const orderData = {
      restaurantId: restaurant.id,
      items: items.map(item => ({
        foodId: item._id,
        quantity: item.quantity,
        customizations: item.customizations || [],
      })),
      deliveryAddress: address,
      paymentMethod,
      couponCode: couponData ? couponCode : undefined,
      tip,
      specialInstructions: instructions,
    };

    const result = await dispatch(placeOrder(orderData));
    if (result.payload?.order) {
      dispatch(clearCart());
      navigate(`/orders/${result.payload.order._id}`);
    }
  };

  if (!items.length) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
        <Navbar />
        <div className="pt-28 flex flex-col items-center justify-center text-center px-4">
          <div className="text-6xl mb-4">🛒</div>
          <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">Your cart is empty</h2>
          <p className="text-gray-500 mb-6">Add items to cart before checking out</p>
          <button onClick={() => navigate('/restaurants')} className="btn-primary">Browse Restaurants</button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Navbar />
      <div className="pt-20 pb-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <h1 className="text-2xl font-black text-gray-900 dark:text-white mb-8">Checkout</h1>

          <div className="grid lg:grid-cols-3 gap-6">
            {/* Left Column */}
            <div className="lg:col-span-2 space-y-5">

              {/* Delivery Address */}
              <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-card p-6">
                <h2 className="font-bold text-lg text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-primary-500" /> Delivery Address
                </h2>

                {user?.addresses?.map((addr, i) => (
                  <div
                    key={i}
                    onClick={() => { setSelectedAddress(addr); setShowAddressForm(false); }}
                    className={`flex items-start gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all mb-3 ${
                      selectedAddress === addr
                        ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                        : 'border-gray-200 dark:border-gray-600 hover:border-gray-300'
                    }`}
                  >
                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 mt-0.5 ${
                      selectedAddress === addr ? 'border-primary-500 bg-primary-500' : 'border-gray-300'
                    }`}>
                      {selectedAddress === addr && <Check className="w-3 h-3 text-white" />}
                    </div>
                    <div>
                      <p className="font-semibold text-sm text-gray-900 dark:text-white">{addr.label}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                        {addr.addressLine1}, {addr.city}, {addr.state} - {addr.pincode}
                      </p>
                    </div>
                  </div>
                ))}

                {showAddressForm ? (
                  <div className="border-2 border-primary-200 dark:border-primary-800 rounded-xl p-4 space-y-3">
                    <select
                      value={newAddress.label}
                      onChange={e => setNewAddress(a => ({ ...a, label: e.target.value }))}
                      className="input-field text-sm"
                    >
                      {['Home', 'Work', 'Other'].map(l => <option key={l}>{l}</option>)}
                    </select>
                    <input
                      placeholder="Address line 1 *"
                      value={newAddress.addressLine1}
                      onChange={e => setNewAddress(a => ({ ...a, addressLine1: e.target.value }))}
                      className="input-field text-sm"
                    />
                    <div className="grid grid-cols-2 gap-3">
                      <input
                        placeholder="City *"
                        value={newAddress.city}
                        onChange={e => setNewAddress(a => ({ ...a, city: e.target.value }))}
                        className="input-field text-sm"
                      />
                      <input
                        placeholder="State *"
                        value={newAddress.state}
                        onChange={e => setNewAddress(a => ({ ...a, state: e.target.value }))}
                        className="input-field text-sm"
                      />
                    </div>
                    <input
                      placeholder="Pincode *"
                      value={newAddress.pincode}
                      onChange={e => setNewAddress(a => ({ ...a, pincode: e.target.value }))}
                      maxLength={6}
                      className="input-field text-sm"
                    />
                    <button
                      onClick={() => { setSelectedAddress(newAddress); setShowAddressForm(false); }}
                      disabled={!newAddress.addressLine1 || !newAddress.city || !newAddress.pincode}
                      className="btn-primary text-sm py-2 disabled:opacity-50"
                    >
                      Use This Address
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => { setShowAddressForm(true); setSelectedAddress(null); }}
                    className="flex items-center gap-2 text-sm text-primary-500 font-semibold mt-2 hover:text-primary-600 transition-colors"
                  >
                    <Plus className="w-4 h-4" /> Add New Address
                  </button>
                )}
              </div>

              {/* Payment Method */}
              <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-card p-6">
                <h2 className="font-bold text-lg text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-primary-500" /> Payment Method
                </h2>
                <div className="grid grid-cols-2 gap-3">
                  {PAYMENT_METHODS.map(method => (
                    <button
                      key={method.id}
                      onClick={() => setPaymentMethod(method.id)}
                      className={`flex items-center gap-3 p-4 rounded-xl border-2 text-left transition-all ${
                        paymentMethod === method.id
                          ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                          : 'border-gray-200 dark:border-gray-600 hover:border-gray-300'
                      }`}
                    >
                      <span className="text-xl">{method.icon}</span>
                      <div>
                        <p className="text-sm font-semibold text-gray-900 dark:text-white">{method.label}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">{method.desc}</p>
                      </div>
                      {paymentMethod === method.id && (
                        <Check className="w-4 h-4 text-primary-500 ml-auto flex-shrink-0" />
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* Coupon */}
              <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-card p-6">
                <h2 className="font-bold text-lg text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                  <Tag className="w-5 h-5 text-primary-500" /> Apply Coupon
                </h2>
                {couponData ? (
                  <div className="flex items-center justify-between p-4 bg-green-50 dark:bg-green-900/20 rounded-xl border border-green-200 dark:border-green-800">
                    <div>
                      <p className="font-semibold text-green-700 dark:text-green-400">{couponData.code}</p>
                      <p className="text-xs text-green-600 dark:text-green-500 mt-0.5">You save ₹{couponData.discount}</p>
                    </div>
                    <button onClick={() => { setCouponData(null); setCouponCode(''); }} className="text-red-500 hover:text-red-600">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <div className="flex gap-3">
                    <input
                      type="text"
                      placeholder="Enter coupon code"
                      value={couponCode}
                      onChange={e => setCouponCode(e.target.value.toUpperCase())}
                      className="input-field flex-1 text-sm uppercase"
                    />
                    <button
                      onClick={handleApplyCoupon}
                      disabled={couponLoading || !couponCode}
                      className="btn-primary text-sm px-5 disabled:opacity-50"
                    >
                      {couponLoading ? '...' : 'Apply'}
                    </button>
                  </div>
                )}
              </div>

              {/* Tip */}
              <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-card p-6">
                <h2 className="font-bold text-lg text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                  <Bike className="w-5 h-5 text-primary-500" /> Tip Your Delivery Partner
                </h2>
                <div className="flex gap-3">
                  {TIPS.map(t => (
                    <button
                      key={t}
                      onClick={() => setTip(t)}
                      className={`flex-1 py-2.5 rounded-xl border-2 text-sm font-semibold transition-all ${
                        tip === t
                          ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20 text-primary-600'
                          : 'border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-300'
                      }`}
                    >
                      {t === 0 ? 'None' : `₹${t}`}
                    </button>
                  ))}
                </div>
              </div>

              {/* Special Instructions */}
              <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-card p-6">
                <h2 className="font-bold text-lg text-gray-900 dark:text-white mb-4">Special Instructions</h2>
                <textarea
                  rows={3}
                  placeholder="Any special requests? (e.g., extra spicy, no onions...)"
                  value={instructions}
                  onChange={e => setInstructions(e.target.value)}
                  className="input-field resize-none text-sm"
                />
              </div>
            </div>

            {/* Right Column - Order Summary */}
            <div className="lg:col-span-1">
              <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-card p-6 sticky top-24">
                <h2 className="font-bold text-lg text-gray-900 dark:text-white mb-4">Order Summary</h2>

                {/* Restaurant */}
                <div className="flex items-center gap-2 mb-4 pb-4 border-b border-gray-100 dark:border-gray-700">
                  <span className="text-xl">🍽️</span>
                  <span className="font-medium text-sm text-gray-700 dark:text-gray-300">{restaurant.name}</span>
                </div>

                {/* Items */}
                <div className="space-y-2 mb-4 pb-4 border-b border-gray-100 dark:border-gray-700">
                  {items.map((item, i) => (
                    <div key={i} className="flex justify-between text-sm">
                      <span className="text-gray-600 dark:text-gray-400">
                        {item.name} × {item.quantity}
                      </span>
                      <span className="font-medium text-gray-900 dark:text-white">
                        ₹{item.price * item.quantity}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Pricing Breakdown */}
                <div className="space-y-2.5 mb-4 pb-4 border-b border-gray-100 dark:border-gray-700 text-sm">
                  <div className="flex justify-between text-gray-600 dark:text-gray-400">
                    <span>Subtotal</span>
                    <span>₹{subtotal}</span>
                  </div>
                  <div className="flex justify-between text-gray-600 dark:text-gray-400">
                    <span>Delivery Charge</span>
                    <span className={deliveryCharge === 0 ? 'text-green-500 font-medium' : ''}>
                      {deliveryCharge === 0 ? 'FREE' : `₹${deliveryCharge}`}
                    </span>
                  </div>
                  <div className="flex justify-between text-gray-600 dark:text-gray-400">
                    <span>Tax (5% GST)</span>
                    <span>₹{taxAmount}</span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-green-600 dark:text-green-400">
                      <span>Coupon Discount</span>
                      <span>-₹{discount}</span>
                    </div>
                  )}
                  {tip > 0 && (
                    <div className="flex justify-between text-gray-600 dark:text-gray-400">
                      <span>Delivery Tip</span>
                      <span>₹{tip}</span>
                    </div>
                  )}
                </div>

                <div className="flex justify-between font-bold text-lg text-gray-900 dark:text-white mb-6">
                  <span>Total</span>
                  <span className="text-primary-500">₹{Math.round(total)}</span>
                </div>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handlePlaceOrder}
                  disabled={placing}
                  className="w-full btn-primary py-4 text-base flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {placing ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>Place Order · ₹{Math.round(total)} <ChevronRight className="w-5 h-5" /></>
                  )}
                </motion.button>

                <p className="text-xs text-gray-400 text-center mt-3">
                  By placing your order you agree to our Terms & Conditions
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;
