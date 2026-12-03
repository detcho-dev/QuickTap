 // src/features/restaurant-system/hooks/useRealtimeInvoices.js
import { useEffect, useState } from 'react';
import { supabase } from '../../../lib/supabase';

export function useRealtimeInvoices(restaurantId, onInsert, onUpdate) {
  const [isLive, setIsLive] = useState(false);

  useEffect(() => {
    if (!restaurantId) return undefined;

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
          // Only care about new unpaid bills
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
          // Check if the status changed from unpaid to paid
          if (payload.old.status === 'unpaid' && payload.new.status === 'paid') {
            onUpdate(payload.new);
          }
        }
      )
      .subscribe((status, err) => {
  console.log('Realtime Status:', status); // Logs 'SUBSCRIBED', 'CHANNEL_ERROR', etc.
  
  if (status === 'SUBSCRIBED') {
    setIsLive(true);
  } else if (status === 'CLOSED' || status === 'CHANNEL_ERROR') {
    setIsLive(false);
    // Log the detailed error object
    console.error('[Realtime] Channel Error Details:', err);
  }
});

    // Cleanup: remove the channel when the component unmounts
    return () => {
      supabase.removeChannel(channel);
    };
  }, [restaurantId, onInsert, onUpdate]);

  return { isLive };
}
