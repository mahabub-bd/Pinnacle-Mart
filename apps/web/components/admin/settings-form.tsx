'use client';

import { useCallback, useEffect, useState } from 'react';
import { adminFetch } from '@/lib/admin-client';
import { formatDate } from '@/lib/format';
import type { SiteSettings } from '@pinnacle/types';
import { Alert, Check, Facebook, LinkedIn, Loader, X, YouTube } from '../icons';
import { Toast, useToast } from './toast';

type FormState = {
  siteName: string;
  tagline: string;
  foundedYear: string;
  email: string;
  phone: string;
  address: string;
  location: string;
  twitter: string;
  facebook: string;
  linkedin: string;
  youtube: string;
  aboutShort: string;
};

const socialFields = [
  { key: 'twitter', label: 'X (Twitter)', placeholder: 'https://x.com/…', Icon: X },
  { key: 'facebook', label: 'Facebook', placeholder: 'https://www.facebook.com/…', Icon: Facebook },
  { key: 'linkedin', label: 'LinkedIn', placeholder: 'https://www.linkedin.com/company/…', Icon: LinkedIn },
  { key: 'youtube', label: 'YouTube', placeholder: 'https://www.youtube.com/@…', Icon: YouTube },
] as const;

const empty: FormState = {
  siteName: '',
  tagline: '',
  foundedYear: '',
  email: '',
  phone: '',
  address: '',
  location: '',
  twitter: '',
  facebook: '',
  linkedin: '',
  youtube: '',
  aboutShort: '',
};

