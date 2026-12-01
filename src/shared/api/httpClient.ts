const RAW_API_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim();

export function apiUrl(routePath: string): string {
  const normalizedRoute = routePath.startsWith('/') ? routePath : `/${routePath}`;
  const base = (RAW_API_BASE && RAW_API_BASE.length > 0 ? RAW_API_BASE : '/api').replace(
    /\/+$/,
    ''
  );
  return `${base}${normalizedRoute}`;
}

export function getApiHeaders(includeJsonContentType = false): Record<string, string> {
  const headers: Record<string, string> = {};
  if (includeJsonContentType) {
    headers['Content-Type'] = 'application/json';
  }
  const anonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim();
  if (anonKey) {
    headers.apikey = anonKey;
    headers.Authorization = `Bearer ${anonKey}`;
  }
  return headers;
}

export function assetUrl(assetPath: string): string {
  if (/^https?:\/\//i.test(assetPath)) {
    return assetPath;
  }
  const clean = assetPath.replace(/^\/+/, '');
  const base = import.meta.env.BASE_URL || './';
  return `${base.endsWith('/') ? base : `${base}/`}${clean}`;
}

export async function fetchJson<T>(routePath: string, init?: RequestInit): Promise<T> {
  const isPost = init?.method?.toUpperCase() === 'POST';
  const res = await fetch(apiUrl(routePath), {
    ...init,
    headers: {
      ...getApiHeaders(isPost),
      ...(init?.headers ?? {}),
    },
  });

  const payload = (await res.json()) as T & { error?: string };
  if (!res.ok) {
    throw new Error(payload.error || `Request failed (${res.status})`);
  }
  return payload;
}
