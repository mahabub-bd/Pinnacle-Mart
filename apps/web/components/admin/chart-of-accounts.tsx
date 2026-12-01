'use client';

import { useCallback, useEffect, useState } from 'react';
import { adminFetch } from '@/lib/admin-client';
import { formatBdt, parseTaka } from '@/lib/format';
import { Alert, Pencil } from '../icons';
import { AdminModal } from './modal';
import { PageHeader } from './page-header';
import { AdminListToolbar } from './list-toolbar';
import { AdminPagination, type PageData } from './pagination';
import { Toast, useToast } from './toast';
import { AccountJournalViewModal, ManualJournalModal } from './account-journal-modals';

type AccountType = 'ASSET' | 'LIABILITY' | 'EQUITY' | 'REVENUE' | 'EXPENSE';

type ChartAccount = {
  id: string;
  code: string;
  name: string;
  type: AccountType;
  active: boolean;
  isSystem: boolean;
  isPaymentAccount: boolean;
  balanceMinor: number;
};

type AccountsPage = PageData<ChartAccount> & {
  summary: {
    total: number;
    active: number;
    byType: Record<AccountType, { count: number; balanceMinor: number }>;
  };
};

type AccountDraft = {
  code: string;
  name: string;
  type: AccountType;
  active: boolean;
  isPaymentAccount: boolean;
};

const ACCOUNT_TYPES: { value: AccountType; label: string }[] = [
  { value: 'ASSET', label: 'Asset' },
  { value: 'LIABILITY', label: 'Liability' },
  { value: 'EQUITY', label: 'Equity' },
  { value: 'REVENUE', label: 'Revenue' },
  { value: 'EXPENSE', label: 'Expense' },
];

