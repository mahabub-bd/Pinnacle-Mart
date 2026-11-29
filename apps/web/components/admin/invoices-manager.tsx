'use client';

import { adminFetch } from '@/lib/admin-client';
import { formatDate, formatTaka, parseTaka } from '@/lib/format';
import { useCallback, useEffect, useState } from 'react';
import { Alert, FileText, Loader, Pencil, Plus, Trash } from '../icons';
import { AdminListToolbar } from './list-toolbar';
import { AdminModal } from './modal';
import { Toast, useToast } from './toast';

export type InvoiceItemRow = {
  id?: string;
  catalogItemId?: string;
  description: string;
  quantity: number;
  unitPriceMinor: number;
};

export type InvoicePaymentRow = {
  id: string;
  amountMinor: number;
  method: string;
  reference?: string | null;
  note?: string | null;
  paidAt: string;
};

export type AdminInvoice = {
  id: string;
  number: string;
  clientName: string;
  clientEmail?: string | null;
  clientPhone?: string | null;
  clientAddress?: string | null;
  status: 'DRAFT' | 'SENT' | 'PARTIALLY_PAID' | 'PAID' | 'CANCELLED';
  issueDate: string;
  dueDate: string;
  taxRate: number;
  discountMinor: number;
  notes?: string | null;
  items: InvoiceItemRow[];
  payments: InvoicePaymentRow[];
  subtotalMinor: number;
  totalMinor: number;
  paidMinor: number;
  dueMinor: number;
  overdue: boolean;
};

type DraftItem = { catalogItemId?: string; description: string; quantity: string; unitPrice: string };

const STATUS_LABELS: Record<AdminInvoice['status'], string> = {
  DRAFT: 'Draft',
  SENT: 'Sent',
  PARTIALLY_PAID: 'Part paid',
  PAID: 'Paid',
  CANCELLED: 'Cancelled',
};

const STATUS_CLASSES: Record<AdminInvoice['status'], string> = {
  DRAFT: 'bg-slate-100 text-slate-600',
  SENT: 'bg-blue-100 text-blue-700',
  PARTIALLY_PAID: 'bg-amber-100 text-amber-700',
  PAID: 'bg-green-100 text-green-700',
  CANCELLED: 'bg-red-100 text-red-700',
};

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

