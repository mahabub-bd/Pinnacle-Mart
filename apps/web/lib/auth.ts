import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { apiGet } from './api';
import type { SessionUser } from '@pinnacle/types';

export const SESSION_COOKIE = 'pm_session';

export async function getToken(): Promise<string | undefined> {
  const store = await cookies();
  return store.get(SESSION_COOKIE)?.value;
}

export async function getSession(): Promise<SessionUser | null> {
  const token = await getToken();
  if (!token) return null;
  try {
    return await apiGet<SessionUser>('/api/auth/me', token);
  } catch {
    return null;
  }
}

export async function requireSession(): Promise<SessionUser> {
  const session = await getSession();
  if (!session) redirect('/admin/login?expired=1');
  return session;
}
