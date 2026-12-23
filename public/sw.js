/**
 * sw.js - Service Worker for DPP WALUBI Portal PWA
 * Menyediakan caching offline untuk font, ikon, halaman portal, dan aset media DPD
 */

const STATIC_CACHE = 'walubi-static-v3';
const MEDIA_CACHE = 'walubi-media-v3';

const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/logos/walubi-icon.png',
  '/logos/walubi-logo.png',
  '/manifest.json'
];

// Pre-cache foto resmi Ketua DPD se-Indonesia agar muncul instan 0 ms
const DPD_PHOTO_ASSETS = [
  '/uploads/dpd/sumut_meriyawaty.webp',
  '/uploads/dpd/riau_mariyana.webp',
  '/uploads/dpd/kepri_buntje.webp',
  '/uploads/dpd/jambi_usdi.webp',
  '/uploads/dpd/sumsel_tjik_harun.webp',
  '/uploads/dpd/lampung_christian.webp',
  '/uploads/dpd/banten_ricky.webp',
  '/uploads/dpd/dki_esther.webp',
  '/uploads/dpd/jabar_handojo.webp',
  '/uploads/dpd/jateng_tanto.webp',
  '/uploads/dpd/diy_ketut.webp',
  '/uploads/dpd/jatim_gito.webp',
  '/uploads/dpd/bali_suryawan.webp',
  '/uploads/dpd/kalbar_muliawan.webp',
  '/uploads/dpd/kaltim_pandu.webp',
  '/uploads/dpd/sumbar_iwan.webp',
  '/uploads/dpd/babel_sianglie.webp',
  '/uploads/dpd/kalsel_gunawan.webp',
  '/uploads/dpd/sulut_hendra.webp',
  '/uploads/dpd/sulsel_henry.webp',
  '/uploads/dpd/pbd_suriyanto.webp'
];

// Install: Cache static shell assets & DPD photos
self.addEventListener('install', (event) => {
  event.waitUntil(
    Promise.all([
      caches.open(STATIC_CACHE).then((cache) => {
        return cache.addAll(STATIC_ASSETS).catch((err) => {
          console.warn('SW Static Precache warning:', err);
        });
      }),
      caches.open(MEDIA_CACHE).then((cache) => {
        return cache.addAll(DPD_PHOTO_ASSETS).catch((err) => {
          console.warn('SW Media Precache warning:', err);
        });
      })
    ])
  );
  self.skipWaiting();
});

// Activate: Clean old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys
          .filter((key) => key !== STATIC_CACHE && key !== MEDIA_CACHE)
          .map((key) => caches.delete(key))
      );
    })
  );
  self.clients.claim();
});

// Fetch: Cache-First for static images & DPD photos, Network-First for HTML/APIs
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);

  // Jangan cache API calls dinamis ke backend
  if (url.pathname.startsWith('/api/')) return;

  const isMediaAsset =
    url.pathname.startsWith('/uploads/') ||
    url.pathname.startsWith('/logos/') ||
    url.pathname.startsWith('/images/') ||
    /\.(webp|png|jpg|jpeg|svg|gif|ico|woff2)$/i.test(url.pathname);

  if (isMediaAsset) {
    // Strategi Stale-While-Revalidate / Cache-First untuk media agar 0 ms
    event.respondWith(
      caches.open(MEDIA_CACHE).then((cache) => {
        return cache.match(event.request).then((cachedResponse) => {
          const fetchPromise = fetch(event.request)
            .then((networkResponse) => {
              if (networkResponse && networkResponse.status === 200) {
                cache.put(event.request, networkResponse.clone());
              }
              return networkResponse;
            })
            .catch(() => cachedResponse);

          return cachedResponse || fetchPromise;
        });
      })
    );
    return;
  }

  // Network-first untuk halaman HTML & skrip aset
  const isNavigation = event.request.mode === 'navigate';
  const fetchRequest = isNavigation ? new Request(event.request, { cache: 'no-store' }) : event.request;

  event.respondWith(
    fetch(fetchRequest)
      .then((networkResponse) => {
        if (networkResponse && networkResponse.status === 200 && networkResponse.type === 'basic') {
          const contentType = networkResponse.headers.get('content-type') || '';
          // Jangan pernah cache HTML sebagai skrip JS/CSS
          const isScriptOrStyle = /\.(js|mjs|css)(\?|$)/i.test(url.pathname);
          if (!isScriptOrStyle || !contentType.includes('text/html')) {
            const responseToCache = networkResponse.clone();
            caches.open(STATIC_CACHE).then((cache) => {
              cache.put(event.request, responseToCache);
            });
          }
        }
        return networkResponse;
      })
      .catch(() => {
        return caches.match(event.request).then((cachedResponse) => {
          if (cachedResponse) return cachedResponse;
          if (isNavigation) {
            return caches.match('/index.html');
          }
          return new Response('Offline', { status: 503, statusText: 'Offline' });
        });
      })
  );
});
