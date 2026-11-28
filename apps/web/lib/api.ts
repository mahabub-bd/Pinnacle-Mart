export const API_URL = (process.env.API_URL ?? 'http://localhost:4000').replace(/\/$/, '');

export class ApiError extends Error {
  status: number;
  constructor(message: string, status = 500) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function readError(response: Response): Promise<string> {
  try {
    const body = await response.json();
    if (Array.isArray(body?.message)) return body.message.join(' ');
    if (typeof body?.message === 'string') return body.message;
  } catch {
    /* response was not JSON */
  }
  if (response.status === 401) return 'Your session has expired. Sign in again.';
  if (response.status === 404) return 'That record could not be found.';
  if (response.status >= 500) return 'The server could not complete that request. Try again.';
  return 'That request was rejected.';
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  body?: unknown;
  token?: string;
  revalidate?: number;
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, token, revalidate } = options;

  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers: {
        Accept: 'application/json',
        // FormData sets its own multipart Content-Type boundary header.
        ...(body !== undefined && !(body instanceof FormData) ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body:
        body instanceof FormData
          ? body
          : body !== undefined
            ? JSON.stringify(body)
            : undefined,
      ...(revalidate !== undefined ? { next: { revalidate } } : { cache: 'no-store' }),
    });
  } catch {
    throw new ApiError(
      'The API is not responding. Check that the NestJS server is running on port 4000.',
      503,
    );
  }

  if (!response.ok) {
    throw new ApiError(await readError(response), response.status);
  }

  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

export const apiGet = <T>(path: string, token?: string, revalidate?: number) =>
  apiRequest<T>(path, { token, revalidate });

export const apiPost = <T>(path: string, body: unknown, token?: string) =>
  apiRequest<T>(path, { method: 'POST', body, token });

export const apiPatch = <T>(path: string, body: unknown, token?: string) =>
  apiRequest<T>(path, { method: 'PATCH', body, token });

export const apiDelete = <T>(path: string, token?: string) =>
  apiRequest<T>(path, { method: 'DELETE', token });
