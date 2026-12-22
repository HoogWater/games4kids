/*
 * Bouwt de map dist/ uit app/. Gebruik:
 *   node gereedschap/bouw.js            bouwen en controleren
 *   node gereedschap/bouw.js --bekijk   idem, en starten op http://localhost:8000
 * Geen extra pakketten nodig.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const wortel = path.join(__dirname, '..');
const app = path.join(wortel, 'app');
const dist = path.join(wortel, 'dist');
const fouten = [];

function bestandenIn(map, voor) {
  return fs.readdirSync(map, { withFileTypes: true }).reduce((lijst, item) => {
    if (item.name[0] === '.' || item.name[0] === '_') return lijst; // _sjabloon doet niet mee
    const pad = voor + item.name;
    return lijst.concat(item.isDirectory() ? bestandenIn(path.join(map, item.name), pad + '/') : pad);
  }, []);
}

/* Spelletjes zoeken: elke map met een spel.json */
function zoekSpelletjes() {
  const map = path.join(app, 'spelletjes');
  return fs.readdirSync(map).filter((n) => !/^[_.]/.test(n) && fs.statSync(path.join(map, n)).isDirectory()).map((n) => {
    const hier = 'app/spelletjes/' + n + '/';
    ['spel.json', 'index.html', 'icoon.svg'].forEach((b) => {
      if (!fs.existsSync(path.join(map, n, b))) fouten.push(hier + ': ' + b + ' ontbreekt');
    });
    let spel = {};
    try {
      spel = JSON.parse(fs.readFileSync(path.join(map, n, 'spel.json'), 'utf8'));
    } catch (e) {
      fouten.push(hier + 'spel.json: ' + e.message);
    }
    if (!Array.isArray(spel.uitleg)) fouten.push(hier + 'spel.json: "uitleg" ontbreekt, een lijst met zinnen voor de i-knop');
    if (!spel.naam) fouten.push(hier + 'spel.json: "naam" ontbreekt');
    return { map: 'spelletjes/' + n + '/', naam: spel.naam, kleur: spel.kleur || '#1565a9', volgorde: spel.volgorde || 99, uitleg: spel.uitleg || [], tip: spel.tip || '' };
  }).sort((a, b) => a.volgorde - b.volgorde || String(a.naam).localeCompare(b.naam));
}

/* Dingen die Safari op iOS 12 niet kent. Vangt de bekendste, niet alles. */
const teNieuw = {
  js: [
    [/\?\.[a-zA-Z_$[(]/, '?.'], [/\?\?/, '??'], [/(\|\||&&)=/, '||= of &&='],
    [/\.(replaceAll|matchAll|at|toSorted|toReversed|findLast)\(/, 'nieuwe functie op tekst of lijst'],
    [/Promise\.(allSettled|any)|structuredClone|ResizeObserver|queueMicrotask|createImageBitmap/, 'nieuwe browserfunctie'],
    [/PointerEvent|['"]pointer(down|move|up|cancel)['"]|\.onpointer/, 'Pointer Events (gebruik Kit.slepen)'],
    [/\(\?<[=!]/, 'lookbehind in een regex'], [/^\s*(static\s+)?#[a-z]/m, 'private velden']
  ],
  css: [
    [/[\s;{]inset\s*:/, 'inset'], [/aspect-ratio\s*:/, 'aspect-ratio'], [/clamp\(/, 'clamp()'],
    [/\d[dsl]v[hw]\b/, 'dvh/svh/lvh'], [/:(is|where|has)\(/, ':is/:where/:has'], [/@(layer|container)\b/, '@layer/@container'],
    [/\{[^{}]*display:\s*(inline-)?flex[^{}]*[\s;]gap\s*:|\{[^{}]*[\s;]gap\s*:[^{}]*display:\s*(inline-)?flex/, 'gap in een flexbox']
  ]
};
function controleer(pad, soort, tekst) {
  teNieuw[soort].forEach((regel) => {
    const m = regel[0].exec(tekst);
    if (m) fouten.push('app/' + pad + ': te nieuw voor iOS 12: ' + regel[1] + '  ->  ' + tekst.substr(m.index, 50).split('\n')[0].trim());
  });
}

const paden = bestandenIn(app, '');
paden.forEach((pad) => {
  if (/\.webp$|\.avif$/.test(pad)) fouten.push('app/' + pad + ': dit beeldformaat werkt niet op iOS 12, gebruik jpg, png of svg');
  if (!/\.(js|css|html)$/.test(pad)) return;
  const tekst = fs.readFileSync(path.join(app, pad), 'utf8');
  if (/\.js$/.test(pad)) controleer(pad, 'js', tekst);
  if (/\.css$/.test(pad)) controleer(pad, 'css', tekst);
  if (/\.html$/.test(pad)) {
    (tekst.match(/<script[^>]*>[\s\S]*?<\/script>/g) || []).forEach((t) => controleer(pad, 'js', t));
    (tekst.match(/<style[^>]*>[\s\S]*?<\/style>/g) || []).forEach((t) => controleer(pad, 'css', t));
  }
});
const spelletjes = zoekSpelletjes();

if (fouten.length) {
  console.error('Niet gebouwd:\n- ' + fouten.join('\n- '));
  process.exit(1);
}

/* Schrijven */
fs.rmSync(dist, { recursive: true, force: true });
const hash = crypto.createHash('sha256');
hash.update(fs.readFileSync(path.join(__dirname, 'sw.js')));
hash.update(JSON.stringify(spelletjes));
paden.sort().forEach((pad) => {
  const inhoud = fs.readFileSync(path.join(app, pad));
  hash.update(pad).update(inhoud);
  fs.mkdirSync(path.dirname(path.join(dist, pad)), { recursive: true });
  fs.writeFileSync(path.join(dist, pad), inhoud);
});
const versie = hash.digest('hex').slice(0, 8);
const offline = paden.concat('spelletjes.js');
fs.writeFileSync(path.join(dist, 'spelletjes.js'),
  'window.APP = ' + JSON.stringify({ versie: versie, bestanden: offline.length, spelletjes: spelletjes }, null, 1) + ';\n');
fs.writeFileSync(path.join(dist, 'sw.js'), fs.readFileSync(path.join(__dirname, 'sw.js'), 'utf8')
  .replace('@@VERSIE@@', versie).replace('@@BESTANDEN@@', JSON.stringify(offline, null, 1)));
console.log('Versie ' + versie + ' met ' + spelletjes.length + ' spelletjes: ' + spelletjes.map((s) => s.naam).join(', '));

/* Lokaal bekijken */
if (process.argv.indexOf('--bekijk') > 0) {
  const soorten = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg' };
  require('http').createServer((vraag, antwoord) => {
    let pad = decodeURIComponent(vraag.url.split('?')[0]);
    if (pad.slice(-1) === '/') pad += 'index.html';
    const vol = path.join(dist, path.normalize(pad));
    if (vol.indexOf(dist + path.sep) !== 0 || !fs.existsSync(vol) || !fs.statSync(vol).isFile()) {
      antwoord.writeHead(404);
      return antwoord.end('Niet gevonden');
    }
    antwoord.writeHead(200, { 'Content-Type': soorten[path.extname(vol).slice(1)] || 'application/octet-stream' });
    fs.createReadStream(vol).pipe(antwoord);
  }).listen(8000, () => console.log('Bekijk op http://localhost:8000'));
}
