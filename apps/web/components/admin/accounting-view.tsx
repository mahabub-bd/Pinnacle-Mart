'use client';

import { adminFetch } from '@/lib/admin-client';
import { formatTaka } from '@/lib/format';
import { useCallback, useEffect, useState } from 'react';
import { Alert, Loader } from '../icons';
import { PageHeader } from './page-header';
import { Toast, useToast } from './toast';

type Summary = {
  invoicedMinor: number;
  collectedMinor: number;
  cashBalanceMinor: number;
  outstandingMinor: number;
  overdueMinor: number;
  overdueCount: number;
  expensesMinor: number;
  profitMinor: number;
  monthly: { month: string; incomeMinor: number; expenseMinor: number }[];
  expensesByCategory: { category: string; amountMinor: number }[];
};

function monthLabel(key: string): string {
  const [year, month] = key.split('-').map(Number);
  return new Date(year, (month ?? 1) - 1, 1).toLocaleDateString('en-GB', { month: 'short' });
}

export function AccountingView() {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [error, setError] = useState('');
  const { toast, show: showToast, clear } = useToast();

  const load = useCallback(async () => {
    try {
      setSummary(await adminFetch<Summary>('accounting/summary'));
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load accounting data.');
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  if (error) {
    return (
      <section className="resource">
        <div className="mb-4 flex items-center gap-2 rounded-lg border border-danger-wash bg-danger-wash px-3.5 py-3 text-sm text-danger">
          <Alert size={18} /> {error}
        </div>
      </section>
    );
  }

  if (!summary) {
    return (
      <section className="resource">
        <div className="flex items-center gap-2 py-10 text-sm text-fg-3">
          <Loader size={18} /> Loading accounting…
        </div>
      </section>
    );
  }

  const maxMonthly = Math.max(
    1,
    ...summary.monthly.map((row) => Math.max(row.incomeMinor, row.expenseMinor)),
  );
  return (
    <section className="resource">
      <PageHeader
        title="Accounting"
        description="Cash balances, receivables and cash-basis profit and loss."
      />

      <div className="mb-6 grid grid-cols-[repeat(auto-fit,minmax(180px,1fr))] gap-3">
        <StatTile
          label="Cash balance"
          value={formatTaka(summary.cashBalanceMinor)}
          sub="Combined payment accounts"
          tone={summary.cashBalanceMinor >= 0 ? 'good' : 'bad'}
        />
        <StatTile label="Collected" value={formatTaka(summary.collectedMinor)} tone="good" />
        <StatTile label="Outstanding" value={formatTaka(summary.outstandingMinor)} tone="warn" />
        <StatTile
          label="Overdue"
          value={formatTaka(summary.overdueMinor)}
          sub={`${summary.overdueCount} invoice${summary.overdueCount === 1 ? '' : 's'}`}
          tone={summary.overdueCount > 0 ? 'bad' : 'neutral'}
        />
        <StatTile label="Expenses" value={formatTaka(summary.expensesMinor)} tone="neutral" />
        <StatTile
          label="Profit / (loss)"
          value={formatTaka(summary.profitMinor)}
          sub="Cash basis: payments received − expenses"
          tone={summary.profitMinor >= 0 ? 'good' : 'bad'}
        />
        <StatTile label="Invoiced total" value={formatTaka(summary.invoicedMinor)} tone="neutral" />
      </div>


      <h2 className="mb-3 mt-7 text-[15px] font-bold">Profit &amp; loss — last 12 months</h2>
      <div className="flex h-40 items-end gap-2.5 px-1 pt-3" role="img" aria-label="Monthly income versus expenses, last 12 months">
        {summary.monthly.map((row) => (
          <div key={row.month} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5">
            <div className="flex h-full items-end gap-[3px]">
              <div
                className="w-2.5 rounded-t-sm bg-emerald-600 min-h-[2px]"
                style={{ height: `${Math.round((row.incomeMinor / maxMonthly) * 100)}%` }}
                title={`Income ${formatTaka(row.incomeMinor)}`}
              />
              <div
                className="w-2.5 rounded-t-sm bg-red-500 min-h-[2px]"
                style={{ height: `${Math.round((row.expenseMinor / maxMonthly) * 100)}%` }}
                title={`Expenses ${formatTaka(row.expenseMinor)}`}
              />
            </div>
            <span className="text-[11px] text-fg-3">{monthLabel(row.month)}</span>
          </div>
        ))}
      </div>
      <div className="mt-2 flex gap-4 text-xs">
        <span className="before:mr-1.5 before:inline-block before:h-2.5 before:w-2.5 before:rounded-sm before:bg-emerald-600 before:content-['']">Income</span>
        <span className="before:mr-1.5 before:inline-block before:h-2.5 before:w-2.5 before:rounded-sm before:bg-red-500 before:content-['']">Expenses</span>
      </div>

      <Toast toast={toast} onClose={clear} />
    </section>
  );
}

function StatTile({
  label,
  value,
  sub,
  tone,
}: {
  label: string;
  value: string;
  sub?: string;
  tone: 'good' | 'bad' | 'warn' | 'neutral';
}) {
  const toneColor =
    tone === 'good' ? 'text-green-700' : tone === 'bad' ? 'text-red-700' : tone === 'warn' ? 'text-amber-700' : '';
  return (
    <div className="grid gap-1 rounded-xl border border-line p-4">
      <span className="text-xs font-semibold uppercase tracking-wider text-fg-3">{label}</span>
      <span className={`text-[22px] font-bold tabular-nums ${toneColor}`}>{value}</span>
      {sub ? <span className="text-xs text-fg-3">{sub}</span> : null}
    </div>
  );
}
