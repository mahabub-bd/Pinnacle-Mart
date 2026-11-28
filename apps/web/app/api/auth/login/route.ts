import { NextResponse } from 'next/server';
import { ApiError, apiRequest } from '@/lib/api';
import { SESSION_COOKIE } from '@/lib/auth';
import type { SessionUser } from '@pinnacle/types';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const email = typeof body?.email === 'string' ? body.email.trim() : '';
  const password = typeof body?.password === 'string' ? body.password : '';

  if (!email || !password) {
    return NextResponse.json({ message: 'Enter your email and password.' }, { status: 400 });
  }

  try {
    const data = await apiRequest<{ token: string; user: SessionUser }>('/api/auth/login', {
      method: 'POST',
      body: { email, password },
    });

    const response = NextResponse.json({ user: data.user });
    response.cookies.set(SESSION_COOKIE, data.token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 8,
    });
    return response;
  } catch (error) {
    const status = error instanceof ApiError ? error.status : 500;
    const message =
      error instanceof ApiError ? error.message : 'Sign-in failed. Try again in a moment.';
    return NextResponse.json({ message }, { status });
  }
}
