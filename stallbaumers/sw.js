/* Network-first navigations. Only the offline page and the files it needs
   are cached, and that cache is used only when a navigation fails. */
const CACHE = 'sb-offline-v3';
const PRECACHE = [
  '/offline/',
  '/styles.css?v=7',
  '/fonts.css?v=2',
  '/ui-states.css?v=3',
  '/fonts/special-elite-latin-400-normal.woff2',
  '/fonts/im-fell-english-latin-400-normal.woff2',
  '/fonts/im-fell-english-latin-400-italic.woff2'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE).then(cache => cache.addAll(PRECACHE)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  if (event.request.mode !== 'navigate') return;
  event.respondWith(
    fetch(event.request).catch(() => caches.match('/offline/'))
  );
});
