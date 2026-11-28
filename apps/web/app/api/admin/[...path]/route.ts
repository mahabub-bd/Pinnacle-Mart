import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { ApiError, apiRequest } from '@/lib/api';
import { SESSION_COOKIE } from '@/lib/auth';

export const dynamic = 'force-dynamic';

type Context = { params: Promise<{ path: string[] }> };

async function forward(request: Request, context: Context, method: 'GET' | 'POST' | 'PATCH' | 'DELETE') {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;

  if (!token) {
    return NextResponse.json(
      { message: 'Your session has expired. Sign in again.' },
      { status: 401 },
    );
  }

  const { path } = await context.params;
  const url = new URL(request.url);
  const target = `/api/admin/${path.join('/')}${url.search}`;
  // Multipart uploads (image uploads) are forwarded as FormData; everything
  // else is JSON.
  const contentType = request.headers.get('content-type') ?? '';
  const body =
    method === 'POST' || method === 'PATCH'
      ? contentType.includes('multipart/form-data')
        ? await request.formData()
        : await request.json().catch(() => undefined)
      : undefined;

  try {
    const data = await apiRequest(target, { method, body, token });
    return NextResponse.json(data ?? { ok: true });
  } catch (error) {
    const status = error instanceof ApiError ? error.status : 500;
    const message =
      error instanceof ApiError ? error.message : 'The admin API did not return a response.';
    return NextResponse.json({ message }, { status });
  }
}

export const GET = (request: Request, context: Context) => forward(request, context, 'GET');
export const POST = (request: Request, context: Context) => forward(request, context, 'POST');
export const PATCH = (request: Request, context: Context) => forward(request, context, 'PATCH');
export const DELETE = (request: Request, context: Context) => forward(request, context, 'DELETE');
