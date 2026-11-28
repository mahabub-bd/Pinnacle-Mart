'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { adminFetch } from '@/lib/admin-client';
import { formatRelative, statusLabel } from '@/lib/format';
import type { DashboardStats } from '@pinnacle/types';
import { Alert, ArrowRight } from '../icons';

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
      <div className="page-head">
        <div>
          <h1>Welcome back, {firstName}.</h1>
          <p>Enquiries, publishing status and the numbers behind the website.</p>
        </div>
        <div className="page-head__actions">
          <Link href="/admin/inquiries" className="btn btn--quiet btn--sm">
            Open enquiries
          </Link>
          <Link href="/admin/insights" className="btn btn--primary btn--sm">
            Write an insight
            <ArrowRight size={15} className="arrow" />
          </Link>
        </div>
      </div>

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
          <div className="stat-grid">
            {Array.from({ length: 4 }, (_, index) => (
              <div className="stat" key={index}>
                <div className="skeleton" style={{ height: '0.6rem', width: '55%' }} />
                <div className="skeleton" style={{ height: '2rem', width: '35%', marginTop: '0.5rem' }} />
                <div className="skeleton" style={{ height: '0.6rem', width: '70%' }} />
              </div>
            ))}
          </div>
          <div className="dash-grid">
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
          <div className="stat-grid">
            <div className="stat">
              <span className="stat__label">New enquiries</span>
              <span className="stat__value">{stats.totals.newInquiries}</span>
              <span className="stat__note">
                {stats.totals.newInquiries > 0 ? (
                  <>
                    <strong>Need a first reply</strong> from the team
                  </>
                ) : (
                  'Everything has been answered'
                )}
              </span>
            </div>
            <div className="stat">
              <span className="stat__label">Active pipeline</span>
              <span className="stat__value">{stats.totals.activePipeline}</span>
              <span className="stat__note">Contacted or qualified</span>
            </div>
            <div className="stat">
              <span className="stat__label">Won</span>
              <span className="stat__value">{stats.totals.won}</span>
              <span className="stat__note">of {stats.totals.inquiries} enquiries received</span>
            </div>
            <div className="stat">
              <span className="stat__label">Drafts</span>
              <span className="stat__value">{stats.totals.drafts}</span>
              <span className="stat__note">Articles not yet published</span>
            </div>
          </div>

          <div className="dash-grid">
            <section className="panel" aria-labelledby="chart-title">
              <div className="panel__head">
                <h2 className="panel__title" id="chart-title">
                  Enquiries, last 14 days
                </h2>
                <span className="mono">{totalInWindow} total</span>
              </div>
              <div className="panel__body">
                <div
                  className="chart"
                  role="img"
                  aria-label={`Enquiry volume for the last 14 days. ${totalInWindow} enquiries in total, peak of ${maxCount} in a day.`}
                >
                  {stats.series.map((point) => (
                    <div className="chart__col" key={point.date}>
                      <div
                        className={`chart__bar ${point.count === 0 ? 'chart__bar--empty' : ''}`}
                        style={{
                          height: point.count === 0 ? '2px' : `${Math.round((point.count / maxCount) * 100)}%`,
                        }}
                        title={`${point.label}: ${point.count} enquir${point.count === 1 ? 'y' : 'ies'}`}
                      />
                      <span className="chart__label" aria-hidden="true">
                        {point.label.split(' ')[0]}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="chart__legend">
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
                <div className="status-list">
                  {statuses.map((status) => {
                    const count = stats.statusCounts[status] ?? 0;
                    const share = stats.totals.inquiries ? (count / stats.totals.inquiries) * 100 : 0;
                    return (
                      <div className="status-row" key={status}>
                        <span className="status-row__label">
                          <span className="status-row__dot" aria-hidden="true" />
                          {statusLabel(status)}
                        </span>
                        <span className="status-row__track" aria-hidden="true">
                          <span className="status-row__fill" style={{ width: `${share}%` }} />
                        </span>
                        <span className="status-row__count">{count}</span>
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

          <div className="dash-grid">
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
                <div className="detail-list">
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
                    <div className="detail-list__row" key={row.label} style={{ gridTemplateColumns: '1fr auto auto', alignItems: 'center' }}>
                      <span className="detail-list__value">{row.label}</span>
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
