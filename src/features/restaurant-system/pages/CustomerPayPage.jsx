// src/features/restaurant-system/pages/CustomerPayPage.jsx
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { supabase } from '../../../lib/supabase';
import { CURRENCY } from '../lib/constants';
import Spinner from '../components/Spinner';

const currencyFormatter = new Intl.NumberFormat('en', {
  style: 'currency',
  currency: CURRENCY,
  currencyDisplay: 'code',
});

export default function CustomerPayPage() {
  const { restaurantSlug, tableNumber } = useParams();

  const [status, setStatus] = useState('loading'); // loading | ready | error
  const [errorMessage, setErrorMessage] = useState('');
  const [restaurant, setRestaurant] = useState(null);
  const [table, setTable] = useState(null);
  const [invoice, setInvoice] = useState(null);
  
  const [isRedirecting, setIsRedirecting] = useState(false);
  const [payError, setPayError] = useState(null);
  const [justPaid, setJustPaid] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setStatus('loading');
      setErrorMessage('');
      setJustPaid(false);
      setInvoice(null);

      try {
        const parsedTableNumber = Number(tableNumber);
        if (!Number.isInteger(parsedTableNumber) || parsedTableNumber < 1) {
          throw new Error('Invalid table number.');
        }

        // 1. Restaurant by slug
        const { data: restaurantRow, error: restaurantError } = await supabase
          .from('restaurants')
          .select('id, name')
          .eq('slug', restaurantSlug)
          .maybeSingle();
        if (restaurantError) throw restaurantError;
        if (!restaurantRow) throw new Error('Restaurant not found.');

        // 2. Table by (restaurant_id, table_number)
        const { data: tableRow, error: tableError } = await supabase
          .from('tables')
          .select('id, table_number')
          .eq('restaurant_id', restaurantRow.id)
          .eq('table_number', parsedTableNumber)
          .maybeSingle();
        if (tableError) throw tableError;
        if (!tableRow) throw new Error('Invalid table for this restaurant.');

        // 3. Latest unpaid invoice
        const { data: invoiceRow, error: invoiceError } = await supabase
          .from('invoices')
          .select('id, amount, status, created_at')
          .eq('table_id', tableRow.id)
          .eq('status', 'unpaid')
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle();
        if (invoiceError) throw invoiceError;

        if (cancelled) return;
        setRestaurant(restaurantRow);
        setTable(tableRow);
        setInvoice(invoiceRow ?? null);
        setStatus('ready');
      } catch (error) {
        if (!cancelled) {
          setErrorMessage(error.message ?? 'Something went wrong.');
          setStatus('error');
        }
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [restaurantSlug, tableNumber]);

  const handlePay = async () => {
    if (!invoice) return;
    
    setIsRedirecting(true);
    setPayError(null);

    try {
      // Call the Supabase Edge Function
      const { data, error } = await supabase.functions.invoke('create-paymob-payment', {
        body: {
          invoice_id: invoice.id,
          amount: invoice.amount,
        },
      });

      if (error) throw new Error(error.message);
      if (!data?.redirect_url) throw new Error('No redirect URL received from server.');

      // Redirect the customer to Paymob's secure page
      window.location.href = data.redirect_url;

    } catch (error) {
      setPayError(error.message ?? 'Payment failed. Please try again.');
      setIsRedirecting(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-950 px-4 py-12 text-slate-100">
      <div className="pointer-events-none absolute -top-40 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-emerald-500/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 right-0 h-96 w-96 rounded-full bg-indigo-500/10 blur-3xl" />

      <div className="relative w-full max-w-md">
        {status === 'loading' && (
          <div className="flex flex-col items-center gap-4 rounded-3xl border border-white/10 bg-white/[0.03] p-10 backdrop-blur">
            <Spinner />
            <p className="text-sm text-slate-400">Fetching your bill…</p>
          </div>
        )}

        {status === 'error' && (
          <div className="rounded-3xl border border-rose-500/20 bg-rose-500/[0.06] p-8 text-center backdrop-blur">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-rose-500/15 text-2xl">
              ⚠️
            </div>
            <h2 className="text-xl font-semibold text-rose-200">
              {errorMessage}
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              Double-check the link you scanned, or ask a member of staff for
              help.
            </p>
          </div>
        )}

        {status === 'ready' && (justPaid || !invoice) && (
          <div className="rounded-3xl border border-emerald-500/20 bg-emerald-500/[0.06] p-10 text-center backdrop-blur">
            <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/15">
              <svg
                className="h-8 w-8 text-emerald-400"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M20 6 9 17l-5-5" />
              </svg>
            </div>
            <h1 className="text-2xl font-bold text-white">
              {justPaid ? 'Payment successful!' : 'Your table is all clear!'}
            </h1>
            <p className="mt-3 text-sm text-slate-400">
              {justPaid
                ? `Thanks for dining with ${restaurant?.name}. Have a great day!`
                : `No pending bills for Table ${table?.table_number} at ${restaurant?.name}.`}
            </p>
          </div>
        )}

        {status === 'ready' && !justPaid && invoice && (
          <div className="overflow-hidden rounded-3xl border border-white/10 bg-white/[0.04] shadow-2xl backdrop-blur">
            <div className="border-b border-white/10 bg-gradient-to-br from-white/[0.06] to-transparent p-8 text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-emerald-400">
                Pay at Table
              </p>
              <h1 className="mt-3 text-2xl font-bold">{restaurant?.name}</h1>
              <p className="mt-1 text-sm text-slate-400">
                Table {table?.table_number}
              </p>
            </div>

            <div className="p-8">
              <div className="flex items-center justify-between text-sm text-slate-400">
                <span>Amount due</span>
                <span>All items included</span>
              </div>
              <p className="mt-2 text-5xl font-bold tracking-tight text-white">
                {currencyFormatter.format(Number(invoice.amount))}
              </p>

              {payError && (
                <p className="mt-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
                  {payError}
                </p>
              )}

              <button
                type="button"
                onClick={handlePay}
                disabled={isRedirecting}
                className="mt-8 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-400 px-6 py-4 text-base font-semibold text-emerald-950 shadow-lg shadow-emerald-500/20 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isRedirecting && <Spinner size="sm" />}
                {isRedirecting ? 'Redirecting to Payment…' : 'Pay Now'}
              </button>

              <p className="mt-4 text-center text-xs text-slate-500">
                Secure payment powered by Paymob. You will be redirected to complete your payment.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
