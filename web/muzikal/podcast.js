// Podcasty Za oponou: samostatná sekce aplikace (dřív byla schovaná v MuzikálTV).
// Epizoda = několik mp3 částí (ConfigMapy ≤ 1 MiB) hraných za sebou jedním <audio>. Kahoot se odemkne po poslechu 80 %.
// Na konci hodnocení (bavilo / chce další díl) – zjišťujeme, jestli Tomáše podcast baví. Stav zůstává v st.tv.podcast
// (kvůli kompatibilitě se zálohami a slučování na serveru).
import { KAMARADI, konfety, notifikace } from './feed.js';
import * as Z from './zvuk.js';
import { nactiVidea, maVideo, vytvorVideo } from './video.js';

let X = null;                 // kontext z hra.js
let EPIZODY = null;           // podcast/seznam.json
let PRIPRAVUJEME = [];         // ohlášené další díly (seznam.json → pripravujeme)
const zamichej = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const KAHOOT_BARVY = [['#e21b3c', '▲'], ['#1368ce', '◆'], ['#d89e00', '●'], ['#26890c', '■']];

function stavPodcastu(st = X.st()) { st.tv = st.tv || {}; st.tv.podcast = st.tv.podcast || {}; return st.tv.podcast; }
const stavPod = (id) => { const p = stavPodcastu(); return (p[id] = p[id] || {}); };
const celkem = (e) => e.delky.reduce((a, b) => a + b, 0);
const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
function zapis(tid, did, zadani, ok, odpoved, spravne) {
  X.zapisVysledek({ tid, did, zadani, typ: 'teorie' }, ok ? 'ok' : 'spatne', { odpoved, spravne });
}

