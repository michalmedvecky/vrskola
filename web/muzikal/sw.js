// Service worker Cesta na jeviště: appka funguje i bez internetu (po první návštěvě) a stažené podcasty se přehrají offline.
// - appka (HTML, JS, CSS, data, obrázky): síť napřed, při výpadku z cache → online je vždy čerstvá verze
// - podcast/*.mp3: jen z cache „muzikal-podcast“, kam je ukládá tlačítko Stáhnout (podcast.js); jinak ze sítě bez ukládání
// - Range požadavky na stažené mp3 (posun v přehrávači, iOS Safari) se skládají z uloženého souboru jako 206
const APP = 'muzikal-app-v2';
const POD = 'muzikal-podcast';
const ZAKLAD = ['./', 'index.html', 'styl.css', 'manifest.json', 'ikona.svg', 'noty.woff2',
  'hra.js', 'jadro.js', 'ulohy.js', 'osnova.js', 'hudba.js', 'zvuk.js', 'mikrofon.js', 'kresby.js', 'sync.js',
  'feed.js', 'obrazky.js', 'ukazky.js', 'tv.js', 'podcast.js', 'video.js',
  'data/kurz.json', 'data/nazvoslovi.json', 'data/dejiny.json', 'data/cil.json', 'data/tv.json', 'data/ukazky.json', 'podcast/seznam.json', 'podcast/videa.json'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(APP).then((c) => Promise.all(ZAKLAD.map((u) => c.add(new Request(u, { cache: 'no-cache' })).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x.startsWith('muzikal-app-') && x !== APP).map((x) => caches.delete(x)))).then(() => self.clients.claim()));
});

async function zCache206(req, odp) {
  const rozsah = req.headers.get('range');
  if (!rozsah) return odp;
  const data = await odp.blob(), m = /bytes=(\d*)-(\d*)/.exec(rozsah);
  const zac = m && m[1] ? Number(m[1]) : 0, kon = m && m[2] ? Math.min(Number(m[2]), data.size - 1) : data.size - 1;
  return new Response(data.slice(zac, kon + 1), { status: 206, statusText: 'Partial Content', headers: {
    'Content-Type': 'audio/mpeg', 'Content-Range': `bytes ${zac}-${kon}/${data.size}`, 'Content-Length': String(kon - zac + 1), 'Accept-Ranges': 'bytes' } });
}

self.addEventListener('fetch', (e) => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith('/api/')) return;
  if (/\/podcast\/[^/]+\.mp3$/.test(url.pathname)) {
    e.respondWith(caches.open(POD).then((c) => c.match(url.pathname)).then((o) => (o ? zCache206(req, o) : fetch(req))));
    return;
  }
  if (url.pathname.endsWith('.mp3') || req.headers.get('range')) return; // ukázky a jiné nahrávky jen ze sítě
  e.respondWith(fetch(req).then((o) => {
    if (o.ok && o.type === 'basic') { const kopie = o.clone(); caches.open(APP).then((c) => c.put(url.pathname + url.search, kopie)); }
    return o;
  }).catch(() => caches.open(APP).then((c) => c.match(url.pathname + url.search, { ignoreSearch: false }).then((o) => o || c.match(url.pathname, { ignoreSearch: true })))
    .then((o) => o || (req.mode === 'navigate' ? caches.match('index.html', { cacheName: APP }) : Response.error()))));
});
