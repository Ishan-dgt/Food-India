// ProtectedRoute.jsx
import React, { useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { getMe } from '../../store/slices/authSlice';
import PageLoader from './PageLoader';

const ProtectedRoute = ({ children, role }) => {
  const dispatch = useDispatch();
  const location = useLocation();
  const { user, isAuthenticated, token, initialized } = useSelector(s => s.auth);

  useEffect(() => {
    if (token && !initialized) {
      dispatch(getMe());
    }
  }, [token, initialized, dispatch]);

  if (!initialized && token) return <PageLoader />;
  if (!isAuthenticated || !user) return <Navigate to="/login" state={{ from: location }} replace />;
  if (role && user.role !== role) {
    const dashboards = {
      admin: '/admin',
      restaurant_owner: '/restaurant-dashboard',
      delivery_partner: '/delivery-dashboard',
      customer: '/dashboard',
    };
    return <Navigate to={dashboards[user.role] || '/'} replace />;
  }
  return children;
};

export default ProtectedRoute;
