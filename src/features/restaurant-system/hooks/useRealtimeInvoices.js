 // src/features/restaurant-system/hooks/useRealtimeInvoices.js
import { useEffect, useState } from 'react';
import { supabase } from '../../../lib/supabase';

export function useRealtimeInvoices(restaurantId, onInsert, onUpdate) {
  const [isLive, setIsLive] = useState(false);

  useEffect(() => {
    // If there is no restaurant ID, don't try to connect
    if (!restaurantId) {
      setIsLive(false);
      return undefined;
    }

    // Create a unique channel name for this specific restaurant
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
          // Only trigger if the new invoice is unpaid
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
          // Trigger if the invoice was changed from unpaid to paid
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
          // Log the detailed error object
          console.error('[Realtime] Channel Error Details:', err);
        }
      });

    // Cleanup function: This runs when the component unmounts
    // or if restaurantId/onInsert/onUpdate changes. It ensures
    // the WebSocket connection is gracefully closed.
    return () => {
      supabase.removeChannel(channel);
    };
  }, [restaurantId, onInsert, onUpdate]);

  return { isLive };
}
