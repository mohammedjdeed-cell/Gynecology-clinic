// sw.js - Offline Cache Engine
// CACHE_NAME is set by `npm run release` from a hash of the app's files, so a release that changes
// anything makes installed phones drop the old copy. Don't edit it by hand.
const CACHE_NAME = 'obgyn-9be8dc9d007e';

const APP_SHELL = [
  './',
  './index.html',
  './css/styles.css',
  './css/tailwind.css',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './vendor/lucide.min.js',
  './vendor/firebase-app-compat.js',
  './vendor/firebase-auth-compat.js',
  './vendor/firebase-firestore-compat.js'
];

// Third-party files the page needs offline: only the fonts now (scripts are served from this site).
const CACHEABLE_HOSTS = [
  'fonts.googleapis.com',
  'fonts.gstatic.com'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))
      );
    })
  );
  self.clients.claim();
});

// Only complete, readable answers are kept: never error pages, never opaque responses
// (they hide their status and take up a lot of storage quota).
function cacheable(res) {
  return !!res && res.ok && (res.type === 'basic' || res.type === 'cors');
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  const sameOrigin = url.origin === self.location.origin;

  // Firestore, Auth and every other API call go straight to the network, never to the cache.
  if (!sameOrigin && !CACHEABLE_HOSTS.includes(url.hostname)) return;

  if (req.mode === 'navigate') {
    // Pages: network first so updates arrive, cached app shell when offline or on a server error.
    e.respondWith(
      fetch(req)
        .then((res) => {
          if (cacheable(res)) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put('./index.html', copy));
            return res;
          }
          return caches.match('./index.html').then((cached) => cached || res);
        })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }

  // Static files: answer from cache, refresh the cached copy in the background.
  e.respondWith(
    caches.match(req).then((cached) => {
      const network = fetch(req)
        .then((res) => {
          if (cacheable(res)) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => cached);
      return cached || network;
    })
  );
});
