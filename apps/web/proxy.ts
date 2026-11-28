import { NextResponse, type NextRequest } from 'next/server';

const SESSION_COOKIE = 'pm_session';

/** Reads the JWT exp claim without verifying the signature — the API still verifies every request. */
function tokenIsFresh(token: string): boolean {
  try {
    const payload = token.split('.')[1];
    if (!payload) return false;
    const normalised = payload.replace(/-/g, '+').replace(/_/g, '/');
    const json = JSON.parse(atob(normalised));
    return typeof json.exp === 'number' && json.exp * 1000 > Date.now();
  } catch {
    return false;
  }
}

export function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const fresh = token ? tokenIsFresh(token) : false;

  if (pathname === '/admin/login') {
    // `expired=1` is set by the workspace layout when the API rejects a stale token.
    if (fresh && searchParams.get('expired') !== '1') {
      return NextResponse.redirect(new URL('/admin', request.url));
    }
    return NextResponse.next();
  }

  if (pathname.startsWith('/admin') && !fresh) {
    return NextResponse.redirect(new URL('/admin/login?expired=1', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*'],
};
