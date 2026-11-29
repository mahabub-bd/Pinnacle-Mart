'use client';

import { useCallback, useEffect, useState } from 'react';
import { adminFetch } from '@/lib/admin-client';
import { formatTaka, parseTaka } from '@/lib/format';
import { Alert, Loader, Pencil, Plus, Trash } from '../icons';
import { AdminListToolbar } from './list-toolbar';
import { AdminModal } from './modal';
import { Toast, useToast } from './toast';

export type CatalogItem = {
  id: string;
  name: string;
  kind: 'SERVICE' | 'PRODUCT';
  category?: string | null;
  unit?: string | null;
  salePriceMinor: number;
  purchasePriceMinor: number;
  notes?: string | null;
  active: boolean;
};

type Draft = {
  name: string;
  kind: 'SERVICE' | 'PRODUCT';
  category: string;
  unit: string;
  sale: string;
  purchase: string;
  notes: string;
  active: boolean;
};

const emptyDraft = (): Draft => ({
  name: '',
  kind: 'SERVICE',
  category: '',
  unit: '',
  sale: '',
  purchase: '',
  notes: '',
  active: true,
});

export function CatalogManager() {
  const [items, setItems] = useState<CatalogItem[] | null>(null);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState<CatalogItem | 'new' | null>(null);
  const { toast, show: showToast, clear } = useToast();

  const load = useCallback(async () => {
    try {
      setItems(await adminFetch<CatalogItem[]>('catalog'));
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load the catalog.');
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function toggleActive(item: CatalogItem) {
    const next = !item.active;
    // optimistic flip; revert on failure
    setItems((current) =>
      current ? current.map((row) => (row.id === item.id ? { ...row, active: next } : row)) : current,
    );
    try {
      await adminFetch(`catalog/${item.id}`, { method: 'PATCH', body: { active: next } });
      showToast(next ? `${item.name} activated.` : `${item.name} archived.`);
    } catch (err) {
      setItems((current) =>
        current ? current.map((row) => (row.id === item.id ? { ...row, active: item.active } : row)) : current,
      );
      showToast(err instanceof Error ? err.message : 'Could not update the item.');
    }
  }

  async function handleDelete(item: CatalogItem) {
    if (!window.confirm(`Delete "${item.name}"?`)) return;
    try {
      await adminFetch(`catalog/${item.id}`, { method: 'DELETE' });
      showToast('Item deleted.');
      await load();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not delete the item.');
    }
  }

  if (error) {
    return (
      <section className="mb-4 flex items-center gap-2 rounded-lg border border-danger-wash bg-danger-wash px-3.5 py-3 text-sm text-danger">
        <Alert size={18} /> {error}
      </section>
    );
  }

  if (!items) {
    return (
      <section className="flex items-center gap-2 py-10 text-sm text-fg-3">
        <Loader size={18} /> Loading catalog…
      </section>
    );
  }

  const q = query.trim().toLowerCase();
  const visible = items.filter((item) => {
    if (!q) return true;
    return (
      item.name.toLowerCase().includes(q) ||
      (item.category ?? '').toLowerCase().includes(q) ||
      item.kind.toLowerCase().includes(q)
    );
  });

  return (
    <section>
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[clamp(1.5rem,2.4vw,1.95rem)] leading-[1.05] tracking-[-0.03em]">Catalog</h1>
          <p className="mt-1.5 max-w-[62ch] text-sm text-fg-3">
            The services and products you sell, with sale and purchase prices. Invoice line items
            pull their prices from here; the margin column shows what each item earns.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" className="btn btn--primary [--btn-h:2rem] px-4 text-sm" onClick={() => setEditing('new')}>
            <Plus size={16} /> Add item
          </button>
        </div>
      </header>
      <AdminListToolbar
        search={query}
        onSearchChange={setQuery}
        searchLabel="Search catalog"
        placeholder="Search name, category or type"
      />

      {visible.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-line py-14 text-fg-3">
          <p>{query ? 'Nothing matches that search.' : 'No catalog items yet.'}</p>
        </div>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Item</th>
                <th>Type</th>
                <th>Unit</th>
                <th>Sale price</th>
                <th>Purchase price</th>
                <th>Margin</th>
                <th>Status</th>
                <th aria-label="Actions" />
              </tr>
            </thead>
            <tbody>
              {visible.map((item) => {
                const margin = item.salePriceMinor - item.purchasePriceMinor;
                return (
                  <tr key={item.id}>
                    <td>
                      <p className="block font-medium leading-[1.35] text-fg">{item.name}</p>
                      {item.category ? (
                        <p className="mt-[0.1rem] block text-xs leading-[1.4] text-fg-3">{item.category}</p>
                      ) : null}
                    </td>
                    <td>
                      <span className="badge">{item.kind === 'SERVICE' ? 'Service' : 'Product'}</span>
                    </td>
                    <td className="whitespace-nowrap font-mono text-xs tabular-nums text-fg-3">{item.unit ?? '—'}</td>
                    <td className="whitespace-nowrap font-mono text-xs tabular-nums text-fg-3">{formatTaka(item.salePriceMinor)}</td>
                    <td className="whitespace-nowrap font-mono text-xs tabular-nums text-fg-3">{formatTaka(item.purchasePriceMinor)}</td>
                    <td className={`whitespace-nowrap font-mono text-xs tabular-nums ${margin >= 0 ? 'text-green-700' : 'text-red-700'}`}>
                      {formatTaka(margin)}
                    </td>
                    <td>
                      <div className="flex items-center gap-2">
                        <label className="switch" title="Active — available when invoicing" aria-label={`${item.active ? 'Archive' : 'Activate'} ${item.name}`}>
                          <input
                            type="checkbox"
                            checked={item.active}
                            onChange={() => void toggleActive(item)}
                          />
                        </label>
                        <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${item.active ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-600'}`}>
                          {item.active ? 'Active' : 'Archived'}
                        </span>
                      </div>
                    </td>
                    <td>
                      <div className="table__actions">
                      <button
                          type="button"
                          className="icon-action"
                          aria-label={`Edit ${item.name}`}
                          onClick={() => setEditing(item)}
                        >
                          <Pencil />
                        </button>
                        <button
                          type="button"
                          className="icon-action icon-action--danger"
                          aria-label={`Delete ${item.name}`}
                          onClick={() => void handleDelete(item)}
                        >
                          <Trash />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {editing ? (
        <CatalogForm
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

function CatalogForm({
  target,
  onDone,
  onCancel,
}: {
  target: CatalogItem | 'new';
  onDone: () => void;
  onCancel: () => void;
}) {
  const isNew = target === 'new';
  const [draft, setDraft] = useState<Draft>(() =>
    isNew
      ? emptyDraft()
      : {
          name: target.name,
          kind: target.kind,
          category: target.category ?? '',
          unit: target.unit ?? '',
          sale: (target.salePriceMinor / 100).toFixed(2),
          purchase: (target.purchasePriceMinor / 100).toFixed(2),
          notes: target.notes ?? '',
          active: target.active,
        },
  );
  const [saving, setSaving] = useState(false);
  const { toast, show: showToast, clear } = useToast();

  const sale = parseTaka(draft.sale) ?? 0;
  const purchase = parseTaka(draft.purchase) ?? 0;
  const margin = sale - purchase;

  async function handleSave() {
    if (!draft.name.trim() || draft.sale === '') {
      showToast('An item needs a name and a sale price.');
      return;
    }
    setSaving(true);
    try {
      const body = {
        name: draft.name.trim(),
        kind: draft.kind,
        category: draft.category.trim() || undefined,
        unit: draft.unit.trim() || undefined,
        salePriceMinor: sale,
        purchasePriceMinor: purchase,
        notes: draft.notes.trim() || undefined,
        active: draft.active,
      };
      if (isNew) {
        await adminFetch('catalog', { method: 'POST', body });
      } else {
        await adminFetch(`catalog/${target.id}`, { method: 'PATCH', body });
      }
      showToast(isNew ? 'Item added to the catalog.' : 'Item updated.');
      onDone();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not save the item.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <AdminModal
      title={isNew ? 'Add catalog item' : 'Edit item'}
      subtitle="Sale price is what you invoice; purchase price is what it costs you."
      onClose={onCancel}
      size="sm"
      footer={
        <>
          <button type="button" className="btn btn--ghost" onClick={onCancel}>
            Cancel
          </button>
          <button type="button" className="btn btn--primary" disabled={saving} onClick={() => void handleSave()}>
            {saving ? 'Saving…' : isNew ? 'Add item' : 'Save changes'}
          </button>
        </>
      }
    >
      <div className="field-grid">
        <label className="field sm:col-span-2">
          <span className="field__label">Name *</span>
          <input className="input" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} placeholder="Landing page design" />
        </label>
        <label className="field">
          <span className="field__label">Type</span>
          <select className="select" value={draft.kind} onChange={(e) => setDraft({ ...draft, kind: e.target.value as Draft['kind'] })}>
            <option value="SERVICE">Service</option>
            <option value="PRODUCT">Product</option>
          </select>
        </label>
        <label className="field">
          <span className="field__label">Unit</span>
          <input className="input" value={draft.unit} onChange={(e) => setDraft({ ...draft, unit: e.target.value })} placeholder="project / hour / pc" />
        </label>
        <label className="field sm:col-span-2">
          <span className="field__label">Category</span>
          <input className="input" value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value })} placeholder="Design / Development / Hosting" />
        </label>
        <label className="field">
          <span className="field__label">Sale price (৳) *</span>
          <input className="input" value={draft.sale} onChange={(e) => setDraft({ ...draft, sale: e.target.value })} placeholder="0.00" />
        </label>
        <label className="field">
          <span className="field__label">Purchase price (৳)</span>
          <input className="input" value={draft.purchase} onChange={(e) => setDraft({ ...draft, purchase: e.target.value })} placeholder="0.00" />
        </label>
        <p className="sm:col-span-2 text-sm text-fg-3">
          Margin per unit:{' '}
          <strong className={margin >= 0 ? 'font-semibold text-green-700' : 'font-semibold text-red-700'}>
            {formatTaka(margin)}
          </strong>
        </p>
        <label className="field sm:col-span-2">
          <span className="field__label">Notes</span>
          <textarea className="textarea" rows={2} value={draft.notes} onChange={(e) => setDraft({ ...draft, notes: e.target.value })} />
        </label>
        <label className="switch sm:col-span-2">
          <input type="checkbox" checked={draft.active} onChange={(e) => setDraft({ ...draft, active: e.target.checked })} />
          Active (available when invoicing)
        </label>
      </div>
      <Toast toast={toast} onClose={clear} />
    </AdminModal>
  );
}
