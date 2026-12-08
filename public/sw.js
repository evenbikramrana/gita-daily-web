// Gita Daily service worker — makes the site installable and readable offline.
//
// - Pages: network first (always fresh when online), falling back to the copy
//   saved when you last read it, then to /offline/.
// - Built assets (/_astro/*, hashed), icons, fonts and chapter data: cache first.
// - Nothing personal is cached: the sign-in and sync requests go to other
//   domains and are never touched here.
//
// Bump VERSION to drop old caches after a change to this file.
const VERSION = 'v1';
const PAGES = `gd-pages-${VERSION}`;
const ASSETS = `gd-assets-${VERSION}`;
const MAX_PAGES = 250;
const PRECACHE = ['/', '/gita/', '/saved/', '/offline/', '/manifest.webmanifest', '/icons/icon-192.png', '/favicon.svg'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(PAGES).then((c) => c.addAll(PRECACHE)).then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('gd-') && ![PAGES, ASSETS].includes(k)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

async function trim(cacheName, max) {
  const c = await caches.open(cacheName);
  const keys = await c.keys();
  for (let i = 0; i < keys.length - max; i++) await c.delete(keys[i]);
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Google Fonts: cache first (they never change for a given URL).
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    event.respondWith(cacheFirst(req, ASSETS));
    return;
  }
  if (url.origin !== self.location.origin) return; // analytics, sign-in, sync, Play Store: untouched
  // Videos stream with range requests; let the browser handle them directly.
  if (req.headers.has('range') || /\.(mp4|webm)$/.test(url.pathname)) return;

  // Pages
  if (req.mode === 'navigate' || (req.headers.get('accept') || '').includes('text/html')) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok && res.type === 'basic') {
            const copy = res.clone();
            caches.open(PAGES).then((c) => c.put(req, copy)).then(() => trim(PAGES, MAX_PAGES));
          }
          return res;
        })
        .catch(async () => (await caches.match(req, { ignoreSearch: true })) || (await caches.match('/offline/')) || Response.error()),
    );
    return;
  }

  // Hashed build assets, icons, chapter data, share images
  if (/^\/(_astro|icons|app|data|og)\//.test(url.pathname) || /\.(css|js|woff2?|png|jpg|svg|webp)$/.test(url.pathname)) {
    event.respondWith(cacheFirst(req, ASSETS));
  }
});

async function cacheFirst(req, cacheName) {
  const hit = await caches.match(req);
  if (hit) return hit;
  try {
    const res = await fetch(req);
    if (res.ok || res.type === 'opaque') {
      const c = await caches.open(cacheName);
      c.put(req, res.clone());
    }
    return res;
  } catch (e) {
    return Response.error();
  }
}

// "Save this chapter for offline": the page posts a list of URLs to cache.
self.addEventListener('message', (event) => {
  const d = event.data || {};
  if (d.type === 'cache-urls' && Array.isArray(d.urls)) {
    event.waitUntil(
      caches.open(PAGES).then(async (c) => {
        const urls = d.urls.slice(0, 120);
        let done = 0, saved = 0;
        for (const u of urls) {
          try { await c.add(u); saved++; } catch (e) {}
          done++;
          if (event.source) event.source.postMessage({ type: 'cache-progress', done, saved, total: urls.length, id: d.id });
        }
      }),
    );
  }
});
