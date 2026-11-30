// src/features/restaurant-system/pages/CashierDashboard.jsx
import { useCallback, useEffect, useMemo, useState } from 'react';
import { supabase } from '../../../lib/supabase';
import { CURRENCY } from '../lib/constants';
import { useRestaurantAuth } from '../context/RestaurantAuthContext';
import { useRealtimeInvoices } from '../hooks/useRealtimeInvoices'; // <-- Import Hook
import Spinner from '../components/Spinner';

const currencyFormatter = new Intl.NumberFormat('en', {
  style: 'currency',
  currency: CURRENCY,
  currencyDisplay: 'code',
});

export default function CashierDashboard() {
  const { staff, signOut } = useRestaurantAuth();
  const restaurantId = staff?.restaurant_id;
  const restaurantName = staff?.restaurant?.name ?? 'Restaurant';

  const [tables, setTables] = useState([]);
  const [unpaidByTable, setUnpaidByTable] = useState({}); 
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);

  const [selectedTable, setSelectedTable] = useState(null);
  const [amount, setAmount] = useState('');
  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState(null);

  const [toast, setToast] = useState(null);

  // --- Initial Data Fetch ---
  const loadData = useCallback(async () => {
    if (!restaurantId) return;
    setLoading(true);
    setLoadError(null);

    try {
      const [tablesRes, invoicesRes] = await Promise.all([
        supabase
          .from('tables')
          .select('id, table_number')
          .eq('restaurant_id', restaurantId)
          .order('table_number', { ascending: true }),
        supabase
          .from('invoices')
          .select('table_id, amount, created_at')
          .eq('restaurant_id', restaurantId)
          .eq('status', 'unpaid')
          .order('created_at', { ascending: false }),
      ]);

      if (tablesRes.error) throw tablesRes.error;
      if (invoicesRes.error) throw invoicesRes.error;

      setTables(tablesRes.data ?? []);

      const map = {};
      for (const inv of invoicesRes.data ?? []) {
        if (!(inv.table_id in map)) map[inv.table_id] = Number(inv.amount);
      }
      setUnpaidByTable(map);
    } catch (err) {
      setLoadError(err.message ?? 'Failed to load dashboard.');
    } finally {
      setLoading(false);
    }
  }, [restaurantId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // --- Realtime Event Handlers ---
  const handleRealtimeInsert = useCallback((invoice) => {
    // Add the new amount to the table instantly
    setUnpaidByTable((prev) => ({
      ...prev,
      [invoice.table_id]: Number(invoice.amount),
    }));
    
    // Find the table number for the toast message
    setTables((currentTables) => {
      const table = currentTables.find((t) => t.id === invoice.table_id);
      if (table) {
        setToast(`Realtime: New bill created for Table ${table.table_number}`);
      }
      return currentTables;
    });
  }, []);

  const handleRealtimeUpdate = useCallback((invoice) => {
    // Remove the pending amount since it was paid
    setUnpaidByTable((prev) => {
      const next = { ...prev };
      delete next[invoice.table_id];
      return next;
    });

    // Find the table number for the toast message
    setTables((currentTables) => {
      const table = currentTables.find((t) => t.id === invoice.table_id);
      if (table) {
        setToast(`Realtime: Table ${table.table_number} just paid!`);
      }
      return currentTables;
    });
  }, []);

  // Initialize Realtime Hook
  const { isLive } = useRealtimeInvoices(
    restaurantId,
    handleRealtimeInsert,
    handleRealtimeUpdate
  );

  // --- UI Helpers (Auto-hide Toast) ---
  useEffect(() => {
    if (!toast) return undefined;
    const id = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(id);
  }, [toast]);

  const openModal = (table) => {
    setSelectedTable(table);
    setAmount('');
    setModalError(null);
  };

  const closeModal = () => {
    if (saving) return;
    setSelectedTable(null);
    setAmount('');
    setModalError(null);
  };

  // --- Manual Invoice Creation (Unchanged) ---
  const handleSave = async (e) => {
    e.preventDefault();
    if (!selectedTable || !restaurantId) return;

    const parsed = Number(amount);
    if (!Number.isFinite(parsed) || parsed <= 0) {
      setModalError('Enter an amount greater than 0.');
      return;
    }

    setSaving(true);
    setModalError(null);
    try {
      const { error } = await supabase.from('invoices').insert({
        restaurant_id: restaurantId,
        table_id: selectedTable.id,
        amount: parsed,
        status: 'unpaid',
      });
      if (error) throw error;

      setToast(`Invoice created for Table ${selectedTable.table_number}.`);
      setSelectedTable(null);
      setAmount('');
      
      // Note: We don't necessarily need to call loadData() anymore 
      // because Realtime will catch this insert automatically.
      // However, calling it ensures strict consistency if Realtime disconnects.
      await loadData(); 
    } catch (err) {
      setModalError(err.message ?? 'Failed to create invoice.');
    } finally {
      setSaving(false);
    }
  };

  const openCount = useMemo(
    () => tables.filter((t) => t.id in unpaidByTable).length,
    [tables, unpaidByTable],
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto max-w-6xl px-6 py-10">
        
        <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-400">
              Cashier Dashboard
            </p>
            <div className="mt-1 flex items-center gap-3">
              <h1 className="text-3xl font-bold tracking-tight">
                {restaurantName}
              </h1>
              
              {/* Live Indicator */}
              <div 
                className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-2.5 py-1"
                title={isLive ? 'Connected to Live Updates' : 'Disconnected'}
              >
                <span className="relative flex h-2 w-2">
                  {isLive && (
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75"></span>
                  )}
                  <span className={`relative inline-flex h-2 w-2 rounded-full ${isLive ? 'bg-emerald-500' : 'bg-rose-500'}`}></span>
                </span>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-300">
                  {isLive ? 'Live' : 'Offline'}
                </span>
              </div>

              {/* 👇 NEW: Refresh Button */}
              <button
                type="button"
                onClick={loadData}
                disabled={loading}
                title="Refresh Data"
                className="group flex h-7 w-7 items-center justify-center rounded-full border border-white/10 bg-white/5 text-slate-400 transition hover:bg-white/10 hover:text-white disabled:opacity-50"
              >
                <svg
                  className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : 'transition-transform group-hover:rotate-180'}`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2.5"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                  />
                </svg>
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-slate-300">
              {tables.length} tables
            </span>
            <span className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1.5 text-emerald-300">
              {tables.length - openCount} clear
            </span>
            <span className="rounded-full border border-rose-500/20 bg-rose-500/10 px-3 py-1.5 text-rose-300">
              {openCount} open
            </span>
            <button
              type="button"
              onClick={signOut}
              className="rounded-full border border-white/10 px-3 py-1.5 text-slate-300 transition hover:bg-white/5 hover:text-white"
            >
              Sign out
            </button>
          </div>
        </header><header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-400">
              Cashier Dashboard
            </p>
            <div className="mt-1 flex items-center gap-3">
              <h1 className="text-3xl font-bold tracking-tight">
                {restaurantName}
              </h1>
              
              {/* Live Indicator */}
              <div 
                className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-2.5 py-1"
                title={isLive ? 'Connected to Live Updates' : 'Disconnected'}
              >
                <span className="relative flex h-2 w-2">
                  {isLive && (
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75"></span>
                  )}
                  <span className={`relative inline-flex h-2 w-2 rounded-full ${isLive ? 'bg-emerald-500' : 'bg-rose-500'}`}></span>
                </span>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-300">
                  {isLive ? 'Live' : 'Offline'}
                </span>
              </div>

              {/* 👇 NEW: Refresh Button */}
              <button
                type="button"
                onClick={loadData}
                disabled={loading}
                title="Refresh Data"
                className="group flex h-7 w-7 items-center justify-center rounded-full border border-white/10 bg-white/5 text-slate-400 transition hover:bg-white/10 hover:text-white disabled:opacity-50"
              >
                <svg
                  className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : 'transition-transform group-hover:rotate-180'}`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2.5"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                  />
                </svg>
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-slate-300">
              {tables.length} tables
            </span>
            <span className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1.5 text-emerald-300">
              {tables.length - openCount} clear
            </span>
            <span className="rounded-full border border-rose-500/20 bg-rose-500/10 px-3 py-1.5 text-rose-300">
              {openCount} open
            </span>
            <button
              type="button"
              onClick={signOut}
              className="rounded-full border border-white/10 px-3 py-1.5 text-slate-300 transition hover:bg-white/5 hover:text-white"
            >
              Sign out
            </button>
          </div>
        </header>

        {/* ... (Rest of the Dashboard UI stays exactly the same) ... */}
        {loadError && (
          <div className="mb-6 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-200">
            {loadError}
          </div>
        )}

        {loading ? (
          <div className="flex h-64 items-center justify-center">
            <Spinner />
          </div>
        ) : tables.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-10 text-center text-sm text-slate-400">
            No tables configured for this restaurant yet.
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {tables.map((table) => {
              const unpaid = unpaidByTable[table.id];
              const isOpen = unpaid !== undefined;

              return (
                <button
                  key={table.id}
                  type="button"
                  onClick={() => openModal(table)}
                  className={[
                    'group relative flex flex-col items-start gap-3 rounded-2xl border p-5 text-left transition',
                    'hover:-translate-y-0.5 hover:shadow-lg',
                    'focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400',
                    isOpen
                      ? 'border-rose-500/30 bg-rose-500/[0.06]'
                      : 'border-white/10 bg-white/[0.03]',
                  ].join(' ')}
                >
                  {isOpen && (
                    <span className="absolute right-3 top-3 rounded-full bg-rose-500/20 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-rose-200">
                      {currencyFormatter.format(unpaid)} pending
                    </span>
                  )}

                  <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
                    Table
                  </span>
                  <span className="text-2xl font-bold">{table.table_number}</span>

                  {isOpen ? (
                    <span className="text-sm font-medium text-rose-300">
                      {currencyFormatter.format(unpaid)} unpaid
                    </span>
                  ) : (
                    <span className="text-sm font-medium text-emerald-300">
                      Clear
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full border border-emerald-500/30 bg-emerald-500/15 px-5 py-2.5 text-sm text-emerald-200 backdrop-blur">
          {toast}
        </div>
      )}

      {/* Modal - unchanged from previous version */}
      {selectedTable && (
        <div className="fixed inset-0 z-40 flex items-center justify-center p-4">
          <button
            type="button"
            aria-label="Close dialog"
            onClick={closeModal}
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
          />
          <div className="relative w-full max-w-md rounded-3xl border border-white/10 bg-slate-900 p-6 shadow-2xl">
            <div className="mb-6 flex items-start justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                  New invoice
                </p>
                <h2 className="mt-1 text-2xl font-bold">
                  Table {selectedTable.table_number}
                </h2>
              </div>
              <button
                type="button"
                onClick={closeModal}
                className="rounded-full p-2 text-slate-400 transition hover:bg-white/10 hover:text-white"
                aria-label="Close"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-5">
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-300">
                  Total amount ({CURRENCY})
                </span>
                <input
                  autoFocus
                  type="number"
                  inputMode="decimal"
                  step="0.01"
                  min="0.01"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-lg font-semibold text-white placeholder-slate-500 outline-none transition focus:border-emerald-400/60 focus:ring-2 focus:ring-emerald-400/30"
                />
              </label>

              {modalError && (
                <p className="text-sm text-rose-400">{modalError}</p>
              )}

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="flex-1 rounded-xl border border-white/10 px-4 py-3 text-sm font-semibold text-slate-300 transition hover:bg-white/5 disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-3 text-sm font-semibold text-emerald-950 transition hover:bg-emerald-400 disabled:opacity-60"
                >
                  {saving && <Spinner size="sm" />}
                  {saving ? 'Saving…' : 'Create invoice'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
