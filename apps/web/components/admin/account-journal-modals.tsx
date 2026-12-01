'use client';

import { useCallback, useEffect, useState } from 'react';
import { adminFetch } from '@/lib/admin-client';
import { formatBdt, parseTaka } from '@/lib/format';
import { Alert } from '../icons';
import { AdminModal } from './modal';

type AccountOption = {
  id: string;
  code: string;
  name: string;
  type: string;
  active: boolean;
};

export function ManualJournalModal({
  accounts,
  onCancel,
  onDone,
}: {
  accounts: AccountOption[];
  onCancel: () => void;
  onDone: () => void;
}) {
  const activeAccounts = accounts.filter((account) => account.active);
  const [entryDate, setEntryDate] = useState(new Date().toISOString().slice(0, 10));
  const [description, setDescription] = useState('');
  const [lines, setLines] = useState([
    { accountId: activeAccounts[0]?.id ?? '', debit: '', credit: '' },
    { accountId: activeAccounts[1]?.id ?? activeAccounts[0]?.id ?? '', debit: '', credit: '' },
  ]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const totalDebit = lines.reduce((sum, line) => sum + (parseTaka(line.debit) ?? 0), 0);
  const totalCredit = lines.reduce((sum, line) => sum + (parseTaka(line.credit) ?? 0), 0);

  function updateLine(index: number, patch: Partial<(typeof lines)[number]>) {
    setLines((current) => current.map((line, lineIndex) => lineIndex === index ? { ...line, ...patch } : line));
  }

  async function save() {
    if (!description.trim()) {
      setError('Enter a description for this journal entry.');
      return;
    }
    if (totalDebit <= 0 || totalDebit !== totalCredit) {
      setError('Journal debits and credits must be equal and greater than zero.');
      return;
    }
    const journalLines = lines.map((line) => ({
      accountId: line.accountId,
      debitMinor: parseTaka(line.debit) ?? 0,
      creditMinor: parseTaka(line.credit) ?? 0,
    }));
    if (journalLines.some((line) =>
      !line.accountId ||
      (line.debitMinor === 0 && line.creditMinor === 0) ||
      (line.debitMinor > 0 && line.creditMinor > 0),
    )) {
      setError('Each line needs an account and either a debit or a credit amount.');
      return;
    }

    setSaving(true);
    setError('');
    try {
      await adminFetch('accounts/journal', {
        method: 'POST',
        body: {
          entryDate: new Date(`${entryDate}T00:00:00Z`).toISOString(),
          description: description.trim(),
          lines: journalLines,
        },
      });
      onDone();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not post this journal entry.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <AdminModal
      title="Post journal entry"
      subtitle="Post balanced debit and credit lines to any active chart accounts."
      onClose={onCancel}
      size="lg"
      footer={
        <>
          <span className={`text-sm font-medium ${totalDebit === totalCredit && totalDebit > 0 ? 'text-green-700' : 'text-fg-3'}`}>
            Debit {formatBdt(totalDebit)} · Credit {formatBdt(totalCredit)}
          </span>
          <div className="ml-auto flex gap-2">
            <button type="button" className="btn btn--ghost" onClick={onCancel}>Cancel</button>
            <button type="button" className="btn btn--primary" disabled={saving || activeAccounts.length === 0} onClick={() => void save()}>
              {saving ? 'Posting…' : 'Post entry'}
            </button>
          </div>
        </>
      }
    >
      {error ? (
        <div className="flex items-center gap-2 rounded-lg border border-danger-wash bg-danger-wash px-3.5 py-3 text-sm text-danger" role="alert">
          <Alert size={18} />{error}
        </div>
      ) : null}
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="field">
          <span className="field__label">Date *</span>
          <input className="input" type="date" value={entryDate} onChange={(event) => setEntryDate(event.target.value)} />
        </label>
        <label className="field">
          <span className="field__label">Description *</span>
          <input className="input" value={description} maxLength={200} onChange={(event) => setDescription(event.target.value)} placeholder="Describe this transaction" />
        </label>
      </div>
      <div className="grid gap-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold">Journal lines</h3>
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => setLines((current) => [...current, { accountId: activeAccounts[0]?.id ?? '', debit: '', credit: '' }])}>
            Add line
          </button>
        </div>
        {lines.map((line, index) => (
          <div key={index} className="grid gap-2 rounded-lg border border-line p-3 sm:grid-cols-[minmax(0,2fr)_1fr_1fr_auto]">
            <label className="field">
              <span className="field__label">Account *</span>
              <select className="select" value={line.accountId} onChange={(event) => updateLine(index, { accountId: event.target.value })}>
                <option value="">Choose account…</option>
                {activeAccounts.map((account) => <option key={account.id} value={account.id}>{account.code} · {account.name}</option>)}
              </select>
            </label>
            <label className="field">
              <span className="field__label">Debit (BDT)</span>
              <input className="input" inputMode="decimal" value={line.debit} onChange={(event) => updateLine(index, { debit: event.target.value, credit: event.target.value ? '' : line.credit })} placeholder="0.00" />
            </label>
            <label className="field">
              <span className="field__label">Credit (BDT)</span>
              <input className="input" inputMode="decimal" value={line.credit} onChange={(event) => updateLine(index, { credit: event.target.value, debit: event.target.value ? '' : line.debit })} placeholder="0.00" />
            </label>
            <button
              type="button"
              className="btn btn--quiet btn--sm self-end"
              aria-label={`Remove line ${index + 1}`}
              disabled={lines.length <= 2}
              onClick={() => setLines((current) => current.filter((_, lineIndex) => lineIndex !== index))}
            >
              Remove
            </button>
          </div>
        ))}
        {activeAccounts.length === 0 ? <p className="text-sm text-fg-3">There are no active chart accounts available for posting.</p> : null}
      </div>
    </AdminModal>
  );
}

function JournalTotal({ label, value }: { label: string; value: number }) {
  return (
    <div className="grid gap-1 rounded-xl border border-line p-3">
      <span className="text-xs font-semibold uppercase tracking-wider text-fg-3">{label}</span>
      <span className="font-mono text-sm font-semibold tabular-nums">{formatBdt(value)}</span>
    </div>
  );
}
