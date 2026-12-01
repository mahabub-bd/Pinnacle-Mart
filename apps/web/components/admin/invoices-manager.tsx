'use client';

import { adminFetch } from '@/lib/admin-client';
import { formatDate, formatTaka, parseTaka } from '@/lib/format';
import dynamic from 'next/dynamic';
import { useCallback, useEffect, useState } from 'react';
import { Alert, FileText, Loader, Pencil, Plus, Trash } from '../icons';
import { AdminListToolbar } from './list-toolbar';
import { AdminModal } from './modal';
import { PageHeader } from './page-header';
import { AdminPagination, type PageData } from './pagination';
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
  usdToBdtRate?: number;
  discountMinor: number;
  revenueAccountId: string;
  discountAccountId: string;
  notes?: string | null;
  items: InvoiceItemRow[];
  payments: InvoicePaymentRow[];
  subtotalMinor: number;
  discountMinorApplied?: number;
  totalMinor: number;
  paidMinor: number;
  dueMinor: number;
  overdue: boolean;
};

type DraftItem = { catalogItemId?: string; description: string; quantity: string; unitPrice: string };

const STATUS_LABELS: Record<AdminInvoice['status'], string> = {
  DRAFT: 'Draft',
  SENT: 'Sent',
  PARTIALLY_PAID: 'Partial Paid',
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

type InvoicePdfSettings = { siteName?: string; email?: string; phone?: string; address?: string };
const PdfDownloadButton = dynamic(
  () => import('./invoice-pdf').then((module) => module.PdfDownloadButton),
  { ssr: false, loading: () => <span className="icon-action" aria-label="Preparing PDF">…</span> },
);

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
  const [invoices, setInvoices] = useState<PageData<AdminInvoice> | null>(null);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState<AdminInvoice | 'new' | null>(null);
  const [paying, setPaying] = useState<AdminInvoice | null>(null);
  const [pdfSettings, setPdfSettings] = useState<InvoicePdfSettings>({});
  const { toast, show: showToast, clear } = useToast();

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page) });
      if (debouncedQuery) params.set('search', debouncedQuery);
      const [invoiceRows, settings] = await Promise.all([
        adminFetch<PageData<AdminInvoice>>(`invoices?${params.toString()}`),
        adminFetch<InvoicePdfSettings>('settings').catch(() => ({} as InvoicePdfSettings)),
      ]);
      setInvoices(invoiceRows);
      if (invoiceRows.page !== page) setPage(invoiceRows.page);
      setPdfSettings(settings);
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load invoices.');
    } finally {
      setLoading(false);
    }
  }, [page, debouncedQuery]);

  const handlePaymentError = useCallback((message: string) => showToast(message, 'error'), [showToast]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(query.trim()), 300);
    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    setPage(1);
  }, [debouncedQuery]);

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

  const visible = invoices.items;

  return (
    <section className="resource">
      <PageHeader
        title="Invoices"
        description="Client invoices in BDT. Record payments and the status updates automatically."
        primaryAction={{ label: 'New invoice', onClick: () => setEditing('new') }}
      />
      <AdminListToolbar
        search={query}
        onSearchChange={setQuery}
        searchLabel="Search invoices"
        placeholder="Search number, client or status"
      />

      {visible.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-line py-14 text-fg-3">
          <FileText size={22} />
          <p>{debouncedQuery ? 'Nothing matches that search.' : 'No invoices yet.'}</p>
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
                <th scope="col" className="text-right">Actions</th>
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
                        className="icon-action"
                        href={`/admin/invoices/${invoice.id}/pdf`}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`View PDF for invoice ${invoice.number}`}
                        title="View PDF"
                      >
                        <FileText size={14} />
                      </a>
                      <PdfDownloadButton
                        invoice={invoice}
                        siteName={pdfSettings.siteName ?? 'Pinnacle Mart'}
                        siteEmail={pdfSettings.email ?? 'contact@mahabub.me'}
                        sitePhone={pdfSettings.phone ?? '01711852202'}
                        siteAddress={pdfSettings.address ?? 'Dhaka 1208\nBangladesh'}
                      />
                      {invoice.dueMinor > 0 && invoice.status !== 'CANCELLED' ? (
                        <button
                          type="button"
                          className="icon-action"
                          aria-label={`Add payment to ${invoice.number}`}
                          title="Add payment"
                          onClick={() => setPaying(invoice)}
                        >
                          <Plus />
                        </button>
                      ) : null}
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

      <AdminPagination
        data={invoices}
        label="invoices"
        loading={loading}
        onPageChange={setPage}
      />

      {editing ? (
        <InvoiceForm
          target={editing}
          onDone={() => {
            setEditing(null);
            if (editing === 'new' && page !== 1) setPage(1);
            else void load();
          }}
          onCancel={() => setEditing(null)}
        />
      ) : null}

      {paying ? (
        <InvoicePaymentModal
          invoice={paying}
          onCancel={() => setPaying(null)}
          onSaved={() => {
            setPaying(null);
            void load();
            showToast('Payment recorded.');
          }}
          onError={handlePaymentError}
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

type CatalogOption = { id: string; name: string; kind: string; salePriceMinor: number; currency: 'BDT' | 'USD' };
type AccountOption = { id: string; code: string; name: string };
type ClientOption = {
  id: string;
  name: string;
  sector: string;
  email?: string | null;
  phone?: string | null;
  address?: string | null;
};
const PAYMENT_ACCOUNT_BY_METHOD: Record<string, string> = {
  CASH: 'account_1000',
  BANK_TRANSFER: 'account_1010',
  CARD: 'account_1020',
  MOBILE_WALLET: 'account_1030',
  OTHER: 'account_1040',
};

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
  const [selectedClientId, setSelectedClientId] = useState('');
  const [clientEmail, setClientEmail] = useState(source?.clientEmail ?? '');
  const [clientPhone, setClientPhone] = useState(source?.clientPhone ?? '');
  const [clientAddress, setClientAddress] = useState(source?.clientAddress ?? '');
  const [status, setStatus] = useState(source?.status ?? 'DRAFT');
  const [issueDate, setIssueDate] = useState(
    source ? source.issueDate.slice(0, 10) : today(),
  );
  const [dueDate, setDueDate] = useState(source ? source.dueDate.slice(0, 10) : plusDays(30));
  const [taxRate, setTaxRate] = useState(String(source?.taxRate ?? 0));
  const [revenueAccountId, setRevenueAccountId] = useState(source?.revenueAccountId ?? 'account_4000');
  const [discountAccountId, setDiscountAccountId] = useState(source?.discountAccountId ?? 'account_4090');
  const [discount, setDiscount] = useState(
    source ? (source.discountMinor / 100).toFixed(2) : '',
  );
  const [usdToBdtRate, setUsdToBdtRate] = useState('');
  const [notes, setNotes] = useState(source?.notes ?? '');
  const [items, setItems] = useState<DraftItem[]>(() =>
    source ? draftItemsOf(source) : [emptyItem()],
  );
  const [clients, setClients] = useState<ClientOption[] | null>(null);
  const [clientListError, setClientListError] = useState('');
  const [catalog, setCatalog] = useState<CatalogOption[]>([]);
  const [revenueAccounts, setRevenueAccounts] = useState<AccountOption[] | null>(null);
  const [discountAccounts, setDiscountAccounts] = useState<AccountOption[] | null>(null);
  const [paymentAccounts, setPaymentAccounts] = useState<AccountOption[] | null>(null);
  const [accountError, setAccountError] = useState('');
  const [payments, setPayments] = useState<InvoicePaymentRow[]>(source?.payments ?? []);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('BANK_TRANSFER');
  const [paymentAccountId, setPaymentAccountId] = useState('account_1010');
  const [saving, setSaving] = useState(false);
  const { toast, show: showToast, clear } = useToast();

  useEffect(() => {
    if (!isNew) return;
    adminFetch<ClientOption[]>('clients')
      .then(setClients)
      .catch((err) => {
        setClientListError(err instanceof Error ? err.message : 'Could not load clients.');
      });
  }, [isNew]);

  useEffect(() => {
    adminFetch<CatalogOption[]>('catalog')
      .then(setCatalog)
      .catch(() => setCatalog([]));
  }, []);

  useEffect(() => {
    adminFetch<{ usdToBdtRate: number }>('settings')
      .then((settings) => setUsdToBdtRate(settings.usdToBdtRate > 0 ? String(settings.usdToBdtRate) : ''))
      .catch(() => setUsdToBdtRate(''));
  }, []);

  useEffect(() => {
    adminFetch<AccountOption[]>('accounts/revenue-accounts')
      .then((revenueOptions) => {
        setRevenueAccounts(revenueOptions);
        // Discount accounts are contra-revenue accounts, so they share the
        // active revenue account list. Keep invoice creation independent from
        // loading the payment accounts used only by the payment editor.
        setDiscountAccounts(revenueOptions);
      })
      .catch((err) => {
        setAccountError(err instanceof Error ? err.message : 'Could not load revenue accounts.');
      });
    adminFetch<AccountOption[]>('accounts/payment-accounts')
      .then(setPaymentAccounts)
      .catch((err) => {
        setAccountError(err instanceof Error ? err.message : 'Could not load payment accounts.');
      });
  }, []);

  function setItem(index: number, patch: Partial<DraftItem>) {
    setItems((prev) => prev.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  }

  function addCatalogItem(item: CatalogOption) {
    const rate = Number(usdToBdtRate);
    if (item.currency === 'USD' && (!Number.isFinite(rate) || rate <= 0)) {
      showToast('Set the USD to BDT rate in Site settings before adding this item.', 'error');
      return;
    }
    const bdtUnitPriceMinor = item.currency === 'USD'
      ? Math.round(item.salePriceMinor * rate)
      : item.salePriceMinor;
    setItems((prev) => {
      const blank = prev.findIndex((row) => !row.description.trim() && !row.unitPrice);
      const next = {
        catalogItemId: item.id,
        description: item.name,
        quantity: '1',
        unitPrice: (bdtUnitPriceMinor / 100).toFixed(2),
      };
      if (blank >= 0) return prev.map((row, i) => (i === blank ? next : row));
      return [...prev, next];
    });
  }

  async function handleSave() {
    const parsedItems = parseDraftItems(items);
    if (!clientName.trim()) {
      showToast('The client name is required.', 'error');
      return;
    }
    if (!parsedItems) {
      showToast('Every line item needs a description and a valid price.', 'error');
      return;
    }
    if (dueDate < issueDate) {
      showToast('The due date cannot be before the issue date.', 'error');
      return;
    }
    if (!revenueAccounts) {
      showToast(accountError || 'Revenue accounts are still loading.', 'error');
      return;
    }
    const activeRevenueAccount = revenueAccounts.some((account) => account.id === revenueAccountId);
    const keepingExistingAccount = !isNew && source?.revenueAccountId === revenueAccountId;
    if (!activeRevenueAccount && !keepingExistingAccount) {
      showToast('Choose an active revenue account.', 'error');
      return;
    }
    if (!discountAccounts) {
      showToast(accountError || 'Discount accounts are still loading.', 'error');
      return;
    }
    const activeDiscountAccount = discountAccounts.some((account) => account.id === discountAccountId);
    const keepingExistingDiscountAccount = !isNew && source?.discountAccountId === discountAccountId;
    if (!activeDiscountAccount && !keepingExistingDiscountAccount) {
      showToast('Choose an active discount account.', 'error');
      return;
    }
    if (discountMinor > 0 && revenueAccountId === discountAccountId) {
      showToast('Choose a separate account for invoice discounts.', 'error');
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
        usdToBdtRate: Number(usdToBdtRate) || 0,
        revenueAccountId,
        discountAccountId,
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
      showToast(err instanceof Error ? err.message : 'Could not save the invoice.', 'error');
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
    if (!paymentAccounts) {
      showToast(accountError || 'Payment accounts are still loading.');
      return;
    }
    if (!paymentAccounts.some((account) => account.id === paymentAccountId)) {
      showToast('Choose an active cash or bank account for this payment.');
      return;
    }
    try {
      const updated = await adminFetch<AdminInvoice>(`invoices/${target.id}/payments`, {
        method: 'POST',
        body: { amountMinor, method: paymentMethod, paymentAccountId },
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
          <button type="button" className="btn btn--primary" disabled={saving || revenueAccounts === null} onClick={() => void handleSave()}>
            {saving ? 'Saving…' : isNew ? 'Create invoice' : 'Save changes'}
          </button>
        </>
      }
    >
      <div className="grid gap-6">
        <div className="form-grid">
          {isNew ? (
            <label className="field field--full">
              <span className="field__label">Choose an existing client</span>
              <select
                className="select"
                value={selectedClientId}
                disabled={clients === null || clients.length === 0}
                onChange={(event) => {
                  const clientId = event.target.value;
                  const client = clients?.find((option) => option.id === clientId);
                  setSelectedClientId(clientId);
                  setClientName(client?.name ?? '');
                  setClientEmail(client?.email ?? '');
                  setClientPhone(client?.phone ?? '');
                  setClientAddress(client?.address ?? '');
                }}
              >
                <option value="">
                  {clients === null ? 'Loading clients…' : clients.length ? 'Select a client…' : 'No clients available'}
                </option>
                {clients?.map((client) => (
                  <option key={client.id} value={client.id}>
                    {client.name} · {client.sector}
                  </option>
                ))}
              </select>
              {clientListError ? <p className="field__error" role="alert">{clientListError}</p> : null}
            </label>
          ) : null}
          <label className="field">
            <span className="field__label">Client name *</span>
            <input
              className="input"
              value={clientName}
              onChange={(event) => {
                setClientName(event.target.value);
                setSelectedClientId('');
              }}
            />
          </label>
          <label className="field">
            <span className="field__label">Client email</span>
            <input
              className="input"
              type="email"
              autoComplete="email"
              placeholder="client@example.com"
              value={clientEmail}
              onChange={(e) => setClientEmail(e.target.value)}
            />
          </label>
          <label className="field">
            <span className="field__label">Client phone</span>
            <input
              className="input"
              type="tel"
              autoComplete="tel"
              placeholder="+880 1XXX-XXXXXX"
              value={clientPhone}
              onChange={(e) => setClientPhone(e.target.value)}
            />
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
            <span className="field__label">Revenue account *</span>
            <select
              className="select"
              value={revenueAccountId}
              onChange={(e) => setRevenueAccountId(e.target.value)}
              disabled={revenueAccounts === null}
            >
              {!revenueAccounts ? <option value="account_4000">Loading accounts…</option> : null}
              {revenueAccounts?.map((account) => (
                <option key={account.id} value={account.id}>{account.code} · {account.name}</option>
              ))}
              {!isNew &&
              !revenueAccounts?.some((account) => account.id === source?.revenueAccountId) ? (
                <option value={source?.revenueAccountId} disabled>
                  Existing account (inactive)
                </option>
              ) : null}
            </select>
            {accountError ? <p className="field__error" role="alert">{accountError}</p> : null}
          </label>
          <label className="field">
            <span className="field__label">Discount (BDT)</span>
            <input className="input" value={discount} onChange={(e) => setDiscount(e.target.value)} placeholder="0.00" />
          </label>
          <label className="field">
            <span className="field__label">Discount account *</span>
            <select
              className="select"
              value={discountAccountId}
              onChange={(e) => setDiscountAccountId(e.target.value)}
              disabled={discountAccounts === null}
            >
              {!discountAccounts ? <option value="account_4090">Loading accounts…</option> : null}
              {discountAccounts?.map((account) => (
                <option key={account.id} value={account.id}>{account.code} · {account.name}</option>
              ))}
              {!isNew && !discountAccounts?.some((account) => account.id === source?.discountAccountId) ? (
                <option value={source?.discountAccountId} disabled>Existing account (inactive)</option>
              ) : null}
            </select>
            <span className="field__hint">Discounts are posted as a debit to this contra-revenue account.</span>
          </label>
          <label className="field field--full">
            <span className="field__label">Client address</span>
            <textarea
              className="textarea"
              rows={2}
              autoComplete="street-address"
              placeholder="Street, area, city, country"
              value={clientAddress}
              onChange={(e) => setClientAddress(e.target.value)}
            />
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
                  <Plus size={12} /> {item.name} · {item.currency === 'USD' ? 'USD $' : 'BDT '}{(item.salePriceMinor / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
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
                placeholder="BDT  0.00"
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
                placeholder="Amount (BDT )"
                onChange={(e) => setPaymentAmount(e.target.value)}
              />
              <select
                className="select h-10 min-h-0"
                value={paymentMethod}
                onChange={(e) => {
                  setPaymentMethod(e.target.value);
                  setPaymentAccountId(PAYMENT_ACCOUNT_BY_METHOD[e.target.value] ?? PAYMENT_ACCOUNT_BY_METHOD.OTHER);
                }}
              >
                <option value="BANK_TRANSFER">Bank transfer</option>
                <option value="CASH">Cash</option>
                <option value="CARD">Card</option>
                <option value="MOBILE_WALLET">Mobile wallet</option>
                <option value="OTHER">Other</option>
              </select>
              <select
                className="select h-10 min-h-0"
                value={paymentAccountId}
                onChange={(e) => setPaymentAccountId(e.target.value)}
                disabled={paymentAccounts === null}
                aria-label="Deposit payment to account"
              >
                {!paymentAccounts ? <option value="account_1010">Loading accounts…</option> : null}
                {paymentAccounts?.map((account) => (
                  <option key={account.id} value={account.id}>{account.code} · {account.name}</option>
                ))}
              </select>
              <button
                type="button"
                className="btn btn--primary btn--small"
                disabled={paymentAccounts === null}
                onClick={() => void handleAddPayment()}
              >
                Record payment
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </AdminModal>
  );
}

function InvoicePaymentModal({
  invoice,
  onCancel,
  onSaved,
  onError,
}: {
  invoice: AdminInvoice;
  onCancel: () => void;
  onSaved: () => void;
  onError: (message: string) => void;
}) {
  const [amount, setAmount] = useState((invoice.dueMinor / 100).toFixed(2));
  const [method, setMethod] = useState('BANK_TRANSFER');
  const [paymentAccountId, setPaymentAccountId] = useState(PAYMENT_ACCOUNT_BY_METHOD.BANK_TRANSFER);
  const [reference, setReference] = useState('');
  const [note, setNote] = useState('');
  const [accounts, setAccounts] = useState<AccountOption[] | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    adminFetch<AccountOption[]>('accounts/payment-accounts')
      .then(setAccounts)
      .catch((err) => onError(err instanceof Error ? err.message : 'Could not load payment accounts.'));
  }, [onError]);

  async function savePayment() {
    const amountMinor = parseTaka(amount);
    if (!amountMinor || amountMinor <= 0) {
      onError('Enter a valid payment amount.');
      return;
    }
    if (amountMinor > invoice.dueMinor) {
      onError('Payment cannot be greater than the amount due.');
      return;
    }
    if (!accounts?.some((account) => account.id === paymentAccountId)) {
      onError('Choose an active account to receive this payment.');
      return;
    }

    setSaving(true);
    try {
      await adminFetch<AdminInvoice>(`invoices/${invoice.id}/payments`, {
        method: 'POST',
        body: {
          amountMinor,
          method,
          paymentAccountId,
          reference: reference.trim() || undefined,
          note: note.trim() || undefined,
        },
      });
      onSaved();
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Could not record the payment.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <AdminModal
      title="Add payment"
      subtitle={`${invoice.number} · ${invoice.clientName} · ${formatTaka(invoice.dueMinor)} due`}
      onClose={onCancel}
      size="sm"
      footer={
        <>
          <button type="button" className="btn btn--ghost" onClick={onCancel}>Cancel</button>
          <button type="button" className="btn btn--primary" disabled={saving || accounts === null} onClick={() => void savePayment()}>
            {saving ? 'Saving…' : 'Record payment'}
          </button>
        </>
      }
    >
      <div className="grid gap-4">
        <label className="field">
          <span className="field__label">Payment amount (BDT) *</span>
          <input className="input" inputMode="decimal" value={amount} onChange={(event) => setAmount(event.target.value)} autoFocus />
        </label>
        <label className="field">
          <span className="field__label">Payment method *</span>
          <select
            className="select"
            value={method}
            onChange={(event) => {
              setMethod(event.target.value);
              setPaymentAccountId(PAYMENT_ACCOUNT_BY_METHOD[event.target.value] ?? PAYMENT_ACCOUNT_BY_METHOD.OTHER);
            }}
          >
            <option value="BANK_TRANSFER">Bank transfer</option>
            <option value="CASH">Cash</option>
            <option value="CARD">Card</option>
            <option value="MOBILE_WALLET">Mobile wallet</option>
            <option value="OTHER">Other</option>
          </select>
        </label>
        <label className="field">
          <span className="field__label">Deposit account *</span>
          <select className="select" value={paymentAccountId} onChange={(event) => setPaymentAccountId(event.target.value)} disabled={accounts === null}>
            {!accounts ? <option value="account_1010">Loading accounts…</option> : null}
            {accounts?.map((account) => <option key={account.id} value={account.id}>{account.code} · {account.name}</option>)}
          </select>
        </label>
        <label className="field">
          <span className="field__label">Reference</span>
          <input className="input" value={reference} onChange={(event) => setReference(event.target.value)} placeholder="Transaction ID or cheque number" />
        </label>
        <label className="field">
          <span className="field__label">Note</span>
          <textarea className="textarea" rows={2} value={note} onChange={(event) => setNote(event.target.value)} placeholder="Optional payment note" />
        </label>
      </div>
    </AdminModal>
  );
}
