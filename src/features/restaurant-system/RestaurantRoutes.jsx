// src/features/restaurant-system/RestaurantRoutes.jsx
import { useRoutes } from 'react-router-dom';
import CashierDashboard from './pages/CashierDashboard';
import CustomerPayPage from './pages/CustomerPayPage';

/**
 * Route objects for the restaurant system.
 *
 * Use these with `createBrowserRouter` (spread them into your route array),
 * or map them into an existing declarative <Routes> block.
 */
export const restaurantRoutes = [
  { path: '/cashier', element: <CashierDashboard /> },
  { path: '/:restaurantSlug/pay/:tableNumber', element: <CustomerPayPage /> },
];

/**
 * Convenience component for apps that render `<RestaurantRoutes />`
 * inside an existing Router. Mount it last (e.g. via a `*` catch-all
 * route) so your existing routes take precedence.
 */
export default function RestaurantRoutes() {
  return useRoutes(restaurantRoutes);
}
