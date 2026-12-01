// src/features/restaurant-system/pages/PaymentStatusPage.jsx
import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';

export default function PaymentStatusPage() {
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState('checking');

  useEffect(() => {
    // Paymob appends a 'success' boolean and other transaction details to the URL
    const isSuccess = searchParams.get('success') === 'true';
    const invoiceId = searchParams.get('invoice_id');

    // You can also use invoiceId to fetch the invoice from Supabase 
    // to double-check its status, but the query param is a good first indicator.
    if (isSuccess) {
      setStatus('success');
    } else {
      setStatus('failure');
    }
  }, [searchParams]);

  if (status === 'checking') {
    return <div className="text-white">Verifying your payment...</div>;
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4 text-slate-100">
      <div className="w-full max-w-md rounded-3xl border border-white/10 bg-white/[0.04] p-8 text-center shadow-2xl backdrop-blur">
        {status === 'success' ? (
          <>
            <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/15 text-3xl text-emerald-400">
              ✓
            </div>
            <h1 className="text-2xl font-bold text-white">Payment Successful!</h1>
            <p className="mt-3 text-sm text-slate-400">
              Thank you for dining with us. Your bill has been settled.
            </p>
          </>
        ) : (
          <>
            <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-rose-500/15 text-3xl text-rose-400">
              ✕
            </div>
            <h1 className="text-2xl font-bold text-white">Payment Failed</h1>
            <p className="mt-3 text-sm text-slate-400">
              Unfortunately, your payment could not be processed. Please try again or ask a member of staff for help.
            </p>
          </>
        )}
        <div className="mt-8">
          <Link
            to="/"
            className="inline-block w-full rounded-xl bg-white/5 px-4 py-3 text-sm font-semibold text-slate-200 transition hover:bg-white/10"
          >
            Return to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
