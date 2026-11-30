'use client';

import { adminFetch } from '@/lib/admin-client';
import { fromTagString } from '@/lib/format';
import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { Alert, Check, Loader, Pencil, Plus, Trash } from '../icons';
import { AdminListToolbar } from './list-toolbar';
import { AdminModal } from './modal';
import { PageHeader } from './page-header';
import { AdminPagination, type PageData } from './pagination';
import { Toast, useToast } from './toast';

export type FieldDef = {
  name: string;
  label: string;
  type: 'text' | 'email' | 'textarea' | 'number' | 'select' | 'switch' | 'tags' | 'date' | 'image';
  required?: boolean;
  help?: string;
  placeholder?: string;
  options?: { value: string; label: string }[];
  rows?: number;
  full?: boolean;
  min?: number;
  max?: number;
};

export type ColumnDef = {
  key: string;
  label: string;
  render: (row: Row) => ReactNode;
  className?: string;
};

export type Row = Record<string, any> & { id: string };

type Props = {
  resource: string;
  title: string;
  subtitle: string;
  singular: string;
  columns: ColumnDef[];
  fields: FieldDef[];
  defaults: Record<string, unknown>;
  emptyTitle: string;
  emptyCopy: string;
  createLabel: string;
  wide?: boolean;
};

function toForm(row: Row | null, fields: FieldDef[], defaults: Record<string, unknown>) {
  const values: Record<string, any> = { ...defaults };
  fields.forEach((field) => {
    const current = row ? row[field.name] : undefined;
    if (field.type === 'tags') {
      values[field.name] = Array.isArray(current) ? current.join(', ') : '';
    } else if (field.type === 'date') {
      values[field.name] = current ? String(current).slice(0, 10) : '';
    } else if (current !== undefined && current !== null) {
      values[field.name] = current;
    } else if (values[field.name] === undefined) {
      values[field.name] = field.type === 'switch' ? false : '';
    }
  });
  return values;
}

