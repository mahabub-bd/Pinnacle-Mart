'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { adminFetch } from '@/lib/admin-client';
import { formatBdt, formatDate } from '@/lib/format';
import { Alert, ArrowLeft } from '../icons';
import { PageHeader } from './page-header';
import { AdminPagination, type PageData } from './pagination';
import { TableSkeleton } from './table-skeleton';

type AccountJournal = {
  account: {
    id: string;
    code: string;
    name: string;
    type: string;
  };
  entries: {
    id: string;
    date: string;
    description: string;
    sourceType: string;
    sourceId: string;
    debitMinor: number;
    creditMinor: number;
    balanceMinor: number;
  }[];
  totalDebitMinor: number;
  totalCreditMinor: number;
  closingBalanceMinor: number;
  pagination: Pick<PageData<unknown>, 'total' | 'page' | 'pageCount'>;
};

export function AccountJournalView({ accountId }: { accountId: string }) {
  const [journal, setJournal] = useState<AccountJournal | null>(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setJournal(await adminFetch<AccountJournal>(`accounts/${accountId}/journal?page=${page}`));
      setError('');
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not load this account journal.');
    } finally {
      setLoading(false);
    }
  }, [accountId, page]);

  useEffect(() => { void load(); }, [load]);

  return (
    <section className="resource">
      <PageHeader
        title={journal ? `${journal.account.code} · ${journal.account.name}` : 'Account journal'}
        description={journal
          ? `${journal.account.type.toLowerCase()} account journal · debits, credits and running balance`
          : 'Debits, credits and running balance for this account.'}
        actions={
          <Link href="/admin/accounts" className="btn btn--quiet btn--sm">
            <ArrowLeft size={14} />
            Accounts
          </Link>
        }
      />

      {error ? (
        <div className="mb-4 flex items-center gap-2 rounded-lg border border-danger-wash bg-danger-wash px-3.5 py-3 text-sm text-danger" role="alert">
          <Alert size={18} />{error}
          <button type="button" className="ml-auto underline" onClick={() => void load()}>Retry</button>
        </div>
      ) : null}

      {!journal && !error ? (
        <>
          <div className="mb-4 grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-3">
            {Array.from({ length: 3 }, (_, index) => (
              <div className="skeleton skeleton-card" key={index} />
            ))}
          </div>
          <TableSkeleton label="Loading journal" />
        </>
      ) : null}

      {journal ? (
        <>
          <div className="mb-4 grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-3">
            <JournalTotal label="Total debit" value={journal.totalDebitMinor} />
            <JournalTotal label="Total credit" value={journal.totalCreditMinor} />
            <JournalTotal label="Closing balance" value={journal.closingBalanceMinor} />
          </div>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Date</th><th>Description</th><th>Source</th>
                  <th className="text-right">Debit</th><th className="text-right">Credit</th>
                  <th className="text-right">Balance</th>
                </tr>
              </thead>
              <tbody>
                {journal.entries.length ? journal.entries.map((entry) => (
                  <tr key={entry.id}>
                    <td className="whitespace-nowrap font-mono text-xs text-fg-3">{formatDate(entry.date)}</td>
                    <td>{entry.description}</td>
                    <td className="whitespace-nowrap text-xs text-fg-3">{entry.sourceType.replaceAll('_', ' ').toLowerCase()}</td>
                    <td className="whitespace-nowrap text-right font-mono text-xs tabular-nums text-green-700">{entry.debitMinor ? formatBdt(entry.debitMinor) : '—'}</td>
                    <td className="whitespace-nowrap text-right font-mono text-xs tabular-nums text-red-700">{entry.creditMinor ? formatBdt(entry.creditMinor) : '—'}</td>
                    <td className="whitespace-nowrap text-right font-mono text-xs tabular-nums">{formatBdt(entry.balanceMinor)}</td>
                  </tr>
                )) : (
                  <tr><td colSpan={6} className="py-8 text-center text-sm text-fg-3">No journal entries for this account yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
          <AdminPagination data={journal.pagination} label="journal lines" loading={loading} onPageChange={setPage} />
        </>
      ) : null}
    </section>
  );
}

function JournalTotal({ label, value }: { label: string; value: number }) {
  return (
    <div className="grid gap-1 rounded-xl border border-line p-3">
      <span className="text-xs font-semibold uppercase tracking-wider text-fg-3">{label}</span>
      <span className="font-mono text-sm font-semibold tabular-nums">{formatBdt(value)}</span>
    </div>
  );
}
