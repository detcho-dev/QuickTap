// src/features/restaurant-system/pages/CashierDashboard.jsx
import { useCallback, useEffect, useMemo, useState } from 'react';
import { supabase } from '../../../lib/supabase';
import { CURRENCY } from '../lib/constants';
import { useRestaurantAuth } from '../context/RestaurantAuthContext';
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
  const [unpaidByTable, setUnpaidByTable] = useState({}); // tableId -> amount
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);

  const [selectedTable, setSelectedTable] = useState(null);
  const [amount, setAmount] = useState('');
  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState(null);

  const [toast, setToast] = useState(null);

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

      // latest unpaid invoice per table wins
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

      {/* Modal */}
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
