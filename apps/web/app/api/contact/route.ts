import { NextResponse } from 'next/server';
import { ApiError, apiPost } from '@/lib/api';

export const dynamic = 'force-dynamic';

// Best-effort per-instance limiter: five enquiries per IP per ten minutes.
const hits = new Map<string, { count: number; resetAt: number }>();

function limited(ip: string): boolean {
  const now = Date.now();
  const record = hits.get(ip);
  if (!record || record.resetAt < now) {
    hits.set(ip, { count: 1, resetAt: now + 10 * 60 * 1000 });
    return false;
  }
  record.count += 1;
  return record.count > 5;
}

export async function POST(request: Request) {
  const ip =
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
    request.headers.get('x-real-ip') ??
    'local';

  if (limited(ip)) {
    return NextResponse.json(
      { message: 'Too many enquiries from this connection. Try again in a few minutes or email us directly.' },
      { status: 429 },
    );
  }

  const body = await request.json().catch(() => null);
  if (!body || typeof body !== 'object') {
    return NextResponse.json({ message: 'That enquiry could not be read. Try again.' }, { status: 400 });
  }

  try {
    const result = await apiPost<{ id: string }>('/api/inquiries', body);
    return NextResponse.json({ ok: true, id: result.id });
  } catch (error) {
    const status = error instanceof ApiError ? error.status : 500;
    const message =
      error instanceof ApiError
        ? error.message
        : 'The enquiry could not be delivered. Email us directly instead.';
    return NextResponse.json({ message }, { status });
  }
}