function plusDays(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

const emptyItem = (): DraftItem => ({ description: '', quantity: '1', unitPrice: '' });

function draftItemsOf(invoice: AdminInvoice): DraftItem[] {
  return invoice.items.map((item) => ({
    catalogItemId: item.catalogItemId,
    description: item.description,
    quantity: String(item.quantity),
    unitPrice: (item.unitPriceMinor / 100).toFixed(2),
  }));
}

function parseDraftItems(items: DraftItem[]): InvoiceItemRow[] | null {
  const rows: InvoiceItemRow[] = [];
  for (const item of items) {
    const unitPriceMinor = parseTaka(item.unitPrice);
    if (!item.description.trim() || item.unitPrice === '' || unitPriceMinor === null) return null;
    rows.push({
      catalogItemId: item.catalogItemId,
      description: item.description.trim(),
      quantity: Math.max(1, Math.round(Number(item.quantity) || 1)),
      unitPriceMinor,
    });
  }
  return rows;
}

export function InvoicesManager() {
  const [invoices, setInvoices] = useState<AdminInvoice[] | null>(null);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState<AdminInvoice | 'new' | null>(null);
  const { toast, show: showToast, clear } = useToast();

  const load = useCallback(async () => {
    try {
      setInvoices(await adminFetch<AdminInvoice[]>('invoices'));
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load invoices.');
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

  if (!invoices) {
    return (
      <section className="resource">
        <div className="flex items-center gap-2 py-10 text-sm text-fg-3">
          <Loader size={18} /> Loading invoices…
        </div>
      </section>
    );
  }

  const q = query.trim().toLowerCase();
  const visible = invoices.filter((invoice) => {
    if (!q) return true;
    return (
      invoice.number.toLowerCase().includes(q) ||
      invoice.clientName.toLowerCase().includes(q) ||
      invoice.status.toLowerCase().includes(q)
    );
  });

  return (
    <section className="resource">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[clamp(1.5rem,2.4vw,1.95rem)] leading-[1.05] tracking-[-0.03em]">Invoices</h1>
          <p className="mt-1.5 max-w-[62ch] text-sm text-fg-3">
            Client invoices in BDT. Record payments and the status updates automatically.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" className="btn btn--primary [--btn-h:2rem] px-4 text-sm" onClick={() => setEditing('new')}>
            <Plus size={16} /> New invoice
          </button>
        </div>
      </header>
      <AdminListToolbar
        search={query}
        onSearchChange={setQuery}
        searchLabel="Search invoices"
        placeholder="Search number, client or status"
      />

      {visible.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-line py-14 text-fg-3">
          <FileText size={22} />
          <p>{query ? 'Nothing matches that search.' : 'No invoices yet.'}</p>
        </div>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Invoice</th>
                <th>Client</th>
                <th>Issued</th>
                <th>Due</th>
                <th>Total</th>
                <th>Due now</th>
                <th>Status</th>
                <th aria-label="Actions" />
              </tr>
            </thead>
            <tbody>
              {visible.map((invoice) => (
                <tr key={invoice.id} className={invoice.overdue ? 'shadow-[inset_3px_0_0_#dc2626]' : undefined}>
                  <td>
                    <span className="table__mono">{invoice.number}</span>
                  </td>
                  <td>{invoice.clientName}</td>
                  <td className="table__mono">{formatDate(invoice.issueDate)}</td>
                  <td className="table__mono">{formatDate(invoice.dueDate)}</td>
                  <td className="table__mono">{formatTaka(invoice.totalMinor)}</td>
                  <td className="table__mono">{formatTaka(invoice.dueMinor)}</td>
                  <td>
                    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${STATUS_CLASSES[invoice.status]}`}>
                      {invoice.overdue ? 'Overdue' : STATUS_LABELS[invoice.status]}
                    </span>
                  </td>
                  <td>
                      <div className="table__actions">
                    <a
                      className="btn btn--quiet btn--sm"
                      href={`/admin/invoices/${invoice.id}/pdf`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      PDF
                    </a>
                    <button
                      type="button"
                      className="icon-action"
                      aria-label={`Edit ${invoice.number}`}
                      onClick={() => setEditing(invoice)}
                    >
                      <Pencil />
                    </button>
                    <button
                      type="button"
                      className="icon-action icon-action--danger"
                      aria-label={`Delete ${invoice.number}`}
                      onClick={() => {
                        void handleDelete(invoice);
                      }}
                    >
                      <Trash />
                    </button>
                      </div>
                    </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {editing ? (
        <InvoiceForm
          target={editing}
          onDone={() => {
            setEditing(null);
            void load();
          }}
          onCancel={() => setEditing(null)}
        />
      ) : null}

      <Toast toast={toast} onClose={clear} />
    </section>
  );

  async function handleDelete(invoice: AdminInvoice) {
    if (!window.confirm(`Delete ${invoice.number}? Payments on it are removed too.`)) return;
    try {
      await adminFetch(`invoices/${invoice.id}`, { method: 'DELETE' });
      showToast(`${invoice.number} deleted.`);
      await load();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not delete the invoice.');
    }
  }
}

type CatalogOption = { id: string; name: string; kind: string; salePriceMinor: number };

function InvoiceForm({
  target,
  onDone,
  onCancel,
}: {
  target: AdminInvoice | 'new';
  onDone: () => void;
  onCancel: () => void;
}) {
  const isNew = target === 'new';
  const source = isNew ? null : target;
  const [clientName, setClientName] = useState(source?.clientName ?? '');
  const [clientEmail, setClientEmail] = useState(source?.clientEmail ?? '');
  const [clientPhone, setClientPhone] = useState(source?.clientPhone ?? '');
  const [clientAddress, setClientAddress] = useState(source?.clientAddress ?? '');
  const [status, setStatus] = useState(source?.status ?? 'DRAFT');
  const [issueDate, setIssueDate] = useState(
    source ? source.issueDate.slice(0, 10) : today(),
  );
  const [dueDate, setDueDate] = useState(source ? source.dueDate.slice(0, 10) : plusDays(30));
  const [taxRate, setTaxRate] = useState(String(source?.taxRate ?? 0));
  const [discount, setDiscount] = useState(
    source ? (source.discountMinor / 100).toFixed(2) : '',
  );
  const [notes, setNotes] = useState(source?.notes ?? '');
  const [items, setItems] = useState<DraftItem[]>(() =>
    source ? draftItemsOf(source) : [emptyItem()],
  );
  const [catalog, setCatalog] = useState<CatalogOption[]>([]);
  const [payments, setPayments] = useState<InvoicePaymentRow[]>(source?.payments ?? []);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('BANK_TRANSFER');
  const [saving, setSaving] = useState(false);
  const { toast, show: showToast, clear } = useToast();

  useEffect(() => {
    adminFetch<CatalogOption[]>('catalog')
      .then(setCatalog)
      .catch(() => setCatalog([]));
  }, []);

  function setItem(index: number, patch: Partial<DraftItem>) {
    setItems((prev) => prev.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  }

  function addCatalogItem(item: CatalogOption) {
    setItems((prev) => {
      const blank = prev.findIndex((row) => !row.description.trim() && !row.unitPrice);
      const next = {
        catalogItemId: item.id,
        description: item.name,
        quantity: '1',
        unitPrice: (item.salePriceMinor / 100).toFixed(2),
      };
      if (blank >= 0) return prev.map((row, i) => (i === blank ? next : row));
      return [...prev, next];
    });
  }

  async function handleSave() {
    const parsedItems = parseDraftItems(items);
    if (!clientName.trim()) {
      showToast('The client name is required.');
      return;
    }
    if (!parsedItems) {
      showToast('Every line item needs a description and a valid price.');
      return;
    }
    if (dueDate < issueDate) {
      showToast('The due date cannot be before the issue date.');
      return;
    }
    setSaving(true);
    try {
      const body = {
        clientName: clientName.trim(),
        clientEmail: clientEmail.trim() || undefined,
        clientPhone: clientPhone.trim() || undefined,
        clientAddress: clientAddress.trim() || undefined,
        status,
        issueDate: new Date(`${issueDate}T00:00:00Z`).toISOString(),
        dueDate: new Date(`${dueDate}T00:00:00Z`).toISOString(),
        taxRate: Math.max(0, Math.round(Number(taxRate) || 0)),
        discountMinor: discount === '' ? 0 : (parseTaka(discount) ?? 0),
        notes: notes.trim() || undefined,
        items: parsedItems,
      };
      if (isNew) {
        await adminFetch<AdminInvoice>('invoices', { method: 'POST', body });
      } else {
        await adminFetch<AdminInvoice>(`invoices/${target.id}`, { method: 'PATCH', body });
      }
      showToast(isNew ? 'Invoice created.' : 'Invoice updated.');
      onDone();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not save the invoice.');
    } finally {
      setSaving(false);
    }
  }

  async function handleAddPayment() {
    if (isNew || !target) return;
    const amountMinor = parseTaka(paymentAmount);
    if (!amountMinor) {
      showToast('Enter the amount that was paid.');
      return;
    }
    try {
      const updated = await adminFetch<AdminInvoice>(`invoices/${target.id}/payments`, {
        method: 'POST',
        body: { amountMinor, method: paymentMethod },
      });
      setPayments(updated.payments);
      setPaymentAmount('');
      showToast('Payment recorded.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not record the payment.');
    }
  }

  async function handleRemovePayment(paymentId: string) {
    if (isNew || !target) return;
    try {
      const updated = await adminFetch<AdminInvoice>(`invoices/${target.id}/payments/${paymentId}`, {
        method: 'DELETE',
      });
      setPayments(updated.payments);
      showToast('Payment removed.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not remove the payment.');
    }
  }

  const subtotal = items.reduce((sum, item) => {
    const price = parseTaka(item.unitPrice) ?? 0;
    const qty = Math.max(1, Math.round(Number(item.quantity) || 1));
    return sum + qty * price;
  }, 0);
  const discountMinor = discount === '' ? 0 : (parseTaka(discount) ?? 0);
  const taxable = Math.max(subtotal - Math.min(discountMinor, subtotal), 0);
  const tax = Math.round((taxable * Math.max(0, Math.round(Number(taxRate) || 0))) / 100);
  const total = taxable + tax;
  const paid = payments.reduce((sum, payment) => sum + payment.amountMinor, 0);

  return (
    <AdminModal
      title={isNew ? 'New invoice' : target.number}
      subtitle="Amounts are in BDT. Status updates automatically as payments are recorded."
      onClose={onCancel}
      size="lg"
      footer={
        <>
          <button type="button" className="btn btn--ghost" onClick={onCancel}>
            Cancel
          </button>
          <button type="button" className="btn btn--primary" disabled={saving} onClick={() => void handleSave()}>
            {saving ? 'Saving…' : isNew ? 'Create invoice' : 'Save changes'}
          </button>
        </>
      }
    >
      <div className="grid gap-6">
          <div className="form-grid">
            <label className="field">
              <span className="field__label">Client name *</span>
              <input className="input" value={clientName} onChange={(e) => setClientName(e.target.value)} />
            </label>
            <label className="field">
              <span className="field__label">Client email</span>
              <input className="input" value={clientEmail} onChange={(e) => setClientEmail(e.target.value)} />
            </label>
            <label className="field">
              <span className="field__label">Client phone</span>
              <input className="input" value={clientPhone} onChange={(e) => setClientPhone(e.target.value)} />
            </label>
            <label className="field">
              <span className="field__label">Status</span>
              <select className="select" value={status} onChange={(e) => setStatus(e.target.value as AdminInvoice['status'])}>
                {Object.entries(STATUS_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              <span className="field__label">Issue date *</span>
              <input className="input" type="date" value={issueDate} onChange={(e) => setIssueDate(e.target.value)} />
            </label>
            <label className="field">
              <span className="field__label">Due date *</span>
              <input className="input" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
            </label>
            <label className="field">
              <span className="field__label">VAT %</span>
              <input className="input" type="number" min={0} max={100} value={taxRate} onChange={(e) => setTaxRate(e.target.value)} />
            </label>
            <label className="field">
              <span className="field__label">Discount (৳)</span>
              <input className="input" value={discount} onChange={(e) => setDiscount(e.target.value)} placeholder="0.00" />
            </label>
            <label className="field field--full">
              <span className="field__label">Client address</span>
              <input className="input" value={clientAddress} onChange={(e) => setClientAddress(e.target.value)} />
            </label>
            <label className="field field--full">
              <span className="field__label">Notes</span>
              <textarea className="textarea" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
            </label>
          </div>

          {catalog.length > 0 ? (
            <div className="mt-4 mb-1.5">
              <span className="field__label">Add from catalog</span>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {catalog.map((item) => (
                  <button key={item.id} type="button" className="btn btn--ghost btn--small" onClick={() => addCatalogItem(item)}>
                    <Plus size={12} /> {item.name} · ৳{(item.salePriceMinor / 100).toLocaleString('en-IN')}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          <div className="mt-5">
            <div className="flex items-center justify-between">
              <span className="field__label">Line items</span>
              <button type="button" className="btn btn--ghost btn--small" onClick={() => setItems((prev) => [...prev, emptyItem()])}>
                <Plus size={12} /> Add item
              </button>
            </div>
            {items.map((item, index) => (
              <div key={index} className="mt-2 grid grid-cols-[1fr_64px_130px_auto] items-center gap-2">
                <input
                  className="input h-10 min-h-0 text-sm"
                  value={item.description}
                  placeholder="What was delivered"
                  onChange={(e) => setItem(index, { description: e.target.value })}
                />
                <input
                  className="input h-10 min-h-0 text-center text-sm"
                  type="number"
                  min={1}
                  value={item.quantity}
                  onChange={(e) => setItem(index, { quantity: e.target.value })}
                />
                <input
                  className="input h-10 min-h-0 text-right text-sm"
                  value={item.unitPrice}
                  placeholder="৳ 0.00"
                  onChange={(e) => setItem(index, { unitPrice: e.target.value })}
                />
                <button
                  type="button"
                  className="btn btn--ghost btn--small"
                  aria-label="Remove item"
                  onClick={() => setItems((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== index) : [emptyItem()]))}
                >
                  <Trash size={14} />
                </button>
              </div>
            ))}
            <dl className="ml-auto mt-4 grid w-[260px] gap-1 text-sm [&_dd]:m-0 [&_dd]:tabular-nums [&_dt]:text-fg-3 [&_div]:flex [&_div]:justify-between">
              <div>
                <dt>Subtotal</dt>
                <dd>{formatTaka(subtotal)}</dd>
              </div>
              <div>
                <dt>VAT</dt>
                <dd>{formatTaka(tax)}</dd>
              </div>
              <div className="border-t-2 border-line pt-1.5 text-[15px] font-bold">
                <dt>Total</dt>
                <dd>{formatTaka(total)}</dd>
              </div>
              <div>
                <dt>Paid</dt>
                <dd>{formatTaka(paid)}</dd>
              </div>
              <div>
                <dt>Due</dt>
                <dd>{formatTaka(Math.max(total - paid, 0))}</dd>
              </div>
            </dl>
          </div>

          {!isNew ? (
            <div className="mt-6 border-t border-line pt-4">
              <span className="field__label">Payments</span>
              {payments.length === 0 ? <p className="text-sm text-fg-3">No payments recorded yet.</p> : (
                <ul className="my-2 grid list-none gap-1.5 p-0">
                  {payments.map((payment) => (
                    <li key={payment.id} className="flex items-center gap-3 text-sm">
                      <span className="table__mono">{formatTaka(payment.amountMinor)}</span>
                      <span className="flex-1">{payment.method.replaceAll('_', ' ').toLowerCase()}</span>
                      <span className="table__mono">{formatDate(payment.paidAt)}</span>
                      <button
                        type="button"
                        className="btn btn--ghost btn--small"
                        aria-label="Remove payment"
                        onClick={() => void handleRemovePayment(payment.id)}
                      >
                        <Trash size={14} />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              <div className="mt-2.5 flex gap-2">
                <input
                  className="input h-10 min-h-0 w-36 text-right"
                  value={paymentAmount}
                  placeholder="Amount (৳)"
                  onChange={(e) => setPaymentAmount(e.target.value)}
                />
                <select className="select h-10 min-h-0" value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
                  <option value="BANK_TRANSFER">Bank transfer</option>
                  <option value="CASH">Cash</option>
                  <option value="CARD">Card</option>
                  <option value="MOBILE_WALLET">Mobile wallet</option>
                  <option value="OTHER">Other</option>
                </select>
                <button type="button" className="btn btn--primary btn--small" onClick={() => void handleAddPayment()}>
                  Record payment
                </button>
              </div>
            </div>
          ) : null}
      </div>
    </AdminModal>
  );
}