export function SettingsForm({ role }: { role: string }) {
  const [form, setForm] = useState<FormState>(empty);
  const [loaded, setLoaded] = useState<SiteSettings | null>(null);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [saving, setSaving] = useState(false);
  const { toast, show, clear } = useToast();

  const load = useCallback(async () => {
    setError('');
    try {
      const data = await adminFetch<SiteSettings>('settings');
      setLoaded(data);
      setForm({
        siteName: data.siteName,
        tagline: data.tagline,
        foundedYear: String(data.foundedYear),
        email: data.email,
        phone: data.phone,
        address: data.address,
        location: data.location,
        twitter: data.twitter,
        facebook: data.facebook,
        linkedin: data.linkedin,
        youtube: data.youtube,
        aboutShort: data.aboutShort,
      });
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not load site settings.');
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  function set(field: keyof FormState, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
    if (fieldErrors[field]) setFieldErrors((current) => ({ ...current, [field]: undefined }));
  }

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const problems: Partial<Record<keyof FormState, string>> = {};
    if (form.siteName.trim().length < 2) problems.siteName = 'Site name is required.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim()))
      problems.email = 'Enter a valid email address.';
    if (form.aboutShort.trim().length < 20)
      problems.aboutShort = 'Write at least a sentence so the footer and page descriptions have something to say.';

    setFieldErrors(problems);
    const first = Object.keys(problems)[0];
    if (first) {
      document.getElementById(`settings-${first}`)?.focus();
      return;
    }

    setSaving(true);
    try {
      const updated = await adminFetch<SiteSettings>('settings', {
        method: 'PATCH',
        body: {
          ...form,
          foundedYear: Number(form.foundedYear) || loaded?.foundedYear || 2016,
        },
      });
      setLoaded(updated);
      show('Site settings saved.');
    } catch (caught) {
      show(caught instanceof Error ? caught.message : 'Settings could not be saved.', 'error');
    } finally {
      setSaving(false);
    }
  }

  const isEditor = role !== 'ADMIN';

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Site settings</h1>
          <p>
            Contact details, social links and the description used in the footer. These values are
            read by the public website on every request.
          </p>
        </div>
      </div>

      {error ? (
        <div className="panel">
          <div className="panel__body">
            <div className="form-alert" role="alert">
              <Alert size={16} />
              <span>{error}</span>
            </div>
            <button type="button" className="btn btn--quiet btn--sm" onClick={() => void load()} style={{ marginTop: '0.75rem' }}>
              Try again
            </button>
          </div>
        </div>
      ) : null}

      {isEditor ? (
        <div className="form-alert" role="status" style={{ marginBottom: '1rem' }}>
          <Alert size={16} />
          <span>Only administrators can change site settings. You can read them here.</span>
        </div>
      ) : null}

      {!loaded && !error ? (
        <div aria-busy="true" aria-label="Loading settings">
          {Array.from({ length: 3 }, (_, index) => (
            <div className="skeleton skeleton-card" key={index} style={{ marginBottom: '1rem' }} />
          ))}
        </div>
      ) : null}

      {loaded ? (
        <form onSubmit={save} noValidate>
          <div className="settings-grid">
            <section className="settings-block" aria-labelledby="settings-identity">
              <div className="settings-block__head">
                <h2 id="settings-identity">Identity</h2>
                <span>Public</span>
              </div>
              <div className="field-grid">
                <div className="field">
                  <label className="field__label" htmlFor="settings-siteName">
                    Site name <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id="settings-siteName"
                    className="input"
                    value={form.siteName}
                    onChange={(event) => set('siteName', event.target.value)}
                    aria-invalid={Boolean(fieldErrors.siteName)}
                    disabled={isEditor}
                  />
                  {fieldErrors.siteName ? (
                    <p className="field__error" role="alert">
                      <Alert size={14} />
                      {fieldErrors.siteName}
                    </p>
                  ) : null}
                </div>
                <div className="field">
                  <label className="field__label" htmlFor="settings-foundedYear">
                    Founded
                  </label>
                  <input
                    id="settings-foundedYear"
                    className="input"
                    type="number"
                    inputMode="numeric"
                    value={form.foundedYear}
                    onChange={(event) => set('foundedYear', event.target.value)}
                    disabled={isEditor}
                  />
                </div>
                <div className="field field--full">
                  <label className="field__label" htmlFor="settings-tagline">
                    Tagline
                  </label>
                  <input
                    id="settings-tagline"
                    className="input"
                    value={form.tagline}
                    onChange={(event) => set('tagline', event.target.value)}
                    disabled={isEditor}
                  />
                </div>
                <div className="field">
                  <label className="field__label" htmlFor="settings-location">
                    Studio location
                  </label>
                  <input
                    id="settings-location"
                    className="input"
                    value={form.location}
                    onChange={(event) => set('location', event.target.value)}
                    disabled={isEditor}
                  />
                  <p className="field__hint">
                    Neighbourhood and city, as it should read in the home page index.
                  </p>
                </div>
              </div>
            </section>

            <section className="settings-block" aria-labelledby="settings-contact">
              <div className="settings-block__head">
                <h2 id="settings-contact">Contact</h2>
                <span>Footer &amp; contact page</span>
              </div>
              <div className="field-grid">
                <div className="field">
                  <label className="field__label" htmlFor="settings-email">
                    Email <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id="settings-email"
                    className="input"
                    type="email"
                    value={form.email}
                    onChange={(event) => set('email', event.target.value)}
                    aria-invalid={Boolean(fieldErrors.email)}
                    disabled={isEditor}
                  />
                  {fieldErrors.email ? (
                    <p className="field__error" role="alert">
                      <Alert size={14} />
                      {fieldErrors.email}
                    </p>
                  ) : null}
                </div>
                <div className="field">
                  <label className="field__label" htmlFor="settings-phone">
                    Phone
                  </label>
                  <input
                    id="settings-phone"
                    className="input"
                    type="tel"
                    value={form.phone}
                    onChange={(event) => set('phone', event.target.value)}
                    disabled={isEditor}
                  />
                </div>
                <div className="field field--full">
                  <label className="field__label" htmlFor="settings-address">
                    Address
                  </label>
                  <input
                    id="settings-address"
                    className="input"
                    value={form.address}
                    onChange={(event) => set('address', event.target.value)}
                    disabled={isEditor}
                  />
                </div>
              </div>
            </section>

            <section className="settings-block" aria-labelledby="settings-social">
              <div className="settings-block__head">
                <h2 id="settings-social">Social profiles</h2>
                <span>Footer links</span>
              </div>
              <div className="field-grid">
                {socialFields.map(({ key, label, placeholder, Icon }) => (
                  <div className="field" key={key}>
                    <label className="field__label" htmlFor={`settings-${key}`}>
                      <Icon size={14} />
                      {label}
                    </label>
                    <input
                      id={`settings-${key}`}
                      className="input"
                      type="url"
                      placeholder={placeholder}
                      value={form[key]}
                      onChange={(event) => set(key, event.target.value)}
                      disabled={isEditor}
                    />
                  </div>
                ))}
              </div>
              <div className="settings-social-preview" aria-label="Footer social icons preview">
                {socialFields.map(({ key, label, Icon }) =>
                  form[key].trim() ? (
                    <a
                      key={key}
                      href={form[key]}
                      target="_blank"
                      rel="noreferrer"
                      title={`${label} · footer preview`}
                      aria-label={`${label} footer link preview`}
                    >
                      <Icon size={17} />
                    </a>
                  ) : null,
                )}
              </div>
            </section>

            <section className="settings-block" aria-labelledby="settings-about">
              <div className="settings-block__head">
                <h2 id="settings-about">About the studio</h2>
                <span>Footer &amp; metadata</span>
              </div>
              <div className="field">
                <label className="field__label" htmlFor="settings-aboutShort">
                  Short description <span aria-hidden="true">*</span>
                </label>
                <textarea
                  id="settings-aboutShort"
                  className="textarea"
                  rows={4}
                  value={form.aboutShort}
                  onChange={(event) => set('aboutShort', event.target.value)}
                  aria-invalid={Boolean(fieldErrors.aboutShort)}
                  disabled={isEditor}
                />
                <p className="field__hint">
                  Two or three sentences. Used in the footer, the home page description and search
                  results.
                </p>
                {fieldErrors.aboutShort ? (
                  <p className="field__error" role="alert">
                    <Alert size={14} />
                    {fieldErrors.aboutShort}
                  </p>
                ) : null}
              </div>
            </section>
          </div>

          <div className="settings-form__foot">
            <p className="mono" style={{ fontSize: '0.625rem' }}>
              Last updated {formatDate(loaded.updatedAt)} · Settings ID 1
            </p>
            <button type="submit" className="btn btn--primary btn--sm" disabled={saving || isEditor}>
              {saving ? (
                <>
                  <Loader size={15} />
                  Saving…
                </>
              ) : (
                <>
                  <Check size={15} />
                  Save settings
                </>
              )}
            </button>
          </div>
        </form>
      ) : null}

      <Toast toast={toast} onClose={clear} />
    </>
  );
}
