import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

/** Liveness probe for Docker, load balancers and uptime checks. */
export function GET() {
  return NextResponse.json({
    status: 'ok',
    service: 'pinnacle-mart-web',
    time: new Date().toISOString(),
  });
}
