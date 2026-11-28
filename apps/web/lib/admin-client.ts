'use client';

type Init = {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  body?: unknown;
};

export async function adminFetch<T>(path: string, init: Init = {}): Promise<T> {
  const formData = init.body instanceof FormData;
  let response: Response;
  try {
    response = await fetch(`/api/admin/${path}`, {
      method: init.method ?? 'GET',
      headers:
        init.body !== undefined && !formData ? { 'Content-Type': 'application/json' } : undefined,
      body:
        init.body === undefined
          ? undefined
          : init.body instanceof FormData
            ? init.body
            : JSON.stringify(init.body),
      cache: 'no-store',
    });
  } catch {
    throw new Error('The server did not respond. Check your connection and try again.');
  }

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body?.message ?? 'That request could not be completed.');
  }

  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}