// ---------------------------------------------------------------------------------------------
// Offline: části epizody se uloží do Cache „muzikal-podcast“ (service worker sw.js je pak servíruje i bez sítě),
// nebo se spojí do jednoho MP3 a uloží do zařízení (přehrávač v telefonu, Soubory…).
const POD_CACHE = 'muzikal-podcast';
const STAZENO = new Set();
const cestaCasti = (f) => new URL('podcast/' + f, location.href).pathname;
const lzeOffline = () => 'caches' in window && 'serviceWorker' in navigator;
const velikost = (e) => celkem(e) * 4000;                 // mp3 32 kb/s ≈ 4 kB za sekundu
const mb = (b) => (b / 1e6).toFixed(b < 1e7 ? 1 : 0).replace('.', ',') + ' MB';
async function zjistiStazene() {
  if (!lzeOffline()) return;
  const c = await caches.open(POD_CACHE);
  for (const e of EPIZODY) { let ok = true; for (const f of e.casti) if (!(await c.match(cestaCasti(f)))) { ok = false; break; } ok ? STAZENO.add(e.id) : STAZENO.delete(e.id); }
}
async function stahniEpizodu(e, prubeh) {
  navigator.storage?.persist?.().catch(() => {});
  const c = await caches.open(POD_CACHE);
  for (let i = 0; i < e.casti.length; i++) {
    const u = cestaCasti(e.casti[i]);
    if (!(await c.match(u))) {
      const r = await fetch(u, { cache: 'no-cache' });
      if (!r.ok) throw new Error('část ' + (i + 1) + ': ' + r.status);
      await c.put(u, r);
    }
    prubeh?.((i + 1) / e.casti.length);
  }
  STAZENO.add(e.id);
}
async function smazEpizodu(e) {
  const c = await caches.open(POD_CACHE);
  await Promise.all(e.casti.map((f) => c.delete(cestaCasti(f))));
  STAZENO.delete(e.id);
}
async function ulozMP3(e, prubeh) {
  const kusy = [];
  for (let i = 0; i < e.casti.length; i++) {
    const u = cestaCasti(e.casti[i]);
    const r = (lzeOffline() && (await caches.match(u, { cacheName: POD_CACHE }))) || (await fetch(u));
    if (!r.ok) throw new Error('část ' + (i + 1) + ': ' + r.status);
    kusy.push(await r.blob()); prubeh?.((i + 1) / e.casti.length);
  }
  const url = URL.createObjectURL(new Blob(kusy, { type: 'audio/mpeg' }));
  const a = document.createElement('a');
  a.href = url; a.setAttribute('download', e.nazev.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9 ._()-]+/g, ' ').replace(/\s+/g, ' ').trim() + '.mp3'); // bez diakritiky – spolehlivé na všech zařízeních
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}
function stahovaniHTML(e) {
  const st = STAZENO.has(e.id);
  return `<div class="pod-stahni" id="pod-stahni">
    ${lzeOffline() ? (st ? `<span class="pod-offline">✓ Staženo – přehraje se i bez internetu</span><button class="tl" data-s="smaz">🗑 Smazat ze zařízení</button>`
      : `<button class="tl hlavni" data-s="stahni">⬇ Stáhnout pro offline (${mb(velikost(e))})</button>`) : ''}
    <button class="tl" data-s="mp3">💾 Uložit jako MP3</button><span class="pod-prubeh" id="pod-prubeh"></span></div>`;
}
function zapojStahovani(e, znovu) {
  const pr = document.getElementById('pod-prubeh'), box = document.getElementById('pod-stahni');
  const prace = async (fn, hotovo) => {
    box.querySelectorAll('button').forEach((b) => { b.disabled = true; });
    try { await fn((x) => { pr.textContent = Math.round(x * 100) + ' %'; }); X.bublina(hotovo); }
    catch (err) { X.bublina('Nepovedlo se: ' + (navigator.onLine ? err.message : 'jsi offline')); }
    znovu();
  };
  box.querySelector('[data-s="stahni"]')?.addEventListener('click', () => prace((p) => stahniEpizodu(e, p), 'Staženo ✓ Poslechneš i offline'));
  box.querySelector('[data-s="smaz"]')?.addEventListener('click', () => prace(() => smazEpizodu(e), 'Smazáno'));
  box.querySelector('[data-s="mp3"]')?.addEventListener('click', () => prace((p) => ulozMP3(e, p), 'MP3 je v Stažených souborech'));
}

export async function nactiEpizody() {
  if (!EPIZODY) EPIZODY = await fetch('podcast/seznam.json', { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : {})).then((j) => { PRIPRAVUJEME = j.pripravujeme || []; return j.epizody || []; }).catch(() => []);
  return EPIZODY;
}
// pro banner na domovské obrazovce (bez načítání seznamu)
export function stavProBanner(st) {
  const p = st.tv?.podcast || {}, v = Object.values(p);
  return { rozposlechnuto: v.filter((x) => x.poslech && x.poslech < 100).length, dohrano: v.filter((x) => x.poslech >= 100).length, kahoot: v.filter((x) => x.kahoot).length };
}

// ---------------------------------------------------------------------------------------------
// Sekce Podcasty
export async function podcasty(ctx, id = null) {
  X = ctx;
  if (!EPIZODY) { X.h('<div class="tv pod-app"><p class="tv-nacitam">Ladím mikrofony…</p></div>'); await nactiEpizody(); }
  await Promise.all([zjistiStazene().catch(() => {}), nactiVidea()]);
  if (id) return podcast(id);
  seznam();
}

