// src/features/restaurant-system/pages/CashierDashboard.jsx
import { useCallback, useEffect, useMemo, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { CURRENCY, MOCK_RESTAURANT_ID, TABLE_COUNT } from '../lib/constants';
import Spinner from '../components/Spinner';

const currencyFormatter = new Intl.NumberFormat(undefined, {
  style: 'currency',
  currency: CURRENCY,
});

export default function CashierDashboard() {
  const [restaurantName, setRestaurantName] = useState('My Restaurant');
  const [tables, setTables] = useState([]);
  const [unpaidByTable, setUnpaidByTable] = useState({}); // tableId -> amount
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);

  const [selectedTable, setSelectedTable] = useState(null);
  const [amount, setAmount] = useState('');
  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState(null);

  const [toast, setToast] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setLoadError(null);

    try {
      // 0. Restaurant name (cosmetic)
      const { data: restaurant, error: restaurantError } = await supabase
        .from('restaurants')
        .select('name')
        .eq('id', MOCK_RESTAURANT_ID)
        .maybeSingle();
      if (restaurantError) throw restaurantError;
      setRestaurantName(restaurant?.name ?? 'My Restaurant');

      // 1. Ensure tables 1..TABLE_COUNT exist
      const { data: existingTables, error: tablesError } = await supabase
        .from('tables')
        .select('id, table_number')
        .eq('restaurant_id', MOCK_RESTAURANT_ID)
        .order('table_number', { ascending: true });
      if (tablesError) throw tablesError;

      let allTables = existingTables ?? [];
      const existingNumbers = new Set(allTables.map((t) => t.table_number));
      const missingTables = [];
      for (let n = 1; n <= TABLE_COUNT; n += 1) {
        if (!existingNumbers.has(n)) {
          missingTables.push({
            restaurant_id: MOCK_RESTAURANT_ID,
            table_number: n,
          });
        }
      }
      if (missingTables.length > 0) {
        const { data: inserted, error: insertError } = await supabase
          .from('tables')
          .insert(missingTables)
          .select('id, table_number');
        if (insertError) throw insertError;
        allTables = [...allTables, ...(inserted ?? [])].sort(
          (a, b) => a.table_number - b.table_number,
        );
      }
      setTables(allTables);

      // 2. Latest unpaid invoice per table
      const { data: unpaidInvoices, error: invoicesError } = await supabase
        .from('invoices')
        .select('table_id, amount, created_at')
        .eq('restaurant_id', MOCK_RESTAURANT_ID)
        .eq('status', 'unpaid')
        .order('created_at', { ascending: false });
      if (invoicesError) throw invoicesError;

      const unpaidMap = {};
      for (const invoice of unpaidInvoices ?? []) {
        if (!(invoice.table_id in unpaidMap)) {
          unpaidMap[invoice.table_id] = Number(invoice.amount);
        }
      }
      setUnpaidByTable(unpaidMap);
    } catch (error) {
      setLoadError(error.message ?? 'Failed to load the dashboard.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Auto-hide toast
  useEffect(() => {
    if (!toast) return undefined;
    const id = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(id);
  }, [toast]);

  const openTableModal = (table) => {
    setSelectedTable(table);
    setAmount('');
    setModalError(null);
  };

  const closeTableModal = () => {
    if (saving) return;
    setSelectedTable(null);
    setAmount('');
    setModalError(null);
  };

  const handleSaveInvoice = async (event) => {
    event.preventDefault();
    if (!selectedTable) return;

    const parsedAmount = Number(amount);
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setModalError('Enter an amount greater than 0.');
      return;
    }

    setSaving(true);
    setModalError(null);

    try {
      const { error } = await supabase.from('invoices').insert({
        restaurant_id: MOCK_RESTAURANT_ID,
        table_id: selectedTable.id,
        amount: parsedAmount,
        status: 'unpaid',
      });
      if (error) throw error;

      setToast(`Invoice created for Table ${selectedTable.table_number}.`);
      setSelectedTable(null);
      setAmount('');
      await loadData();
    } catch (error) {
      setModalError(error.message ?? 'Failed to create the invoice.');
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
        {/* Header */}
        <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-400">
              Cashier Dashboard
            </p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight">
              {restaurantName}
            </h1>
          </div>
          <div className="flex flex-wrap gap-2 text-sm">
            <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-slate-300">
              {tables.length} tables
            </span>
            <span className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1.5 text-emerald-300">
              {tables.length - openCount} clear
            </span>
            <span className="rounded-full border border-amber-500/20 bg-amber-500/10 px-3 py-1.5 text-amber-300">
              {openCount} open
            </span>
          </div>
        </header>

        {loadError && (
          <div className="mb-6 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-200">
            {loadError}
          </div>
        )}

        {/* Grid */}
        {loading ? (
          <div className="flex h-64 items-center justify-center">
            <Spinner />
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {tables.map((table) => {
              const unpaidAmount = unpaidByTable[table.id];
              const isOpen = unpaidAmount !== undefined;

              return (
                <button
                  key={table.id}
                  type="button"
                  onClick={() => openTableModal(table)}
                  className={[
                    'group relative flex flex-col items-start gap-3 rounded-2xl border p-5 text-left transition',
                    'hover:-translate-y-0.5 hover:shadow-lg',
                    'focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400',
                    isOpen
                      ? 'border-amber-500/30 bg-amber-500/5'
                      : 'border-white/10 bg-white/[0.03]',
                  ].join(' ')}
                >
                  <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
                    Table
                  </span>
                  <span className="text-2xl font-bold">{table.table_number}</span>
                  {isOpen ? (
                    <span className="text-sm font-medium text-amber-300">
                      {currencyFormatter.format(unpaidAmount)} due
                    </span>
                  ) : (
                    <span className="text-sm font-medium text-emerald-300">
                      Clear
                    </span>
                  )}
                  <span
                    className={[
                      'absolute right-3 top-3 h-2 w-2 rounded-full',
                      isOpen ? 'bg-amber-400' : 'bg-emerald-400',
                    ].join(' ')}
                  />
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

      {/* Modal */}
      {selectedTable && (
        <div className="fixed inset-0 z-40 flex items-center justify-center p-4">
          <button
            type="button"
            aria-label="Close dialog"
            onClick={closeTableModal}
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
                onClick={closeTableModal}
                className="rounded-full p-2 text-slate-400 transition hover:bg-white/10 hover:text-white"
                aria-label="Close"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveInvoice} className="space-y-5">
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-300">
                  Total amount ({CURRENCY})
                </span>
                <input
                  // eslint-disable-next-line jsx-a11y/no-autofocus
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
                  onClick={closeTableModal}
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
