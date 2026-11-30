'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { adminFetch } from '@/lib/admin-client';
import { formatDate } from '@/lib/format';
import { Alert, Check, ChevronLeft, ChevronRight, Loader, Pencil, Plus, Trash } from '../icons';
import { AdminListToolbar } from './list-toolbar';
import { AdminModal } from './modal';
import { PageHeader } from './page-header';
import { Toast, useToast } from './toast';

type AdminUser = {
  id: string;
  name: string;
  email: string;
  role: 'ADMIN' | 'EDITOR';
  lastLoginAt: string | null;
  createdAt: string;
};

type UserForm = {
  name: string;
  email: string;
  password: string;
  role: AdminUser['role'];
};

type UserList = {
  items: AdminUser[];
  total: number;
  page: number;
  limit: number;
  pageCount: number;
};

const blankForm: UserForm = { name: '', email: '', password: '', role: 'EDITOR' };

export function UserManager({ currentUserId }: { currentUserId: string }) {
  const [data, setData] = useState<UserList | null>(null);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [dialog, setDialog] = useState<{ mode: 'create' | 'edit'; user?: AdminUser } | null>(null);
  const [form, setForm] = useState<UserForm>(blankForm);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [confirm, setConfirm] = useState<AdminUser | null>(null);
  const [deleting, setDeleting] = useState(false);
  const { toast, show, clear } = useToast();

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search.trim()), 300);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch]);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams({ page: String(page) });
      if (debouncedSearch) params.set('search', debouncedSearch);
      const result = await adminFetch<UserList>(`users?${params.toString()}`);
      setData(result);
      if (result.page !== page) setPage(result.page);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not load users.');
    } finally {
      setLoading(false);
    }
  }, [page, debouncedSearch]);

  useEffect(() => {
    void load();
  }, [load]);

  function openCreate() {
    setDialog({ mode: 'create' });
    setForm(blankForm);
    setFormError('');
  }

  function openEdit(user: AdminUser) {
    setDialog({ mode: 'edit', user });
    setForm({ name: user.name, email: user.email, password: '', role: user.role });
    setFormError('');
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError('');
    if (!form.name.trim() || !form.email.trim() || (dialog?.mode === 'create' && !form.password)) {
      setFormError('Name, email, and a password are required.');
      return;
    }
    if (form.password && form.password.length < 8) {
      setFormError('Password must be at least 8 characters.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        email: form.email.trim(),
        role: form.role,
        ...(form.password ? { password: form.password } : {}),
      };
      if (dialog?.mode === 'edit' && dialog.user) {
        await adminFetch<AdminUser>(`users/${dialog.user.id}`, {
          method: 'PATCH',
          body: payload,
        });
        show('User saved.');
      } else {
        await adminFetch<AdminUser>('users', { method: 'POST', body: payload });
        show('User created.');
      }
      setDialog(null);
      if (dialog?.mode === 'create' && page !== 1) setPage(1);
      else void load();
    } catch (caught) {
      setFormError(caught instanceof Error ? caught.message : 'That user could not be saved.');
    } finally {
      setSaving(false);
    }
  }

  async function remove() {
    if (!confirm) return;
    setDeleting(true);
    try {
      await adminFetch(`users/${confirm.id}`, { method: 'DELETE' });
      setConfirm(null);
      show('User deleted.');
      if (data && page > 1 && data.items.length === 1) setPage((current) => current - 1);
      else void load();
    } catch (caught) {
      show(caught instanceof Error ? caught.message : 'That user could not be deleted.', 'error');
    } finally {
      setDeleting(false);
    }
  }

  return (
    <>
      <PageHeader
        title="Users"
        description="Manage admin accounts, access roles, and passwords."
        primaryAction={{ label: 'Add user', onClick: openCreate }}
      />

      <AdminListToolbar
        search={search}
        onSearchChange={setSearch}
        searchLabel="Search users"
        placeholder="Search users…"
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
        ) : !data && loading ? (
          <div className="panel__body" aria-busy="true" aria-label="Loading users">
            {Array.from({ length: 5 }, (_, index) => (
              <div className="skeleton skeleton-row" key={index} />
            ))}
          </div>
        ) : !data || data.items.length === 0 ? (
          <div className="panel__body">
            <div className="empty-state">
              <h3>
                {debouncedSearch
                  ? `No users match “${debouncedSearch}”.`
                  : 'No users yet.'}
              </h3>
              <p>
                {debouncedSearch
                  ? 'Try a shorter search term, or clear the search field.'
                  : 'Create an admin account to give someone access to the workspace.'}
              </p>
              {debouncedSearch ? (
                <button type="button" className="btn btn--quiet btn--sm" onClick={() => setSearch('')}>
                  Clear search
                </button>
              ) : (
                <button type="button" className="btn btn--primary btn--sm" onClick={openCreate}>
                  <Plus size={16} />
                  Add user
                </button>
              )}
            </div>
          </div>
        ) : (
          <>
            <div className="table-wrap" aria-busy={loading}>
              <table className="table">
                <thead>
                  <tr>
                    <th scope="col">User</th>
                    <th scope="col">Role</th>
                    <th scope="col">Last login</th>
                    <th scope="col">Created</th>
                    <th scope="col" className="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {data.items.map((user) => (
                    <tr key={user.id}>
                      <td data-label="User">
                        <p className="table__primary">{user.name}{user.id === currentUserId ? ' (you)' : ''}</p>
                        <p className="table__sub">{user.email}</p>
                      </td>
                      <td data-label="Role">
                        <span className={`badge ${user.role === 'ADMIN' ? 'badge--live' : 'badge--draft'}`}>
                          {user.role === 'ADMIN' ? 'Administrator' : 'Editor'}
                        </span>
                      </td>
                      <td data-label="Last login" className="table__mono">
                        {user.lastLoginAt ? formatDate(user.lastLoginAt) : 'Never'}
                      </td>
                      <td data-label="Created" className="table__mono">{formatDate(user.createdAt)}</td>
                      <td data-label="Actions">
                        <div className="table__actions">
                          <button
                            type="button"
                            className="icon-action"
                            aria-label={`Edit ${user.name}`}
                            onClick={() => openEdit(user)}
                          >
                            <Pencil />
                          </button>
                          <button
                            type="button"
                            className="icon-action icon-action--danger"
                            aria-label={`Delete ${user.name}`}
                            disabled={user.id === currentUserId}
                            onClick={() => setConfirm(user)}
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
            {data.total > data.limit ? (
              <div className="pagination">
                <span>
                  Page {data.page} of {data.pageCount} · {data.total} user{data.total === 1 ? '' : 's'}
                </span>
                <div className="pagination__buttons">
                  <button
                    type="button"
                    className="icon-btn"
                    aria-label="Previous page"
                    disabled={data.page <= 1 || loading}
                    onClick={() => setPage((current) => Math.max(1, current - 1))}
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <button
                    type="button"
                    className="icon-btn"
                    aria-label="Next page"
                    disabled={data.page >= data.pageCount || loading}
                    onClick={() => setPage((current) => current + 1)}
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            ) : null}
          </>
        )}
      </div>

      {dialog ? (
        <AdminModal
          title={dialog.mode === 'edit' ? 'Edit user' : 'Add user'}
          subtitle="Admin accounts can access the workspace according to their assigned role."
          onClose={() => {
            if (!saving) setDialog(null);
          }}
          labelledBy="user-dialog-title"
          footer={null}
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
                <div className="field">
                  <label className="field__label" htmlFor="user-name">Name</label>
                  <input
                    id="user-name"
                    className="input"
                    value={form.name}
                    maxLength={120}
                    required
                    onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
                  />
                </div>
                <div className="field">
                  <label className="field__label" htmlFor="user-email">Email</label>
                  <input
                    id="user-email"
                    className="input"
                    type="email"
                    value={form.email}
                    maxLength={254}
                    required
                    onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
                  />
                </div>
                <div className="field">
                  <label className="field__label" htmlFor="user-role">Role</label>
                  <select
                    id="user-role"
                    className="select"
                    value={form.role}
                    disabled={dialog.user?.id === currentUserId}
                    onChange={(event) =>
                      setForm((current) => ({ ...current, role: event.target.value as AdminUser['role'] }))
                    }
                  >
                    <option value="EDITOR">Editor</option>
                    <option value="ADMIN">Administrator</option>
                  </select>
                  {dialog.user?.id === currentUserId ? (
                    <p className="field__hint">You cannot change your own role.</p>
                  ) : null}
                </div>
                <div className="field">
                  <label className="field__label" htmlFor="user-password">
                    {dialog.mode === 'create' ? 'Password' : 'New password'}
                  </label>
                  <input
                    id="user-password"
                    className="input"
                    type="password"
                    autoComplete="new-password"
                    value={form.password}
                    minLength={8}
                    maxLength={72}
                    required={dialog.mode === 'create'}
                    placeholder={dialog.mode === 'edit' ? 'Leave blank to keep current password' : ''}
                    onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
                  />
                  <p className="field__hint">
                    {dialog.mode === 'create' ? 'At least 8 characters.' : 'At least 8 characters; leave blank to keep the current password.'}
                  </p>
                </div>
              </div>
            </div>
            <div className="dialog__foot">
              <span className="mono" style={{ fontSize: '0.625rem' }}>Passwords are stored securely.</span>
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
                  {saving ? <Loader size={15} /> : <Check size={15} />}
                  {saving ? 'Saving…' : 'Save user'}
                </button>
              </div>
            </div>
          </form>
        </AdminModal>
      ) : null}

      {confirm ? (
        <AdminModal
          title="Delete this user?"
          subtitle={`${confirm.name} will no longer be able to access the workspace.`}
          onClose={() => {
            if (!deleting) setConfirm(null);
          }}
          size="sm"
          labelledBy="delete-user-title"
          footer={
            <>
              <button
                type="button"
                className="btn btn--quiet btn--sm"
                onClick={() => setConfirm(null)}
                disabled={deleting}
              >
                Keep user
              </button>
              <button
                type="button"
                className="btn btn--danger btn--sm ml-auto"
                onClick={() => void remove()}
                disabled={deleting}
              >
                {deleting ? <Loader size={15} /> : <Trash size={15} />}
                {deleting ? 'Deleting…' : 'Delete'}
              </button>
            </>
          }
        >
          <p className="text-sm leading-[1.6] text-fg-2">This action cannot be undone.</p>
        </AdminModal>
      ) : null}

      <Toast toast={toast} onClose={clear} />
    </>
  );
}