function lista(zpet) {
  return `<div class="tv-lista"><button class="zpet" data-p="${zpet}">←</button><span class="tv-logo pod-logo"><i>🎧</i>Za oponou</span></div>`;
}
function kartaPodcastu(e) {
  const sp = stavPodcastu()[e.id] || {};
  return `<button class="tv-pod-karta" data-podcast="${e.id}"><span class="tv-pod-cover"><b>ZA<br>OPONOU</b><i>🎙️</i></span>
    <span class="tv-pod-info"><b>${X.esc(e.nazev)}</b><small>${X.esc(e.popis)}</small>
    <small>⏱ ${Math.round(celkem(e) / 60)} min${STAZENO.has(e.id) ? ' · ✓ offline' : ''}${sp.poslech ? ` · poslechnuto ${sp.poslech} %` : ''}${sp.kahoot ? ` · Kahoot ${sp.kahoot} b.` : ' · ⚡ Kahoot na konci'}</small>
    <span class="tv-pruh"><i style="width:${sp.poslech || 0}%"></i></span></span></button>`;
}
function seznam() {
  zastavPodcast();
  const sp = stavPodcastu(), dohrano = EPIZODY.filter((e) => sp[e.id]?.poslech >= 100).length;
  const minut = Math.round(EPIZODY.reduce((a, e) => a + celkem(e) * (sp[e.id]?.poslech || 0) / 100, 0) / 60);
  X.h(`<div class="tv pod-app">
    ${lista('domu')}
    <div class="pod-hero"><span class="tv-pod-cover velky"><b>ZA<br>OPONOU</b><i>🎙️</i></span>
      <div><small>PODCAST</small><h1>Za oponou</h1><p>Příběhy muzikálů do sluchátek. Poslechni díl a pak si dej ⚡ Kahoot proti kámošům.</p>
      <p class="pod-cisla">${EPIZODY.length} ${EPIZODY.length === 1 ? 'epizoda' : EPIZODY.length < 5 ? 'epizody' : 'epizod'}${PRIPRAVUJEME.length ? ` · ${PRIPRAVUJEME.length} dalších brzy` : ''} · dohráno ${dohrano} · posloucháno ${minut} min</p></div></div>
    ${lzeOffline() && EPIZODY.length ? (() => { const zbyva = EPIZODY.filter((e) => !STAZENO.has(e.id)); return `<div class="pod-stahni" id="pod-stahni">${zbyva.length ? `<button class="tl" data-s="vse">⬇ Stáhnout všechno pro offline (${mb(zbyva.reduce((a, e) => a + velikost(e), 0))})</button>` : '<span class="pod-offline">✓ Všechny epizody jsou stažené – fungují i bez internetu</span>'}<span class="pod-prubeh" id="pod-prubeh"></span></div>`; })() : ''}
    <section class="tv-pod-sekce"><h2>Epizody</h2>${EPIZODY.length ? EPIZODY.map(kartaPodcastu).join('') : '<p class="tv-nacitam">Zatím tu žádná epizoda není.</p>'}</section>
    ${PRIPRAVUJEME.length ? `<section class="tv-pod-sekce pod-brzy"><h2>Připravujeme</h2>${PRIPRAVUJEME.map((p) => `<div class="pod-brzy-karta"><span>#${p.cislo}</span><div><b>${X.esc(p.nazev)}</b><small>${X.esc(p.popis)}</small></div><i>🔒</i></div>`).join('')}</section>` : ''}
    <p class="mala tv-pod-zdroj">Hlasy vygenerovala AI. Fakta jsou z lekcí v aplikaci. Řekni, jestli tě to baví – podle toho přibudou další díly.</p>
  </div>`);
  X.na('[data-p="domu"]', () => { X.uloz(); X.domu(); });
  X.na('[data-podcast]', (e) => podcast(e.currentTarget.dataset.podcast));
  document.querySelector('[data-s="vse"]')?.addEventListener('click', async (ev) => {
    ev.currentTarget.disabled = true;
    const zbyva = EPIZODY.filter((e) => !STAZENO.has(e.id)), pr = document.getElementById('pod-prubeh');
    try { for (let i = 0; i < zbyva.length; i++) await stahniEpizodu(zbyva[i], (x) => { pr.textContent = `${i + 1}/${zbyva.length} · ${Math.round(x * 100)} %`; }); X.bublina('Všechno staženo ✓'); }
    catch (err) { X.bublina('Nepovedlo se: ' + (navigator.onLine ? err.message : 'jsi offline')); }
    seznam();
  });
}

