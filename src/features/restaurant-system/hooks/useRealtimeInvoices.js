// src/features/restaurant-system/hooks/useRealtimeInvoices.js
import { useEffect, useState } from 'react';
import { supabase } from '../../../lib/supabase'; // <-- Updated to your global path

export function useRealtimeInvoices(restaurantId, onInsert, onUpdate) {
  const [isLive, setIsLive] = useState(false);

  useEffect(() => {
    if (!restaurantId) {
      setIsLive(false);
      return undefined;
    }

    // Create a unique channel name for this restaurant
    const channel = supabase
      .channel(`realtime-invoices-${restaurantId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'invoices',
          filter: `restaurant_id=eq.${restaurantId}`,
        },
        (payload) => {
          if (payload.new.status === 'unpaid') {
            onInsert(payload.new);
          }
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'invoices',
          filter: `restaurant_id=eq.${restaurantId}`,
        },
        (payload) => {
          if (payload.old.status === 'unpaid' && payload.new.status === 'paid') {
            onUpdate(payload.new);
          }
        }
      )
      .subscribe((status, err) => {
        console.log('Realtime Status:', status);

        if (status === 'SUBSCRIBED') {
          setIsLive(true);
        } else if (status === 'CLOSED' || status === 'CHANNEL_ERROR') {
          setIsLive(false);
          console.error('[Realtime] Channel Error Details:', err);
        }
      });

    // Cleanup function
    return () => {
      // Unsubscribe prevents memory leaks and duplicate connections
      channel.unsubscribe().then(() => {
        supabase.removeChannel(channel);
      });
    };
  }, [restaurantId, onInsert, onUpdate]);

  return { isLive };
}
