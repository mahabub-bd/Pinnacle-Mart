import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from '@/components/icons';
import { BrandLockup } from '@/components/logo';
import { ThemeToggle } from '@/components/theme-toggle';
import { LoginForm } from '@/components/admin/login-form';

export const metadata: Metadata = {
  title: 'Sign in',
};

export default function LoginPage() {
  return (
    <div className="login">
      <section className="login__brand" aria-hidden="true">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <BrandLockup onDark height={28} />
        </div>

        <div>
          <p className="login__quote">
            A system nobody can explain is a system nobody can change.
          </p>
          <p className="login__credit">Operating principle 02</p>
        </div>

        <svg className="login__trace" viewBox="0 0 400 300" fill="none" aria-hidden="true">
          <g stroke="rgba(90, 220, 150, 0.45)" strokeWidth="1">
            <path d="M0 220h90v-60h120v-90h120" />
            <path d="M0 120h60v80h150v70h140" />
            <path d="M210 300v-50h80" />
          </g>
          <g fill="var(--accent-bright)">
            <circle cx="90" cy="220" r="3" />
            <circle cx="210" cy="160" r="3" />
            <circle cx="330" cy="70" r="3" />
            <circle cx="60" cy="120" r="3" />
            <circle cx="210" cy="270" r="3" />
          </g>
        </svg>
      </section>

      <section className="login__form-wrap">
        <div className="login__card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
            <p className="eyebrow">Admin panel</p>
            <ThemeToggle />
          </div>
          <div>
            <h1>Sign in.</h1>
            <p style={{ marginTop: '0.4rem', color: 'var(--fg-3)', fontSize: '0.875rem' }}>
              Content, enquiries and site settings for Pinnacle Mart.
            </p>
          </div>
          <LoginForm />
          <div className="login__meta">
            <Link href="/" className="login__back">
              <ArrowLeft size={14} />
              Back to website
            </Link>
            <span className="mono" style={{ fontSize: '0.625rem' }}>
              API · /api/docs
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
