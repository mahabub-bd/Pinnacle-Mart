'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { adminFetch } from '@/lib/admin-client';
import { formatBdt, formatRelative, statusLabel } from '@/lib/format';
import type { DashboardStats } from '@pinnacle/types';
import { Alert, ArrowRight } from '../icons';
import { PageHeader } from './page-header';

const statuses = ['NEW', 'CONTACTED', 'QUALIFIED', 'WON', 'LOST'] as const;

export function Dashboard({ userName }: { userName: string }) {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setError('');
    try {
      setStats(await adminFetch<DashboardStats>('stats'));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not load the dashboard.');
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const firstName = userName.split(' ')[0];
  const maxCount = stats ? Math.max(1, ...stats.series.map((point) => point.count)) : 1;
  const totalInWindow = stats ? stats.series.reduce((sum, point) => sum + point.count, 0) : 0;

  return (
    <>
      <PageHeader
        title={`Welcome back, ${firstName}.`}
        description="Enquiries, publishing status and the numbers behind the website."
        actions={
          <>
          <Link href="/admin/inquiries" className="btn btn--quiet btn--sm">
            Open enquiries
          </Link>
          <Link href="/admin/insights" className="btn btn--primary btn--sm">
            Write an insight
            <ArrowRight size={15} className="arrow" />
          </Link>
          </>
        }
      />

      {error ? (
        <div className="panel">
          <div className="panel__body">
            <div className="form-alert" role="alert">
              <Alert size={16} />
              <span>{error}</span>
            </div>
            <button type="button" className="btn btn--quiet btn--sm" onClick={() => void load()} style={{ marginTop: '0.75rem' }}>
              Try again
            </button>
          </div>
        </div>
      ) : null}

      {!stats ? (
        <div aria-busy="true" aria-label="Loading dashboard">
          <div className="mb-5 grid grid-cols-[repeat(auto-fit,minmax(11rem,1fr))] gap-px overflow-hidden rounded-lg border border-line bg-line">
            {Array.from({ length: 4 }, (_, index) => (
              <div className="grid content-start gap-[0.35rem] bg-surface px-[1.1rem] pb-[1.1rem] pt-4" key={index}>
                <div className="skeleton" style={{ height: '0.6rem', width: '55%' }} />
                <div className="skeleton" style={{ height: '2rem', width: '35%', marginTop: '0.5rem' }} />
                <div className="skeleton" style={{ height: '0.6rem', width: '70%' }} />
              </div>
            ))}
          </div>
          <div className="mb-5 grid grid-cols-1 items-start gap-5 min-[1100px]:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
            <div className="panel">
              <div className="panel__head">
                <div className="skeleton" style={{ height: '0.9rem', width: '40%' }} />
              </div>
              <div className="panel__body">
                <div className="skeleton" style={{ height: '10.5rem' }} />
              </div>
            </div>
            <div className="panel">
              <div className="panel__head">
                <div className="skeleton" style={{ height: '0.9rem', width: '40%' }} />
              </div>
              <div className="panel__body">
                {Array.from({ length: 5 }, (_, index) => (
                  <div className="skeleton skeleton-row" key={index} />
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {stats ? (
        <>
          <div className="mb-5 grid grid-cols-[repeat(auto-fit,minmax(11rem,1fr))] gap-px overflow-hidden rounded-lg border border-line bg-line">
            <div className="grid content-start gap-[0.35rem] bg-surface px-[1.1rem] pb-[1.1rem] pt-4">
              <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-fg-3">New enquiries</span>
              <span className="text-[2rem] leading-none tracking-[-0.04em] tabular-nums">{stats.totals.newInquiries}</span>
              <span className="text-xs leading-snug text-fg-3 [&_strong]:font-medium [&_strong]:text-accent">
                {stats.totals.newInquiries > 0 ? (
                  <>
                    <strong>Need a first reply</strong> from the team
                  </>
                ) : (
                  'Everything has been answered'
                )}
              </span>
            </div>
            <div className="grid content-start gap-[0.35rem] bg-surface px-[1.1rem] pb-[1.1rem] pt-4">
              <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-fg-3">Active pipeline</span>
              <span className="text-[2rem] leading-none tracking-[-0.04em] tabular-nums">{stats.totals.activePipeline}</span>
              <span className="text-xs leading-snug text-fg-3 [&_strong]:font-medium [&_strong]:text-accent">Contacted or qualified</span>
            </div>
            <div className="grid content-start gap-[0.35rem] bg-surface px-[1.1rem] pb-[1.1rem] pt-4">
              <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-fg-3">Won</span>
              <span className="text-[2rem] leading-none tracking-[-0.04em] tabular-nums">{stats.totals.won}</span>
              <span className="text-xs leading-snug text-fg-3 [&_strong]:font-medium [&_strong]:text-accent">of {stats.totals.inquiries} enquiries received</span>
            </div>
            <div className="grid content-start gap-[0.35rem] bg-surface px-[1.1rem] pb-[1.1rem] pt-4">
              <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-fg-3">Drafts</span>
              <span className="text-[2rem] leading-none tracking-[-0.04em] tabular-nums">{stats.totals.drafts}</span>
              <span className="text-xs leading-snug text-fg-3 [&_strong]:font-medium [&_strong]:text-accent">Articles not yet published</span>
            </div>
          </div>

          <section className="panel mb-5" aria-labelledby="accounts-title">
            <div className="panel__head">
              <h2 className="panel__title" id="accounts-title">Chart of accounts</h2>
              <Link href="/admin/accounts" className="text-link" style={{ fontSize: '0.8125rem' }}>
                Manage accounts
                <ArrowRight size={14} className="arrow" />
              </Link>
            </div>
            <div className="panel__body">
              <div className="grid grid-cols-[repeat(auto-fit,minmax(11rem,1fr))] gap-3">
                <div className="grid gap-1 rounded-lg border border-line p-3">
                  <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-fg-3">Total accounts</span>
                  <span className="text-xl tabular-nums">{stats.accountSummary.total}</span>
                  <span className="text-xs text-fg-3">{stats.accountSummary.active} active</span>
                </div>
                {([
                  ['ASSET', 'Assets'],
                  ['LIABILITY', 'Liabilities'],
                  ['EQUITY', 'Equity'],
                  ['REVENUE', 'Revenue'],
                  ['EXPENSE', 'Expenses'],
                ] as const).map(([type, label]) => (
                  <div className="grid gap-1 rounded-lg border border-line p-3" key={type}>
                    <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-fg-3">{label}</span>
                    <span className="text-xl tabular-nums">{formatBdt(stats.accountSummary.balances[type])}</span>
                    <span className="text-xs text-fg-3">Current balance</span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <div className="mb-5 grid grid-cols-1 items-start gap-5 min-[1100px]:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
            <section className="panel" aria-labelledby="chart-title">
              <div className="panel__head">
                <h2 className="panel__title" id="chart-title">
                  Enquiries, last 14 days
                </h2>
                <span className="mono">{totalInWindow} total</span>
              </div>
              <div className="panel__body">
                <div
                  className="flex h-[10.5rem] items-end gap-1 pt-2"
                  role="img"
                  aria-label={`Enquiry volume for the last 14 days. ${totalInWindow} enquiries in total, peak of ${maxCount} in a day.`}
                >
                  {stats.series.map((point) => (
                    <div className="flex h-full min-w-0 flex-1 flex-col justify-end gap-[0.35rem]" key={point.date}>
                      <div
                        className={`w-full rounded-t-[2px] bg-accent opacity-85 transition-opacity group-hover:opacity-100 [min-height:2px] ${point.count === 0 ? "bg-line opacity-100" : ""}`}
                        style={{
                          height: point.count === 0 ? '2px' : `${Math.round((point.count / maxCount) * 100)}%`,
                        }}
                        title={`${point.label}: ${point.count} enquir${point.count === 1 ? 'y' : 'ies'}`}
                      />
                      <span className="truncate whitespace-nowrap text-center font-mono text-[8px] text-fg-3" aria-hidden="true">
                        {point.label.split(' ')[0]}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="mt-3 flex justify-between gap-4 border-t border-line pt-2.5 font-mono text-[10px] text-fg-3">
                  <span>{stats.series[0]?.label}</span>
                  <span>{stats.series[stats.series.length - 1]?.label}</span>
                </div>
                {totalInWindow === 0 ? (
                  <p className="muted" style={{ fontSize: '0.8125rem', marginTop: '0.75rem' }}>
                    No enquiries in this window. The contact form is live — share the site to start
                    collecting them.
                  </p>
                ) : null}
              </div>
            </section>

            <section className="panel" aria-labelledby="status-title">
              <div className="panel__head">
                <h2 className="panel__title" id="status-title">
                  Pipeline by status
                </h2>
                <span className="mono">{stats.totals.inquiries} total</span>
              </div>
              <div className="panel__body">
                <div className="grid gap-[0.7rem]">
                  {statuses.map((status) => {
                    const count = stats.statusCounts[status] ?? 0;
                    const share = stats.totals.inquiries ? (count / stats.totals.inquiries) * 100 : 0;
                    return (
                      <div className="grid grid-cols-[5.5rem_1fr_2rem] items-center gap-[0.65rem] text-[13px]" key={status}>
                        <span className="inline-flex items-center gap-[0.4rem] text-fg-2">
                          <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
                          {statusLabel(status)}
                        </span>
                        <span className="h-[5px] overflow-hidden rounded-[3px] bg-surface-3" aria-hidden="true">
                          <span className="h-full rounded-[3px] bg-accent opacity-80" style={{ width: `${share}%` }} />
                        </span>
                        <span className="text-right font-mono text-[11px] tabular-nums text-fg-3">{count}</span>
                      </div>
                    );
                  })}
                </div>
                <Link
                  href="/admin/inquiries"
                  className="text-link"
                  style={{ marginTop: '1.25rem', fontSize: '0.8125rem' }}
                >
                  Work the pipeline
                  <ArrowRight size={14} className="arrow" />
                </Link>
              </div>
            </section>
          </div>

          <div className="mb-5 grid grid-cols-1 items-start gap-5 min-[1100px]:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
            <section className="panel" aria-labelledby="recent-title">
              <div className="panel__head">
                <h2 className="panel__title" id="recent-title">
                  Latest enquiries
                </h2>
                <Link href="/admin/inquiries" className="text-link" style={{ fontSize: '0.8125rem' }}>
                  All enquiries
                  <ArrowRight size={14} className="arrow" />
                </Link>
              </div>
              {stats.recentInquiries.length === 0 ? (
                <div className="panel__body">
                  <div className="empty-state">
                    <h3>No enquiries yet.</h3>
                    <p>
                      When someone submits the contact form, they appear here with their message and
                      budget.
                    </p>
                    <Link href="/contact" className="btn btn--quiet btn--sm" target="_blank">
                      Open the contact page
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="table-wrap">
                  <table className="table table--stack">
                    <thead>
                      <tr>
                        <th scope="col">Contact</th>
                        <th scope="col">Service</th>
                        <th scope="col">Status</th>
                        <th scope="col">Received</th>
                      </tr>
                    </thead>
                    <tbody>
                      {stats.recentInquiries.map((inquiry) => (
                        <tr key={inquiry.id}>
                          <td data-label="Contact">
                            <p className="table__primary">{inquiry.name}</p>
                            <p className="table__sub">{inquiry.company ?? inquiry.email}</p>
                          </td>
                          <td data-label="Service">
                            <span className="table__sub">{inquiry.service ?? 'General'}</span>
                          </td>
                          <td data-label="Status">
                            <span className={`badge badge--${inquiry.status.toLowerCase()}`}>
                              {statusLabel(inquiry.status)}
                            </span>
                          </td>
                          <td data-label="Received">
                            <span className="table__mono">{formatRelative(inquiry.createdAt)}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            <section className="panel" aria-labelledby="content-title">
              <div className="panel__head">
                <h2 className="panel__title" id="content-title">
                  Publishing
                </h2>
              </div>
              <div className="panel__body">
                <div className="grid gap-3">
                  {[
                    {
                      label: 'Services',
                      published: stats.totals.publishedServices,
                      total: stats.totals.services,
                      href: '/admin/services',
                    },
                    {
                      label: 'Case studies',
                      published: stats.totals.publishedProjects,
                      total: stats.totals.projects,
                      href: '/admin/work',
                    },
                    {
                      label: 'Insights',
                      published: stats.totals.publishedPosts,
                      total: stats.totals.posts,
                      href: '/admin/insights',
                    },
                    {
                      label: 'Team',
                      published: stats.totals.team,
                      total: stats.totals.teamTotal,
                      href: '/admin/team',
                    },
                    {
                      label: 'Testimonials',
                      published: stats.totals.testimonials,
                      total: stats.totals.testimonialTotal,
                      href: '/admin/testimonials',
                    },
                  ].map((row) => (
                    <div className="grid grid-cols-[7rem_minmax(0,1fr)] items-baseline gap-3 text-sm" key={row.label} style={{ gridTemplateColumns: '1fr auto auto', alignItems: 'center' }}>
                      <span className="min-w-0 text-fg [overflow-wrap:anywhere]">{row.label}</span>
                      <span className="table__mono">
                        {row.published}/{row.total}
                      </span>
                      <Link href={row.href} aria-label={`Manage ${row.label}`} className="icon-action">
                        <ArrowRight size={16} />
                      </Link>
                    </div>
                  ))}
                </div>
                <p className="muted" style={{ fontSize: '0.75rem', marginTop: '1rem', lineHeight: 1.5 }}>
                  Published against total records in each collection. Drafts only appear in the
                  admin panel.
                </p>
              </div>
            </section>
          </div>
        </>
      ) : null}
    </>
  );
}
