'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { adminFetch } from '@/lib/admin-client';
import { formatDate } from '@/lib/format';
import { Alert, ArrowLeft } from '../icons';
import { PageHeader } from './page-header';
import { PublishBadge } from './bits';
import { formatTaka } from '@/lib/format';

type ClientRecord = {
  id: string;
  name: string;
  sector: string;
  note: string;
  email: string | null;
  phone: string | null;
  address: string | null;
  linkUrl: string | null;
  logoUrl: string | null;
  published: boolean;
  updatedAt: string;
};

export function ClientDetails({ id }: { id: string }) {
  const [client, setClient] = useState<ClientRecord | null>(null);
  const [error, setError] = useState('');
  const [transactions, setTransactions] = useState<Array<{ id: string; number: string; status: string; issueDate: string; totalMinor: number; paidMinor: number; dueMinor: number }> | null>(null);

  const load = useCallback(async () => {
    try {
      setClient(await adminFetch<ClientRecord>(`clients/${id}`));
      setError('');
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not load client details.');
    }
  }, [id]);

  useEffect(() => {
    if (!client) return;
    adminFetch<Array<{ id: string; number: string; clientName: string; status: string; issueDate: string; totalMinor: number; paidMinor: number; dueMinor: number }>>(`invoices?search=${encodeURIComponent(client.name)}`)
      .then((result) => setTransactions(result.filter((invoice) => invoice.clientName === client.name)))
      .catch(() => setTransactions([]));
  }, [client]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <section className="resource">
      <PageHeader
        title={client?.name ?? 'Client details'}
        description={client?.sector ?? 'Contact information and client profile.'}
        actions={
          <Link href="/admin/clients" className="btn btn--quiet btn--sm">
            <ArrowLeft size={14} />
            Clients
          </Link>
        }
      />

      {error ? (
        <div className="mb-4 rounded-lg border border-danger-wash bg-danger-wash px-3.5 py-3 text-sm text-danger" role="alert">
          <div className="flex items-center gap-2">
            <Alert size={18} />
            {error}
          </div>
          <button type="button" className="btn btn--quiet btn--sm mt-3" onClick={() => void load()}>
            Try again
          </button>
        </div>
      ) : null}

      {!client && !error ? (
        <div className="grid gap-4 min-[900px]:grid-cols-2" aria-busy="true" aria-label="Loading client">
          <div className="skeleton h-56" />
          <div className="skeleton h-56" />
        </div>
      ) : null}

      {client ? (
        <>
        <div className="grid gap-4 min-[900px]:grid-cols-2">
          <section className="panel">
            <div className="panel__head">
              <h2 className="panel__title">Contact details</h2>
            </div>
            <dl className="grid gap-4 p-[1.1rem]">
              <Detail label="Email">
                {client.email ? <a href={`mailto:${client.email}`}>{client.email}</a> : '—'}
              </Detail>
              <Detail label="Phone number">
                {client.phone ? <a href={`tel:${client.phone}`}>{client.phone}</a> : '—'}
              </Detail>
              <Detail label="Address">
                {client.address ? <span className="whitespace-pre-wrap">{client.address}</span> : '—'}
              </Detail>
            </dl>
          </section>

          <section className="panel">
            <div className="panel__head flex-wrap">
              <h2 className="panel__title">Client profile</h2>
              <PublishBadge published={client.published} />
            </div>
            <dl className="grid gap-4 p-[1.1rem]">
              <Detail label="Sector">{client.sector}</Detail>
              <Detail label="What we built">{client.note}</Detail>
              <Detail label="Website or case study">{client.linkUrl ?? '—'}</Detail>
              <Detail label="Last updated">{formatDate(client.updatedAt)}</Detail>
            </dl>
          </section>
        </div>
        <section className="panel mt-4">
          <div className="panel__head flex-wrap">
            <div>
              <h2 className="panel__title">Transactions</h2>
              <p className="mt-1 text-xs text-fg-3">Invoices and recorded payments for this client.</p>
            </div>
            <Link href={`/admin/invoices?search=${encodeURIComponent(client.name)}`} className="btn btn--primary btn--sm">Add transaction</Link>
          </div>
          {transactions === null ? (
            <div className="panel__body" aria-busy="true" aria-label="Loading transactions">
              {Array.from({ length: 4 }, (_, index) => (
                <div className="skeleton skeleton-row" key={index} />
              ))}
            </div>
          ) : transactions.length ? (
            <div className="table-wrap"><table className="table"><thead><tr><th>Invoice</th><th>Date</th><th>Status</th><th>Total</th><th>Paid</th><th>Due</th></tr></thead><tbody>
              {transactions.map((invoice) => <tr key={invoice.id}><td><Link className="table__primary text-link" href={`/admin/invoices?search=${encodeURIComponent(invoice.number)}`}>{invoice.number}</Link></td><td className="table__mono">{formatDate(invoice.issueDate)}</td><td><span className="badge">{invoice.status.replace('_', ' ')}</span></td><td className="table__mono">{formatTaka(invoice.totalMinor)}</td><td className="table__mono">{formatTaka(invoice.paidMinor)}</td><td className="table__mono">{formatTaka(invoice.dueMinor)}</td></tr>)}
            </tbody></table></div>
          ) : <p className="p-4 text-sm text-fg-3">No transactions recorded for this client yet.</p>}
        </section>
        </>
      ) : null}
    </section>
  );
}

function Detail({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-1">
      <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-fg-3">{label}</dt>
      <dd className="break-words text-sm text-fg">{children}</dd>
    </div>
  );
}
