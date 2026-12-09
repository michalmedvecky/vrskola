// MuzikálTV: oddíl Svět muzikálu jako YouTube. Videa z YouTube (data/tv.json, hlavně oficiální kanály) se vkládají
// přes youtube-nocookie.com až po ťuknutí na náhled. Ke každému videu patří výklad (Než pustíš video, Všimni si,
// Zapamatuj si) a tři kontrolní otázky – odpovědi se zapisují do dovedností témat muzikaly / sceny / herci stejně
// jako trénink, takže roste porozumění, připravenost i řada dní. Shorts = krátká fakta z lekcí s rychlou otázkou.
import { KAMARADI, konfety, notifikace } from './feed.js';
import * as Z from './zvuk.js';

let X = null;                 // kontext z hra.js
let DATA = null;              // data/tv.json
const TEMATA = ['muzikaly', 'sceny', 'herci'];
const SEKCE = {
  muzikaly: { nazev: 'Muzikály', ikona: '🎭', g: ['#be185d', '#7c3aed'] },
  sceny: { nazev: 'Scény', ikona: '🏛️', g: ['#1d4ed8', '#0891b2'] },
  herci: { nazev: 'Herci', ikona: '🌟', g: ['#b45309', '#dc2626'] },
};
const CIPY = [['vse', 'Vše'], ['muzikaly', '🎭 Muzikály'], ['sceny', '🏛️ Scény'], ['herci', '🌟 Herci'], ['cesko', '🇨🇿 Česko'], ['svet', '🌍 Svět'], ['nove', '⏳ Nezhlédnuté']];
const nahodny = (a) => a[Math.floor(Math.random() * a.length)];
const zamichej = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const hash = (t) => { let x = 2166136261; for (const c of String(t)) { x ^= c.charCodeAt(0); x = Math.imul(x, 16777619); } return x >>> 0; };
const attr = (s) => X.esc(s).replace(/"/g, '&quot;');
const nahled = (v) => `https://i.ytimg.com/vi/${v.yt}/hqdefault.jpg`;
const naYT = (v) => `https://www.youtube.com/watch?v=${v.yt}`;
const cisty = (html) => String(html).replace(/<[^>]+>/g, '');

function stavTV() {
  const st = X.st();
  st.tv = st.tv || {};
  st.tv.v = st.tv.v || {}; st.tv.odber = st.tv.odber || {}; st.tv.like = st.tv.like || {}; st.tv.podcast = st.tv.podcast || {};
  return st.tv;
}
const stavVidea = (id) => stavTV().v[id] || {};
export const naucenoVidei = (st) => Object.values(st.tv?.v || {}).filter((x) => x.hotovo).length;

async function nactiData() {
  if (!DATA) {
    const js = (f, z) => fetch(f, { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : z)).catch(() => z);
    const [d, p] = await Promise.all([js('data/tv.json', { videa: [] }), js('podcast/seznam.json', { epizody: [] })]);
    DATA = d; DATA.podcasty = p.epizody || [];
  }
  return DATA;
}
export async function poctyTV() { const d = await nactiData(); return d.videa.length; }

// ---------------------------------------------------------------------------------------------
// Domovská stránka
let filtr = 'vse', hledat = '';
export async function tv(ctx, videoId = null, podcastId = null) {
  X = ctx;
  X.setAktivni('muzikaly');
  if (!DATA) { X.h('<div class="tv"><p class="tv-nacitam">Ladím MuzikálTV…</p></div>'); await nactiData(); }
  if (podcastId) return podcast(podcastId);
  if (videoId) return video(videoId);
  domovTV();
}

function domovTV() {
  zastavPodcast();
  const s = stavTV(), vse = DATA.videa, hotovo = vse.filter((v) => s.v[v.id]?.hotovo).length;
  const p = X.J.pripravenostOddilu(X.st(), X.kurz(), 'svet');
  X.h(`<div class="tv">
    <div class="tv-lista"><button class="zpet" data-tv="domu">←</button><span class="tv-logo"><i>▶</i>MuzikálTV</span>
      <label class="tv-hledat"><input type="search" placeholder="Hledat muzikál, divadlo, herce…" value="${attr(hledat)}"></label></div>
    <div class="tv-hlava"><div><b>Svět muzikálu ${p} %</b><small>Naučeno ${hotovo} z ${vse.length} videí · u každého výklad a 3 otázky</small></div>
      <div class="tv-pruh"><i style="width:${Math.round(100 * hotovo / Math.max(1, vse.length))}%"></i></div></div>
    <div class="tv-cipy">${CIPY.map(([id, n]) => `<button class="tv-cip ${filtr === id ? 'aktivni' : ''}" data-filtr="${id}">${n}</button>`).join('')}</div>
    ${DATA.podcasty.length ? `<section class="tv-pod-sekce"><h2>🎧 Podcast Za oponou <small>poslechni a pak Kahoot</small></h2>${DATA.podcasty.map(kartaPodcastu).join('')}</section>` : ''}
    <section class="tv-shorts-sekce"><h2><span class="tv-shorts-logo">⚡</span> Shorts <small>fakta na 20 vteřin + rychlá otázka</small></h2><div class="tv-shorts" id="tv-shorts"></div></section>
    <div class="tv-mrizka" id="tv-mrizka"></div>
  </div>`);
  X.na('[data-tv="domu"]', () => { zastavPodcast(); X.setAktivni(null); X.uloz(); X.domu(); });
  X.na('[data-filtr]', (e) => { filtr = e.currentTarget.dataset.filtr; domovTV(); });
  X.na('[data-podcast]', (e) => podcast(e.currentTarget.dataset.podcast));
  const inp = document.querySelector('.tv-hledat input');
  inp.addEventListener('input', () => { hledat = inp.value; kresliMrizku(); });
  kresliShorts();
  kresliMrizku();
}

function vyhovuje(v) {
  const s = stavTV();
  if (filtr === 'cesko' && !v.cesko) return false;
  if (filtr === 'svet' && v.cesko) return false;
  if (filtr === 'nove' && s.v[v.id]?.hrano) return false;
  if (SEKCE[filtr] && v.tid !== filtr) return false;
  if (hledat.trim()) {
    const t = (v.nazev + ' ' + v.puvodni + ' ' + v.kanal + ' ' + cisty(v.uvod) + ' ' + v.zapamatuj.join(' ')).toLowerCase();
    return hledat.toLowerCase().split(/\s+/).filter(Boolean).every((w) => t.includes(w));
  }
  return true;
}
function kartaVidea(v, mala = false) {
  const sv = stavVidea(v.id), sk = SEKCE[v.tid];
  const stav = sv.hotovo ? '<span class="tv-stitek ok">✓ naučeno</span>' : sv.hrano ? `<span class="tv-stitek">🎓 ${sv.ok || 0}/3</span>` : '<span class="tv-stitek">🎓 3 otázky</span>';
  return `<button class="tv-karta ${mala ? 'mala' : ''}" data-video="${v.id}">
    <span class="tv-nahled" style="background:linear-gradient(135deg,${sk.g[0]},${sk.g[1]})" data-ikona="${sk.ikona}"><img src="${nahled(v)}" alt="" loading="lazy" onerror="this.remove()">${stav}${v.cesko ? '<span class="tv-cz">🇨🇿</span>' : ''}${sv.hrano ? `<i class="tv-zhlednuto" style="width:${sv.hotovo ? 100 : 60}%"></i>` : ''}</span>
    <span class="tv-info"><span class="tv-kanal-av" style="background:linear-gradient(135deg,${sk.g[0]},${sk.g[1]})">${sk.ikona}</span>
      <span><b>${X.esc(v.nazev)}</b><small>MuzikálTV · ${sk.nazev}</small><small class="tv-zdroj">▶ ${X.esc(v.kanal)}</small></span></span></button>`;
}
function kresliMrizku() {
  const el = document.getElementById('tv-mrizka'); if (!el) return;
  const s = stavTV();
  const vid = DATA.videa.filter(vyhovuje).sort((a, b) => (!!s.v[a.id]?.hotovo - !!s.v[b.id]?.hotovo) || (hash(a.id + X.J.dnes()) % 7) - (hash(b.id + X.J.dnes()) % 7));
  el.innerHTML = vid.length ? vid.map((v) => kartaVidea(v)).join('') : '<p class="tv-nacitam">Nic jsem nenašel. Zkus jiné slovo.</p>';
  X.na('[data-video]', (e) => video(e.currentTarget.dataset.video), el);
}

// ---------------------------------------------------------------------------------------------
// Shorts: věty z lekcí tří témat + rychlá otázka ze stejného tématu
// dělení na věty bez lookbehind (starší Safari): tečka/!/? + mezera + velké písmeno, tag nebo uvozovka
function rozdelVety(t) {
  const out = []; let z = 0;
  for (let i = 0; i < t.length - 2; i++) {
    const pred = t.slice(Math.max(0, i - 6), i);
    if ('.!?'.includes(t[i]) && t[i + 1] === ' ' && /[A-ZÁČĎÉĚÍŇÓŘŠŤÚŮÝŽ<„]/.test(t[i + 2]) && !/(^|[\s>(])([A-ZÁČĎÉĚÍŇÓŘŠŤÚŮÝŽ]|sv|tzv|např|č|str)$/.test(pred)) { out.push(t.slice(z, i + 1)); z = i + 2; }
  }
  out.push(t.slice(z)); return out.map((x) => x.trim()).filter(Boolean);
}
let SHORTS = null;
function shorts() {
  if (SHORTS) return SHORTS;
  SHORTS = [];
  for (const tid of TEMATA) {
    const t = X.kurz().tema(tid); if (!t) continue;
    for (const l of t.lekce) {
      const vety = rozdelVety(l.text).filter((x) => /<b>/.test(x) && cisty(x).length > 30);
      vety.forEach((v, i) => { const pool = otazkyKFaktu(t, v); if (pool.length) SHORTS.push({ id: `${tid}-${hash(l.nadpis)}-${i}`, tid, nadpis: l.nadpis, text: v, pool }); });
    }
  }
  return SHORTS;
}
// otázky, jejichž správná odpověď je obsažená ve faktu (slova od 4 písmen, tolerance koncovek)
function otazkyKFaktu(t, fakt) {
  const txt = cisty(fakt).toLowerCase();
  const slova = (m) => m.toLowerCase().split(/[^a-záčďéěíňóřšťúůýž0-9]+/).filter((w) => w.length >= 4);
  return t.otazky.filter((o) => { const w = slova(o.moznosti[o.spravne]); return w.length && w.every((x) => txt.includes(x.slice(0, Math.max(4, x.length - 2)))); });
}
function kresliShorts() {
  const el = document.getElementById('tv-shorts'); if (!el) return;
  const sh = zamichej(shorts().filter((x) => filtr === 'vse' || !SEKCE[filtr] || x.tid === filtr)).slice(0, 12);
  el.innerHTML = sh.map((x, i) => {
    const sk = SEKCE[x.tid];
    return `<button class="tv-short" data-short="${i}" style="background:linear-gradient(160deg,${sk.g[0]},${sk.g[1]})"><span>${sk.ikona}</span><b>${X.esc(x.nadpis)}</b><small>${X.esc(cisty(x.text).slice(0, 70))}…</small></button>`;
  }).join('');
  X.na('[data-short]', (e) => prehrajShorts(sh, Number(e.currentTarget.dataset.short)), el);
}
function prehrajShorts(sh, i) {
  document.querySelector('.tv-short-ov')?.remove();
  if (i >= sh.length) return;
  const x = sh[i], sk = SEKCE[x.tid], t = X.kurz().tema(x.tid);
  // otázka: nejlépe taková, jejíž správná odpověď se objevuje ve faktu
  const o = nahodny(x.pool);
  const spatna = nahodny(o.moznosti.filter((_, j) => j !== o.spravne));
  const moz = zamichej([o.moznosti[o.spravne], spatna]);
  const ov = document.createElement('div'); ov.className = 'tv-short-ov';
  ov.innerHTML = `<div class="tv-short-velky" style="background:linear-gradient(160deg,${sk.g[0]},${sk.g[1]})">
    <div class="tv-short-pruhy">${sh.map((_, j) => `<i class="${j < i ? 'hotovo' : j === i ? 'ted' : ''}"></i>`).join('')}</div>
    <button class="tv-short-zavri" aria-label="zavřít">✕</button>
    <small class="tv-short-kanal">${sk.ikona} muzikal.tv · ${X.esc(x.nadpis)}</small>
    <p class="tv-short-text">${x.text}</p>
    <div class="tv-short-kviz"><b>⚡ ${X.esc(o.text)}</b>${moz.map((m) => `<button class="tv-short-odp" data-m="${attr(m)}">${X.esc(m)}</button>`).join('')}</div>
    <button class="tv-short-dalsi">další ⌄</button></div>`;
  document.body.append(ov);
  const zavri = () => { ov.remove(); X.uloz(); };
  ov.querySelector('.tv-short-zavri').addEventListener('click', zavri);
  ov.querySelector('.tv-short-dalsi').addEventListener('click', () => prehrajShorts(sh, i + 1));
  let y0 = null;
  ov.addEventListener('touchstart', (e) => { y0 = e.touches[0].clientY; }, { passive: true });
  ov.addEventListener('touchend', (e) => { if (y0 !== null && y0 - e.changedTouches[0].clientY > 70) prehrajShorts(sh, i + 1); y0 = null; });
  ov.querySelectorAll('.tv-short-odp').forEach((b) => b.addEventListener('click', () => {
    if (ov.dataset.hotovo) return; ov.dataset.hotovo = 1;
    const ok = b.dataset.m === o.moznosti[o.spravne];
    b.classList.add(ok ? 'ok' : 'spatne');
    if (!ok) ov.querySelectorAll('.tv-short-odp').forEach((c) => { if (c.dataset.m === o.moznosti[o.spravne]) c.classList.add('ok'); });
    zapis(t.id, o.stitek, o.text, ok, b.dataset.m, o.moznosti[o.spravne]);
    if (ok) { X.J.pridejXP(X.st(), 2); Z.znelka.dobre(); konfety(b, 25); } else Z.znelka.spatne();
    const v = document.createElement('p'); v.className = 'tv-short-vysv'; v.textContent = (ok ? '✓ ' : '✗ ') + (o.vysvetleni || ''); b.parentElement.append(v);
    X.uloz();
    if (ok) setTimeout(() => { if (document.body.contains(ov)) prehrajShorts(sh, i + 1); }, 1600);
  }));
}

function zapis(tid, did, zadani, ok, odpoved, spravne) {
  X.zapisVysledek({ tid, did, zadani, typ: 'teorie' }, ok ? 'ok' : 'spatne', { odpoved, spravne });
}

// ---------------------------------------------------------------------------------------------
// Stránka videa
function komentare(v) {
  const kdo = zamichej(KAMARADI).slice(0, 3), r = hash(v.id);
  const tvary = [
    (f) => `Tohle si musím zapamatovat: ${cisty(f)} 📝`,
    (f) => `Věděli jste? ${cisty(f)} 😮`,
    (f) => `${cisty(f)} – tohle prý chtějí u přijímaček!`,
  ];
  return kdo.map((k, i) => {
    const f = v.zapamatuj[(r + i) % v.zapamatuj.length];
    const txt = i === 2 ? nahodny(['Pustil jsem si to třikrát 🔁', 'Husí kůže 🥹', 'Tohle chci jednou hrát!', 'Kdo dal všechny 3 otázky? 🙋', 'Na konci jsem fakt nedýchal 😅']) : tvary[(r + i) % tvary.length](f);
    return `<div class="tv-kom"><span class="tv-kom-av" style="background:hsl(${hash(k) % 360} 60% 45%)">${X.esc(k[0])}</span><div><b>@${X.esc(k.replace(/\s+/g, '').toLowerCase())}</b> <small>před ${1 + ((r >> i) % 9)} h</small><p>${X.esc(txt)}</p><small>👍 ${3 + ((r >> (i + 3)) % 40)}</small></div></div>`;
  }).join('');
}

function video(id) {
  zastavPodcast();
  const v = DATA.videa.find((x) => x.id === id); if (!v) return domovTV();
  const s = stavTV(), sv = s.v[id] || {}, sk = SEKCE[v.tid], t = X.kurz().tema(v.tid);
  const lajky = 120 + hash(v.id) % 900 + (s.like[id] ? 1 : 0);
  const dalsi = [...DATA.videa.filter((x) => x.id !== id)].sort((a, b) => ((a.tid !== v.tid) - (b.tid !== v.tid)) || (!!s.v[a.id]?.hotovo - !!s.v[b.id]?.hotovo)).slice(0, 8);
  X.h(`<div class="tv tv-stranka">
    <div class="tv-lista"><button class="zpet" data-tv="zpet">←</button><span class="tv-logo"><i>▶</i>MuzikálTV</span></div>
    <div class="tv-sloupce"><div class="tv-hlavni">
      <div class="tv-prehravac" id="tv-prehravac"><button class="tv-play" aria-label="přehrát" style="background:linear-gradient(135deg,${sk.g[0]},${sk.g[1]})"><img src="${nahled(v)}" alt="" onerror="this.remove()"><span>▶</span></button></div>
      <h1 class="tv-titulek">${X.esc(v.nazev)}</h1>
      <div class="tv-radek"><span class="tv-kanal-av" style="background:linear-gradient(135deg,${sk.g[0]},${sk.g[1]})">${sk.ikona}</span>
        <span class="tv-kanal"><b>MuzikálTV · ${sk.nazev}</b><small>video: ${X.esc(v.kanal)}${v.oficialni === false ? '' : ' (oficiální kanál)'}</small></span>
        <button class="tv-odber ${s.odber[v.tid] ? 'ano' : ''}" data-tv="odber">${s.odber[v.tid] ? '🔔 Odebíráš' : 'Odebírat'}</button></div>
      <div class="tv-akce"><button class="tv-pil ${s.like[id] ? 'ano' : ''}" data-tv="like">👍 ${lajky}</button>
        <button class="tv-pil" data-tv="tema">${t.ikona} Téma: ${X.esc(t.nazev)}</button>
        <a class="tv-pil" href="${naYT(v)}" target="_blank" rel="noopener">↗ Na YouTube</a></div>
      <section class="tv-popis">
        <small class="tv-puvodni">${X.esc(v.puvodni)}</small>
        <h3>📖 Než pustíš video</h3><p>${v.uvod}</p>
        <h3>👀 Všimni si</h3><ul>${v.vsimni.map((x) => `<li>${x}</li>`).join('')}</ul>
        <div class="tv-zapamatuj"><h3>🧠 Zapamatuj si</h3><ul>${v.zapamatuj.map((x) => `<li>${X.esc(x)}</li>`).join('')}</ul></div>
      </section>
      <section class="tv-kviz" id="tv-kviz"></section>
      <section class="tv-komentare"><h3>Komentáře <small>${3 + hash(v.id) % 30}</small></h3>${komentare(v)}</section>
    </div>
    <aside class="tv-dalsi"><h3>Další videa</h3>${dalsi.map((x) => kartaVidea(x, true)).join('')}</aside></div>
  </div>`);
  X.na('[data-tv="zpet"]', () => { X.uloz(); domovTV(); });
  X.na('[data-tv="tema"]', () => { X.uloz(); X.tema(v.tid); });
  X.na('[data-video]', (e) => video(e.currentTarget.dataset.video));
  X.na('[data-tv="like"]', (e) => { s.like[id] = !s.like[id]; if (!s.like[id]) delete s.like[id]; e.currentTarget.classList.toggle('ano', !!s.like[id]); e.currentTarget.textContent = `👍 ${120 + hash(v.id) % 900 + (s.like[id] ? 1 : 0)}`; X.uloz(); });
  X.na('[data-tv="odber"]', (e) => {
    s.odber[v.tid] = !s.odber[v.tid]; if (!s.odber[v.tid]) delete s.odber[v.tid];
    e.currentTarget.classList.toggle('ano', !!s.odber[v.tid]); e.currentTarget.textContent = s.odber[v.tid] ? '🔔 Odebíráš' : 'Odebírat';
    if (s.odber[v.tid]) notifikace('🔔', `Odebíráš <b>MuzikálTV · ${sk.nazev}</b>. Nové video = nová ⚡ otázka!`);
    X.uloz();
  });
  document.querySelector('.tv-play').addEventListener('click', () => {
    Z.zastav?.();
    const el = document.getElementById('tv-prehravac');
    el.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${v.yt}?autoplay=1&rel=0&playsinline=1&modestbranding=1" title="${attr(v.nazev)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>
      <a class="tv-nejde" href="${naYT(v)}" target="_blank" rel="noopener">Video nejde přehrát? Otevři ho na YouTube ↗</a>`;
    const x = s.v[id] = s.v[id] || {};
    if (!x.hrano) x.hrano = X.J.dnes();
    X.uloz();
  });
  kviz(v);
}

function kviz(v, kolo = 0) {
  const el = document.getElementById('tv-kviz'); if (!el) return;
  const s = stavTV(), sv = s.v[v.id] || {};
  const otazky = v.otazky.map((o) => ({ ...o, mix: zamichej(o.moznosti.map((m, j) => ({ m, ok: j === o.spravne }))) }));
  let i = 0, ok = 0;
  const hlava = sv.hotovo ? '<span class="tv-stitek ok">✓ naučeno</span>' : '<small>3 otázky z videa a výkladu · všechny správně = naučeno</small>';
  const kresli = () => {
    if (i >= otazky.length) return konec();
    const o = otazky[i];
    el.innerHTML = `<h3>✅ Kontrolní otázky ${hlava}</h3><div class="tv-otazka"><small>${i + 1} / ${otazky.length}</small><b>${X.esc(o.text)}</b>
      <div class="tv-moznosti">${o.mix.map((m, j) => `<button class="tv-moznost" data-j="${j}">${X.esc(m.m)}</button>`).join('')}</div><p class="tv-vysv" hidden></p></div>`;
    el.querySelectorAll('.tv-moznost').forEach((b) => b.addEventListener('click', () => {
      if (el.dataset.ceka) return; el.dataset.ceka = 1;
      const m = o.mix[Number(b.dataset.j)], spr = o.mix.find((x) => x.ok).m;
      b.classList.add(m.ok ? 'ok' : 'spatne');
      if (!m.ok) el.querySelectorAll('.tv-moznost').forEach((c) => { if (o.mix[Number(c.dataset.j)].ok) c.classList.add('ok'); });
      if (m.ok) { ok++; Z.znelka.dobre(); } else Z.znelka.spatne();
      zapis(v.tid, v.did, o.text, m.ok, m.m, spr);
      const p = el.querySelector('.tv-vysv'); p.hidden = false; p.textContent = (m.ok ? '✓ Správně! ' : '✗ ') + (o.vysvetleni || '');
      const d = document.createElement('button'); d.className = 'tl hlavni tv-dal'; d.textContent = i + 1 < otazky.length ? 'Další otázka →' : 'Vyhodnotit';
      d.addEventListener('click', () => { delete el.dataset.ceka; i++; kresli(); });
      p.after(d); X.uloz();
    }));
  };
  const konec = () => {
    const x = s.v[v.id] = s.v[v.id] || {};
    x.ok = Math.max(x.ok || 0, ok);
    const nove = ok === otazky.length && !x.hotovo;
    if (ok === otazky.length) x.hotovo = x.hotovo || X.J.dnes();
    if (nove) X.J.pridejXP(X.st(), 15);
    X.uloz();
    el.innerHTML = `<h3>✅ Kontrolní otázky</h3><div class="tv-vysledek ${ok === otazky.length ? 'plny' : ''}"><span>${ok === otazky.length ? '🏆' : ok ? '👍' : '💪'}</span>
      <b>${ok} / ${otazky.length} správně</b><p>${ok === otazky.length ? (nove ? 'Video je naučené! +15 XP' : 'Pořád to umíš!') : 'Přečti si ještě „Zapamatuj si“ a zkus to znovu.'}</p>
      <div class="tv-akce"><button class="tv-pil" data-k="znovu">↻ Znovu</button><button class="tv-pil hlavni" data-k="dalsi">▶ Další video</button></div></div>`;
    if (nove) { konfety(el.querySelector('span'), 70); Z.znelka.hotovo(); const n = DATA.videa.filter((y) => s.v[y.id]?.hotovo).length; if ([5, 10, 15, 20, DATA.videa.length].includes(n)) setTimeout(() => notifikace('🏅', `<b>MuzikálTV</b>: máš naučených <b>${n}</b> videí!`), 900); }
    el.querySelector('[data-k="znovu"]').addEventListener('click', () => kviz(v, kolo + 1));
    el.querySelector('[data-k="dalsi"]').addEventListener('click', () => {
      const dalsi = DATA.videa.find((y) => !s.v[y.id]?.hotovo && y.id !== v.id && y.tid === v.tid) || DATA.videa.find((y) => !s.v[y.id]?.hotovo && y.id !== v.id) || DATA.videa.find((y) => y.id !== v.id);
      video(dalsi.id);
    });
  };
  kresli();
}

// ---------------------------------------------------------------------------------------------
// Podcast Za oponou: epizoda = několik mp3 částí (ConfigMapy ≤ 1 MiB) hraných za sebou jedním <audio>.
// Kahoot se odemkne po poslechu 80 %. Na konci hodnocení (bavilo / chce další díl) – kvůli tomu je to celé test.
const KAHOOT_BARVY = [['#e21b3c', '▲'], ['#1368ce', '◆'], ['#d89e00', '●'], ['#26890c', '■']];
let audio = null, hraje = null, hlidac = null;
function zastavPodcast() { clearInterval(hlidac); if (audio) { audio.pause(); audio.removeAttribute('src'); audio.load(); } hraje = null; }
const stavPod = (id) => { const p = stavTV().podcast; return (p[id] = p[id] || {}); };
const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
function kartaPodcastu(e) {
  const sp = stavTV().podcast[e.id] || {}, celkem = e.delky.reduce((a, b) => a + b, 0);
  return `<button class="tv-pod-karta" data-podcast="${e.id}"><span class="tv-pod-cover"><b>ZA<br>OPONOU</b><i>🎙️</i></span>
    <span class="tv-pod-info"><b>${X.esc(e.nazev)}</b><small>${X.esc(e.popis)}</small>
    <small>⏱ ${Math.round(celkem / 60)} min${sp.poslech ? ` · poslechnuto ${sp.poslech} %` : ''}${sp.kahoot ? ` · Kahoot ${sp.kahoot} b.` : ' · ⚡ Kahoot na konci'}</small>
    <span class="tv-pruh"><i style="width:${sp.poslech || 0}%"></i></span></span></button>`;
}
function podcast(id) {
  const e = DATA.podcasty.find((x) => x.id === id); if (!e) return domovTV();
  zastavPodcast();
  const sp = stavPod(id), delky = e.delky, celkem = delky.reduce((a, b) => a + b, 0), zac = delky.map((_, i) => delky.slice(0, i).reduce((a, b) => a + b, 0));
  let cast = 0, rychlost = 1;
  X.h(`<div class="tv tv-stranka">
    <div class="tv-lista"><button class="zpet" data-p="zpet">←</button><span class="tv-logo"><i>▶</i>MuzikálTV</span></div>
    <div class="tv-pod">
      <div class="tv-pod-velky"><span class="tv-pod-cover velky"><b>ZA<br>OPONOU</b><i>🎙️</i></span><div class="tv-vlny" id="tv-vlny">${Array.from({ length: 28 }, (_, i) => `<i style="animation-delay:${(i * 37) % 900}ms"></i>`).join('')}</div></div>
      <h1 class="tv-titulek">${X.esc(e.nazev)}</h1><p class="tv-pod-popis">${X.esc(e.popis)}</p>
      <div class="tv-pod-cas"><span id="tv-ted">0:00</span><div class="tv-pod-lista" id="tv-lista"><i id="tv-hotovo"></i></div><span>${mmss(celkem)}</span></div>
      <div class="tv-pod-ovl"><button data-p="-15">↺ 15</button><button class="hlavni" data-p="play" id="tv-pp">▶</button><button data-p="15">15 ↻</button><button data-p="rychlost" id="tv-rych">1×</button></div>
      <div class="tv-pod-kahoot" id="tv-kahoot"></div>
      <p class="mala tv-pod-zdroj">Hlasy vygenerovala AI (${X.esc(e.zdroj || '')}). Fakta jsou z lekcí v aplikaci.</p>
    </div></div>`);
  audio = audio || new Audio();
  audio.preload = 'auto';
  const pp = document.getElementById('tv-pp'), vlny = document.getElementById('tv-vlny');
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
    if (pct > (sp.poslech || 0)) { sp.poslech = pct; if (pct % 5 === 0) X.uloz(); }
    if (sp.poslech >= 80) kahootTlacitko();
  };
  const skoc = (sek) => { sek = Math.max(0, Math.min(celkem - 1, sek)); let i = zac.length - 1; while (i > 0 && zac[i] > sek) i--; const hrat = !audio.paused; if (i !== cast) nastavCast(i, sek - zac[i], hrat); else audio.currentTime = sek - zac[i]; };
  audio.ontimeupdate = kresliCas;
  audio.onplay = () => { pp.textContent = '❚❚'; vlny.classList.add('hraje'); hraje = id; };
  audio.onpause = () => { pp.textContent = '▶'; vlny.classList.remove('hraje'); X.uloz(); };
  audio.onended = () => { if (cast + 1 < e.casti.length) nastavCast(cast + 1, 0, true); else { sp.poslech = 100; sp.dohrano = sp.dohrano || X.J.dnes(); X.uloz(); kresliCas(); kahootTlacitko(true); } };
  const zpet = sp.misto && sp.misto < celkem - 10 ? sp.misto : 0;
  let i0 = zac.length - 1; while (i0 > 0 && zac[i0] > zpet) i0--;
  nastavCast(i0, zpet - zac[i0]);
  hlidac = setInterval(() => { if (hraje === id) sp.misto = Math.floor(pozice()); }, 3000);
  X.na('[data-p]', (ev) => {
    const a = ev.currentTarget.dataset.p;
    if (a === 'zpet') { sp.misto = Math.floor(pozice()); X.uloz(); domovTV(); }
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
    ${ids.map((k) => { const x = p[k], e = DATA?.podcasty?.find((y) => y.id === k); return `<tr><td>${esc(e?.nazev || k)}</td><td>${x.poslech} %</td><td>${x.kahoot ? `${x.kahootSpravne} správně · ${x.kahoot} b.` : '–'}</td><td>${H[x.hodnoceni] || '–'}</td><td>${x.dalsi === 1 ? '👍 chce' : x.dalsi === 0 ? '👎 nechce' : '–'}</td></tr>`; }).join('')}</table></section>`;
}
