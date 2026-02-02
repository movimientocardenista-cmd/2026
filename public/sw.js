/* eslint-disable no-restricted-globals */
/* eslint-disable no-undef */

const CACHE_NAME = 'frente-cardenista-v1';

// Install event - skip waiting to activate immediately
self.addEventListener('install', (event) => {
  self.skipWaiting();
});

// Activate event - claim clients to control them immediately
self.addEventListener('activate', (event) => {
  event.waitUntil(clients.claim());
});

// Fetch event - Runtime caching strategy
self.addEventListener('fetch', (event) => {
  // Skip non-GET requests
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);

  // 1. Strategy for HTML (Navigation): Network First, fallback to Cache
  // This ensures users always get the latest version of the app if online
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          const responseClone = response.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseClone);
          });
          return response;
        })
        .catch(() => {
          return caches.match(event.request);
        })
    );
    return;
  }

  // 2. Strategy for Static Assets (JS, CSS, Images): Stale-While-Revalidate
  // This serves cached content instantly while updating the cache in the background
  if (
    (url.pathname.match(/\.(js|css|png|jpg|jpeg|svg|ico|json)$/) &&
    url.origin === self.location.origin)
  ) {
    event.respondWith(
      caches.open(CACHE_NAME).then((cache) => {
        return cache.match(event.request).then((cachedResponse) => {
          const fetchPromise = fetch(event.request).then((networkResponse) => {
            cache.put(event.request, networkResponse.clone());
            return networkResponse;
          });
          return cachedResponse || fetchPromise;
        });
      })
    );
    return;
  }
});