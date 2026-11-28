'use client';

import { useRef, useState } from 'react';
import { Alert, ArrowRight, CheckCircle, Loader } from './icons';
import { BUDGET_OPTIONS } from '@/lib/constants';

type FieldName = 'name' | 'email' | 'company' | 'phone' | 'service' | 'budget' | 'message';

type Values = Record<FieldName, string>;

const empty: Values = {
  name: '',
  email: '',
  company: '',
  phone: '',
  service: '',
  budget: '',
  message: '',
};

const validators: Record<FieldName, (value: string) => string | undefined> = {
  name: (value) => (value.trim().length < 2 ? 'Tell us who we are replying to.' : undefined),
  email: (value) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim())
      ? undefined
      : 'Enter an email with an @ and a domain, for example you@company.com.',
  company: () => undefined,
  phone: (value) =>
    value.trim() && value.replace(/\D/g, '').length < 7
      ? 'That number looks short — include the country or area code.'
      : undefined,
  service: () => undefined,
  budget: () => undefined,
  message: (value) => {
    const length = value.trim().length;
    if (length === 0) return 'A sentence or two about the problem is enough to start.';
    if (length < 20) return `Add a little more detail — ${20 - length} more characters.`;
    return undefined;
  },
};

export function ContactForm({ services }: { services: { title: string }[] }) {
  const [values, setValues] = useState<Values>(empty);
  const [errors, setErrors] = useState<Partial<Record<FieldName, string>>>({});
  const [touched, setTouched] = useState<Partial<Record<FieldName, boolean>>>({});
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [serverError, setServerError] = useState('');
  const formRef = useRef<HTMLFormElement>(null);

  const setValue = (field: FieldName, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
    if (errors[field]) {
      const message = validators[field](value);
      setErrors((current) => ({ ...current, [field]: message }));
    }
  };

  const blur = (field: FieldName) => {
    setTouched((current) => ({ ...current, [field]: true }));
    setErrors((current) => ({ ...current, [field]: validators[field](values[field]) }));
  };

  const validateAll = () => {
    const next: Partial<Record<FieldName, string>> = {};
    (Object.keys(validators) as FieldName[]).forEach((field) => {
      const message = validators[field](values[field]);
      if (message) next[field] = message;
    });
    setErrors(next);
    setTouched({
      name: true,
      email: true,
      company: true,
      phone: true,
      service: true,
      budget: true,
      message: true,
    });
    return next;
  };

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setServerError('');
    const next = validateAll();
    const firstInvalid = (Object.keys(validators) as FieldName[]).find((field) => next[field]);
    if (firstInvalid) {
      const element = formRef.current?.querySelector<HTMLElement>(`[name="${firstInvalid}"]`);
      element?.focus();
      return;
    }

    setStatus('sending');
    try {
      const form = new FormData(event.currentTarget);
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...values,
          website: String(form.get('website') ?? ''),
          source: 'website',
        }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(payload?.message ?? 'We could not send that. Try again in a moment.');
      }
      setStatus('sent');
      setValues(empty);
      setErrors({});
      setTouched({});
    } catch (error) {
      setStatus('idle');
      setServerError(
        error instanceof Error
          ? error.message
          : 'We could not send that. Check your connection and try again.',
      );
    }
  }

  if (status === 'sent') {
    return (
      <div className="form-success" role="status">
        <span className="form-success__icon">
          <CheckCircle size={20} />
        </span>
        <h2>Enquiry received.</h2>
        <p>
          A consultant will read it and reply within two working days — usually sooner. If it is
          urgent, call us instead of waiting.
        </p>
        <button type="button" className="btn btn--ghost btn--sm" onClick={() => setStatus('idle')}>
          Send another enquiry
        </button>
      </div>
    );
  }

  const showError = (field: FieldName) => (touched[field] ? errors[field] : undefined);
  const errorProps = (field: FieldName) => ({
    'aria-invalid': Boolean(showError(field)),
    'aria-describedby': showError(field) ? `${field}-error` : undefined,
  });

  return (
    <form className="form" ref={formRef} onSubmit={onSubmit} noValidate>
      {serverError ? (
        <div className="form-alert" role="alert">
          <Alert size={16} />
          <span>{serverError}</span>
        </div>
      ) : null}

      <div className="form__row">
        <div className="field">
          <label className="field__label" htmlFor="name">
            Name <span aria-hidden="true">*</span>
          </label>
          <input
            id="name"
            name="name"
            className="input"
            autoComplete="name"
            value={values.name}
            onChange={(event) => setValue('name', event.target.value)}
            onBlur={() => blur('name')}
            placeholder="e.g. Rakib Hasan"
            {...errorProps('name')}
          />
          {showError('name') ? (
            <p className="field__error" id="name-error" role="alert">
              <Alert size={14} />
              {errors.name}
            </p>
          ) : null}
        </div>

        <div className="field">
          <label className="field__label" htmlFor="email">
            Email <span aria-hidden="true">*</span>
          </label>
          <input
            id="email"
            name="email"
            type="email"
            className="input"
            autoComplete="email"
            inputMode="email"
            value={values.email}
            onChange={(event) => setValue('email', event.target.value)}
            onBlur={() => blur('email')}
            placeholder="you@company.com"
            {...errorProps('email')}
          />
          {showError('email') ? (
            <p className="field__error" id="email-error" role="alert">
              <Alert size={14} />
              {errors.email}
            </p>
          ) : null}
        </div>
      </div>

      <div className="form__row">
        <div className="field">
          <label className="field__label" htmlFor="company">
            Company
          </label>
          <input
            id="company"
            name="company"
            className="input"
            autoComplete="organization"
            value={values.company}
            onChange={(event) => setValue('company', event.target.value)}
            placeholder="e.g. Bluefin Foods"
          />
        </div>

        <div className="field">
          <label className="field__label" htmlFor="phone">
            Phone
          </label>
          <input
            id="phone"
            name="phone"
            type="tel"
            className="input"
            autoComplete="tel"
            inputMode="tel"
            value={values.phone}
            onChange={(event) => setValue('phone', event.target.value)}
            onBlur={() => blur('phone')}
            placeholder="e.g. +880 1711-852202"
            {...errorProps('phone')}
          />
          {showError('phone') ? (
            <p className="field__error" id="phone-error" role="alert">
              <Alert size={14} />
              {errors.phone}
            </p>
          ) : null}
        </div>
      </div>

      <div className="form__row">
        <div className="field">
          <label className="field__label" htmlFor="service">
            What do you need
          </label>
          <select
            id="service"
            name="service"
            className="select"
            value={values.service}
            onChange={(event) => setValue('service', event.target.value)}
          >
            <option value="">Not sure yet</option>
            {services.map((service) => (
              <option key={service.title} value={service.title}>
                {service.title}
              </option>
            ))}
            <option value="Something else">Something else</option>
          </select>
        </div>

        <div className="field">
          <label className="field__label" htmlFor="budget">
            Budget range
          </label>
          <select
            id="budget"
            name="budget"
            className="select"
            value={values.budget}
            onChange={(event) => setValue('budget', event.target.value)}
          >
            <option value="">Not sure yet</option>
            {BUDGET_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="field">
        <label className="field__label" htmlFor="message">
          What are you trying to fix? <span aria-hidden="true">*</span>
        </label>
        <textarea
          id="message"
          name="message"
          className="textarea"
          rows={6}
          value={values.message}
          onChange={(event) => setValue('message', event.target.value)}
          onBlur={() => blur('message')}
          placeholder="e.g. We run nine depots on spreadsheets and reconcile stock by phone every evening."
          {...errorProps('message')}
        />
        <p className="field__hint" id="message-hint">
          Names of the systems involved, the size of the team, and any deadline help us reply
          usefully.
        </p>
        {showError('message') ? (
          <p className="field__error" id="message-error" role="alert">
            <Alert size={14} />
            {errors.message}
          </p>
        ) : null}
      </div>

      <div className="hp-field" aria-hidden="true">
        <label htmlFor="website">Website</label>
        <input id="website" name="website" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="form__actions">
        <button type="submit" className="btn btn--primary" disabled={status === 'sending'}>
          {status === 'sending' ? (
            <>
              <Loader size={16} />
              Sending…
            </>
          ) : (
            <>
              Send enquiry
              <ArrowRight size={16} className="arrow" />
            </>
          )}
        </button>
        <p className="form__note">
          One reply from a consultant within two working days. No mailing list, no drip sequence.
        </p>
      </div>
    </form>
  );
}
