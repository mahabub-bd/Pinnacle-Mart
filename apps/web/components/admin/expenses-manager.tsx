'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { adminFetch } from '@/lib/admin-client';
import { formatDate, formatTaka, parseTaka } from '@/lib/format';
import { Alert, Loader, Pencil, Plus, Trash, Wallet } from '../icons';
import { AdminModal } from './modal';
import { Toast, useToast } from './toast';

type Expense = {
  id: string;
  category: string;
  description: string;
  vendor?: string | null;
  amountMinor: number;
  spentAt: string;
};

const CATEGORY_LABELS: Record<string, string> = {
  SALARY: 'Salary',
  SOFTWARE: 'Software',
  MARKETING: 'Marketing',
  INFRASTRUCTURE: 'Infrastructure',
  OFFICE: 'Office',
  TRAVEL: 'Travel',
  OTHER: 'Other',
};

const CATEGORY_KEYS = Object.keys(CATEGORY_LABELS);

type Draft = {
  description: string;
  category: string;
  vendor: string;
  amount: string;
  spentAt: string;
};

const emptyDraft = (): Draft => ({
  description: '',
  category: 'OTHER',
  vendor: '',
  amount: '',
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
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[clamp(1.5rem,2.4vw,1.95rem)] leading-[1.05] tracking-[-0.03em]">Expenses</h1>
          <p className="mt-1.5 max-w-[62ch] text-sm text-fg-3">
            Money going out, filed by category. These feed the profit and loss view in Accounting.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" className="btn btn--primary [--btn-h:2rem] px-4 text-sm" onClick={() => setEditing('new')}>
            <Plus size={16} /> Add expense
          </button>
        </div>
      </header>

      <div className="toolbar mb-6 mt-4 flex flex-wrap items-center gap-3">
        <div className="search min-w-[14rem] max-w-none flex-1">
          <SearchIcon />
          <input
            className="input h-10 min-h-0"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search description, vendor or category…"
            aria-label="Search expenses"
          />
        </div>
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
      </div>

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

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="h-4 w-4">
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}

function ExpenseForm({
  target,
  onDone,
  onCancel,
}: {
  target: Expense | 'new';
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
          amount: (target.amountMinor / 100).toFixed(2),
          spentAt: target.spentAt.slice(0, 10),
        },
  );
  const [saving, setSaving] = useState(false);
  const { toast, show: showToast, clear } = useToast();

  async function handleSave() {
    const amountMinor = parseTaka(draft.amount);
    if (!draft.description.trim() || !amountMinor) {
      showToast('An expense needs a description and an amount.');
      return;
    }
    setSaving(true);
    try {
      const body = {
        description: draft.description.trim(),
        category: draft.category,
        vendor: draft.vendor.trim() || undefined,
        amountMinor,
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
          <button type="button" className="btn btn--primary" disabled={saving} onClick={() => void handleSave()}>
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
          <select className="select" value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value })}>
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
            value={draft.vendor}
            onChange={(e) => setDraft({ ...draft, vendor: e.target.value })}
            placeholder="AWS"
          />
        </label>
        <label className="field">
          <span className="field__label">Amount (৳) *</span>
          <input className="input"
            value={draft.amount}
            onChange={(e) => setDraft({ ...draft, amount: e.target.value })}
            placeholder="0.00"
          />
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
