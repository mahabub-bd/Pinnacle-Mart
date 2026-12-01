'use client';

import { adminFetch } from '@/lib/admin-client';
import { formatDate, formatTaka } from '@/lib/format';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { Alert, Archive, CheckCircle, Eye, Pencil } from '../icons';
import { AdminListToolbar } from './list-toolbar';
import { AdminModal } from './modal';
import { AdminPagination, type PageData } from './pagination';
import { TableSkeleton } from './table-skeleton';
import { Toast, useToast } from './toast';

type Vendor = {
  id: string;
  name: string;
  contactName: string | null;
  email: string | null;
  phone: string | null;
  address: string | null;
  notes: string | null;
  active: boolean;
  totalSpentMinor: number;
  expenseCount: number;
  lastActivity: string | null;
};

type VendorPage = PageData<Vendor>;
type VendorTarget = Vendor | 'new';

export function VendorsView({ onViewLedger }: { onViewLedger?: (vendorId: string) => void }) {
  const [vendors, setVendors] = useState<VendorPage | null>(null);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState<VendorTarget | null>(null);
  const { toast, show: showToast, clear } = useToast();

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page) });
      if (debouncedSearch) params.set('search', debouncedSearch);
      setVendors(await adminFetch<VendorPage>(`vendors?${params.toString()}`));
      setError('');
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not load vendors.');
    } finally {
      setLoading(false);
    }
  }, [page, debouncedSearch]);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search.trim()), 300);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch]);

  useEffect(() => { void load(); }, [load]);

  async function toggleActive(vendor: Vendor) {
    try {
      await adminFetch(`vendors/${vendor.id}`, {
        method: 'PATCH',
        body: { active: !vendor.active },
      });
      await load();
      showToast(`${vendor.name} ${vendor.active ? 'archived' : 'activated'}.`);
    } catch (caught) {
      showToast(caught instanceof Error ? caught.message : 'Could not update this vendor.', 'error');
    }
  }

  return (
    <section>
      <div className="mb-4 flex justify-end">
        <button type="button" className="btn btn--primary btn--sm" onClick={() => setEditing('new')}>
          Add vendor
        </button>
      </div>
      <AdminListToolbar
        search={search}
        onSearchChange={setSearch}
        searchLabel="Search vendors"
        placeholder="Search name or contact details"
      />

      {error ? (
        <div className="mb-4 flex items-center gap-2 rounded-lg border border-danger-wash bg-danger-wash px-3.5 py-3 text-sm text-danger" role="alert">
          <Alert size={18} />{error}
          <button type="button" className="ml-auto underline" onClick={() => void load()}>Retry</button>
        </div>
      ) : null}

      {!vendors ? (
        <TableSkeleton label="Loading vendors" />
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Vendor</th>
                <th>Contact</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Last activity</th>
                <th className="text-right">Expenses</th>
                <th className="pl-6">Status</th>
                <th scope="col" className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {vendors.items.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-sm text-fg-3">
                    {debouncedSearch ? 'No vendors match that search.' : 'No vendors yet. Add a vendor to use it on expenses.'}
                  </td>
                </tr>
              ) : vendors.items.map((vendor) => (
                <tr key={vendor.id}>
                  <td className="font-medium text-fg">{vendor.name}</td>
                  <td>{vendor.contactName ?? '—'}</td>
                  <td>{vendor.email ?? '—'}</td>
                  <td>{vendor.phone ?? '—'}</td>
                  <td className="whitespace-nowrap text-xs text-fg-3">{vendor.lastActivity ? formatDate(vendor.lastActivity) : '—'}</td>
                  <td className="whitespace-nowrap text-right font-mono text-xs tabular-nums">
                    {formatTaka(vendor.totalSpentMinor)}
                    <span className="ml-1 text-fg-3">({vendor.expenseCount})</span>
                  </td>
                  <td className="pl-6"><span className={vendor.active ? 'text-green-700' : 'text-fg-3'}>{vendor.active ? 'Active' : 'Inactive'}</span></td>
                  <td>
                    <div className="table__actions">
                      {onViewLedger ? (
                        <button type="button" className="icon-action" aria-label={`View ledger for ${vendor.name}`} title="View ledger" onClick={() => onViewLedger(vendor.id)}>
                          <Eye />
                        </button>
                      ) : (
                        <Link href={`/admin/vendors/${vendor.id}`} className="icon-action" aria-label={`View ledger for ${vendor.name}`} title="View ledger">
                          <Eye />
                        </Link>
                      )}
                      <button type="button" className="icon-action" aria-label={`Edit ${vendor.name}`} title="Edit vendor" onClick={() => setEditing(vendor)}>
                        <Pencil />
                      </button>
                      <button
                        type="button"
                        className="icon-action"
                        aria-label={`${vendor.active ? 'Archive' : 'Activate'} ${vendor.name}`}
                        title={vendor.active ? 'Archive vendor' : 'Activate vendor'}
                        onClick={() => void toggleActive(vendor)}
                      >
                        {vendor.active ? <Archive /> : <CheckCircle />}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {vendors ? (
        <AdminPagination data={vendors} label="vendors" loading={loading} onPageChange={setPage} />
      ) : null}

      {editing ? (
        <VendorForm
          target={editing}
          onCancel={() => setEditing(null)}
          onDone={(message) => {
            setEditing(null);
            showToast(message);
            if (editing === 'new' && page !== 1) setPage(1);
            else void load();
          }}
        />
      ) : null}
      <Toast toast={toast} onClose={clear} />
    </section>
  );
}

function VendorForm({
  target,
  onCancel,
  onDone,
}: {
  target: VendorTarget;
  onCancel: () => void;
  onDone: (message: string) => void;
}) {
  const isNew = target === 'new';
  const [draft, setDraft] = useState(() => isNew ? {
    name: '',
    contactName: '',
    email: '',
    phone: '',
    address: '',
    notes: '',
    active: true,
  } : {
    name: target.name,
    contactName: target.contactName ?? '',
    email: target.email ?? '',
    phone: target.phone ?? '',
    address: target.address ?? '',
    notes: target.notes ?? '',
    active: target.active,
  });
  const [saving, setSaving] = useState(false);
  const { toast, show: showToast, clear } = useToast();

  async function save() {
    if (!draft.name.trim()) {
      showToast('Enter a vendor name.');
      return;
    }
    setSaving(true);
    try {
      const body = {
        name: draft.name.trim(),
        contactName: draft.contactName.trim() || null,
        email: draft.email.trim() || null,
        phone: draft.phone.trim() || null,
        address: draft.address.trim() || null,
        notes: draft.notes.trim() || null,
        active: draft.active,
      };
      if (isNew) await adminFetch('vendors', { method: 'POST', body });
      else await adminFetch(`vendors/${target.id}`, { method: 'PATCH', body });
      onDone(isNew ? 'Vendor added.' : 'Vendor updated.');
    } catch (caught) {
      showToast(caught instanceof Error ? caught.message : 'Could not save this vendor.', 'error');
    } finally {
      setSaving(false);
    }
  }

  return (
    <AdminModal
      title={isNew ? 'Add vendor' : `Edit ${target.name}`}
      subtitle="Manage vendor contact details used for expense records."
      onClose={onCancel}
      size="sm"
      footer={
        <>
          <button type="button" className="btn btn--ghost" onClick={onCancel}>Cancel</button>
          <button type="button" className="btn btn--primary" disabled={saving} onClick={() => void save()}>
            {saving ? 'Saving…' : isNew ? 'Add vendor' : 'Save changes'}
          </button>
        </>
      }
    >
      <div className="field-grid">
        <label className="field">
          <span className="field__label">Vendor name *</span>
          <input className="input" maxLength={120} value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} />
        </label>
        <label className="field">
          <span className="field__label">Contact person</span>
          <input className="input" maxLength={120} value={draft.contactName} onChange={(event) => setDraft({ ...draft, contactName: event.target.value })} />
        </label>
        <label className="field">
          <span className="field__label">Email</span>
          <input className="input" type="email" maxLength={160} value={draft.email} onChange={(event) => setDraft({ ...draft, email: event.target.value })} />
        </label>
        <label className="field">
          <span className="field__label">Phone</span>
          <input className="input" maxLength={40} value={draft.phone} onChange={(event) => setDraft({ ...draft, phone: event.target.value })} />
        </label>
        <label className="field sm:col-span-2">
          <span className="field__label">Address</span>
          <textarea className="textarea" rows={2} value={draft.address} onChange={(event) => setDraft({ ...draft, address: event.target.value })} />
        </label>
        <label className="field sm:col-span-2">
          <span className="field__label">Notes</span>
          <textarea className="textarea" rows={2} value={draft.notes} onChange={(event) => setDraft({ ...draft, notes: event.target.value })} />
        </label>
        <label className="switch sm:col-span-2">
          <input type="checkbox" checked={draft.active} onChange={(event) => setDraft({ ...draft, active: event.target.checked })} />
          Active (available when recording expenses)
        </label>
      </div>
      <Toast toast={toast} onClose={clear} />
    </AdminModal>
  );
}
