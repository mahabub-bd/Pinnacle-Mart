'use client';

import { useCallback, useEffect, useState } from 'react';
import { adminFetch } from '@/lib/admin-client';
import { formatDate, formatRelative, statusLabel } from '@/lib/format';
import type { Inquiry, InquiryList, InquiryStatus, Role } from '@pinnacle/types';
import { Alert, ArrowRight, ChevronLeft, ChevronRight, Close, Loader, Mail, Phone, Search, Trash } from '../icons';
import { Toast, useToast } from './toast';

const tabs: { value: string; label: string }[] = [
  { value: 'ALL', label: 'All' },
  { value: 'NEW', label: 'New' },
  { value: 'CONTACTED', label: 'Contacted' },
  { value: 'QUALIFIED', label: 'Qualified' },
  { value: 'WON', label: 'Won' },
  { value: 'LOST', label: 'Lost' },
];

const statuses: InquiryStatus[] = ['NEW', 'CONTACTED', 'QUALIFIED', 'WON', 'LOST'];

export function InquiryBoard({ role }: { role: Role }) {
  const [data, setData] = useState<InquiryList | null>(null);
  const [status, setStatus] = useState('ALL');
  const [search, setSearch] = useState('');
  const [debounced, setDebounced] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState<Inquiry | null>(null);
  const [notes, setNotes] = useState('');
  const [savingNotes, setSavingNotes] = useState(false);
  const [savingStatus, setSavingStatus] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const { toast, show, clear } = useToast();

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(search.trim()), 300);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    if (!selected) return;
    const body = document.body;
    const previousOverflow = body.style.overflow;
    body.style.overflow = 'hidden';
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSelected(null);
    };
    document.addEventListener('keydown', onKey);
    return () => {
      body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKey);
    };
  }, [selected]);

  useEffect(() => {
    setPage(1);
  }, [status, debounced]);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: '10',
        status,
      });
      if (debounced) params.set('search', debounced);
      setData(await adminFetch<InquiryList>(`inquiries?${params.toString()}`));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not load enquiries.');
    } finally {
      setLoading(false);
    }
  }, [page, status, debounced]);

  useEffect(() => {
    void load();
  }, [load]);

  function openInquiry(inquiry: Inquiry) {
    setSelected(inquiry);
    setNotes(inquiry.notes ?? '');
    setConfirmDelete(false);
  }

  function replaceInquiry(updated: Inquiry) {
    setSelected(updated);
    setData((current) =>
      current
        ? { ...current, items: current.items.map((item) => (item.id === updated.id ? updated : item)) }
        : current,
    );
  }

  async function changeStatus(next: InquiryStatus) {
    if (!selected || next === selected.status) return;
    setSavingStatus(true);
    try {
      const updated = await adminFetch<Inquiry>(`inquiries/${selected.id}`, {
        method: 'PATCH',
        body: { status: next },
      });
      replaceInquiry(updated);
      show(`Enquiry marked ${statusLabel(next).toLowerCase()}.`);
      void load();
    } catch (caught) {
      show(caught instanceof Error ? caught.message : 'Status could not be saved.', 'error');
    } finally {
      setSavingStatus(false);
    }
  }

  async function saveNotes() {
    if (!selected) return;
    setSavingNotes(true);
    try {
      const updated = await adminFetch<Inquiry>(`inquiries/${selected.id}`, {
        method: 'PATCH',
        body: { notes },
      });
      replaceInquiry(updated);
      show('Notes saved.');
    } catch (caught) {
      show(caught instanceof Error ? caught.message : 'Notes could not be saved.', 'error');
    } finally {
      setSavingNotes(false);
    }
  }

  async function removeInquiry() {
    if (!selected) return;
    setDeleting(true);
    try {
      await adminFetch(`inquiries/${selected.id}`, { method: 'DELETE' });
      setSelected(null);
      show('Enquiry deleted.');
      void load();
    } catch (caught) {
      show(caught instanceof Error ? caught.message : 'That could not be deleted.', 'error');
    } finally {
      setDeleting(false);
      setConfirmDelete(false);
    }
  }

  const counts = data?.counts ?? {};

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Enquiries</h1>
          <p>
            Everything submitted through the website contact form. Move each one through the
            pipeline and keep notes on the call.
          </p>
        </div>
      </div>

      <div className="toolbar">
        <div className="tabs" role="tablist" aria-label="Filter by status">
          {tabs.map((tab) => (
            <button
              key={tab.value}
              type="button"
              role="tab"
              aria-selected={status === tab.value}
              className="tab"
              onClick={() => setStatus(tab.value)}
            >
              {tab.label}
              <span className="tab__count">{counts[tab.value] ?? 0}</span>
            </button>
          ))}
        </div>

        <div className="search" style={{ marginLeft: 'auto' }}>
          <Search size={16} />
          <label className="sr-only" htmlFor="inquiry-search">
            Search enquiries
          </label>
          <input
            id="inquiry-search"
            className="input"
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Name, company, email or message…"
          />
        </div>
      </div>

      <div className="panel">
        {error ? (
          <div className="panel__body">
            <div className="form-alert" role="alert">
              <Alert size={16} />
              <span>{error}</span>
            </div>
            <button type="button" className="btn btn--quiet btn--sm" onClick={() => void load()} style={{ marginTop: '0.75rem' }}>
              Try again
            </button>
          </div>
        ) : loading && !data ? (
          <div className="panel__body" aria-busy="true" aria-label="Loading enquiries">
            {Array.from({ length: 6 }, (_, index) => (
              <div className="skeleton skeleton-row" key={index} />
            ))}
          </div>
        ) : !data || data.items.length === 0 ? (
          <div className="panel__body">
            <div className="empty-state">
              <h3>
                {debounced
                  ? `No enquiries match “${debounced}”.`
                  : status === 'ALL'
                    ? 'No enquiries yet.'
                    : `No ${statusLabel(status).toLowerCase()} enquiries.`}
              </h3>
              <p>
                {debounced
                  ? 'Try a shorter search term, or clear the search field.'
                  : 'When someone submits the contact form, the enquiry appears here with their message and budget.'}
              </p>
              {debounced ? (
                <button type="button" className="btn btn--quiet btn--sm" onClick={() => setSearch('')}>
                  Clear search
                </button>
              ) : (
                <a href="/contact" className="btn btn--quiet btn--sm" target="_blank" rel="noreferrer">
                  Open the contact page
                </a>
              )}
            </div>
          </div>
        ) : (
          <>
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th scope="col">Contact</th>
                    <th scope="col">Service</th>
                    <th scope="col">Budget</th>
                    <th scope="col">Status</th>
                    <th scope="col">Received</th>
                    <th scope="col" style={{ textAlign: 'right' }}>
                      Open
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {data.items.map((inquiry) => (
                    <tr key={inquiry.id}>
                      <td data-label="Contact">
                        <button type="button" className="row-button" onClick={() => openInquiry(inquiry)}>
                          <span className="table__primary">{inquiry.name}</span>
                          <span className="table__sub">
                            {inquiry.company ? `${inquiry.company} · ` : ''}
                            {inquiry.email}
                          </span>
                        </button>
                      </td>
                      <td data-label="Service">
                        <span className="table__sub">{inquiry.service ?? 'General enquiry'}</span>
                      </td>
                      <td data-label="Budget">
                        <span className="table__mono">{inquiry.budget ?? '—'}</span>
                      </td>
                      <td data-label="Status">
                        <span className={`badge badge--${inquiry.status.toLowerCase()}`}>
                          {statusLabel(inquiry.status)}
                        </span>
                      </td>
                      <td data-label="Received">
                        <span className="table__mono" title={formatDate(inquiry.createdAt)}>
                          {formatRelative(inquiry.createdAt)}
                        </span>
                      </td>
                      <td data-label="Open">
                        <div className="table__actions">
                          <button
                            type="button"
                            className="icon-action"
                            aria-label={`Open enquiry from ${inquiry.name}`}
                            onClick={() => openInquiry(inquiry)}
                          >
                            <ArrowRight />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="pagination">
              <span>
                Page {data.page} of {data.pageCount} · {data.total} enquir
                {data.total === 1 ? 'y' : 'ies'}
              </span>
              <div className="pagination__buttons">
                <button
                  type="button"
                  className="icon-btn"
                  aria-label="Previous page"
                  disabled={data.page <= 1 || loading}
                  onClick={() => setPage((current) => Math.max(1, current - 1))}
                >
                  <ChevronLeft size={16} />
                </button>
                <button
                  type="button"
                  className="icon-btn"
                  aria-label="Next page"
                  disabled={data.page >= data.pageCount || loading}
                  onClick={() => setPage((current) => current + 1)}
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {selected ? (
        <div
          className="drawer-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSelected(null);
          }}
        >
          <div className="drawer" role="dialog" aria-modal="true" aria-labelledby="inquiry-title">
            <div className="drawer__head">
              <div>
                <p className="eyebrow" style={{ marginBottom: '0.4rem' }}>
                  Enquiry · {formatDate(selected.createdAt)}
                </p>
                <h2 className="dialog__title" id="inquiry-title">
                  {selected.name}
                </h2>
                <p className="dialog__sub">{selected.company ?? selected.email}</p>
              </div>
              <button type="button" className="icon-action" aria-label="Close enquiry" onClick={() => setSelected(null)}>
                <Close />
              </button>
            </div>

            <div className="drawer__body">
              <div className="detail-list">
                <div className="detail-list__row">
                  <span className="detail-list__label">Email</span>
                  <span className="detail-list__value">
                    <a href={`mailto:${selected.email}`} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                      <Mail size={14} />
                      {selected.email}
                    </a>
                  </span>
                </div>
                {selected.phone ? (
                  <div className="detail-list__row">
                    <span className="detail-list__label">Phone</span>
                    <span className="detail-list__value">
                      <a href={`tel:${selected.phone.replace(/[^+\d]/g, '')}`} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                        <Phone size={14} />
                        {selected.phone}
                      </a>
                    </span>
                  </div>
                ) : null}
                <div className="detail-list__row">
                  <span className="detail-list__label">Service</span>
                  <span className="detail-list__value">{selected.service ?? 'General enquiry'}</span>
                </div>
                <div className="detail-list__row">
                  <span className="detail-list__label">Budget</span>
                  <span className="detail-list__value">{selected.budget ?? 'Not specified'}</span>
                </div>
                <div className="detail-list__row">
                  <span className="detail-list__label">Source</span>
                  <span className="detail-list__value">{selected.source}</span>
                </div>
                <div className="detail-list__row">
                  <span className="detail-list__label">Received</span>
                  <span className="detail-list__value">
                    {formatDate(selected.createdAt)} · {formatRelative(selected.createdAt)}
                  </span>
                </div>
              </div>

              <div>
                <p className="field__label" style={{ marginBottom: '0.4rem' }}>
                  Message
                </p>
                <div className="message-box">{selected.message}</div>
              </div>

              <div className="field">
                <label className="field__label" htmlFor="inquiry-status">
                  Pipeline status
                </label>
                <select
                  id="inquiry-status"
                  className="select"
                  value={selected.status}
                  disabled={savingStatus}
                  onChange={(event) => void changeStatus(event.target.value as InquiryStatus)}
                >
                  {statuses.map((item) => (
                    <option key={item} value={item}>
                      {statusLabel(item)}
                    </option>
                  ))}
                </select>
                <p className="field__hint">Saves immediately. The website does not expose this status.</p>
              </div>

              <div className="field">
                <label className="field__label" htmlFor="inquiry-notes">
                  Internal notes
                </label>
                <textarea
                  id="inquiry-notes"
                  className="textarea"
                  rows={5}
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                  placeholder="Call notes, budget confirmation, next step…"
                />
                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
                  <button
                    type="button"
                    className="btn btn--quiet btn--sm"
                    onClick={() => void saveNotes()}
                    disabled={savingNotes || notes === (selected.notes ?? '')}
                  >
                    {savingNotes ? <Loader size={14} /> : null}
                    {savingNotes ? 'Saving…' : 'Save notes'}
                  </button>
                </div>
              </div>
            </div>

            <div className="drawer__foot">
              {role === 'ADMIN' ? (
                confirmDelete ? (
                  <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
                    <span style={{ fontSize: '0.8125rem', color: 'var(--danger)' }}>Delete permanently?</span>
                    <button
                      type="button"
                      className="btn btn--danger btn--sm"
                      onClick={() => void removeInquiry()}
                      disabled={deleting}
                    >
                      {deleting ? 'Deleting…' : 'Yes, delete'}
                    </button>
                    <button
                      type="button"
                      className="btn btn--quiet btn--sm"
                      onClick={() => setConfirmDelete(false)}
                      disabled={deleting}
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button type="button" className="btn btn--quiet btn--sm" onClick={() => setConfirmDelete(true)}>
                    <Trash size={14} />
                    Delete
                  </button>
                )
              ) : (
                <span className="mono" style={{ fontSize: '0.625rem' }}>
                  Editors can update status and notes
                </span>
              )}
              <a href={`mailto:${selected.email}?subject=Your%20enquiry%20to%20Pinnacle%20Mart`} className="btn btn--primary btn--sm">
                <Mail size={14} />
                Reply by email
              </a>
            </div>
          </div>
        </div>
      ) : null}

      <Toast toast={toast} onClose={clear} />
    </>
  );
}
