'use client';

import { adminFetch } from '@/lib/admin-client';
import { formatDate, formatTaka } from '@/lib/format';
import { useCallback, useEffect, useState } from 'react';
import { Alert, Database, Layers, Loader, Users, Wallet } from '../icons';
import { PageHeader } from './page-header';
import { AdminPagination, type PageData } from './pagination';
import { AdminTabs } from './tabs';
import { VendorsView } from './vendors-view';
import { VendorLedgerView } from './vendor-ledger-view';

type PageMeta = Pick<PageData<unknown>, 'total' | 'page' | 'pageCount'>;

type Tab = 'account' | 'client' | 'expense' | 'catalog' | 'vendors' | 'vendor-ledger';

type AccountLedger = {
  entries: {
    date: string;
    kind: 'INCOME' | 'EXPENSE';
    reference: string;
    description: string;
    debitMinor: number;
    creditMinor: number;
    balanceMinor: number;
  }[];
  totalInMinor: number;
  totalOutMinor: number;
  closingBalanceMinor: number;
  pagination: PageMeta;
};

type ClientRow = {
  clientName: string;
  invoicedMinor: number;
  collectedMinor: number;
  outstandingMinor: number;
  invoiceCount: number;
  lastActivity: string | null;
};

type ExpenseRow = {
  date: string;
  category: string;
  description: string;
  vendor: string | null;
  amountMinor: number;
  runningTotalMinor: number;
};

type ExpenseLedger = {
  rows: ExpenseRow[];
  totalMinor: number;
  pagination: PageMeta;
};

type CatalogRow = {
  catalogItemId: string | null;
  name: string;
  kind: string;
  quantitySold: number;
  revenueMinor: number;
  purchaseCostMinor: number;
  marginMinor: number;
  invoiceCount: number;
};

const TABS: { key: Tab; label: string; description: string; Icon: typeof Database }[] = [
  {
    key: 'account',
    label: 'Account ledger',
    description: 'Money in, money out and the running balance.',
    Icon: Database,
  },
  {
    key: 'client',
    label: 'Client ledger',
    description: 'Invoiced, collected and outstanding by client.',
    Icon: Users,
  },
  {
    key: 'expense',
    label: 'Expense ledger',
    description: 'The expense register, category by category.',
    Icon: Wallet,
  },
  {
    key: 'catalog',
    label: 'Catalog ledger',
    description: 'Item-wise sales, purchase cost and margin.',
    Icon: Layers,
  },
  {
    key: 'vendors',
    label: 'Vendor list',
    description: 'Manage vendors and see their expense history.',
    Icon: Users,
  },
  {
    key: 'vendor-ledger',
    label: 'Vendor ledger',
    description: 'Vendor expenses, totals and date-filtered transactions.',
    Icon: Wallet,
  },
];

export function LedgersView() {
  const [tab, setTab] = useState<Tab>('account');
  const [selectedVendorId, setSelectedVendorId] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [account, setAccount] = useState<AccountLedger | null>(null);
  const [clients, setClients] = useState<PageData<ClientRow> | null>(null);
  const [expenses, setExpenses] = useState<ExpenseLedger | null>(null);
  const [catalog, setCatalog] = useState<PageData<CatalogRow> | null>(null);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page) });
      if (from) params.set('from', from);
      if (to) params.set('to', to);
      const qs = `?${params.toString()}`;
      setError('');
      if (tab === 'account') setAccount(await adminFetch<AccountLedger>(`ledger/account${qs}`));
      if (tab === 'client') setClients(await adminFetch<PageData<ClientRow>>(`ledger/client${qs}`));
      if (tab === 'expense') setExpenses(await adminFetch<ExpenseLedger>(`ledger/expense${qs}`));
      if (tab === 'catalog') setCatalog(await adminFetch<PageData<CatalogRow>>(`ledger/catalog${qs}`));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load the ledger.');
    } finally {
      setLoading(false);
    }
  }, [tab, from, to, page]);

  useEffect(() => {
    setPage(1);
  }, [tab, from, to]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <section>
      <PageHeader
        title="Ledgers"
        description="Chronological registers of everything financial: money in and out, client statements, expenses, catalog sales and vendor activity."
        actions={
          (tab === 'account' || tab === 'expense') && (
            <div className="flex items-center gap-2">
              <label className="field">
                <span className="field__label">From</span>
                <input className="input h-9 min-h-0" type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
              </label>
              <label className="field">
                <span className="field__label">To</span>
                <input className="input h-9 min-h-0" type="date" value={to} onChange={(e) => setTo(e.target.value)} />
              </label>
              {from || to ? (
                <button
                  type="button"
                  className="btn btn--quiet btn--sm mt-auto"
                  onClick={() => {
                    setFrom('');
                    setTo('');
                  }}
                >
                  Clear
                </button>
              ) : null}
            </div>
          )
        }
      />

      <AdminTabs
        variant="menu"
        className="mb-6"
        items={TABS.map(({ key, label, description, Icon }) => ({
          value: key,
          label,
          description,
          icon: <Icon size={16} />,
        }))}
        value={tab}
        onChange={(value) => setTab(value as Tab)}
        ariaLabel="Ledger type"
      />

      {error ? (
        <div className="mb-4 flex items-center gap-2 rounded-lg border border-danger-wash bg-danger-wash px-3.5 py-3 text-sm text-danger">
          <Alert size={18} /> {error}
        </div>
      ) : null}

      {tab === 'account' ? (
        account ? (
          <AccountTable ledger={account} loading={loading} onPageChange={setPage} />
        ) : (
          <Loading />
        )
      ) : null}

      {tab === 'client' ? clients ? <ClientTable data={clients} loading={loading} onPageChange={setPage} /> : <Loading /> : null}
      {tab === 'expense' ? expenses ? <ExpenseTable data={expenses} loading={loading} onPageChange={setPage} /> : <Loading /> : null}
      {tab === 'catalog' ? catalog ? <CatalogTable data={catalog} loading={loading} onPageChange={setPage} /> : <Loading /> : null}
      {tab === 'vendors' ? (
        <VendorsView
          onViewLedger={(vendorId) => {
            setSelectedVendorId(vendorId);
            setTab('vendor-ledger');
          }}
        />
      ) : null}
      {tab === 'vendor-ledger' ? (
        <VendorLedgerView initialVendorId={selectedVendorId || undefined} />
      ) : null}
    </section>
  );
}

