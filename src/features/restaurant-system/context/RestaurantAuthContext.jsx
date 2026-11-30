// src/features/restaurant-system/context/RestaurantAuthContext.jsx
import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { supabase } from '../../../lib/supabase';

const RestaurantAuthContext = createContext(null);

export function RestaurantAuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [staff, setStaff] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadStaff = useCallback(async (user) => {
    if (!user) {
      setStaff(null);
      return;
    }
    const { data, error } = await supabase
      .from('staff')
      .select('role, restaurant_id, restaurant:restaurants(id, name, slug)')
      .eq('user_id', user.id)
      .maybeSingle();

    if (error) {
      console.error('[restaurant-system] staff lookup failed:', error);
      setStaff(null);
      return;
    }
    setStaff(data);
  }, []);

  useEffect(() => {
    let mounted = true;

    (async () => {
      const { data: { session: s } } = await supabase.auth.getSession();
      if (!mounted) return;
      setSession(s);
      await loadStaff(s?.user);
      if (mounted) setLoading(false);
    })();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (_event, s) => {
        if (!mounted) return;
        setSession(s);
        setLoading(true);
        await loadStaff(s?.user);
        if (mounted) setLoading(false);
      },
    );

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [loadStaff]);

  const signIn = useCallback(async (email, password) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
  }, []);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
  }, []);

  return (
    <RestaurantAuthContext.Provider
      value={{ session, staff, loading, signIn, signOut }}
    >
      {children}
    </RestaurantAuthContext.Provider>
  );
}

export function useRestaurantAuth() {
  const ctx = useContext(RestaurantAuthContext);
  if (!ctx) {
    throw new Error(
      'useRestaurantAuth must be used inside <RestaurantAuthProvider>. ' +
        'Wrap your app root with it (see RestaurantRoutes.jsx).',
    );
  }
  return ctx;
}
