export const API_ORIGIN = import.meta.env.VITE_API_ORIGIN ?? 'http://localhost:3000';

type Opts = RequestInit & { json?: unknown };

async function request<T>(path: string, opts: Opts = {}): Promise<T> {
  const headers = new Headers(opts.headers || {});
  if (opts.json !== undefined) headers.set('Content-Type', 'application/json');

  const res = await fetch(`${API_ORIGIN}${path}`, {
    ...opts,
    headers,
    credentials: 'include',              // <- ESSENCIAL
    body: opts.json !== undefined ? JSON.stringify(opts.json) : opts.body,
  });

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`HTTP ${res.status}: ${text || res.statusText}`);
  }
  return res.json() as Promise<T>;
}

export const api = {
  get: <T>(p: string) => request<T>(p),
  post: <T>(p: string, json?: unknown) => request<T>(p, { method: 'POST', json }),
  put:  <T>(p: string, json?: unknown) => request<T>(p, { method: 'PUT', json }),
  del:  <T>(p: string) => request<T>(p, { method: 'DELETE' }),
};
