'use client';

import { adminFetch } from '@/lib/admin-client';
import { formatDate, formatTaka, parseTaka } from '@/lib/format';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, Loader, Pencil, Trash, Wallet } from '../icons';
import { AdminListToolbar } from './list-toolbar';
import { AdminModal } from './modal';
import { PageHeader } from './page-header';
import { Toast, useToast } from './toast';

type Expense = {
  id: string;
  category: string;
  description: string;
  vendor?: string | null;
  amountMinor: number;
  currency: 'BDT' | 'USD';
  sourceAmountMinor: number;
  usdToBdtRate: number;
  expenseAccountId: string;
  expenseAccount: { id: string; code: string; name: string; active: boolean };
  paymentAccountId: string;
  paymentAccount: { id: string; code: string; name: string; active: boolean };
  spentAt: string;
};

type AccountOption = { id: string; code: string; name: string };

const CATEGORY_LABELS: Record<string, string> = {
  SALARY: 'Salary',
  SOFTWARE: 'Software',
  MARKETING: 'Marketing',
  INFRASTRUCTURE: 'Infrastructure',
  OFFICE: 'Office',
  TRAVEL: 'Travel',
  DOMAIN_PURCHASE: 'Domain Purchase',
  DOMAIN_RENEWAL: 'Domain Renewal',
  VPS_SERVER_CHARGE: 'VPS Server Charge',
  EMAIL_SUBSCRIPTION_CHARGE: 'Email Subscription Charge',
  BULK_SMS_PURCHASE: 'Bulk SMS Purchase',
  PRODUCT_PURCHASE: 'Product Purchase (COGS)',
  OTHER: 'Other',
};

const CATEGORY_KEYS = Object.keys(CATEGORY_LABELS);
const CATEGORY_ACCOUNT: Record<string, string> = {
  SALARY: 'account_5000',
  SOFTWARE: 'account_5010',
  MARKETING: 'account_5020',
  INFRASTRUCTURE: 'account_5030',
  OFFICE: 'account_5040',
  TRAVEL: 'account_5050',
  DOMAIN_PURCHASE: 'account_5030',
  DOMAIN_RENEWAL: 'account_5030',
  VPS_SERVER_CHARGE: 'account_5100',
  EMAIL_SUBSCRIPTION_CHARGE: 'account_5010',
  BULK_SMS_PURCHASE: 'account_5020',
  PRODUCT_PURCHASE: 'account_5100',
  OTHER: 'account_5060',
};

type Draft = {
  description: string;
  category: string;
  vendor: string;
  amount: string;
  currency: 'BDT' | 'USD';
  expenseAccountId: string;
  paymentAccountId: string;
  spentAt: string;
};

const emptyDraft = (): Draft => ({
  description: '',
  category: 'OTHER',
  vendor: '',
  amount: '',
  currency: 'BDT',
  expenseAccountId: 'account_5060',
  paymentAccountId: 'account_1010',
  spentAt: new Date().toISOString().slice(0, 10),
});

