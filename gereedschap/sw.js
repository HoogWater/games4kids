/* Gemaakt door gereedschap/bouw.js. Bewaart alle bestanden zodat alles offline werkt. */
const CACHE = 'spelletjes-@@VERSIE@@';
const BESTANDEN = @@BESTANDEN@@;

function haal(cache, pad) {
  return fetch(new Request(pad, { cache: 'reload' })).then((antwoord) => {
    if (!antwoord.ok) throw new Error(pad + ': ' + antwoord.status);
    return cache.put(pad, antwoord);
  });
}

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE)
      .then((cache) => Promise.all(BESTANDEN.map((pad) => haal(cache, pad))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((namen) => Promise.all(namen
        .filter((n) => n.indexOf('spelletjes-') === 0 && n !== CACHE)
        .map((n) => caches.delete(n))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || e.request.url.indexOf(self.registration.scope) !== 0) return;
  let pad = e.request.url.slice(self.registration.scope.length).replace(/[?#].*$/, '');
  if (pad === '' || pad.slice(-1) === '/') pad += 'index.html';
  e.respondWith(
    caches.open(CACHE).then((cache) => cache.match(pad)).then((uit) => uit || fetch(e.request))
  );
});

// iOS kan opgeslagen bestanden wissen. Vul dan aan wat ontbreekt.
self.addEventListener('message', (e) => {
  if (e.data !== 'controleer') return;
  e.waitUntil(caches.open(CACHE).then((cache) => Promise.all(BESTANDEN.map((pad) =>
    cache.match(pad).then((uit) => uit || haal(cache, pad))))).catch(() => {}));
});