function Loading() {
  return (
    <div className="flex items-center gap-2 py-10 text-sm text-fg-3">
      <Loader size={18} /> Loading…
    </div>
  );
}

function AccountTable({ ledger, loading, onPageChange }: { ledger: AccountLedger; loading: boolean; onPageChange: (page: number) => void }) {
  return (
    <>
      <div className="mb-6 grid grid-cols-[repeat(auto-fit,minmax(180px,1fr))] gap-3">
        <SummaryTile label="Money in" value={formatTaka(ledger.totalInMinor)} tone="good" />
        <SummaryTile label="Money out" value={formatTaka(ledger.totalOutMinor)} tone="bad" />
        <SummaryTile label="Closing balance" value={formatTaka(ledger.closingBalanceMinor)} tone="neutral" />
      </div>
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Type</th>
              <th>Reference</th>
              <th>Description</th>
              <th>In (BDT )</th>
              <th>Out (BDT )</th>
              <th>Balance</th>
            </tr>
          </thead>
          <tbody>
            {ledger.entries.length === 0 ? (
              <tr>
                <td colSpan={7} className="text-sm text-fg-3">
                  No entries in this period.
                </td>
              </tr>
            ) : (
              ledger.entries.map((entry, index) => (
                <tr key={index}>
                  <td className="whitespace-nowrap font-mono text-xs tabular-nums text-fg-3">{formatDate(entry.date)}</td>
                  <td>
                    <span className={`badge ${entry.kind === 'INCOME' ? 'badge--won' : 'badge--lost'}`}>
                      {entry.kind}
                    </span>
                  </td>
                  <td className="whitespace-nowrap font-mono text-xs text-fg-3">{entry.reference}</td>
                  <td>{entry.description}</td>
                  <td className="whitespace-nowrap font-mono text-xs tabular-nums text-green-700">
                    {entry.debitMinor ? formatTaka(entry.debitMinor) : '—'}
                  </td>
                  <td className="whitespace-nowrap font-mono text-xs tabular-nums text-red-700">
                    {entry.creditMinor ? formatTaka(entry.creditMinor) : '—'}
                  </td>
                  <td className="whitespace-nowrap font-mono text-xs tabular-nums">{formatTaka(entry.balanceMinor)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <AdminPagination
        data={ledger.pagination}
        label="entries"
        loading={loading}
        onPageChange={onPageChange}
      />
    </>
  );
}

function ClientTable({ data, loading, onPageChange }: { data: PageData<ClientRow>; loading: boolean; onPageChange: (page: number) => void }) {
  const rows = data.items;
  if (rows.length === 0) {
    return <p className="text-sm text-fg-3">No invoices yet, so no client statements.</p>;
  }
  return (
    <>
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Client</th>
              <th>Invoices</th>
              <th>Invoiced</th>
              <th>Collected</th>
              <th>Outstanding</th>
              <th>Last activity</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.clientName}>
                <td>
                  <p className="block font-medium leading-[1.35] text-fg">{row.clientName}</p>
                </td>
                <td className="whitespace-nowrap font-mono text-xs tabular-nums text-fg-3">{row.invoiceCount}</td>
                <td className="whitespace-nowrap font-mono text-xs tabular-nums text-fg-3">{formatTaka(row.invoicedMinor)}</td>
                <td className="whitespace-nowrap font-mono text-xs tabular-nums text-green-700">{formatTaka(row.collectedMinor)}</td>
                <td className={`whitespace-nowrap font-mono text-xs tabular-nums ${row.outstandingMinor > 0 ? 'font-semibold text-red-700' : 'text-fg-3'}`}>
                  {formatTaka(row.outstandingMinor)}
                </td>
                <td className="whitespace-nowrap font-mono text-xs tabular-nums text-fg-3">
                  {row.lastActivity ? formatDate(row.lastActivity) : '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <AdminPagination data={data} label="clients" loading={loading} onPageChange={onPageChange} />
    </>
  );
}

function ExpenseTable({ data, loading, onPageChange }: { data: ExpenseLedger; loading: boolean; onPageChange: (page: number) => void }) {
  return (
    <>
      <p className="mb-4 text-sm text-fg-3">
        Total in period: <strong className="font-semibold text-fg">{formatTaka(data.totalMinor)}</strong>
      </p>
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Category</th>
              <th>Description</th>
              <th>Amount</th>
              <th>Running total</th>
            </tr>
          </thead>
          <tbody>
            {data.rows.length === 0 ? (
              <tr>
                <td colSpan={5} className="text-sm text-fg-3">
                  No expenses in this period. Record them on the Expenses page.
                </td>
              </tr>
            ) : (
              data.rows.map((row, index) => (
                <tr key={index}>
                  <td className="whitespace-nowrap font-mono text-xs tabular-nums text-fg-3">{formatDate(row.date)}</td>
                  <td>
                    <span className="badge">{row.category}</span>
                  </td>
                  <td>{row.description}</td>
                  <td className="whitespace-nowrap font-mono text-xs tabular-nums text-red-700">{formatTaka(row.amountMinor)}</td>
                  <td className="whitespace-nowrap font-mono text-xs tabular-nums">{formatTaka(row.runningTotalMinor)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <AdminPagination
        data={data.pagination}
        label="expenses"
        loading={loading}
        onPageChange={onPageChange}
      />
    </>
  );
}

function CatalogTable({ data, loading, onPageChange }: { data: PageData<CatalogRow>; loading: boolean; onPageChange: (page: number) => void }) {
  const rows = data.items;
  if (rows.length === 0) {
    return <p className="text-sm text-fg-3">No invoice line items yet. Add catalog items to invoices to populate this ledger.</p>;
  }
  return (
    <>
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Item</th>
              <th>Qty sold</th>
              <th>Revenue</th>
              <th>Purchase cost</th>
              <th>Margin</th>
              <th>Invoices</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.catalogItemId ?? row.name}>
                <td>
                  <p className="block font-medium leading-[1.35] text-fg">{row.name}</p>
                  <p className="mt-[0.1rem] block text-xs leading-[1.4] text-fg-3">
                    {row.kind === 'UNLINKED' ? 'Not linked to catalog' : row.kind.toLowerCase()}
                  </p>
                </td>
                <td className="whitespace-nowrap font-mono text-xs tabular-nums text-fg-3">{row.quantitySold}</td>
                <td className="whitespace-nowrap font-mono text-xs tabular-nums">{formatTaka(row.revenueMinor)}</td>
                <td className="whitespace-nowrap font-mono text-xs tabular-nums text-fg-3">
                  {row.purchaseCostMinor ? formatTaka(row.purchaseCostMinor) : '—'}
                </td>
                <td className={`whitespace-nowrap font-mono text-xs font-semibold tabular-nums ${row.marginMinor >= 0 ? 'text-green-700' : 'text-red-700'}`}>
                  {formatTaka(row.marginMinor)}
                </td>
                <td className="whitespace-nowrap font-mono text-xs tabular-nums text-fg-3">{row.invoiceCount}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <AdminPagination data={data} label="catalog items" loading={loading} onPageChange={onPageChange} />
    </>
  );
}

function SummaryTile({ label, value, tone }: { label: string; value: string; tone: 'good' | 'bad' | 'neutral' }) {
  const toneColor = tone === 'good' ? 'text-green-700' : tone === 'bad' ? 'text-red-700' : '';
  return (
    <div className="grid gap-1 rounded-xl border border-line p-4">
      <span className="text-xs font-semibold uppercase tracking-wider text-fg-3">{label}</span>
      <span className={`text-[22px] font-bold tabular-nums ${toneColor}`}>{value}</span>
    </div>
  );
}
