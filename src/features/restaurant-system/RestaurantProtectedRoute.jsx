// src/features/restaurant-system/RestaurantProtectedRoute.jsx
import { Navigate, useLocation } from 'react-router-dom';
import { useRestaurantAuth } from './context/RestaurantAuthContext';
import Spinner from './components/Spinner';

export default function RestaurantProtectedRoute({ children }) {
  const { session, staff, loading } = useRestaurantAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950">
        <Spinner />
      </div>
    );
  }

  if (!session) {
    return (
      <Navigate
        to="/restaurant/login"
        replace
        state={{ from: location }}
      />
    );
  }

  if (!staff) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4">
        <div className="max-w-md rounded-3xl border border-rose-500/30 bg-rose-500/[0.06] p-8 text-center backdrop-blur">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-rose-500/15 text-2xl">
            ⚠️
          </div>
          <h2 className="text-xl font-semibold text-rose-200">
            No restaurant linked to this account
          </h2>
          <p className="mt-2 text-sm text-slate-400">
            Ask your manager to add you to a restaurant's staff.
          </p>
        </div>
      </div>
    );
  }

  return children;
}
