// src/features/restaurant-system/RestaurantProtectedRoute.jsx
import { useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useRestaurantAuth } from './context/RestaurantAuthContext';
import Spinner from './components/Spinner';

export default function RestaurantProtectedRoute({ children }) {
  const { session, staff, loading, signOut } = useRestaurantAuth();
  const location = useLocation();
  const [copied, setCopied] = useState(false);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950">
        <Spinner />
      </div>
    );
  }

  if (!session) {
    return (
      <Navigate to="/restaurant/login" replace state={{ from: location }} />
    );
  }

  if (!staff) {
    const handleCopy = async () => {
      try {
        await navigator.clipboard.writeText(session.user.id);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch {
        /* clipboard blocked — user can select manually */
      }
    };

    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4">
        <div className="w-full max-w-md rounded-3xl border border-amber-500/30 bg-amber-500/[0.06] p-8 backdrop-blur">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-amber-500/15 text-2xl">
            ⏳
          </div>
          <h2 className="text-center text-xl font-semibold text-amber-200">
            Account not linked to a restaurant
          </h2>
          <p className="mt-3 text-center text-sm text-slate-400">
            You're signed in, but no restaurant has been assigned to this
            account yet.
          </p>

          {/* Identity block — what the manager needs */}
          <div className="mt-6 rounded-2xl border border-white/10 bg-slate-900/80 p-4">
            <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
              Signed in as
            </p>
            <p className="mt-1 truncate text-sm font-medium text-slate-200">
              {session.user.email}
            </p>

            <p className="mt-4 text-xs font-medium uppercase tracking-wider text-slate-500">
              User ID (send this to your manager)
            </p>
            <div className="mt-1 flex items-center gap-2">
              <code className="flex-1 truncate rounded-lg bg-black/40 px-3 py-2 font-mono text-xs text-emerald-300">
                {session.user.id}
              </code>
              <button
                type="button"
                onClick={handleCopy}
                className="shrink-0 rounded-lg border border-white/10 px-3 py-2 text-xs font-medium text-slate-300 transition hover:bg-white/5"
              >
                {copied ? 'Copied ✓' : 'Copy'}
              </button>
            </div>
          </div>

          <div className="mt-6 flex gap-3">
            <button
              type="button"
              onClick={signOut}
              className="w-full rounded-xl border border-white/10 px-4 py-3 text-sm font-semibold text-slate-300 transition hover:bg-white/5"
            >
              Sign out
            </button>
          </div>
        </div>
      </div>
    );
  }

  return children;
}
