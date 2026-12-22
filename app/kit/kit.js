/*
 * Gedeelde bouwstenen voor alle spelletjes. Werkt vanaf iOS 12.
 * Zie README.md voor uitleg en voorbeelden.
 */
(function () {
  'use strict';

  const Kit = (window.Kit = {});
  const basis = document.currentScript.src.replace(/kit\/kit\.js.*$/, '');
  Kit.basis = basis;

  /* ---------- Iconen ---------- */

  const paden = {
    huis: '<path d="M3 11.5 12 4l9 7.5M6 10v10h12V10"/>',
    opnieuw: '<path d="M20 12a8 8 0 1 1-2.6-5.9M20 3v5h-5"/>',
    ongedaan: '<path d="M8 5 3.5 9.5 8 14M4 9.5h10a5.5 5.5 0 0 1 0 11h-4"/>',
    gum: '<path d="m4 15 9.5-10 6.5 6.5L12 20H8zM9 9.700l6.500 6.500M7 20.500h13"/>',
    blad: '<path d="M6 3h8l5 5v13H6zM14 3v5h5M12.500 11.500v6M9.500 14.500h6"/>',
    bewaar: '<path d="M12 3v12M7 10.500l5 5 5-5M4 20h16"/>',
    foto: '<path d="M3 7h4.500L9 4.500h6L16.500 7H21v13H3z"/><circle cx="12" cy="13" r="4"/>',
    slot: '<path d="M5 11h14v10H5zM8 11V8a4 4 0 0 1 8 0v3"/>',
    weg: '<path d="M4 7h16M9 7V4h6v3M6.500 7l1 14h9l1-14"/>',
    draai: '<path d="M4 12a8 8 0 1 0 2.600-5.900M4 3v5h5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    vink: '<path d="m4 13 5 5L20 6"/>',
    geluid: '<path d="M4 9.500v5h3.500L12 19V5L7.500 9.500zM15.500 9a4.500 4.500 0 0 1 0 6M18 6a8.500 8.500 0 0 1 0 12"/>',
    min: '<path d="M5 12h14"/>',
    speel: '<path d="M7 4.500v15l12-7.500z" fill="currentColor"/>',
    stop: '<path d="M7 7h10v10H7z" fill="currentColor"/>',
    opneem: '<circle cx="12" cy="12" r="6.500" fill="currentColor"/>',
    oog: '<path d="M2.500 12Q12 1.500 21.500 12 12 22.500 2.500 12z"/><circle cx="12" cy="12" r="2.500" fill="currentColor"/>',
    info: '<path d="M12 11v7"/><circle cx="12" cy="6" r="1.200" fill="currentColor"/>',
    kruis: '<path d="M6 6l12 12M18 6 6 18"/>',
    terug: '<path d="M20 12H4M11 5l-7 7 7 7"/>'
  };
  Kit.icoon = (naam) =>
    '<svg class="icoon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6"' +
    ' stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + paden[naam] + '</svg>';

  /* ---------- Kleine hulpjes ---------- */

  Kit.maak = function (tag, klasse, html) {
    const el = document.createElement(tag);
    if (klasse) el.className = klasse;
    if (html) el.innerHTML = html;
    return el;
  };

  Kit.knop = function (klasse, label, html, bijTik) {
    const el = Kit.maak('button', klasse, html);
    el.type = 'button';
    el.setAttribute('aria-label', label);
    el.addEventListener('click', () => {
      Kit.geluid.tik();
      bijTik(el);
    });
    return el;
  };

  Kit.schud = function (lijst) {
    const uit = lijst.slice();
    for (let i = uit.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = uit[i];
      uit[i] = uit[j];
      uit[j] = t;
    }
    return uit;
  };

  // Via location in plaats van een <a>: oude iOS-versies openen links anders in Safari.
  Kit.ga = (pad) => { location.href = basis + pad; };

  Kit.laadPlaatje = (src) => new Promise((klaar, fout) => {
    const img = new Image();
    img.onload = () => klaar(img);
    img.onerror = () => fout(new Error('Plaatje kon niet geladen worden'));
    img.src = src;
  });

  // Voert fn uit als het scherm draait of van formaat verandert.
  Kit.bijDraaien = function (fn) {
    let wacht;
    window.addEventListener('resize', () => {
      clearTimeout(wacht);
      wacht = setTimeout(fn, 150);
    });
  };

  // Verdeelt n vierkante vakjes zo groot mogelijk over b × h. plek(i) geeft het midden.
  Kit.raster = function (n, b, h, max) {
    let maat = 0, kol = 1;
    for (let k = 1; k <= n; k++) {
      const m = Math.min(b / k, h / Math.ceil(n / k), max || 1e4);
      if (m > maat + 0.5) { maat = m; kol = k; }
    }
    const rij = Math.ceil(n / kol);
    return {
      maat: maat,
      plek: (i) => {
        const r = Math.floor(i / kol);
        const inRij = r === rij - 1 ? n - kol * r : kol;
        return { x: b / 2 + ((i % kol) - (inRij - 1) / 2) * maat, y: h / 2 + (r - (rij - 1) / 2) * maat };
      }
    };
  };

  /* ---------- Plaatjes van dingen ---------- */

  // lid + naam voor Kit.zeg; bestand is app/plaatjes/<id>.svg
  Kit.dingen = [
    ['kat', 'de', 'kat', 'dier'], ['hond', 'de', 'hond', 'dier'], ['koe', 'de', 'koe', 'dier'],
    ['varken', 'het', 'varken', 'dier'], ['kikker', 'de', 'kikker', 'dier'], ['beer', 'de', 'beer', 'dier'],
    ['konijn', 'het', 'konijn', 'dier'], ['leeuw', 'de', 'leeuw', 'dier'], ['uil', 'de', 'uil', 'dier'],
    ['pinguin', 'de', 'pinguïn', 'dier'], ['schaap', 'het', 'schaap', 'dier'], ['vogel', 'de', 'vogel', 'dier'],
    ['auto', 'de', 'rode auto', 'voertuig'], ['geleauto', 'de', 'gele auto', 'voertuig'], ['bus', 'de', 'bus', 'voertuig'],
    ['vrachtwagen', 'de', 'vrachtwagen', 'voertuig'], ['trein', 'de', 'trein', 'voertuig'],
    ['vliegtuig', 'het', 'vliegtuig', 'voertuig'], ['boot', 'de', 'boot', 'voertuig'],
    ['tractor', 'de', 'tractor', 'voertuig'], ['fiets', 'de', 'fiets', 'voertuig'], ['motor', 'de', 'motor', 'voertuig'],
    ['appel', 'de', 'appel', 'fruit'], ['banaan', 'de', 'banaan', 'fruit'], ['peer', 'de', 'peer', 'fruit'],
    ['aardbei', 'de', 'aardbei', 'fruit'], ['druiven', 'de', 'druiven', 'fruit'], ['sinaasappel', 'de', 'sinaasappel', 'fruit'],
    ['sok', 'de', 'sok', 'kleren'], ['muts', 'de', 'muts', 'kleren'], ['trui', 'de', 'trui', 'kleren'], ['broek', 'de', 'broek', 'kleren'],
    ['molen', 'de', 'molen', 'onderweg'], ['windmolen', 'de', 'windmolen', 'onderweg'], ['brug', 'de', 'brug', 'onderweg'],
    ['kerk', 'de', 'kerk', 'onderweg'], ['stoplicht', 'het', 'stoplicht', 'onderweg'], ['bord', 'het', 'verkeersbord', 'onderweg'],
    ['tankstation', 'het', 'tankstation', 'onderweg'], ['boom', 'de', 'boom', 'onderweg'], ['huis', 'het', 'huis', 'onderweg'],
    ['wolk', 'de', 'wolk', 'onderweg']
  ].map((r) => ({ id: r[0], lid: r[1], naam: r[2], soort: r[3], src: basis + 'plaatjes/' + r[0] + '.svg' }));

  Kit.ding = (id) => Kit.dingen.filter((d) => d.id === id)[0];

  /* ---------- Instellingen ---------- */

  function lees(sleutel) {
    try { return localStorage.getItem(sleutel); } catch (e) { return null; }
  }
  function schrijf(sleutel, waarde) {
    try { localStorage.setItem(sleutel, waarde); } catch (e) { /* geen opslag */ }
  }

  // Namen en woorden die ouders op dit apparaat invullen.
  Kit.woorden = {
    tekst: () => lees('woorden') || '',
    zet: (tekst) => schrijf('woorden', tekst),
    lijst: () => Kit.woorden.tekst().split(',').map((w) => w.trim()).filter((w) => w)
  };

  // Onthoudt iets van een spel tot de volgende keer. Zonder waarde: ophalen.
  Kit.onthoud = function (sleutel, waarde) {
    if (waarde !== undefined) return schrijf('spel-' + sleutel, JSON.stringify(waarde));
    try { return JSON.parse(lees('spel-' + sleutel)); } catch (e) { return null; }
  };

  /* ---------- Geluid ---------- */

  let ctx = null;
  let geluidAan = lees('geluid') !== 'uit';

  function audio() {
    if (!geluidAan) return null;
    if (!ctx) {
      const Context = window.AudioContext || window.webkitAudioContext;
      if (!Context) return null;
      ctx = new Context();
    }
    if (ctx.state !== 'running' && ctx.resume) ctx.resume();
    return ctx;
  }
  // iOS staat pas geluid toe na een aanraking.
  document.addEventListener('touchend', audio, true);
  document.addEventListener('touchend', function eersteKeer() {
    document.removeEventListener('touchend', eersteKeer, true);
    if (!geluidAan || !window.speechSynthesis) return;
    try {
      const stil = new SpeechSynthesisUtterance(' ');
      stil.volume = 0;
      speechSynthesis.speak(stil);
    } catch (e) { /* geen stem */ }
  }, true);
  // Zonder deze luisteraar werkt :active niet op iOS.
  document.addEventListener('touchstart', () => {}, { passive: true });
  document.addEventListener('mousedown', audio, true);

  function toon(hz, na, duur, vorm, sterkte) {
    const a = audio();
    if (!a) return;
    const begin = a.currentTime + na;
    const bron = a.createOscillator();
    const volume = a.createGain();
    bron.type = vorm || 'sine';
    bron.frequency.value = hz;
    volume.gain.setValueAtTime(0.0001, begin);
    volume.gain.linearRampToValueAtTime(sterkte || 0.2, begin + 0.015);
    volume.gain.exponentialRampToValueAtTime(0.0001, begin + duur);
    bron.connect(volume);
    volume.connect(a.destination);
    bron.start(begin);
    bron.stop(begin + duur + 0.05);
  }

  // Korte ruis door een filter: plop, trommel, bekken.
  function ruis(na, duur, hz, sterkte) {
    const a = audio();
    if (!a) return;
    const begin = a.currentTime + na;
    const buffer = a.createBuffer(1, Math.ceil(a.sampleRate * duur), a.sampleRate);
    const d = buffer.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3);
    const bron = a.createBufferSource();
    const filter = a.createBiquadFilter();
    const volume = a.createGain();
    bron.buffer = buffer;
    filter.type = 'bandpass';
    filter.frequency.value = hz;
    volume.gain.value = sterkte;
    bron.connect(filter);
    filter.connect(volume);
    volume.connect(a.destination);
    bron.start(begin);
  }

  // Toon die snel zakt, zoals een grote trom.
  function bons(hz, sterkte) {
    const a = audio();
    if (!a) return;
    const t = a.currentTime;
    const bron = a.createOscillator();
    const volume = a.createGain();
    bron.frequency.setValueAtTime(hz, t);
    bron.frequency.exponentialRampToValueAtTime(hz / 3, t + 0.2);
    volume.gain.setValueAtTime(sterkte, t);
    volume.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
    bron.connect(volume);
    volume.connect(a.destination);
    bron.start(t);
    bron.stop(t + 0.32);
  }

  Kit.geluid = {
    ruis: ruis,
    bons: bons,
    plop: () => { ruis(0, 0.12, 1400, 0.9); bons(420, 0.25); },
    tik: () => toon(520, 0, 0.09, 'triangle', 0.15),
    goed: () => { toon(660, 0, 0.16); toon(990, 0.1, 0.25); },
    mis: () => toon(210, 0, 0.2, 'triangle', 0.14),
    hoera: () => [523, 659, 784, 1047, 784, 1047].forEach((hz, i) => toon(hz, i * 0.13, 0.3, 'triangle', 0.2)),
    toeter: () => { toon(370, 0, 0.16, 'square', 0.06); toon(370, 0.22, 0.3, 'square', 0.06); },
    toon: toon,
    isAan: () => geluidAan,
    zet: (aan) => { geluidAan = aan; schrijf('geluid', aan ? 'aan' : 'uit'); }
  };

  // Spreekt een woord uit met de Nederlandse stem van het apparaat zelf (ook offline).
  Kit.kanZeggen = () => geluidAan && !!window.speechSynthesis;
  Kit.zeg = function (tekst) {
    if (!geluidAan || !window.speechSynthesis) return;
    try {
      const u = new SpeechSynthesisUtterance(tekst);
      u.lang = 'nl-NL';
      u.rate = 0.9;
      speechSynthesis.cancel();
      speechSynthesis.speak(u);
    } catch (e) { /* zonder stem gaat het spel gewoon door */ }
  };

  /* ---------- Aanraken en slepen ---------- */

  /*
   * Eén manier van slepen voor vingers en muis, met meerdere vingers tegelijk.
   * Pointer Events bestaan nog niet in iOS 12.
   * acties: { begin(p), beweeg(p), einde(p) } met p = { id, x, y } binnen el.
   */
  Kit.slepen = function (el, acties) {
    const punt = (id, bron) => {
      const r = el.getBoundingClientRect();
      return { id: id, x: bron.clientX - r.left, y: bron.clientY - r.top };
    };
    const vingers = (actie) => (e) => {
      e.preventDefault();
      for (let i = 0; i < e.changedTouches.length; i++) {
        const t = e.changedTouches[i];
        actie(punt(t.identifier, t));
      }
    };
    const echt = { passive: false };
    el.addEventListener('touchstart', vingers(acties.begin), echt);
    el.addEventListener('touchmove', vingers(acties.beweeg), echt);
    el.addEventListener('touchend', vingers(acties.einde), echt);
    el.addEventListener('touchcancel', vingers(acties.einde), echt);

    let muis = false;
    el.addEventListener('mousedown', (e) => { muis = true; acties.begin(punt('muis', e)); });
    window.addEventListener('mousemove', (e) => { if (muis) acties.beweeg(punt('muis', e)); });
    window.addEventListener('mouseup', (e) => { if (muis) { muis = false; acties.einde(punt('muis', e)); } });
  };

  // Zet el in één keer op zijn plek, zonder dat hij er vanuit linksboven naartoe glijdt.
  Kit.zonderGlijden = function (el, zet) {
    el.style.transition = 'none';
    zet();
    void el.offsetWidth; // laat de browser de plek verwerken
    el.style.transition = '';
  };

  /*
   * Dingen naar hun plek slepen. Elk ding: { el, b, h, thuis: {x, y}, doel: element }.
   * Een ding dat naast zijn doel landt, gaat terug naar huis.
   * doelen() geeft alle mogelijke doelen, bijRaak(ding) meldt een goede plek.
   */
  Kit.sleepspel = function (veld, dingen, doelen, bijRaak) {
    const hand = {};
    const zet = (d, x, y) => {
      if (d.x === undefined) {
        d.x = x;
        return Kit.zonderGlijden(d.el, () => zet(d, x, y));
      }
      d.x = x;
      d.y = y;
      d.el.style.width = d.b + 'px';
      d.el.style.height = d.h + 'px';
      d.el.style.transform = 'translate3d(' + (x - d.b / 2) + 'px,' + (y - d.h / 2) + 'px,0)';
    };
    const naarHuis = (d) => zet(d, d.thuis.x, d.thuis.y);
    Kit.slepen(veld, {
      begin: (p) => {
        let beste = null, dichtst = 1e9;
        dingen().forEach((d) => {
          if (d.klaar || d.vast) return;
          const dx = Math.abs(p.x - d.x), dy = Math.abs(p.y - d.y);
          if (dx < d.b / 2 + 14 && dy < d.h / 2 + 14 && dx + dy < dichtst) { beste = d; dichtst = dx + dy; }
        });
        if (!beste) return;
        beste.vast = true;
        beste.el.classList.add('inhand');
        hand[p.id] = { ding: beste, dx: beste.x - p.x, dy: beste.y - p.y };
        Kit.geluid.tik();
      },
      beweeg: (p) => {
        const g = hand[p.id];
        if (g) zet(g.ding, p.x + g.dx, p.y + g.dy);
      },
      einde: (p) => {
        const g = hand[p.id];
        if (!g) return;
        delete hand[p.id];
        const d = g.ding, v = veld.getBoundingClientRect();
        d.vast = false;
        d.el.classList.remove('inhand');
        const op = doelen().filter((el) => {
          const r = el.getBoundingClientRect(), marge = 24;
          return d.x > r.left - v.left - marge && d.x < r.right - v.left + marge &&
            d.y > r.top - v.top - marge && d.y < r.bottom - v.top + marge;
        });
        if (op.indexOf(d.doel) >= 0) {
          d.klaar = true;
          bijRaak(d);
        } else {
          if (op.length) Kit.geluid.mis();
          naarHuis(d);
        }
      }
    });
    return { zet: zet, naarHuis: naarHuis };
  };

  // Niet inzoomen met twee vingers.
  document.addEventListener('gesturestart', (e) => e.preventDefault());

  /* ---------- Album: foto's en tekeningen op dit apparaat ---------- */

  const MAX_TEKENINGEN = 60;
  let dbBelofte = null;

  function db() {
    if (!dbBelofte) {
      dbBelofte = new Promise((klaar, fout) => {
        const vraag = indexedDB.open('spelletjes', 1);
        vraag.onupgradeneeded = () => {
          vraag.result.createObjectStore('klein', { keyPath: 'id', autoIncrement: true });
          vraag.result.createObjectStore('groot', { keyPath: 'id' });
        };
        vraag.onsuccess = () => klaar(vraag.result);
        vraag.onerror = () => fout(vraag.error);
      });
      dbBelofte.catch(() => { dbBelofte = null; });
    }
    return dbBelofte;
  }

  // doe(tx, zet) start de verzoeken; de belofte is klaar als alles echt is opgeslagen.
  function transactie(soort, doe) {
    return db().then((d) => new Promise((klaar, fout) => {
      let uitkomst;
      const tx = d.transaction(['klein', 'groot'], soort);
      tx.oncomplete = () => klaar(uitkomst);
      tx.onabort = tx.onerror = () => fout(tx.error || new Error('Opslaan mislukt'));
      doe(tx, (waarde) => { uitkomst = waarde; });
    }));
  }

  function verklein(bron, b, h, max) {
    const s = Math.min(1, max / Math.max(b, h));
    const doek = document.createElement('canvas');
    doek.width = Math.max(1, Math.round(b * s));
    doek.height = Math.max(1, Math.round(h * s));
    const c = doek.getContext('2d');
    c.fillStyle = '#fff';
    c.fillRect(0, 0, doek.width, doek.height);
    c.drawImage(bron, 0, 0, doek.width, doek.height);
    return doek;
  }

  function regels(doek, soort) {
    const kleintje = verklein(doek, doek.width, doek.height, 360);
    return {
      klein: { soort: soort, klein: kleintje.toDataURL('image/jpeg', 0.8), b: doek.width, h: doek.height },
      data: doek.toDataURL('image/jpeg', 0.85)
    };
  }

  const Album = (Kit.album = {
    // Lijst met { id, soort: 'foto' | 'tekening', klein: dataURL, b, h }, nieuwste eerst.
    lijst: (soort) => transactie('readonly', (tx, zet) => {
      const vraag = tx.objectStore('klein').getAll();
      vraag.onsuccess = () => zet(vraag.result.filter((r) => !soort || r.soort === soort).reverse());
    }).catch(() => []),

    // Het grote plaatje als dataURL.
    groot: (id) => transactie('readonly', (tx, zet) => {
      const vraag = tx.objectStore('groot').get(id);
      vraag.onsuccess = () => zet(vraag.result && vraag.result.data);
    }),

    bewaar: function (doek, soort) {
      const r = regels(verklein(doek, doek.width, doek.height, 1280), soort);
      return transactie('readwrite', (tx, zet) => {
        const vraag = tx.objectStore('klein').add(r.klein);
        vraag.onsuccess = () => {
          tx.objectStore('groot').add({ id: vraag.result, data: r.data });
          zet(vraag.result);
        };
      }).then((id) => {
        if (soort !== 'tekening') return id;
        return Album.lijst('tekening').then((alle) =>
          Promise.all(alle.slice(MAX_TEKENINGEN).map((t) => Album.verwijder(t.id))).then(() => id));
      });
    },

    verwijder: (id) => transactie('readwrite', (tx) => {
      tx.objectStore('klein').delete(id);
      tx.objectStore('groot').delete(id);
    }),

    // Kwartslag naar rechts.
    draai: (id, soort) => Album.groot(id).then(Kit.laadPlaatje).then((img) => {
      const r = regels(gedraaid(img, img.naturalWidth, img.naturalHeight, 6), soort);
      r.klein.id = id;
      return transactie('readwrite', (tx) => {
        tx.objectStore('klein').put(r.klein);
        tx.objectStore('groot').put({ id: id, data: r.data });
      });
    }),

    // Bestand uit de fotokiezer: rechtop zetten, verkleinen, bewaren.
    voegToe: (bestand) => fotoNaarDoek(bestand).then((doek) => Album.bewaar(doek, 'foto'))
  });

  /* Oude iOS-versies tekenen een staande foto liggend, omdat ze de draaistand (EXIF) negeren. */

  function leesJpeg(bestand) {
    return new Promise((klaar) => {
      const lezer = new FileReader();
      lezer.onerror = () => klaar({ stand: 1 });
      lezer.onload = () => {
        const uit = { stand: 1 };
        try {
          const v = new DataView(lezer.result);
          if (v.getUint16(0) !== 0xffd8) return klaar(uit);
          let p = 2;
          while (p + 9 < v.byteLength) {
            const merk = v.getUint16(p);
            const lengte = v.getUint16(p + 2);
            if (merk === 0xffe1 && v.getUint32(p + 4) === 0x45786966) {
              const t = p + 10;
              const klein = v.getUint16(t) === 0x4949;
              const map = t + v.getUint32(t + 4, klein);
              const aantal = v.getUint16(map, klein);
              for (let i = 0; i < aantal; i++) {
                const r = map + 2 + i * 12;
                if (v.getUint16(r, klein) === 0x0112) uit.stand = v.getUint16(r + 8, klein);
              }
            } else if (merk >= 0xffc0 && merk <= 0xffcf && merk !== 0xffc4 && merk !== 0xffc8 && merk !== 0xffcc) {
              uit.h = v.getUint16(p + 5);
              uit.b = v.getUint16(p + 7);
              break;
            } else if ((merk & 0xff00) !== 0xff00) {
              break;
            }
            p += 2 + lengte;
          }
        } catch (e) { /* onleesbaar: gewoon rechtop aannemen */ }
        klaar(uit);
      };
      lezer.readAsArrayBuffer(bestand.slice(0, 1024 * 1024));
    });
  }

  // Test met een klein plaatje (links zwart, rechts wit, stand 6) of de browser zelf draait.
  let draaitZelf = null;
  function browserDraaitZelf() {
    if (!draaitZelf) {
      draaitZelf = Kit.laadPlaatje('data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/4QAiRXhpZgAATU0AKgAAAAgAAQESAAMAAAABAAYAAAAAAAD/2wBDAA0JCgsKCA0LCgsODg0PEyAVExISEyccHhcgLikxMC4pLSwzOko+MzZGNywtQFdBRkxOUlNSMj5aYVpQYEpRUk//wAALCAAIABABAREA/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/9oACAEBAAA/APMK+na//9k=').then((img) => {
        const doek = document.createElement('canvas');
        doek.width = doek.height = 16;
        const c = doek.getContext('2d');
        c.drawImage(img, 0, 0, 16, 16);
        return c.getImageData(2, 13, 1, 1).data[0] > 128; // linksonder wit = gedraaid
      }).catch(() => true);
    }
    return draaitZelf;
  }

  function gedraaid(bron, b, h, stand) {
    const doek = document.createElement('canvas');
    const kwart = stand > 4;
    doek.width = kwart ? h : b;
    doek.height = kwart ? b : h;
    const c = doek.getContext('2d');
    const m = {
      2: [-1, 0, 0, 1, b, 0], 3: [-1, 0, 0, -1, b, h], 4: [1, 0, 0, -1, 0, h], 5: [0, 1, 1, 0, 0, 0],
      6: [0, 1, -1, 0, h, 0], 7: [0, -1, -1, 0, h, b], 8: [0, -1, 1, 0, 0, b]
    }[stand];
    if (m) c.transform(m[0], m[1], m[2], m[3], m[4], m[5]);
    c.drawImage(bron, 0, 0, b, h);
    return doek;
  }

  function fotoNaarDoek(bestand) {
    const url = URL.createObjectURL(bestand);
    const opruimen = () => URL.revokeObjectURL(url);
    return Promise.all([Kit.laadPlaatje(url), leesJpeg(bestand), browserDraaitZelf()]).then((r) => {
      const img = r[0];
      const zelf = r[2] || r[1].stand === 1;
      const b = (!zelf && r[1].b) || img.naturalWidth;
      const h = (!zelf && r[1].h) || img.naturalHeight;
      const doek = verklein(img, b, h, 1280);
      opruimen();
      return zelf ? doek : gedraaid(doek, doek.width, doek.height, r[1].stand);
    }, (fout) => { opruimen(); throw fout; });
  }

  /* ---------- Plaatje kiezen ---------- */

  Kit.platen = ['zee', 'weg', 'ruimte', 'boerderij'].map((n) => basis + 'platen/' + n + '.jpg');

  // Vult el met alle plaatjes: foto's, tekeningen en ingebouwde platen. bijKeuze krijgt een src.
  // Met ingebouwd kies je zelf welke platen er naast de eigen foto's staan.
  Kit.toonPlaten = (el, bijKeuze, ingebouwd) => Album.lijst().then((eigen) => {
    el.innerHTML = '';
    const tegel = (klein, label, haal) => {
      const k = Kit.knop('plaat', label, '', () => haal().then(bijKeuze));
      k.style.backgroundImage = 'url("' + klein + '")';
      el.appendChild(k);
    };
    eigen.forEach((r) => tegel(r.klein, r.soort, () => Album.groot(r.id)));
    (ingebouwd || Kit.platen).forEach((src) => tegel(src, 'plaat', () => Promise.resolve(src)));
  });

  /* ---------- Feest ---------- */

  Kit.confetti = function () {
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const doek = Kit.maak('canvas', 'confetti');
    const b = (doek.width = window.innerWidth);
    const h = (doek.height = window.innerHeight);
    const c = doek.getContext('2d');
    const kleuren = ['#ffc629', '#e8502e', '#1565a9', '#00875a', '#ffffff', '#f28fb1'];
    const snippers = [];
    for (let i = 0; i < 90; i++) {
      snippers.push({
        x: Math.random() * b, y: -Math.random() * h * 0.6, v: 2.5 + Math.random() * 3.5,
        z: Math.random() * 6, m: 8 + Math.random() * 10, k: kleuren[i % kleuren.length]
      });
    }
    document.body.appendChild(doek);
    const start = Date.now();
    (function stap() {
      c.clearRect(0, 0, b, h);
      snippers.forEach((s) => {
        s.y += s.v * (h / 500);
        s.z += 0.12;
        c.fillStyle = s.k;
        c.fillRect(s.x + Math.sin(s.z) * 14, s.y, s.m, s.m * Math.abs(Math.cos(s.z)) + 2);
      });
      if (Date.now() - start < 3500) requestAnimationFrame(stap);
      else doek.remove();
    })();
  };

  /*
   * Beginscherm met grote tegels: [{ label, html, kleur, klas, doe }].
   * Na een keuze verschijnt een terugknop; die roept bijTerug aan en toont de tegels weer.
   */
  Kit.keuzes = function (tegels, bijTerug) {
    const scherm = Kit.maak('div', 'keuze keuzes');
    const midden = Kit.maak('div', 'midden');
    const terug = Kit.knop('rond verborgen', 'Terug', Kit.icoon('terug'), () => {
      bijTerug();
      terug.classList.add('verborgen');
      scherm.classList.remove('verborgen');
    });
    tegels.forEach((t) => {
      const k = Kit.knop('tegel ' + (t.klas || ''), t.label, t.html, () => {
        scherm.classList.add('verborgen');
        terug.classList.remove('verborgen');
        t.doe();
      });
      if (t.kleur) k.style.background = t.kleur;
      midden.appendChild(k);
    });
    scherm.appendChild(midden);
    document.querySelector('.veld').appendChild(scherm);
    const balk = document.querySelector('.balk');
    balk.insertBefore(terug, balk.firstChild);
  };

  // Rijtje bolletjes in de balk. Geeft een functie die er n vult.
  Kit.voortgang = function (totaal) {
    const oud = document.querySelector('.sterren');
    if (oud) oud.remove();
    const rij = Kit.maak('div', 'sterren', new Array(totaal + 1).join('<i></i>'));
    document.querySelector('.balk').appendChild(rij);
    return (n) => Array.prototype.forEach.call(rij.children, (s, i) => s.classList.toggle('vol', i < n));
  };

  // Spel gelukt: muziekje, confetti en twee grote knoppen. Met stil alleen de knoppen.
  Kit.feest = function (opnieuw, stil) {
    if (!stil) {
      Kit.geluid.hoera();
      Kit.confetti();
    }
    const laag = Kit.maak('div', 'feest');
    laag.appendChild(Kit.knop('rond groot groen', 'Nog een keer', Kit.icoon('opnieuw'), () => {
      laag.remove();
      opnieuw();
    }));
    laag.appendChild(Kit.knop('rond groot blauw', 'Naar het menu', Kit.icoon('huis'), () => Kit.ga('index.html')));
    document.body.appendChild(laag);
    // Wie nu op een knop in de balk tikt, hoeft de feestknoppen niet meer te zien.
    // Pas na deze tik luisteren: het feest kan zelf door een knop in de balk begonnen zijn.
    const balk = document.querySelector('.balk');
    const weg = (e) => {
      if (e.target.closest('.info')) return;
      balk.removeEventListener('click', weg);
      laag.remove();
    };
    setTimeout(() => balk.addEventListener('click', weg), 0);
  };

  /* ---------- Uitleg achter de i-knop ---------- */

  // De tekst komt uit spel.json. Begint een zin met [gum], dan staat dat icoon ervoor.
  function toonUitleg(spel) {
    const laag = Kit.maak('div', 'uitleg');
    const kaart = Kit.maak('div', 'kaart-uitleg');
    const sluit = () => {
      if (window.speechSynthesis) speechSynthesis.cancel();
      laag.remove();
    };
    const zinnen = spel.uitleg.map((z) => {
      const m = /^\[(\w+)\] (.*)$/.exec(z);
      return { icoon: m && paden[m[1]] ? m[1] : null, tekst: m ? m[2] : z };
    });

    const kop = Kit.maak('div', 'kop');
    const titel = Kit.maak('h1');
    titel.textContent = spel.naam;
    kop.appendChild(titel);
    if (Kit.kanZeggen()) {
      kop.appendChild(Kit.knop('rond groen', 'Voorlezen', Kit.icoon('geluid'), () =>
        Kit.zeg(zinnen.map((z) => z.tekst.replace(/[^.!?]$/, '$&.')).join(' '))));
    }
    kop.appendChild(Kit.knop('rond', 'Sluiten', Kit.icoon('kruis'), sluit));
    kaart.appendChild(kop);

    const tekst = Kit.maak('div', 'zinnen');
    zinnen.forEach((z) => {
      const p = Kit.maak('p', z.icoon ? 'met-icoon' : '', z.icoon ? '<i>' + Kit.icoon(z.icoon) + '</i>' : '');
      p.appendChild(document.createTextNode(z.tekst));
      tekst.appendChild(p);
    });
    if (spel.tip) {
      const p = Kit.maak('p', 'tip-ouders', '<b>Voor ouders</b>');
      p.appendChild(document.createTextNode(spel.tip));
      tekst.appendChild(p);
    }
    kaart.appendChild(tekst);
    laag.appendChild(kaart);
    laag.addEventListener('click', (e) => { if (e.target === laag) sluit(); });
    document.body.appendChild(laag);
  }

  function infoknop(balk) {
    const script = document.createElement('script');
    script.src = basis + 'spelletjes.js';
    script.onload = () => {
      const spel = APP.spelletjes.filter((s) => location.href.indexOf(basis + s.map) === 0)[0];
      if (!spel || !spel.uitleg.length) return;
      balk.appendChild(Kit.knop('rond info', 'Uitleg', Kit.icoon('info'), () => toonUitleg(spel)));
    };
    document.head.appendChild(script);
  }

  /* ---------- Balk met de huisknop ---------- */

  document.addEventListener('DOMContentLoaded', () => {
    const balk = document.querySelector('.balk');
    if (balk) {
      balk.insertBefore(
        Kit.knop('rond blauw', 'Naar het menu', Kit.icoon('huis'), () => Kit.ga('index.html')), balk.firstChild);
      if (location.href.indexOf(basis + 'spelletjes/') === 0) infoknop(balk);
    }
  });
})();
