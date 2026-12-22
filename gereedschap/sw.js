/* Gemaakt door gereedschap/bouw.js. Bewaart alle bestanden zodat alles offline werkt. */
const CACHE = 'spelletjes-@@VERSIE@@';
const BESTANDEN = @@BESTANDEN@@;

function haal(cache, pad) {
  return fetch(new Request(pad, { cache: 'reload' })).then((antwoord) => {
    if (!antwoord.ok) throw new Error(pad + ': ' + antwoord.status);
    return cache.put(pad, antwoord);
  });
}

// Haalt op wat nog ontbreekt, een paar tegelijk. Valt de wifi weg, dan gaat het later verder.
function vul(cache) {
  const rij = BESTANDEN.slice();
  const volgende = () => {
    const pad = rij.shift();
    if (!pad) return Promise.resolve();
    return cache.match(pad).then((uit) => uit || haal(cache, pad)).then(volgende);
  };
  return Promise.all([1, 2, 3, 4, 5, 6].map(volgende));
}

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE)
      .then(vul)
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
  e.waitUntil(caches.open(CACHE).then(vul).catch(() => {}));
});
