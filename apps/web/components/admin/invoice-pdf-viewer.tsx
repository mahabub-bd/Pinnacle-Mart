'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useParams, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import { adminFetch } from '@/lib/admin-client';
import { Alert, Loader } from '../icons';
import type { AdminInvoice } from './invoices-manager';

const PdfFrame = dynamic(() => import('./invoice-pdf').then((m) => m.PdfFrame), {
  ssr: false,
  loading: () => (
    <div className="flex items-center gap-2 py-10 text-sm text-fg-3">
      <Loader size={18} /> Rendering PDF…
    </div>
  ),
});

type SiteSettings = {
  siteName?: string;
  email?: string;
  phone?: string;
  address?: string;
};

function PdfInner() {
  const params = useParams<{ id: string }>();
  const id = params?.id;
  const [invoice, setInvoice] = useState<AdminInvoice | null>(null);
  const [settings, setSettings] = useState<SiteSettings>({});
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    Promise.all([
      adminFetch<AdminInvoice>(`invoices/${id}`),
      adminFetch<SiteSettings>('settings').catch(() => ({}) as SiteSettings),
    ])
      .then(([invoiceData, settingsData]) => {
        setInvoice(invoiceData);
        setSettings(settingsData);
      })
      .catch((err: unknown) => setError(err instanceof Error ? err.message : 'Could not load the invoice.'));
  }, [id]);

  if (error) {
    return (
      <div className="flex items-center gap-2 rounded-lg border border-danger-wash bg-danger-wash px-3.5 py-3 text-sm text-danger">
        <Alert size={18} /> {error} — <Link href="/admin/invoices">back to invoices</Link>
      </div>
    );
  }
  if (!invoice) {
    return (
      <div className="flex items-center gap-2 py-10 text-sm text-fg-3">
        <Loader size={18} /> Loading invoice…
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-gray-900">
      
        <PdfFrame
          invoice={invoice}
        siteName={settings.siteName ?? 'Pinnacle Mart'}
        siteEmail={settings.email ?? 'hello@pinnaclemart.com'}
        sitePhone={settings.phone ?? '+880 1711-852202'}
          siteAddress={settings.address ?? 'Level 4, House 27, Road 11, Banani, Dhaka 1213'}
        />
    </div>
  );
}

export function InvoicePdfViewer() {
  // useSearchParams inside Suspense avoids a whole-page CSR bailout.
  return (
    <Suspense fallback={<Loader size={18} />}>
      <PdfInner />
    </Suspense>
  );
}
