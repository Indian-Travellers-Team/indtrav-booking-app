import axios from 'axios';

// Small in-memory cache for public, read-only GET endpoints.
// - Dedupes concurrent requests (e.g. Navbar + page asking for the same data,
//   or React StrictMode double effects) into one network call.
// - Serves repeat navigations instantly from memory for `ttlMs`.
// Failed requests are evicted so the next call retries.

const DEFAULT_TTL_MS = 5 * 60 * 1000;

interface Entry {
  promise: Promise<unknown>;
  expires: number;
}

const cache = new Map<string, Entry>();

export function cachedGet<T>(url: string, ttlMs = DEFAULT_TTL_MS): Promise<T> {
  const now = Date.now();
  const hit = cache.get(url);
  if (hit && hit.expires > now) {
    return hit.promise as Promise<T>;
  }

  const promise = axios.get<T>(url).then((res) => res.data);
  cache.set(url, { promise, expires: now + ttlMs });
  promise.catch(() => {
    if (cache.get(url)?.promise === promise) cache.delete(url);
  });
  return promise;
}
