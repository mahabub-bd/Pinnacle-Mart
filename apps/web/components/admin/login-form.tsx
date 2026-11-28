'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Alert, ArrowRight, Loader } from '../icons';

const demo = { email: 'admin@pinnaclemart.com', password: 'Admin@12345' };

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [touched, setTouched] = useState(false);

  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
  const passwordValid = password.length >= 8;

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setTouched(true);
    setError('');

    if (!emailValid || !passwordValid) {
      setError('Check the email and password, then try again.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(payload?.message ?? 'Sign-in failed. Try again.');
      }
      router.replace('/admin');
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Sign-in failed. Try again.');
      setSubmitting(false);
    }
  }

  return (
    <form className="form" onSubmit={onSubmit} noValidate>
      {error ? (
        <div className="form-alert" role="alert">
          <Alert size={16} />
          <span>{error}</span>
        </div>
      ) : null}

      <div className="field">
        <label className="field__label" htmlFor="login-email">
          Email
        </label>
        <input
          id="login-email"
          name="email"
          type="email"
          className="input"
          autoComplete="username"
          inputMode="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          aria-invalid={touched && !emailValid}
          aria-describedby={touched && !emailValid ? 'login-email-error' : undefined}
          placeholder="you@pinnaclemart.com"
        />
        {touched && !emailValid ? (
          <p className="field__error" id="login-email-error" role="alert">
            <Alert size={14} />
            Enter a valid email address.
          </p>
        ) : null}
      </div>

      <div className="field">
        <label className="field__label" htmlFor="login-password">
          Password
        </label>
        <input
          id="login-password"
          name="password"
          type="password"
          className="input"
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          aria-invalid={touched && !passwordValid}
          aria-describedby={touched && !passwordValid ? 'login-password-error' : undefined}
          placeholder="At least 8 characters"
        />
        {touched && !passwordValid ? (
          <p className="field__error" id="login-password-error" role="alert">
            <Alert size={14} />
            Password must be at least 8 characters.
          </p>
        ) : null}
      </div>

      <button type="submit" className="btn btn--primary btn--block" disabled={submitting}>
        {submitting ? (
          <>
            <Loader size={16} />
            Signing in…
          </>
        ) : (
          <>
            Sign in
            <ArrowRight size={16} className="arrow" />
          </>
        )}
      </button>

      <div className="login__hint">
        <strong>Demo credentials</strong>
        <span>admin@pinnaclemart.com · Admin@12345</span>
        <span>editor@pinnaclemart.com · Editor@12345</span>
        <button
          type="button"
          onClick={() => {
            setEmail(demo.email);
            setPassword(demo.password);
            setError('');
            setTouched(false);
          }}
        >
          Fill administrator credentials
        </button>
      </div>
    </form>
  );
}