export function ResourceManager({
  resource,
  title,
  subtitle,
  singular,
  columns,
  fields,
  defaults,
  emptyTitle,
  emptyCopy,
  createLabel,
  wide = false,
}: Props) {
  const [items, setItems] = useState<PageData<Row> | null>(null);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [dialog, setDialog] = useState<{ mode: 'create' | 'edit'; row?: Row } | null>(null);
  const [form, setForm] = useState<Record<string, any>>({});
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [confirm, setConfirm] = useState<Row | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [uploadingField, setUploadingField] = useState<string | null>(null);
  const { toast, show, clear } = useToast();

  const uploadImage = useCallback(async (fieldName: string, file: File) => {
    setUploadingField(fieldName);
    try {
      const data = new FormData();
      data.append('file', file);
      const result = await adminFetch<{ url: string; key: string }>('uploads', {
        method: 'POST',
        body: data,
      });
      setForm((current) => ({ ...current, [fieldName]: result.url }));
      show(`Image uploaded.`);
    } catch (caught) {
      show(caught instanceof Error ? caught.message : 'The image could not be uploaded.');
    } finally {
      setUploadingField(null);
    }
  }, [show]);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search.trim()), 300);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch]);

  const load = useCallback(async () => {
    setError('');
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page) });
      if (debouncedSearch) params.set('search', debouncedSearch);
      const data = await adminFetch<PageData<Row>>(`${resource}?${params.toString()}`);
      setItems(data);
      if (data.page !== page) setPage(data.page);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not load records.');
    } finally {
      setLoading(false);
    }
  }, [resource, page, debouncedSearch]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (!dialog) return;

    const body = document.body;
    const previousOverflow = body.style.overflow;
    body.style.overflow = 'hidden';

    const first = document.getElementById(`field-${fields[0]?.name}`) as HTMLElement | null;
    const scroller = document.querySelector<HTMLElement>('.dialog__body');
    if (scroller) scroller.scrollTop = 0;
    first?.focus({ preventScroll: true });

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !saving) setDialog(null);
    };
    document.addEventListener('keydown', onKey);

    return () => {
      body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKey);
    };
  }, [dialog, fields, saving]);

  const filtered = items?.items ?? [];

  function openCreate() {
    setDialog({ mode: 'create' });
    setForm(toForm(null, fields, defaults));
    setFormErrors({});
    setFormError('');
  }

  function openEdit(row: Row) {
    setDialog({ mode: 'edit', row });
    setForm(toForm(row, fields, defaults));
    setFormErrors({});
    setFormError('');
  }

  function validate() {
    const next: Record<string, string> = {};
    fields.forEach((field) => {
      if (field.type === 'switch' || field.type === 'tags') return;
      const value = form[field.name];
      if (field.required && (value === undefined || value === null || String(value).trim() === '')) {
        next[field.name] = `${field.label} is required.`;
        return;
      }
      if (field.type === 'number' && String(value).trim() !== '') {
        const numeric = Number(value);
        if (Number.isNaN(numeric)) next[field.name] = 'Enter a number.';
        else if (field.min !== undefined && numeric < field.min)
          next[field.name] = `Must be at least ${field.min}.`;
        else if (field.max !== undefined && numeric > field.max)
          next[field.name] = `Must be ${field.max} or less.`;
      }
    });
    setFormErrors(next);
    return next;
  }

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError('');
    const problems = validate();
    const firstProblem = Object.keys(problems)[0];
    if (firstProblem) {
      document.getElementById(`field-${firstProblem}`)?.focus();
      return;
    }

    const payload: Record<string, any> = {};
    fields.forEach((field) => {
      const raw = form[field.name];
      if (field.type === 'tags') payload[field.name] = fromTagString(String(raw ?? ''));
      else if (field.type === 'switch') payload[field.name] = Boolean(raw);
      else if (field.type === 'number') {
        if (String(raw).trim() !== '') payload[field.name] = Number(raw);
      } else if (field.type === 'date') {
        if (raw) payload[field.name] = new Date(`${raw}T09:00:00`).toISOString();
      } else {
        payload[field.name] = raw ?? '';
      }
    });

    setSaving(true);
    try {
      if (dialog?.mode === 'edit' && dialog.row) {
        await adminFetch<Row>(`${resource}/${dialog.row.id}`, {
          method: 'PATCH',
          body: payload,
        });
        show(`${singular} saved.`);
      } else {
        await adminFetch<Row>(resource, { method: 'POST', body: payload });
        show(`${singular} created.`);
      }
      setDialog(null);
      if (dialog?.mode === 'create' && page !== 1) setPage(1);
      else void load();
    } catch (caught) {
      setFormError(caught instanceof Error ? caught.message : 'That could not be saved.');
    } finally {
      setSaving(false);
    }
  }

  async function remove() {    if (!confirm) return;
    setDeleting(true);
    try {
      await adminFetch(`${resource}/${confirm.id}`, { method: 'DELETE' });
      setConfirm(null);
      show(`${singular} deleted.`);
      void load();
    } catch (caught) {
      show(caught instanceof Error ? caught.message : 'That could not be deleted.', 'error');
    } finally {
      setDeleting(false);
    }
  }

  return (
    <>
      <PageHeader
        title={title}
        description={subtitle}
        primaryAction={{ label: createLabel, onClick: openCreate }}
      />

      <AdminListToolbar
        search={search}
        onSearchChange={setSearch}
        searchLabel={`Search ${title.toLowerCase()}`}
        placeholder={`Search ${title.toLowerCase()}…`}
        resultCount={items ? { visible: filtered.length, total: items.total } : undefined}
      />

      <div className="panel">
        {error ? (
          <div className="panel__body">
            <div className="form-alert" role="alert">
              <Alert size={16} />
              <span>{error}</span>
            </div>
            <button type="button" className="btn btn--quiet btn--sm mt-3" onClick={() => void load()}>
              Try again
            </button>
          </div>
        ) : items === null ? (
          <div className="panel__body" aria-busy="true" aria-label="Loading records">
            {Array.from({ length: 6 }, (_, index) => (
              <div className="skeleton skeleton-row" key={index} />
            ))}
          </div>
        ) : items.total === 0 && !debouncedSearch ? (
          <div className="panel__body">
            <div className="empty-state">
              <h3>{emptyTitle}</h3>
              <p>{emptyCopy}</p>
              <button type="button" className="btn btn--primary btn--sm" onClick={openCreate}>
                <Plus size={16} />
                {createLabel}
              </button>
            </div>
          </div>
        ) : filtered.length === 0 ? (
          <div className="panel__body">
            <div className="empty-state">
              <h3>No matches for “{search}”.</h3>
              <p>Try a shorter term, or clear the search to see all {items.total} records.</p>
              <button type="button" className="btn btn--quiet btn--sm" onClick={() => setSearch('')}>
                Clear search
              </button>
            </div>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  {columns.map((column) => (
                    <th key={column.key} scope="col" className={column.className}>
                      {column.label}
                    </th>
                  ))}
                  <th scope="col" className="text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((row) => (
                  <tr key={row.id}>
                    {columns.map((column) => (
                      <td key={column.key} data-label={column.label}>
                        {column.render(row)}
                      </td>
                    ))}
                    <td data-label="Actions">
                      <div className="table__actions">
                        <button
                          type="button"
                          className="icon-action"
                          aria-label={`Edit ${row.title ?? row.name ?? singular}`}
                          onClick={() => openEdit(row)}
                        >
                          <Pencil />
                        </button>
                        <button
                          type="button"
                          className="icon-action icon-action--danger"
                          aria-label={`Delete ${row.title ?? row.name ?? singular}`}
                          onClick={() => setConfirm(row)}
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
      </div>

      {items ? (
        <AdminPagination
          data={items}
          label="records"
          loading={loading}
          onPageChange={setPage}
        />
      ) : null}

      {dialog ? (
        <AdminModal
          title={dialog.mode === 'edit' ? `Edit ${singular.toLowerCase()}` : createLabel}
          subtitle={
            dialog.mode === 'edit'
              ? 'Changes appear on the website as soon as they are saved.'
              : `Add a new ${singular.toLowerCase()} to the website.`
          }
          onClose={() => {
            if (!saving) setDialog(null);
          }}
          size={wide ? 'lg' : 'md'}
          labelledBy="resource-dialog-title"
        >
            <form onSubmit={save} noValidate className="contents">
              <div className="dialog__body">
                {formError ? (
                  <div className="form-alert" role="alert">
                    <Alert size={16} />
                    <span>{formError}</span>
                  </div>
                ) : null}

                <div className="field-grid">
                  {fields.map((field) => {
                    const id = `field-${field.name}`;
                    const invalid = Boolean(formErrors[field.name]);
                    return (
                      <div
                        className={`field ${field.full || field.type === "textarea" || field.type === "tags" ? "sm:col-span-2" : ""}`}
                        key={field.name}
                      >
                        <label className="field__label" htmlFor={id}>
                          {field.label}
                          {field.required ? <span aria-hidden="true"> *</span> : null}
                        </label>

                        {field.type === 'image' ? (
                          <div className="grid gap-2">
                            {form[field.name] ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                className="mb-2 block h-[120px] w-full max-w-[220px] rounded-lg border border-line object-cover"
                                src={String(form[field.name])}
                                alt=""
                              />
                            ) : null}
                            <div className="flex gap-2 [&_.input]:min-w-0 [&_.input]:flex-1">
                              <input
                                id={id}
                                className="input"
                                type="text"
                                value={form[field.name] ?? ''}
                                placeholder="https://… or upload a file"
                                onChange={(event) =>
                                  setForm((current) => ({ ...current, [field.name]: event.target.value }))
                                }
                                aria-invalid={invalid}
                                aria-describedby={field.help ? `${id}-help` : undefined}
                              />
                              <label className="btn btn--secondary inline-flex cursor-pointer items-center self-stretch whitespace-nowrap aria-disabled:pointer-events-none aria-disabled:opacity-60" aria-disabled={uploadingField === field.name}>
                                {uploadingField === field.name ? 'Uploading…' : 'Upload'}
                                <input
                                  type="file"
                                  accept="image/*"
                                  hidden
                                  onChange={(event) => {
                                    const file = event.target.files?.[0];
                                    if (file) void uploadImage(field.name, file);
                                    event.target.value = '';
                                  }}
                                />
                              </label>
                            </div>
                          </div>
                        ) : field.type === 'textarea' ? (
                          <textarea
                            id={id}
                            className="textarea"
                            rows={field.rows ?? 5}
                            value={form[field.name] ?? ''}
                            placeholder={field.placeholder}
                            onChange={(event) =>
                              setForm((current) => ({ ...current, [field.name]: event.target.value }))
                            }
                            aria-invalid={invalid}
                            aria-describedby={field.help ? `${id}-help` : undefined}
                          />
                        ) : field.type === 'select' ? (
                          <select
                            id={id}
                            className="select"
                            value={form[field.name] ?? ''}
                            onChange={(event) =>
                              setForm((current) => ({ ...current, [field.name]: event.target.value }))
                            }
                            aria-invalid={invalid}
                          >
                            {(field.options ?? []).map((option) => (
                              <option value={option.value} key={option.value}>
                                {option.label}
                              </option>
                            ))}
                          </select>
                        ) : field.type === 'switch' ? (
                          <label className="switch" htmlFor={id}>
                            <input
                              id={id}
                              type="checkbox"
                              checked={Boolean(form[field.name])}
                              onChange={(event) =>
                                setForm((current) => ({ ...current, [field.name]: event.target.checked }))
                              }
                            />
                            {field.help ?? 'Enabled'}
                          </label>
                        ) : (
                          <input
                            id={id}
                            className="input"
                            type={
                              field.type === 'number' || field.type === 'date' || field.type === 'email'
                                ? field.type
                                : 'text'
                            }
                            inputMode={field.type === 'number' ? 'numeric' : undefined}
                            value={form[field.name] ?? ''}
                            placeholder={field.placeholder}
                            onChange={(event) =>
                              setForm((current) => ({ ...current, [field.name]: event.target.value }))
                            }
                            aria-invalid={invalid}
                            aria-describedby={field.help ? `${id}-help` : undefined}
                          />
                        )}

                        {field.type !== 'switch' && field.help ? (
                          <p className="field__hint" id={`${id}-help`}>
                            {field.help}
                          </p>
                        ) : null}
                        {formErrors[field.name] ? (
                          <p className="field__error" role="alert">
                            <Alert size={14} />
                            {formErrors[field.name]}
                          </p>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="dialog__foot">
                <span className="mono" style={{ fontSize: '0.625rem' }}>
                  Saved changes go live immediately
                </span>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button
                    type="button"
                    className="btn btn--quiet btn--sm"
                    onClick={() => setDialog(null)}
                    disabled={saving}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn--primary btn--sm" disabled={saving}>
                    {saving ? (
                      <>
                        <Loader size={15} />
                        Saving…
                      </>
                    ) : (
                      <>
                        <Check size={15} />
                        Save {singular.toLowerCase()}
                      </>
                    )}
                  </button>
                </div>
              </div>
            </form>
        </AdminModal>
      ) : null}

      {confirm ? (
        <AdminModal
          title={`Delete this ${singular.toLowerCase()}?`}
          subtitle={`“${confirm.title ?? confirm.name}” will be removed from the website. This cannot be undone.`}
          onClose={() => {
            if (!deleting) setConfirm(null);
          }}
          size="sm"
          labelledBy="delete-title"
          footer={
          <>
            <button
              type="button"
              className="btn btn--quiet btn--sm"
              onClick={() => setConfirm(null)}
              disabled={deleting}
            >
              Keep it
            </button>
            <button type="button" className="btn btn--danger btn--sm ml-auto" onClick={remove} disabled={deleting}>
              {deleting ? <Loader size={15} /> : <Trash size={15} />}
              {deleting ? 'Deleting…' : 'Delete'}
            </button>
          </>
        }
      >
          <p className="text-sm leading-[1.6] text-fg-2">
            The removal is permanent and takes effect on the website immediately.
          </p>
        </AdminModal>
      ) : null}

      <Toast toast={toast} onClose={clear} />
    </>
  );
}
