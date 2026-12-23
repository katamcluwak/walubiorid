import { lazy } from 'react';

const RELOAD_STORAGE_KEY = 'walubi_chunk_reload_at';
const RELOAD_COOLDOWN_MS = 10000;

export function isChunkLoadError(error) {
  const msg = String(error?.message || error || '');
  return (
    msg.includes('Failed to fetch dynamically imported module') ||
    msg.includes('Importing a module script failed') ||
    msg.includes('error loading dynamically imported module') ||
    msg.includes('Loading chunk') ||
    error?.name === 'ChunkLoadError'
  );
}

/**
 * Wraps React.lazy() with a single transient retry and automatic page reload
 * when a deployed build replaces stale chunk hashes or offline SW cache misses.
 */
export default function lazyWithRetry(importer) {
  return lazy(async () => {
    try {
      return await importer();
    } catch (firstError) {
      try {
        await new Promise((resolve) => setTimeout(resolve, 350));
        return await importer();
      } catch (retryError) {
        if (isChunkLoadError(retryError) && typeof window !== 'undefined') {
          try {
            const lastReload = Number(window.sessionStorage.getItem(RELOAD_STORAGE_KEY) || 0);
            const now = Date.now();
            if (!lastReload || now - lastReload > RELOAD_COOLDOWN_MS) {
              window.sessionStorage.setItem(RELOAD_STORAGE_KEY, String(now));
              if ('caches' in window) {
                const keys = await window.caches.keys();
                await Promise.all(keys.map((key) => window.caches.delete(key)));
              }
              window.location.reload();
              return new Promise(() => {});
            }
          } catch {
            // Fall through to ErrorBoundary if sessionStorage/reload is blocked
          }
        }
        throw retryError;
      }
    }
  });
}
