// Cliente HTTP genérico (fetch) com cookies e JSON
export const API_ORIGIN =

import.meta.env.VITE_API_ORIGIN ?? 'http://127.0.0.1:3000';

type Opts = RequestInit & { json?: unknown };

export async function api<T = unknown>(path: string, opts: Opts = {}): Promise<T> {
  const headers = new Headers(opts.headers || {});
  headers.set('Accept', 'application/json');

  let body = opts.body;
  if (opts.json !== undefined) {
    headers.set('Content-Type', 'application/json');
    body = JSON.stringify(opts.json);
  }

  const res = await fetch(`${API_ORIGIN}${path}`, {
    credentials: 'include', 
    ...opts,
    headers,
    body,
  });

  const isJson = res.headers.get('content-type')?.includes('application/json');
  const data = isJson ? await res.json() : null;

  if (!res.ok) {
    const msg = (data as any)?.error || res.statusText;
    throw new Error(msg);
  }
  return data as T;
}