export function ExpensesManager() {
  const [expenses, setExpenses] = useState<Expense[] | null>(null);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [editing, setEditing] = useState<Expense | 'new' | null>(null);
  const { toast, show: showToast, clear } = useToast();

  const load = useCallback(async () => {
    try {
      setExpenses(await adminFetch<Expense[]>('expenses'));
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load expenses.');
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const visible = useMemo(() => {
    const rows = expenses ?? [];
    const q = query.trim().toLowerCase();
    return rows.filter((expense) => {
      if (categoryFilter !== 'ALL' && expense.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        expense.description.toLowerCase().includes(q) ||
        (expense.vendor ?? '').toLowerCase().includes(q) ||
        expense.category.toLowerCase().includes(q)
      );
    });
  }, [expenses, query, categoryFilter]);

  const categoryTotals = useMemo(() => {
    const rows = expenses ?? [];
    const totals = new Map<string, number>();
    for (const expense of rows) {
      totals.set(expense.category, (totals.get(expense.category) ?? 0) + expense.amountMinor);
    }
    return CATEGORY_KEYS.map((key) => ({ key, total: totals.get(key) ?? 0 })).filter(
      (row) => row.total > 0,
    );
  }, [expenses]);

  const visibleTotal = visible.reduce((sum, expense) => sum + expense.amountMinor, 0);
  const vendorOptions = useMemo(
    () => [...new Set((expenses ?? []).map((expense) => expense.vendor?.trim()).filter((vendor): vendor is string => Boolean(vendor)))].sort((a, b) => a.localeCompare(b)),
    [expenses],
  );

  async function handleDelete(expense: Expense) {
    if (!window.confirm(`Delete "${expense.description}"?`)) return;
    try {
      await adminFetch(`expenses/${expense.id}`, { method: 'DELETE' });
      showToast('Expense deleted.');
      await load();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not delete the expense.');
    }
  }

  if (error) {
    return (
      <section className="mb-4 flex items-center gap-2 rounded-lg border border-danger-wash bg-danger-wash px-3.5 py-3 text-sm text-danger">
        <Alert size={18} /> {error}
      </section>
    );
  }

  if (!expenses) {
    return (
      <section className="flex items-center gap-2 py-10 text-sm text-fg-3">
        <Loader size={18} /> Loading expenses…
      </section>
    );
  }

  return (
    <section>
      <PageHeader
        title="Expenses"
        description="Money going out, filed by category. These feed the profit and loss view in Accounting."
        primaryAction={{ label: 'Add expense', onClick: () => setEditing('new') }}
      />

      <AdminListToolbar
        search={query}
        onSearchChange={setQuery}
        searchLabel="Search expenses"
        placeholder="Search description, vendor or category…"
      >
        <div className="tabs" role="tablist" aria-label="Filter by category">
          <button
            type="button"
            role="tab"
            className="tab"
            aria-selected={categoryFilter === 'ALL'}
            onClick={() => setCategoryFilter('ALL')}
          >
            All
          </button>
          {CATEGORY_KEYS.map((key) => (
            <button
              key={key}
              type="button"
              role="tab"
              className="tab"
              aria-selected={categoryFilter === key}
              onClick={() => setCategoryFilter(key)}
            >
              {CATEGORY_LABELS[key]}
            </button>
          ))}
        </div>
      </AdminListToolbar>

      {visible.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-line py-14 text-fg-3">
          <Wallet size={22} />
          <p>{query || categoryFilter !== 'ALL' ? 'Nothing matches that filter.' : 'No expenses recorded yet.'}</p>
        </div>
      ) : (
        <>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Description</th>
                  <th>Category</th>
                  <th>Amount</th>
                  <th aria-label="Actions" />
                </tr>
              </thead>
              <tbody>
                {visible.map((expense) => (
                  <tr key={expense.id}>
                    <td className="whitespace-nowrap font-mono text-xs tabular-nums text-fg-3">
                      {formatDate(expense.spentAt)}
                    </td>
                    <td>
                      <p className="block font-medium leading-[1.35] text-fg">{expense.description}</p>
                      {expense.vendor ? (
                        <p className="mt-[0.1rem] block text-xs leading-[1.4] text-fg-3">{expense.vendor}</p>
                      ) : null}
                    </td>
                    <td>
                      <span className="badge">{CATEGORY_LABELS[expense.category] ?? expense.category}</span>
                    </td>
                    <td className="whitespace-nowrap font-mono text-xs tabular-nums text-fg-3">
                      {formatTaka(expense.amountMinor)}
                      {expense.currency === 'USD' ? (
                        <span className="mt-1 block text-[10px] text-fg-3">
                          USD ${(expense.sourceAmountMinor / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} · rate {expense.usdToBdtRate}
                        </span>
                      ) : null}
                    </td>
                    <td>
                      <div className="table__actions">
                        <button
                          type="button"
                          className="icon-action"
                          aria-label={`Edit ${expense.description}`}
                          onClick={() => setEditing(expense)}
                        >
                          <Pencil />
                        </button>
                        <button
                          type="button"
                          className="icon-action icon-action--danger"
                          aria-label={`Delete ${expense.description}`}
                          onClick={() => void handleDelete(expense)}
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

          <footer className="mt-4 flex flex-wrap items-center justify-between gap-4">
            <span className="mono text-[11px]">
              {visible.length} of {expenses.length} · {formatTaka(visibleTotal)} shown
            </span>
            {categoryTotals.length > 0 ? (
              <div className="flex flex-wrap gap-x-6 gap-y-2">
                {categoryTotals.map((row) => (
                  <span key={row.key} className="text-xs text-fg-3">
                    {CATEGORY_LABELS[row.key]}:{' '}
                    <strong className="font-semibold text-fg">{formatTaka(row.total)}</strong>
                  </span>
                ))}
              </div>
            ) : null}
          </footer>
        </>
      )}

      {editing ? (
        <ExpenseForm
          target={editing}
          vendorOptions={vendorOptions}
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
}

function ExpenseForm({
  target,
  vendorOptions,
  onDone,
  onCancel,
}: {
  target: Expense | 'new';
  vendorOptions: string[];
  onDone: () => void;
  onCancel: () => void;
}) {
  const isNew = target === 'new';
  const [draft, setDraft] = useState<Draft>(() =>
    isNew
      ? emptyDraft()
      : {
        description: target.description,
        category: target.category,
        vendor: target.vendor ?? '',
        amount: ((target.currency === 'USD' ? target.sourceAmountMinor : target.amountMinor) / 100).toFixed(2),
        currency: target.currency ?? 'BDT',
        expenseAccountId: target.expenseAccountId,
        paymentAccountId: target.paymentAccountId,
        spentAt: target.spentAt.slice(0, 10),
      },
  );
  const [saving, setSaving] = useState(false);
  const [expenseAccounts, setExpenseAccounts] = useState<AccountOption[] | null>(null);
  const [paymentAccounts, setPaymentAccounts] = useState<AccountOption[] | null>(null);
  const [accountError, setAccountError] = useState('');
  const [usdToBdtRate, setUsdToBdtRate] = useState<number | null>(null);
  const { toast, show: showToast, clear } = useToast();

  useEffect(() => {
    Promise.all([
      adminFetch<AccountOption[]>('accounts/expense-accounts'),
      adminFetch<AccountOption[]>('accounts/payment-accounts'),
    ])
      .then(([expenseOptions, paymentOptions]) => {
        setExpenseAccounts(expenseOptions);
        setPaymentAccounts(paymentOptions);
      })
      .catch((err) => {
        setAccountError(err instanceof Error ? err.message : 'Could not load accounting accounts.');
      });
  }, []);

  useEffect(() => {
    adminFetch<{ usdToBdtRate: number }>('settings')
      .then((settings) => setUsdToBdtRate(settings.usdToBdtRate ?? 0))
      .catch(() => setUsdToBdtRate(0));
  }, []);

  async function handleSave() {
    const amountMinor = parseTaka(draft.amount);
    if (!draft.description.trim() || !amountMinor) {
      showToast('An expense needs a description and an amount.');
      return;
    }
    if (draft.currency === 'USD' && (!usdToBdtRate || usdToBdtRate <= 0)) {
      showToast('Set the USD to BDT rate in Site settings before recording a USD expense.');
      return;
    }
    if (!expenseAccounts || !paymentAccounts) {
      showToast(accountError || 'Accounting accounts are still loading.');
      return;
    }
    const activeExpenseAccount = expenseAccounts.some((account) => account.id === draft.expenseAccountId);
    const keepingExpenseAccount = !isNew && target.expenseAccountId === draft.expenseAccountId;
    if (!activeExpenseAccount && !keepingExpenseAccount) {
      showToast('Choose an active expense account.');
      return;
    }
    const activePaymentAccount = paymentAccounts.some((account) => account.id === draft.paymentAccountId);
    const keepingPaymentAccount = !isNew && target.paymentAccountId === draft.paymentAccountId;
    if (!activePaymentAccount && !keepingPaymentAccount) {
      showToast('Choose an active cash or bank account for this expense.');
      return;
    }
    setSaving(true);
    try {
      const body = {
        description: draft.description.trim(),
        category: draft.category,
        vendor: draft.vendor.trim() || undefined,
        amountMinor,
        currency: draft.currency,
        expenseAccountId: draft.expenseAccountId,
        paymentAccountId: draft.paymentAccountId,
        spentAt: new Date(`${draft.spentAt}T00:00:00Z`).toISOString(),
      };
      if (isNew) {
        await adminFetch('expenses', { method: 'POST', body });
      } else {
        await adminFetch(`expenses/${target.id}`, { method: 'PATCH', body });
      }
      showToast(isNew ? 'Expense recorded.' : 'Expense updated.');
      onDone();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not save the expense.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <AdminModal
      title={isNew ? 'Add expense' : 'Edit expense'}
      subtitle="Expenses feed the profit and loss numbers in Accounting."
      onClose={onCancel}
      size="sm"
      footer={
        <>
          <button type="button" className="btn btn--ghost" onClick={onCancel}>
            Cancel
          </button>
          <button
            type="button"
            className="btn btn--primary"
            disabled={saving || paymentAccounts === null || expenseAccounts === null}
            onClick={() => void handleSave()}
          >
            {saving ? 'Saving…' : isNew ? 'Record expense' : 'Save changes'}
          </button>
        </>
      }
    >
      <div className="field-grid">
        <label className="field sm:col-span-2">
          <span className="field__label">Description *</span>
          <input className="input"
            value={draft.description}
            onChange={(e) => setDraft({ ...draft, description: e.target.value })}
            placeholder="Renewed hosting"
          />
        </label>
        <label className="field">
          <span className="field__label">Category</span>
          <select
            className="select"
            value={draft.category}
            onChange={(e) => {
              const category = e.target.value;
              setDraft({
                ...draft,
                category,
                expenseAccountId: CATEGORY_ACCOUNT[category] ?? CATEGORY_ACCOUNT.OTHER,
              });
            }}
          >
            {CATEGORY_KEYS.map((key) => (
              <option key={key} value={key}>
                {CATEGORY_LABELS[key]}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span className="field__label">Vendor</span>
          <input className="input"
            list="expense-vendor-options"
            value={draft.vendor}
            onChange={(e) => setDraft({ ...draft, vendor: e.target.value })}
            placeholder="Choose or enter a vendor"
          />
          <datalist id="expense-vendor-options">
            {vendorOptions.map((vendor) => <option key={vendor} value={vendor} />)}
          </datalist>
          <p className="field__hint">Choose a previous vendor or type a new one.</p>
        </label>
        <label className="field">
          <span className="field__label">Expense currency</span>
          <select className="select" value={draft.currency} onChange={(e) => setDraft({ ...draft, currency: e.target.value as Draft['currency'] })}>
            <option value="BDT">BDT</option>
            <option value="USD">USD</option>
          </select>
        </label>
        <label className="field">
          <span className="field__label">Expense account *</span>
          <select
            className="select"
            value={draft.expenseAccountId}
            onChange={(e) => setDraft({ ...draft, expenseAccountId: e.target.value })}
            disabled={expenseAccounts === null}
          >
            {!expenseAccounts ? <option value="account_5060">Loading accounts…</option> : null}
            {expenseAccounts?.map((account) => (
              <option key={account.id} value={account.id}>{account.code} · {account.name}</option>
            ))}
            {!isNew &&
            !expenseAccounts?.some((account) => account.id === target.expenseAccountId) ? (
              <option value={target.expenseAccountId} disabled>
                {target.expenseAccount.code} · {target.expenseAccount.name} (inactive)
              </option>
            ) : null}
          </select>
          {accountError ? <p className="field__error" role="alert">{accountError}</p> : null}
        </label>
        <label className="field">
          <span className="field__label">Paid from *</span>
          <select
            className="select"
            value={draft.paymentAccountId}
            onChange={(e) => setDraft({ ...draft, paymentAccountId: e.target.value })}
            disabled={paymentAccounts === null}
          >
            {!paymentAccounts ? <option value="account_1010">Loading accounts…</option> : null}
            {paymentAccounts?.map((account) => (
              <option key={account.id} value={account.id}>
                {account.code} · {account.name}
              </option>
            ))}
            {!isNew &&
            !paymentAccounts?.some((account) => account.id === target.paymentAccountId) ? (
              <option value={target.paymentAccountId} disabled>
                {target.paymentAccount.code} · {target.paymentAccount.name} (inactive)
              </option>
            ) : null}
          </select>
          {accountError ? <p className="field__error" role="alert">{accountError}</p> : null}
        </label>
        <label className="field">
          <span className="field__label">Amount ({draft.currency}) *</span>
          <input className="input"
            value={draft.amount}
            onChange={(e) => setDraft({ ...draft, amount: e.target.value })}
            placeholder="0.00"
          />
          {draft.currency === 'USD' ? (
            <p className="field__hint">
              {usdToBdtRate && usdToBdtRate > 0
                ? `Converted to BDT using the global rate: 1 USD = BDT ${usdToBdtRate.toLocaleString('en-US')}.`
                : 'Set the USD to BDT rate in Site settings before recording this expense.'}
            </p>
          ) : null}
        </label>
        <label className="field">
          <span className="field__label">Date</span>
          <input className="input"
            type="date"
            value={draft.spentAt}
            onChange={(e) => setDraft({ ...draft, spentAt: e.target.value })}
          />
        </label>
      </div>
      <Toast toast={toast} onClose={clear} />
    </AdminModal>
  );
}
