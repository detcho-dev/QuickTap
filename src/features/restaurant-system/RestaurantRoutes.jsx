// src/features/restaurant-system/RestaurantRoutes.jsx
import { useRoutes } from 'react-router-dom';
import RestaurantLogin from './pages/RestaurantLogin';
import CashierDashboard from './pages/CashierDashboard';
import CustomerPayPage from './pages/CustomerPayPage';
import RestaurantProtectedRoute from './RestaurantProtectedRoute';
import PaymentStatusPage from './pages/PaymentStatusPage';

export const restaurantRoutes = [
  { path: '/restaurant/login', element: <RestaurantLogin /> },
  {
    path: '/cashier',
    element: (
      <RestaurantProtectedRoute>
        <CashierDashboard />
      </RestaurantProtectedRoute>
    ),
  },
  { path: '/:restaurantSlug/pay/:tableNumber', element: <CustomerPayPage /> },
  { path: '/payment-status', element: <PaymentStatusPage /> },
];

export function RestaurantRoutesBlock() {
  return useRoutes(restaurantRoutes);
}
