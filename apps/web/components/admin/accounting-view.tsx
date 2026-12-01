'use client';

import Link from 'next/link';
import { adminFetch } from '@/lib/admin-client';
import { formatTaka } from '@/lib/format';
import { useCallback, useEffect, useState } from 'react';
import { Alert } from '../icons';
import { PageHeader } from './page-header';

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

const CATEGORY_LABELS: Record<string, string> = {
  SALARY: 'Salary', SOFTWARE: 'Software', MARKETING: 'Marketing', INFRASTRUCTURE: 'Infrastructure',
  OFFICE: 'Office', TRAVEL: 'Travel', DOMAIN_PURCHASE: 'Domain purchase', DOMAIN_RENEWAL: 'Domain renewal',
  VPS_SERVER_CHARGE: 'VPS server', EMAIL_SUBSCRIPTION_CHARGE: 'Email subscription',
  BULK_SMS_PURCHASE: 'Bulk SMS', PRODUCT_PURCHASE: 'Product purchases', OTHER: 'Other',
};

function monthLabel(key: string): string {
  const [year, month] = key.split('-').map(Number);
  return new Date(year, (month ?? 1) - 1, 1).toLocaleDateString('en-GB', { month: 'short', year: '2-digit' });
}

export function AccountingView() {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      setSummary(await adminFetch<Summary>('accounting/summary'));
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load accounting data.');
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  if (error) {
    return <section className="resource"><div className="mb-4 flex items-center gap-2 rounded-lg border border-danger-wash bg-danger-wash px-3.5 py-3 text-sm text-danger"><Alert size={18} />{error}<button className="btn btn--quiet btn--sm ml-auto" onClick={() => void load()}>Try again</button></div></section>;
  }

  if (!summary) {
    return (
      <section className="resource" aria-busy="true" aria-label="Loading accounting">
        <PageHeader title="Accounting" description="A clear view of cash, client balances, income and spending." />
        <div className="mb-6 grid grid-cols-[repeat(auto-fit,minmax(205px,1fr))] gap-3">
          {Array.from({ length: 6 }, (_, index) => (
            <div className="skeleton skeleton-card" key={index} />
          ))}
        </div>
        <div className="mb-6 grid gap-4 xl:grid-cols-[minmax(0,1.7fr)_minmax(300px,1fr)]">
          <div className="skeleton h-80" />
          <div className="skeleton h-80" />
        </div>
      </section>
    );
  }

  const latest = summary.monthly[summary.monthly.length - 1];
  const maxMonthly = Math.max(1, ...summary.monthly.map((row) => Math.max(row.incomeMinor, row.expenseMinor)));
  const categoryTotal = summary.expensesByCategory.reduce((sum, row) => sum + row.amountMinor, 0);
  const metrics = [
    { label: 'Cash balance', value: summary.cashBalanceMinor, note: 'Current balance across cash and bank accounts', tone: 'neutral' as const },
    { label: 'Collected', value: summary.collectedMinor, note: 'Payments received across all invoices', tone: 'good' as const },
    { label: 'Outstanding', value: summary.outstandingMinor, note: 'Unpaid balance on open invoices', tone: 'warn' as const },
    { label: 'Overdue', value: summary.overdueMinor, note: `${summary.overdueCount} overdue invoice${summary.overdueCount === 1 ? '' : 's'}`, tone: summary.overdueCount ? 'bad' as const : 'good' as const },
    { label: 'Expenses', value: summary.expensesMinor, note: 'Recorded operating and product costs', tone: 'neutral' as const },
    { label: 'Net cash profit', value: summary.profitMinor, note: 'Collected payments minus recorded expenses', tone: summary.profitMinor >= 0 ? 'good' as const : 'bad' as const },
  ];

  return (
    <section className="resource">
      <PageHeader title="Accounting" description="A clear view of cash, client balances, income and spending." />

      <div className="mb-6 grid grid-cols-[repeat(auto-fit,minmax(205px,1fr))] gap-3">
        {metrics.map((metric) => <MetricCard key={metric.label} {...metric} />)}
      </div>

      <div className="mb-6 grid gap-4 xl:grid-cols-[minmax(0,1.7fr)_minmax(300px,1fr)]">
        <section className="panel min-w-0">
          <div className="panel__head flex-wrap">
            <div><h2 className="panel__title">Income and expenses</h2><p className="mt-1 text-xs text-fg-3">Monthly cash movement · last 12 months</p></div>
            {latest ? <div className="text-right"><span className="block text-[10px] uppercase tracking-wider text-fg-3">{monthLabel(latest.month)} net</span><strong className={`font-mono text-sm tabular-nums ${latest.incomeMinor - latest.expenseMinor >= 0 ? 'text-green-700' : 'text-red-700'}`}>{formatTaka(latest.incomeMinor - latest.expenseMinor)}</strong></div> : null}
          </div>
          <div className="p-4 sm:p-5">
            <div className="mb-4 flex gap-4 text-xs text-fg-3"><Legend color="bg-emerald-600" label="Income" /><Legend color="bg-red-500" label="Expenses" /></div>
            <div className="flex h-56 items-end gap-1 border-b border-line sm:gap-2" role="img" aria-label="Monthly income and expenses for the last 12 months">
              {summary.monthly.map((row) => (
                <div key={row.month} className="group flex h-full min-w-0 flex-1 flex-col items-center justify-end">
                  <div className="mb-1 hidden text-center text-[9px] leading-tight text-fg-3 group-hover:block">{formatTaka(row.incomeMinor)}<br />{formatTaka(row.expenseMinor)}</div>
                  <div className="flex h-[calc(100%-2rem)] w-full items-end justify-center gap-[2px]">
                    <div className="min-h-[2px] w-[42%] rounded-t-sm bg-emerald-600" style={{ height: `${Math.max(1, Math.round((row.incomeMinor / maxMonthly) * 100))}%` }} title={`Income: ${formatTaka(row.incomeMinor)}`} />
                    <div className="min-h-[2px] w-[42%] rounded-t-sm bg-red-500" style={{ height: `${Math.max(1, Math.round((row.expenseMinor / maxMonthly) * 100))}%` }} title={`Expenses: ${formatTaka(row.expenseMinor)}`} />
                  </div>
                  <span className="my-2 truncate text-[9px] text-fg-3 sm:text-[10px]">{monthLabel(row.month)}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="panel min-w-0">
          <div className="panel__head"><div><h2 className="panel__title">Expense breakdown</h2><p className="mt-1 text-xs text-fg-3">By category · all recorded expenses</p></div></div>
          {summary.expensesByCategory.length ? <div className="table-wrap"><table className="table"><thead><tr><th>Category</th><th>Share</th><th>Total</th></tr></thead><tbody>
            {summary.expensesByCategory.map((row) => {
              const share = categoryTotal ? (row.amountMinor / categoryTotal) * 100 : 0;
              return <tr key={row.category}><td>{CATEGORY_LABELS[row.category] ?? row.category.replaceAll('_', ' ').toLowerCase()}</td><td className="table__mono">{share.toFixed(1)}%</td><td className="table__mono">{formatTaka(row.amountMinor)}</td></tr>;
            })}
          </tbody><tfoot><tr><th>Total expenses</th><th className="table__mono">100%</th><th className="table__mono">{formatTaka(categoryTotal)}</th></tr></tfoot></table></div> : <p className="p-5 text-sm text-fg-3">No expenses recorded yet.</p>}
        </section>
      </div>

      <section className="panel">
        <div className="panel__head"><div><h2 className="panel__title">Accounting details</h2><p className="mt-1 text-xs text-fg-3">Open a ledger to inspect the underlying entries.</p></div></div>
        <div className="grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4">
          <QuickLink href="/admin/ledgers" title="Account ledger" description="Cash and bank movements" />
          <QuickLink href="/admin/ledgers" title="Client ledger" description="Invoices, collections and balances" />
          <QuickLink href="/admin/ledgers" title="Expense ledger" description="Dated expense entries" />
          <QuickLink href="/admin/invoices" title="Invoiced total" description={`${formatTaka(summary.invoicedMinor)} across active invoices`} />
        </div>
      </section>
    </section>
  );
}

function MetricCard({ label, value, note, tone }: { label: string; value: number; note: string; tone: 'good' | 'bad' | 'warn' | 'neutral' }) {
  const color = tone === 'good' ? 'text-green-700' : tone === 'bad' ? 'text-red-700' : tone === 'warn' ? 'text-amber-700' : 'text-fg';
  return <div className="panel grid content-start gap-2 p-4"><span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-fg-3">{label}</span><strong className={`font-mono text-xl font-semibold tabular-nums ${color}`}>{formatTaka(value)}</strong><span className="text-xs leading-relaxed text-fg-3">{note}</span></div>;
}

function Legend({ color, label }: { color: string; label: string }) {
  return <span className="inline-flex items-center gap-1.5"><i className={`h-2.5 w-2.5 rounded-sm ${color}`} />{label}</span>;
}

function QuickLink({ href, title, description }: { href: string; title: string; description: string }) {
  return <Link href={href} className="group rounded-lg border border-line p-3 transition-colors hover:border-fg-3 hover:bg-surface-2"><span className="block text-sm font-medium text-fg">{title}<span className="ml-1 text-fg-3 transition-transform group-hover:translate-x-0.5">→</span></span><span className="mt-1 block text-xs leading-relaxed text-fg-3">{description}</span></Link>;
}