export function ChartOfAccounts() {
  const [accounts, setAccounts] = useState<AccountsPage | null>(null);
  const [actionAccounts, setActionAccounts] = useState<ChartAccount[] | null>(null);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState<ChartAccount | 'new' | null>(null);
  const [journalAction, setJournalAction] = useState<'transfer' | 'opening' | null>(null);
  const [journalAccount, setJournalAccount] = useState<ChartAccount | null>(null);
  const [manualJournal, setManualJournal] = useState(false);
  const { toast, show: showToast, clear } = useToast();

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page) });
      if (debouncedSearch) params.set('search', debouncedSearch);
      const result = await adminFetch<AccountsPage>(`accounts?${params.toString()}`);
      setAccounts(result);
      if (result.page !== page) setPage(result.page);
      setError('');
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not load chart of accounts.');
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

  useEffect(() => {
    void load();
  }, [load]);

  async function toggleActive(account: ChartAccount) {
    try {
      await adminFetch(`accounts/${account.id}`, {
        method: 'PATCH',
        body: { active: !account.active },
      });
      void load();
      showToast(`${account.name} ${account.active ? 'deactivated' : 'activated'}.`);
    } catch (caught) {
      showToast(caught instanceof Error ? caught.message : 'Could not update the account.', 'error');
    }
  }

  async function openJournalAction(mode: 'transfer' | 'opening') {
    try {
      setActionAccounts(await adminFetch<ChartAccount[]>('accounts'));
      setJournalAction(mode);
    } catch (caught) {
      showToast(caught instanceof Error ? caught.message : 'Could not load account options.', 'error');
    }
  }

  async function openManualJournal() {
    try {
      setActionAccounts(await adminFetch<ChartAccount[]>('accounts'));
      setManualJournal(true);
    } catch (caught) {
      showToast(caught instanceof Error ? caught.message : 'Could not load account options.', 'error');
    }
  }

  const statCards = accounts ? [
    { label: 'Total accounts', value: String(accounts.summary.total), sub: `${accounts.summary.active} active` },
    ...ACCOUNT_TYPES.map(({ value, label }) => ({
      label: `${label} balance`,
      value: formatBdt(accounts.summary.byType[value].balanceMinor),
      sub: `${accounts.summary.byType[value].count} accounts`,
    })),
  ] : null;

  return (
    <section>
      <PageHeader
        title="Chart of accounts"
        description="Manage the accounts used to classify and balance invoices, payments, and expenses."
        primaryAction={{ label: 'Add account', onClick: () => setEditing('new') }}
      />

      <AdminListToolbar
        search={search}
        onSearchChange={setSearch}
        searchLabel="Search accounts"
        placeholder="Search code, name or type"
      />

      <div className="mb-4 flex flex-wrap justify-end gap-2">
        <button type="button" className="btn btn--primary btn--sm" disabled={!accounts} onClick={() => void openManualJournal()}>
          Post journal entry
        </button>
        <button type="button" className="btn btn--ghost btn--sm" disabled={!accounts} onClick={() => void openJournalAction('opening')}>
          Add opening balance
        </button>
        <button type="button" className="btn btn--ghost btn--sm" disabled={!accounts} onClick={() => void openJournalAction('transfer')}>
          Transfer cash / bank
        </button>
      </div>

      {statCards ? (
        <div className="mb-6 grid grid-cols-[repeat(auto-fit,minmax(180px,1fr))] gap-3">
          {statCards.map((card) => <AccountStatCard key={card.label} {...card} />)}
        </div>
      ) : null}

      {error ? (
        <div className="mb-4 flex items-center gap-2 rounded-lg border border-danger-wash bg-danger-wash px-3.5 py-3 text-sm text-danger" role="alert">
          <Alert size={18} />
          <span>{error}</span>
          <button type="button" className="ml-auto underline" onClick={() => void load()}>
            Retry
          </button>
        </div>
      ) : null}

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Code</th>
              <th>Account</th>
              <th>Type</th>
              <th>Expense payment</th>
              <th className="text-right">Balance</th>
              <th className="pl-6">Status</th>
              <th aria-label="Actions" />
            </tr>
          </thead>
          <tbody>
            {accounts === null ? (
              <tr><td colSpan={7} className="py-8 text-center text-fg-3">Loading accounts…</td></tr>
            ) : accounts.items.length === 0 ? (
              <tr><td colSpan={7} className="py-8 text-center text-fg-3">No accounts found.</td></tr>
            ) : (
              accounts.items.map((account) => (
                <tr key={account.id}>
                  <td className="whitespace-nowrap font-mono text-xs tabular-nums text-fg-3">{account.code}</td>
                  <td>
                    <span className="font-medium text-fg">{account.name}</span>
                  </td>
                  <td><span className="badge">{account.type.toLowerCase()}</span></td>
                  <td>{account.isPaymentAccount ? 'Yes' : '—'}</td>
                  <td className="whitespace-nowrap text-right font-mono text-xs tabular-nums text-fg-3">
                    {formatBdt(account.balanceMinor)}
                  </td>
                  <td className="pl-6">
                    <span className={account.active ? 'text-green-700' : 'text-fg-3'}>
                      {account.active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td>
                    <div className="table__actions">
                      <button
                        type="button"
                        className="btn btn--quiet btn--sm"
                        onClick={() => setJournalAccount(account)}
                      >
                        Journal
                      </button>
                      {!account.isSystem ? (
                        <>
                          <button
                            type="button"
                            className="icon-action"
                            aria-label={`Edit ${account.name}`}
                            onClick={() => setEditing(account)}
                          >
                            <Pencil />
                          </button>
                          <button
                            type="button"
                            className="btn btn--quiet btn--sm"
                            onClick={() => void toggleActive(account)}
                          >
                            {account.active ? 'Deactivate' : 'Activate'}
                          </button>
                        </>
                      ) : null}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {accounts ? (
        <AdminPagination
          data={accounts}
          label="accounts"
          loading={loading}
          onPageChange={setPage}
        />
      ) : null}

      {editing ? (
        <AccountForm
          target={editing}
          onCancel={() => setEditing(null)}
          onDone={() => {
            setEditing(null);
            if (editing === 'new' && page !== 1) setPage(1);
            else void load();
          }}
        />
      ) : null}
      {journalAction && actionAccounts ? (
        <AccountJournalModal
          mode={journalAction}
          accounts={actionAccounts}
          onCancel={() => {
            setJournalAction(null);
            setActionAccounts(null);
          }}
          onError={(message) => showToast(message, 'error')}
          onDone={() => {
            setJournalAction(null);
            setActionAccounts(null);
            void load();
            showToast(journalAction === 'transfer' ? 'Transfer recorded.' : 'Opening balance recorded.');
          }}
        />
      ) : null}
      {journalAccount ? (
        <AccountJournalViewModal
          account={journalAccount}
          onClose={() => setJournalAccount(null)}
        />
      ) : null}
      {manualJournal && actionAccounts ? (
        <ManualJournalModal
          accounts={actionAccounts}
          onCancel={() => {
            setManualJournal(false);
            setActionAccounts(null);
          }}
          onDone={() => {
            setManualJournal(false);
            setActionAccounts(null);
            void load();
            showToast('Journal entry posted.');
          }}
        />
      ) : null}
      <Toast toast={toast} onClose={clear} />
    </section>
  );
}

function AccountJournalModal({
  mode,
  accounts,
  onCancel,
  onDone,
  onError,
}: {
  mode: 'transfer' | 'opening';
  accounts: ChartAccount[];
  onCancel: () => void;
  onDone: () => void;
  onError: (message: string) => void;
}) {
  const assetAccounts = accounts.filter((account) => account.active && account.type === 'ASSET' && account.isPaymentAccount);
  const equityAccounts = accounts.filter((account) => account.active && account.type === 'EQUITY');
  const [fromAccountId, setFromAccountId] = useState(assetAccounts[0]?.id ?? '');
  const [toAccountId, setToAccountId] = useState(
    mode === 'transfer' ? assetAccounts[1]?.id ?? '' : equityAccounts[0]?.id ?? '',
  );
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [entryDate, setEntryDate] = useState(new Date().toISOString().slice(0, 10));
  const [saving, setSaving] = useState(false);
  const targetAccounts = mode === 'transfer' ? assetAccounts : equityAccounts;
  const sourceAccount = assetAccounts.find((account) => account.id === fromAccountId);
  const destinationAccount = targetAccounts.find((account) => account.id === toAccountId);
  const amountMinor = parseTaka(amount) ?? 0;

  async function save() {
    const amountMinor = parseTaka(amount);
    if (!amountMinor || amountMinor <= 0) {
      onError('Enter an amount greater than zero.');
      return;
    }
    if (!fromAccountId || !toAccountId) {
      onError(mode === 'transfer' ? 'Choose source and destination accounts.' : 'Choose a cash/bank and equity account.');
      return;
    }
    if (mode === 'transfer' && fromAccountId === toAccountId) {
      onError('Choose two different accounts for the transfer.');
      return;
    }
    if (mode === 'transfer' && sourceAccount && amountMinor > sourceAccount.balanceMinor) {
      onError(`Transfer amount exceeds the available balance of ${formatBdt(sourceAccount.balanceMinor)}.`);
      return;
    }
    setSaving(true);
    try {
      const body = {
        ...(mode === 'transfer'
          ? { fromAccountId, toAccountId }
          : { assetAccountId: fromAccountId, equityAccountId: toAccountId }),
        amountMinor,
        entryDate: new Date(`${entryDate}T00:00:00Z`).toISOString(),
        description: description.trim() || undefined,
      };
      await adminFetch(`accounts/${mode === 'transfer' ? 'transfer' : 'opening-balance'}`, { method: 'POST', body });
      onDone();
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Could not save the accounting entry.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <AdminModal
      title={mode === 'transfer' ? 'Transfer cash / bank' : 'Add opening balance'}
      subtitle={mode === 'transfer'
        ? 'Move funds between two cash or bank accounts. Total assets stay the same.'
        : 'Debit a cash/bank account and credit equity to record starting funds.'}
      onClose={onCancel}
      size="sm"
      footer={
        <>
          <button type="button" className="btn btn--ghost" onClick={onCancel}>Cancel</button>
          <button type="button" className="btn btn--primary" disabled={saving} onClick={() => void save()}>
            {saving ? 'Saving…' : mode === 'transfer' ? 'Record transfer' : 'Record opening balance'}
          </button>
        </>
      }
    >
      <div className="grid gap-4">
        <label className="field">
          <span className="field__label">{mode === 'transfer' ? 'From account *' : 'Opening asset account *'}</span>
          <select className="select" value={fromAccountId} onChange={(event) => setFromAccountId(event.target.value)}>
            <option value="">Choose an account…</option>
            {assetAccounts.map((account) => <option key={account.id} value={account.id}>{account.code} · {account.name} · {formatBdt(account.balanceMinor)}</option>)}
          </select>
          {sourceAccount ? <span className="field__hint">Current balance: {formatBdt(sourceAccount.balanceMinor)}</span> : null}
        </label>
        <label className="field">
          <span className="field__label">{mode === 'transfer' ? 'To account *' : 'Equity account *'}</span>
          <select className="select" value={toAccountId} onChange={(event) => setToAccountId(event.target.value)}>
            <option value="">Choose an account…</option>
            {targetAccounts.map((account) => <option key={account.id} value={account.id}>{account.code} · {account.name} · {formatBdt(account.balanceMinor)}</option>)}
          </select>
          {destinationAccount ? <span className="field__hint">Current balance: {formatBdt(destinationAccount.balanceMinor)}</span> : null}
        </label>
        <label className="field">
          <span className="field__label">Amount (BDT) *</span>
          <input className="input" inputMode="decimal" value={amount} onChange={(event) => setAmount(event.target.value)} placeholder="0.00" />
        </label>
        {mode === 'transfer' && sourceAccount && destinationAccount && amountMinor > 0 ? (
          <div className="rounded-lg border border-line bg-surface-2 p-3 text-sm">
            <p className="font-semibold">Balance preview after transfer</p>
            <p className="mt-1 text-fg-2">{sourceAccount.name}: {formatBdt(sourceAccount.balanceMinor - amountMinor)}</p>
            <p className="text-fg-2">{destinationAccount.name}: {formatBdt(destinationAccount.balanceMinor + amountMinor)}</p>
          </div>
        ) : null}
        <label className="field">
          <span className="field__label">Date *</span>
          <input className="input" type="date" value={entryDate} onChange={(event) => setEntryDate(event.target.value)} />
        </label>
        <label className="field">
          <span className="field__label">Description</span>
          <input className="input" value={description} onChange={(event) => setDescription(event.target.value)} placeholder={mode === 'transfer' ? 'Transfer between accounts' : 'Initial balance'} />
        </label>
      </div>
    </AdminModal>
  );
}

function AccountStatCard({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <div className="grid gap-1 rounded-xl border border-line p-4">
      <span className="text-xs font-semibold uppercase tracking-wider text-fg-3">{label}</span>
      <span className="text-[22px] font-bold tabular-nums">{value}</span>
      <span className="text-xs text-fg-3">{sub}</span>
    </div>
  );
}

function AccountForm({
  target,
  onDone,
  onCancel,
}: {
  target: ChartAccount | 'new';
  onDone: () => void;
  onCancel: () => void;
}) {
  const isNew = target === 'new';
  const [draft, setDraft] = useState<AccountDraft>(() =>
    isNew
      ? { code: '', name: '', type: 'ASSET', active: true, isPaymentAccount: false }
      : {
          code: target.code,
          name: target.name,
          type: target.type,
          active: target.active,
          isPaymentAccount: target.isPaymentAccount,
        },
  );
  const [saving, setSaving] = useState(false);
  const { toast, show: showToast, clear } = useToast();

  async function handleSave() {
    if (!draft.code.trim() || !draft.name.trim()) {
      showToast('Enter an account code and name.', 'error');
      return;
    }
    if (draft.isPaymentAccount && draft.type !== 'ASSET') {
      showToast('Only asset accounts can be used to pay expenses.', 'error');
      return;
    }

    setSaving(true);
    try {
      if (isNew) {
        await adminFetch('accounts', { method: 'POST', body: draft });
      } else {
        await adminFetch(`accounts/${target.id}`, { method: 'PATCH', body: draft });
      }
      onDone();
    } catch (caught) {
      showToast(caught instanceof Error ? caught.message : 'Could not save the account.', 'error');
    } finally {
      setSaving(false);
    }
  }

  return (
    <AdminModal
      title={isNew ? 'Add account' : `Edit ${target.code}`}
      subtitle="Balances are calculated from the journal entries linked to this account."
      onClose={onCancel}
      size="sm"
      footer={
        <>
          <button type="button" className="btn btn--ghost" onClick={onCancel}>Cancel</button>
          <button type="button" className="btn btn--primary" disabled={saving} onClick={() => void handleSave()}>
            {saving ? 'Saving…' : isNew ? 'Add account' : 'Save changes'}
          </button>
        </>
      }
    >
      <div className="field-grid">
        <label className="field">
          <span className="field__label">Code *</span>
          <input className="input" value={draft.code} onChange={(event) => setDraft({ ...draft, code: event.target.value })} />
        </label>
        <label className="field">
          <span className="field__label">Type *</span>
          <select
            className="select"
            value={draft.type}
            onChange={(event) => {
              const type = event.target.value as AccountType;
              setDraft({ ...draft, type, isPaymentAccount: type === 'ASSET' && draft.isPaymentAccount });
            }}
            disabled={!isNew && target.isSystem}
          >
            {ACCOUNT_TYPES.map((type) => <option key={type.value} value={type.value}>{type.label}</option>)}
          </select>
        </label>
        <label className="field sm:col-span-2">
          <span className="field__label">Name *</span>
          <input className="input" value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} />
        </label>
        <label className="flex items-center gap-2 text-sm sm:col-span-2">
          <input
            type="checkbox"
            checked={draft.isPaymentAccount}
            disabled={draft.type !== 'ASSET'}
            onChange={(event) => setDraft({ ...draft, isPaymentAccount: event.target.checked })}
          />
          Allow this account as a cash/bank source for expenses
        </label>
        {!isNew ? (
          <label className="flex items-center gap-2 text-sm sm:col-span-2">
            <input
              type="checkbox"
              checked={draft.active}
              onChange={(event) => setDraft({ ...draft, active: event.target.checked })}
            />
            Active and available for new transactions
          </label>
        ) : null}
      </div>
      <Toast toast={toast} onClose={clear} />
    </AdminModal>
  );
}
