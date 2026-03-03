const CACHE_NAME = 'split-pkr-v1';
const ASSETS_TO_CACHE = [
    './',
    './index.html',
    './css/style.css',
    './js/app.js',
    './manifest.json',
    'https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&display=swap'
  ];

self.addEventListener('install', (e) => {
    e.waitUntil(
          caches.open(CACHE_NAME).then((cache) => {
                  return cache.addAll(ASSETS_TO_CACHE).catch(err => console.log('Partial cache: ', err));
          })
        );
    self.skipWaiting();
});

self.addEventListener('fetch', (e) => {
    e.respondWith(
          fetch(e.request)
            .then((networkResponse) => {
                      if (networkResponse && networkResponse.status === 200 && networkResponse.type === 'basic') {
                                  const responseToCache = networkResponse.clone();
                                  caches.open(CACHE_NAME)
                                    .then((cache) => {
                                                    cache.put(e.request, responseToCache);
                                    });
                      }
                      return networkResponse;
            })
            .catch(() => {
                      return caches.match(e.request);
            })
        );
});

self.addEventListener('activate', (e) => {
    e.waitUntil(
          caches.keys().then((cacheNames) => {
                  return Promise.all(
                            cacheNames.filter(name => name !== CACHE_NAME)
                              .map(name => caches.delete(name))
                          );
          })
        );
    self.clients.claim();
});

self.addEventListener('message', (event) => {
    if (event.data && event.data.type === 'SKIP_WAITING') {
          self.skipWaiting();
    }
});
