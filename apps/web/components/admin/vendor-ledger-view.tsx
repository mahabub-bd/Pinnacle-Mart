'use client';

import { useCallback, useEffect, useState } from 'react';
import { adminFetch } from '@/lib/admin-client';
import { formatDate, formatTaka } from '@/lib/format';
import { Alert } from '../icons';
import { EmptyState } from './empty-state';
import { AdminPagination, type PageData } from './pagination';
import { TableSkeleton } from './table-skeleton';

type VendorOption = { id: string; name: string; active: boolean };
type VendorLedger = {
  vendor: VendorOption & {
    contactName: string | null;
    email: string | null;
    phone: string | null;
  };
  rows: {
    id: string;
    date: string;
    category: string;
    description: string;
    amountMinor: number;
    currency: string;
    sourceAmountMinor: number;
    usdToBdtRate: number;
    paymentAccount: string;
    runningTotalMinor: number;
  }[];
  totalMinor: number;
  pagination: Pick<PageData<unknown>, 'total' | 'page' | 'pageCount'>;
};

export function VendorLedgerView({ initialVendorId }: { initialVendorId?: string }) {
  const [vendors, setVendors] = useState<VendorOption[] | null>(null);
  const [vendorId, setVendorId] = useState(initialVendorId ?? '');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [page, setPage] = useState(1);
  const [ledger, setLedger] = useState<VendorLedger | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    adminFetch<VendorOption[]>('vendors/options')
      .then(setVendors)
      .catch((caught) => {
        setError(caught instanceof Error ? caught.message : 'Could not load vendors.');
        setVendors([]);
      });
  }, []);

  useEffect(() => {
    if (initialVendorId) setVendorId(initialVendorId);
  }, [initialVendorId]);

  useEffect(() => {
    if (!vendorId && vendors?.length) {
      setVendorId(vendors.find((vendor) => vendor.active)?.id ?? vendors[0].id);
    }
  }, [vendorId, vendors]);

  const load = useCallback(async () => {
    if (!vendorId) {
      setLedger(null);
      return;
    }
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page) });
      if (from) params.set('from', from);
      if (to) params.set('to', to);
      setLedger(await adminFetch<VendorLedger>(`ledger/vendor/${vendorId}?${params.toString()}`));
      setError('');
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not load this vendor ledger.');
    } finally {
      setLoading(false);
    }
  }, [vendorId, from, to, page]);

  useEffect(() => {
    setPage(1);
  }, [vendorId, from, to]);

  useEffect(() => { void load(); }, [load]);

  return (
    <section>
      <div className="mb-5 grid gap-3 sm:grid-cols-[minmax(12rem,1fr)_repeat(2,minmax(9rem,auto))_auto] sm:items-end">
        <label className="field">
          <span className="field__label">Vendor</span>
          <select
            className="select"
            value={vendorId}
            disabled={!vendors?.length}
            onChange={(event) => setVendorId(event.target.value)}
          >
            {!vendors ? <option value="">Loading vendors…</option> : null}
            {vendors?.length === 0 ? <option value="">No vendors available</option> : null}
            {vendors?.map((vendor) => (
              <option key={vendor.id} value={vendor.id}>
                {vendor.name}{vendor.active ? '' : ' (inactive)'}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span className="field__label">From</span>
          <input className="input h-9 min-h-0" type="date" value={from} onChange={(event) => setFrom(event.target.value)} />
        </label>
        <label className="field">
          <span className="field__label">To</span>
          <input className="input h-9 min-h-0" type="date" value={to} onChange={(event) => setTo(event.target.value)} />
        </label>
        {from || to ? (
          <button type="button" className="btn btn--quiet btn--sm" onClick={() => { setFrom(''); setTo(''); }}>
            Clear dates
          </button>
        ) : null}
      </div>

      {error ? (
        <div className="mb-4 flex items-center gap-2 rounded-lg border border-danger-wash bg-danger-wash px-3.5 py-3 text-sm text-danger" role="alert">
          <Alert size={18} />{error}
          <button type="button" className="ml-auto underline" onClick={() => void load()}>Retry</button>
        </div>
      ) : null}

      {ledger ? (
        <>
          <div className="mb-4 grid grid-cols-[repeat(auto-fit,minmax(180px,1fr))] gap-3">
            <div className="grid gap-1 rounded-xl border border-line p-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-fg-3">Expenses in period</span>
              <span className="font-mono text-sm font-semibold tabular-nums">{formatTaka(ledger.totalMinor)}</span>
            </div>
            <div className="grid gap-1 rounded-xl border border-line p-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-fg-3">Transactions</span>
              <span className="font-mono text-sm font-semibold tabular-nums">{ledger.pagination.total}</span>
            </div>
            {ledger.vendor.contactName || ledger.vendor.email || ledger.vendor.phone ? (
              <div className="grid gap-1 rounded-xl border border-line p-3 text-sm">
                <span className="font-medium">{ledger.vendor.contactName ?? ledger.vendor.name}</span>
                <span className="text-fg-3">{ledger.vendor.email ?? ledger.vendor.phone ?? ''}</span>
              </div>
            ) : null}
          </div>

          {ledger.rows.length === 0 ? (
            <EmptyState>No transactions for this vendor in the selected period.</EmptyState>
          ) : (
            <>
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Description</th>
                      <th>Category</th>
                      <th>Paid from</th>
                      <th className="text-right">Source amount</th>
                      <th className="text-right">Amount (BDT)</th>
                      <th className="text-right">Running total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ledger.rows.map((row) => (
                      <tr key={row.id}>
                        <td className="whitespace-nowrap font-mono text-xs text-fg-3">{formatDate(row.date)}</td>
                        <td>{row.description}</td>
                        <td><span className="badge">{row.category.replaceAll('_', ' ').toLowerCase()}</span></td>
                        <td>{row.paymentAccount}</td>
                        <td className="whitespace-nowrap text-right font-mono text-xs tabular-nums">
                          {row.currency === 'USD'
                            ? `USD $${(row.sourceAmountMinor / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                            : '—'}
                        </td>
                        <td className="whitespace-nowrap text-right font-mono text-xs tabular-nums">{formatTaka(row.amountMinor)}</td>
                        <td className="whitespace-nowrap text-right font-mono text-xs tabular-nums">{formatTaka(row.runningTotalMinor)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <AdminPagination data={ledger.pagination} label="vendor transactions" loading={loading} onPageChange={setPage} />
            </>
          )}
        </>
      ) : !loading && !error && !vendors?.length ? (
        <EmptyState>Add a vendor to the directory to start a vendor ledger.</EmptyState>
      ) : !ledger ? (
        loading ? (
          <TableSkeleton label="Loading vendor ledger" />
        ) : (
          <EmptyState>Choose a vendor to view its ledger.</EmptyState>
        )
      ) : null}
    </section>
  );
}