let audio = null, hraje = null, hlidac = null, jenZvuk = false;
export function zastavPodcast() { clearInterval(hlidac); if (audio) { audio.pause(); audio.removeAttribute('src'); audio.load(); } hraje = null; }
function podcast(id) {
  const e = EPIZODY.find((x) => x.id === id); if (!e) return seznam();
  zastavPodcast();
  const sp = stavPod(id), delky = e.delky, celkem = delky.reduce((a, b) => a + b, 0), zac = delky.map((_, i) => delky.slice(0, i).reduce((a, b) => a + b, 0));
  let cast = 0, rychlost = 1;
  X.h(`<div class="tv tv-stranka pod-app">
    ${lista('zpet')}
    <div class="tv-pod">
      ${maVideo(id) ? `<div class="vd-prepinac"><button data-v="1" class="${jenZvuk ? '' : 'ano'}">📺 Video</button><button data-v="0" class="${jenZvuk ? 'ano' : ''}">🎧 Jen zvuk</button></div>
      <div class="vd-obal" id="vd-obal" ${jenZvuk ? 'hidden' : ''}></div>` : ''}
      <div class="tv-pod-velky" ${maVideo(id) && !jenZvuk ? 'hidden' : ''}><span class="tv-pod-cover velky"><b>ZA<br>OPONOU</b><i>🎙️</i></span><div class="tv-vlny" id="tv-vlny">${Array.from({ length: 28 }, (_, i) => `<i style="animation-delay:${(i * 37) % 900}ms"></i>`).join('')}</div></div>
      <h1 class="tv-titulek">${X.esc(e.nazev)}</h1><p class="tv-pod-popis">${X.esc(e.popis)}</p>
      <div class="tv-pod-cas"><span id="tv-ted">0:00</span><div class="tv-pod-lista" id="tv-lista"><i id="tv-hotovo"></i></div><span>${mmss(celkem)}</span></div>
      <div class="tv-pod-ovl"><button data-p="-15">↺ 15</button><button class="hlavni" data-p="play" id="tv-pp">▶</button><button data-p="15">15 ↻</button><button data-p="rychlost" id="tv-rych">1×</button></div>
      <div class="tv-pod-kahoot" id="tv-kahoot"></div>
      <div id="pod-stahni-box">${stahovaniHTML(e)}</div>
      <p class="mala tv-pod-zdroj">Hlasy vygenerovala AI (${X.esc(e.zdroj || '')}). Fakta jsou z lekcí v aplikaci.</p>
    </div></div>`);
  audio = audio || new Audio();
  audio.preload = 'auto';
  const pp = document.getElementById('tv-pp'), vlny = document.getElementById('tv-vlny');
  const vid = maVideo(id) ? vytvorVideo(document.getElementById('vd-obal'), id, { naTap: () => pp.click() }) : null;
  window.__muzikalVideo = vid; // háček pro testy
  document.querySelectorAll('[data-v]').forEach((b) => b.addEventListener('click', () => {
    jenZvuk = b.dataset.v === '0';
    document.querySelectorAll('[data-v]').forEach((x) => x.classList.toggle('ano', x === b));
    document.getElementById('vd-obal').hidden = jenZvuk; document.querySelector('.tv-pod-velky').hidden = !jenZvuk;
  }));
  const nastavCast = (i, t = 0, hrat = false) => {
    cast = i; audio.src = 'podcast/' + e.casti[i]; audio.playbackRate = rychlost;
    audio.addEventListener('loadedmetadata', () => { audio.currentTime = Math.min(t, (audio.duration || 999) - 0.5); if (hrat) audio.play().catch(() => {}); }, { once: true });
    audio.load();
  };
  const pozice = () => zac[cast] + (audio.currentTime || 0);
  const kresliCas = () => {
    const p = pozice(), pct = Math.min(100, Math.round(100 * p / celkem));
    const t = document.getElementById('tv-ted'); if (!t) return;
    t.textContent = mmss(p); document.getElementById('tv-hotovo').style.width = pct + '%';
    vid?.cas(p, !audio.paused);
    if (pct > (sp.poslech || 0)) { sp.poslech = pct; if (pct % 5 === 0) X.uloz(); }
    if (sp.poslech >= 80) kahootTlacitko();
  };
  const skoc = (sek) => { sek = Math.max(0, Math.min(celkem - 1, sek)); let i = zac.length - 1; while (i > 0 && zac[i] > sek) i--; const hrat = !audio.paused; if (i !== cast) nastavCast(i, sek - zac[i], hrat); else audio.currentTime = sek - zac[i]; };
  audio.ontimeupdate = kresliCas;
  audio.onplay = () => { pp.textContent = '❚❚'; vlny.classList.add('hraje'); hraje = id; vid?.cas(pozice(), true); };
  audio.onpause = () => { pp.textContent = '▶'; vlny.classList.remove('hraje'); X.uloz(); vid?.cas(pozice(), false); };
  audio.onended = () => { if (cast + 1 < e.casti.length) nastavCast(cast + 1, 0, true); else { sp.poslech = 100; sp.dohrano = sp.dohrano || X.J.dnes(); X.uloz(); kresliCas(); kahootTlacitko(true); } };
  const zpet = sp.misto && sp.misto < celkem - 10 ? sp.misto : 0;
  let i0 = zac.length - 1; while (i0 > 0 && zac[i0] > zpet) i0--;
  nastavCast(i0, zpet - zac[i0]);
  vid?.cas(zpet);
  hlidac = setInterval(() => { if (hraje === id) sp.misto = Math.floor(pozice()); }, 3000);
  X.na('[data-p]', (ev) => {
    const a = ev.currentTarget.dataset.p;
    if (a === 'zpet') { sp.misto = Math.floor(pozice()); X.uloz(); seznam(); }
    else if (a === 'play') { if (audio.paused) { Z.zastav?.(); audio.play().catch(() => X.bublina('Ťukni ještě jednou')); } else audio.pause(); }
    else if (a === '-15' || a === '15') skoc(pozice() + Number(a));
    else if (a === 'rychlost') { rychlost = rychlost === 1 ? 1.25 : rychlost === 1.25 ? 1.5 : 1; audio.playbackRate = rychlost; ev.currentTarget.textContent = String(rychlost).replace('.', ',') + '×'; }
  });
  document.getElementById('tv-lista').addEventListener('click', (ev) => { const r = ev.currentTarget.getBoundingClientRect(); skoc(celkem * (ev.clientX - r.left) / r.width); });
  const kahootTlacitko = (konec = false) => {
    const el = document.getElementById('tv-kahoot'); if (!el || el.dataset.hotovo) return; el.dataset.hotovo = 1;
    el.innerHTML = `<button class="tv-kahoot-tl" data-k="start"><b>⚡ Kahoot!</b><small>${e.kahoot.length} otázek z epizody · na čas · proti kámošům</small></button>${hodnoceniHTML(sp)}`;
    el.querySelector('[data-k="start"]').addEventListener('click', () => { audio.pause(); kahoot(e); });
    zapojHodnoceni(el, sp);
    if (konec) { konfety(el, 50); notifikace('🎧', 'Epizoda dohraná! Teď <b>⚡ Kahoot</b> – ukaž, co sis zapamatoval.'); }
  };
  const el = document.getElementById('tv-kahoot');
  if ((sp.poslech || 0) >= 80) kahootTlacitko();
  else el.innerHTML = `<div class="tv-kahoot-zamek">🔒 Kahoot se odemkne, až poslechneš aspoň 80 % epizody.</div>`;
  const kresliStahovani = () => { const b = document.getElementById('pod-stahni-box'); if (!b) return; b.innerHTML = stahovaniHTML(e); zapojStahovani(e, kresliStahovani); };
  zapojStahovani(e, kresliStahovani);
}
function hodnoceniHTML(sp) {
  const b = (k, v, t) => `<button class="tv-hod ${sp[k] === v ? 'ano' : ''}" data-h="${k}" data-v="${v}">${t}</button>`;
  return `<div class="tv-hodnoceni"><b>Jak tě to bavilo?</b><div>${b('hodnoceni', 1, '😴 nuda')}${b('hodnoceni', 2, '🙂 dobrý')}${b('hodnoceni', 3, '🔥 pecka')}</div>
    <b>Chceš další díl?</b><div>${b('dalsi', 1, '👍 jo, chci')}${b('dalsi', 0, '👎 radši ne')}</div></div>`;
}
function zapojHodnoceni(el, sp) {
  el.querySelectorAll('[data-h]').forEach((x) => x.addEventListener('click', () => {
    sp[x.dataset.h] = Number(x.dataset.v); sp.hodnocenoKdy = X.J.dnes(); X.uloz();
    el.querySelectorAll(`[data-h="${x.dataset.h}"]`).forEach((y) => y.classList.toggle('ano', y === x));
    X.bublina('Díky! 🙌');
  }));
}
// Kahoot: 4 barevné dlaždice, 20 s, body podle rychlosti + série, žebříček s kamarády
function kahoot(e) {
  const sp = stavPod(e.id), N = e.kahoot.length;
  const otazky = zamichej(e.kahoot).map((o) => ({ ...o, mix: zamichej(o.moznosti.map((m, j) => ({ m, ok: j === o.spravne }))) }));
  const souperi = zamichej(KAMARADI).slice(0, 4).map((k) => ({ k, b: 0, sila: 0.45 + Math.random() * 0.4 }));
  let i = 0, body = 0, serie = 0, spravne = 0, casovac = null;
  const ov = document.createElement('div'); ov.className = 'tv-kahoot'; document.body.append(ov);
  const konec = () => {
    clearInterval(casovac);
    const vsichni = [...souperi.map((s) => ({ k: s.k, b: s.b })), { k: 'Ty', b: body, ja: true }].sort((a, b) => b.b - a.b), misto = vsichni.findIndex((x) => x.ja) + 1;
    sp.kahoot = Math.max(sp.kahoot || 0, body); sp.kahootSpravne = Math.max(sp.kahootSpravne || 0, spravne); sp.kahootKdy = X.J.dnes();
    X.J.pridejXP(X.st(), Math.round(spravne * 2)); X.uloz();
    ov.innerHTML = `<div class="tv-kh-konec"><h2>${misto === 1 ? '🏆 Vyhrál jsi!' : misto <= 3 ? `🥈 ${misto}. místo` : `${misto}. místo`}</h2>
      <div class="tv-kh-podium">${vsichni.slice(0, 3).map((x, j) => `<div class="m${j + 1} ${x.ja ? 'ja' : ''}"><b>${X.esc(x.k)}</b><span>${x.b}</span><i>${j + 1}</i></div>`).join('')}</div>
      <p><b>${spravne} / ${N}</b> správně · ${body} bodů</p>${hodnoceniHTML(sp)}<button class="tl hlavni" data-k="zavri">Hotovo</button></div>`;
    if (misto === 1) konfety(ov.querySelector('h2'), 120); Z.znelka.hotovo();
    zapojHodnoceni(ov, sp);
    ov.querySelector('[data-k="zavri"]').addEventListener('click', () => { ov.remove(); podcast(e.id); });
  };
  const otazka = () => {
    if (i >= N) return konec();
    const o = otazky[i], t0 = performance.now(); let zbyva = 20, hotovo = false;
    ov.innerHTML = `<div class="tv-kh-hlava"><span>${i + 1}/${N}</span><span class="tv-kh-cas" id="kh-cas">20</span><span>⚡ ${body}</span></div>
      <div class="tv-kh-otazka">${X.esc(o.text)}</div>
      <div class="tv-kh-dlazdice">${o.mix.map((m, j) => `<button style="background:${KAHOOT_BARVY[j][0]}" data-j="${j}"><i>${KAHOOT_BARVY[j][1]}</i>${X.esc(m.m)}</button>`).join('')}</div>`;
    const odpoved = (j) => {
      if (hotovo) return; hotovo = true; clearInterval(casovac);
      const t = (performance.now() - t0) / 1000, ok = j !== null && o.mix[j].ok, spr = o.mix.find((x) => x.ok).m;
      for (const s of souperi) if (Math.random() < s.sila) s.b += Math.round(600 + Math.random() * 380);
      let zisk = 0;
      if (ok) { serie++; spravne++; zisk = Math.round(1000 * (1 - t / 40)) + (serie >= 2 ? 100 * Math.min(serie - 1, 5) : 0); body += zisk; Z.znelka.dobre(); } else { serie = 0; Z.znelka.spatne(); }
      zapis('muzikaly', 'svet', o.text, ok, j === null ? '(čas vypršel)' : o.mix[j].m, spr);
      ov.querySelectorAll('[data-j]').forEach((b) => { const m = o.mix[Number(b.dataset.j)]; b.classList.add(m.ok ? 'ok' : 'ne'); });
      const poradi = [...souperi.map((s) => ({ k: s.k, b: s.b })), { k: 'Ty', b: body, ja: true }].sort((a, b) => b.b - a.b);
      const pr = document.createElement('div'); pr.className = `tv-kh-vysl ${ok ? 'ok' : 'ne'}`;
      pr.innerHTML = `<b>${ok ? `✓ Správně! +${zisk}${serie >= 2 ? ` · série ${serie} 🔥` : ''}` : j === null ? '⏰ Čas vypršel' : '✗ Špatně'}</b>
        <ol>${poradi.slice(0, 5).map((x) => `<li class="${x.ja ? 'ja' : ''}">${X.esc(x.k)} <span>${x.b}</span></li>`).join('')}</ol><button class="tl hlavni" data-k="dal">${i + 1 < N ? 'Další →' : 'Výsledky'}</button>`;
      ov.append(pr);
      pr.querySelector('[data-k="dal"]').addEventListener('click', () => { i++; otazka(); });
      X.uloz();
    };
    ov.querySelectorAll('[data-j]').forEach((b) => b.addEventListener('click', () => odpoved(Number(b.dataset.j))));
    casovac = setInterval(() => { zbyva--; const c = document.getElementById('kh-cas'); if (c) c.textContent = zbyva; if (zbyva <= 0) odpoved(null); }, 1000);
  };
  otazka();
}
// řádky do souhrnu pro rodiče
export function souhrnPodcastu(st, esc) {
  const p = st.tv?.podcast || {}, ids = Object.keys(p).filter((k) => p[k].poslech);
  if (!ids.length) return '';
  const H = ['', '😴 nuda', '🙂 dobrý', '🔥 pecka'];
  return `<section><h2>🎧 Podcast (test, jestli ho to baví)</h2><table><tr><th>Epizoda</th><th>Poslechnuto</th><th>Kahoot</th><th>Bavilo?</th><th>Další díl?</th></tr>
    ${ids.map((k) => { const x = p[k], e = EPIZODY?.find((y) => y.id === k); return `<tr><td>${esc(e?.nazev || k)}</td><td>${x.poslech} %</td><td>${x.kahoot ? `${x.kahootSpravne} správně · ${x.kahoot} b.` : '–'}</td><td>${H[x.hodnoceni] || '–'}</td><td>${x.dalsi === 1 ? '👍 chce' : x.dalsi === 0 ? '👎 nechce' : '–'}</td></tr>`; }).join('')}</table></section>`;
}
