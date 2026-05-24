import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import {
  Package, Clock, MapPin, Phone, Star, CheckCircle,
  Circle, ChefHat, Bike, Home, X, ArrowLeft
} from 'lucide-react';
import { fetchOrderById, cancelOrder, updateCurrentOrder } from '../../store/slices/orderSlice';
import Navbar from '../../components/common/Navbar';
import io from 'socket.io-client';
import toast from 'react-hot-toast';

const STATUS_STEPS = [
  { key: 'pending', label: 'Order Placed', icon: Package, desc: 'Your order has been placed' },
  { key: 'confirmed', label: 'Confirmed', icon: CheckCircle, desc: 'Restaurant confirmed your order' },
  { key: 'preparing', label: 'Preparing', icon: ChefHat, desc: 'Chef is preparing your food' },
  { key: 'out_for_delivery', label: 'On the Way', icon: Bike, desc: 'Rider is heading to you' },
  { key: 'delivered', label: 'Delivered', icon: Home, desc: 'Enjoy your meal!' },
];

const getStatusIndex = (status) => {
  const map = { pending: 0, confirmed: 1, preparing: 2, ready_for_pickup: 2, picked_up: 3, out_for_delivery: 3, delivered: 4 };
  return map[status] ?? 0;
};

const OrderDetailPage = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { current: order, loading } = useSelector(s => s.orders);
  const { token } = useSelector(s => s.auth);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [rating, setRating] = useState({ food: 0, delivery: 0, review: '' });
  const [showRateModal, setShowRateModal] = useState(false);

  useEffect(() => {
    if (id) dispatch(fetchOrderById(id));
  }, [id, dispatch]);

  // Socket.io for live updates
  useEffect(() => {
    if (!id || !token) return;
    const socket = io('/', { auth: { token } });
    socket.emit('track_order', id);
    socket.on('order_status_update', ({ status }) => {
      dispatch(updateCurrentOrder({ status }));
      toast.success(`Order status: ${status.replace(/_/g, ' ')}`);
    });
    return () => { socket.emit('stop_tracking', id); socket.disconnect(); };
  }, [id, token, dispatch]);

  const handleCancel = () => {
    if (!cancelReason) { toast.error('Please provide a cancellation reason'); return; }
    dispatch(cancelOrder({ id, reason: cancelReason }));
    setShowCancelModal(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
        <Navbar />
        <div className="pt-28 max-w-3xl mx-auto px-4 space-y-4">
          {[...Array(4)].map((_, i) => <div key={i} className="h-32 shimmer rounded-2xl" />)}
        </div>
      </div>
    );
  }

  if (!order) return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Navbar />
      <div className="pt-28 text-center">
        <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Order not found</h2>
        <button onClick={() => navigate('/orders')} className="btn-primary mt-4">Back to Orders</button>
      </div>
    </div>
  );

  const currentStepIdx = getStatusIndex(order.status);
  const isCancelled = order.status === 'cancelled';
  const isDelivered = order.status === 'delivered';
  const canCancel = ['pending', 'confirmed'].includes(order.status);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Navbar />
      <div className="pt-20 pb-16">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
          {/* Header */}
          <div className="flex items-center gap-3 mb-6">
            <button onClick={() => navigate('/orders')} className="p-2 rounded-xl bg-white dark:bg-gray-800 shadow-card hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
              <ArrowLeft className="w-5 h-5 text-gray-600 dark:text-gray-300" />
            </button>
            <div>
              <h1 className="text-xl font-black text-gray-900 dark:text-white">Order #{order.orderId}</h1>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {new Date(order.createdAt).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
            <span className={`ml-auto text-xs font-medium px-3 py-1.5 rounded-xl capitalize ${
              isCancelled ? 'status-cancelled' : isDelivered ? 'status-delivered' : 'status-preparing'
            }`}>
              {order.status?.replace(/_/g, ' ')}
            </span>
          </div>

          {/* Live Tracking Progress */}
          {!isCancelled && (
            <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-card p-6 mb-5">
              <div className="flex items-center justify-between mb-2">
                <h2 className="font-bold text-gray-900 dark:text-white">Live Tracking</h2>
                {!isDelivered && (
                  <div className="flex items-center gap-1.5 text-sm text-green-500">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                    Live
                  </div>
                )}
              </div>

              {order.estimatedDeliveryTime && !isDelivered && (
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-5">
                  <Clock className="w-4 h-4 inline mr-1" />
                  Estimated delivery: <strong className="text-gray-800 dark:text-gray-200">
                    {new Date(order.estimatedDeliveryTime).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                  </strong>
                </p>
              )}

              {/* Step Progress */}
              <div className="relative">
                <div className="absolute left-5 top-5 bottom-5 w-0.5 bg-gray-200 dark:bg-gray-700" />
                <div
                  className="absolute left-5 top-5 w-0.5 bg-primary-500 transition-all duration-700"
                  style={{ height: `${(currentStepIdx / (STATUS_STEPS.length - 1)) * 100}%` }}
                />
                <div className="space-y-6">
                  {STATUS_STEPS.map((step, idx) => {
                    const isCompleted = idx < currentStepIdx;
                    const isActive = idx === currentStepIdx;
                    return (
                      <div key={step.key} className="flex items-start gap-4 relative">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 z-10 transition-all duration-500 ${
                          isCompleted
                            ? 'bg-primary-500 text-white'
                            : isActive
                              ? 'bg-primary-100 dark:bg-primary-900/30 border-2 border-primary-500 text-primary-500'
                              : 'bg-gray-100 dark:bg-gray-800 text-gray-400'
                        }`}>
                          <step.icon className="w-5 h-5" />
                        </div>
                        <div className="pt-1.5">
                          <p className={`font-semibold text-sm ${
                            isActive ? 'text-primary-600 dark:text-primary-400' :
                            isCompleted ? 'text-gray-900 dark:text-white' : 'text-gray-400 dark:text-gray-600'
                          }`}>{step.label}</p>
                          {(isActive || isCompleted) && (
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{step.desc}</p>
                          )}
                        </div>
                        {isActive && !isDelivered && (
                          <motion.div
                            animate={{ scale: [1, 1.3, 1] }}
                            transition={{ duration: 1.5, repeat: Infinity }}
                            className="absolute left-2.5 top-2.5 w-5 h-5 bg-primary-300 rounded-full opacity-50"
                          />
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Cancelled banner */}
          {isCancelled && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-2xl p-5 mb-5">
              <div className="flex items-center gap-3">
                <X className="w-6 h-6 text-red-500 flex-shrink-0" />
                <div>
                  <p className="font-semibold text-red-700 dark:text-red-400">Order Cancelled</p>
                  {order.cancellation?.reason && (
                    <p className="text-sm text-red-600 dark:text-red-500 mt-0.5">Reason: {order.cancellation.reason}</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Restaurant & Delivery Info */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-card p-6 mb-5">
            <h2 className="font-bold text-gray-900 dark:text-white mb-4">Order Details</h2>
            <div className="flex items-center gap-3 mb-4 pb-4 border-b border-gray-100 dark:border-gray-700">
              <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900/30 rounded-xl flex items-center justify-center text-xl">🍽️</div>
              <div>
                <p className="font-semibold text-gray-900 dark:text-white">{order.restaurant?.name}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">{order.restaurant?.address?.city}</p>
              </div>
              {order.restaurant?.contact?.phone && (
                <a href={`tel:${order.restaurant.contact.phone}`} className="ml-auto p-2 bg-green-50 dark:bg-green-900/20 rounded-xl text-green-600">
                  <Phone className="w-4 h-4" />
                </a>
              )}
            </div>

            <div className="space-y-2 mb-4 pb-4 border-b border-gray-100 dark:border-gray-700">
              {order.items?.map((item, i) => (
                <div key={i} className="flex justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-400">{item.name} × {item.quantity}</span>
                  <span className="font-medium text-gray-900 dark:text-white">₹{item.totalPrice}</span>
                </div>
              ))}
            </div>

            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-gray-600 dark:text-gray-400">
                <span>Subtotal</span><span>₹{order.pricing?.subtotal}</span>
              </div>
              <div className="flex justify-between text-gray-600 dark:text-gray-400">
                <span>Delivery</span>
                <span>{order.pricing?.deliveryCharge === 0 ? <span className="text-green-500">FREE</span> : `₹${order.pricing?.deliveryCharge}`}</span>
              </div>
              <div className="flex justify-between text-gray-600 dark:text-gray-400">
                <span>Tax</span><span>₹{order.pricing?.taxAmount}</span>
              </div>
              {order.pricing?.discount > 0 && (
                <div className="flex justify-between text-green-600 dark:text-green-400">
                  <span>Discount</span><span>-₹{order.pricing?.discount}</span>
                </div>
              )}
              {order.pricing?.tip > 0 && (
                <div className="flex justify-between text-gray-600 dark:text-gray-400">
                  <span>Delivery Tip</span><span>₹{order.pricing?.tip}</span>
                </div>
              )}
              <div className="flex justify-between font-bold text-base text-gray-900 dark:text-white pt-2 border-t border-gray-100 dark:border-gray-700">
                <span>Total</span><span className="text-primary-500">₹{order.pricing?.total}</span>
              </div>
              <div className="flex justify-between text-sm text-gray-500 dark:text-gray-400">
                <span>Payment</span>
                <span className="capitalize font-medium">{order.payment?.method?.replace(/_/g, ' ')} • {order.payment?.status}</span>
              </div>
            </div>
          </div>

          {/* Delivery Address */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-card p-6 mb-5">
            <h2 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
              <MapPin className="w-5 h-5 text-primary-500" /> Delivery Address
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {order.deliveryAddress?.addressLine1}, {order.deliveryAddress?.city}, {order.deliveryAddress?.state} - {order.deliveryAddress?.pincode}
            </p>
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            {canCancel && (
              <button
                onClick={() => setShowCancelModal(true)}
                className="flex-1 py-3 border-2 border-red-300 text-red-600 rounded-xl font-semibold hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
              >
                Cancel Order
              </button>
            )}
            {isDelivered && !order.rating?.food && (
              <button
                onClick={() => setShowRateModal(true)}
                className="flex-1 btn-primary flex items-center justify-center gap-2"
              >
                <Star className="w-4 h-4" /> Rate Order
              </button>
            )}
            <button onClick={() => navigate('/restaurants')} className={`${canCancel || (isDelivered && !order.rating?.food) ? 'flex-1' : 'w-full'} py-3 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-xl font-semibold hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors`}>
              Order Again
            </button>
          </div>
        </div>
      </div>

      {/* Cancel Modal */}
      {showCancelModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center px-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white dark:bg-gray-900 rounded-2xl p-6 w-full max-w-md"
          >
            <h3 className="font-bold text-xl text-gray-900 dark:text-white mb-4">Cancel Order?</h3>
            <select
              value={cancelReason}
              onChange={e => setCancelReason(e.target.value)}
              className="input-field mb-4"
            >
              <option value="">Select a reason</option>
              {['Changed my mind', 'Ordered by mistake', 'Delivery time too long', 'Found better deal', 'Other'].map(r => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
            <div className="flex gap-3">
              <button onClick={() => setShowCancelModal(false)} className="flex-1 py-3 border border-gray-200 dark:border-gray-600 rounded-xl font-semibold text-gray-600 dark:text-gray-300">
                Keep Order
              </button>
              <button onClick={handleCancel} className="flex-1 py-3 bg-red-500 hover:bg-red-600 text-white rounded-xl font-semibold transition-colors">
                Cancel Order
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default OrderDetailPage;
