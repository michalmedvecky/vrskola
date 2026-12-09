// Zákulisí: Dějiny a kultura jako sociální síť. Stories skladatelů (ťukání vpřed/vzad, anketa = kvíz),
// nekonečný feed příspěvků (kvíz v komentářích, fakta, karusel s lekcí), dvojklik = srdíčko = uloženo k opakování.
// Odpovědi se zapisují do stejných dovedností jako trénink (témata skladatele a kultura), takže roste porozumění,
// připravenost i řada dní. Účty i komentující jsou vymyšlení. Portréty skladatelů jsou volná díla z Wikimedia Commons
// (portrety/seznam.json uvádí autory), kdo portrét nemá, má iniciály. Hudební ukázky (ukazky.js) hrají v postech,
// ve stories jako hudba na pozadí, v Reels a v kvízu Poznej skladbu.
import { foto, motivPro } from './obrazky.js';
import * as U from './ukazky.js';
import * as Z from './zvuk.js';
let X = null;                 // kontext z hra.js
const TEMATA = ['skladatele', 'kultura'];
const EPOCHA = {
  baroko: { e: '🎻', g: ['#b45309', '#7c2d12'] }, klasicismus: { e: '🎹', g: ['#0369a1', '#312e81'] },
  romantismus: { e: '🌹', g: ['#be123c', '#581c87'] }, '20. století': { e: '🎷', g: ['#0f766e', '#1e3a8a'] },
};
const UCTY = {
  skladatele: { jmeno: 'hudebni.dejiny', av: '🎼', g: ['#4338ca', '#db2777'] },
  divadlo: { jmeno: 'divadelni.zakulisi', av: '🎭', g: ['#991b1b', '#f59e0b'] },
  nastroje: { jmeno: 'orchestr.zevnitr', av: '🎻', g: ['#0e7490', '#16a34a'] },
  prehled: { jmeno: 'kultura.v.kostce', av: '📚', g: ['#7c3aed', '#0891b2'] },
  lekce: { jmeno: 'zakulisi.skola', av: '🎓', g: ['#c2410c', '#be185d'] },
};
// kamarádi v komentářích, LIVE a notifikacích (jména zadal uživatel)
export const KAMARADI = ['Adam.Stranavsky', 'Mareček Ž', 'Olík', 'Otakar', 'Kája Zárybnická', 'Barborka', 'Gngn', 'Esterka'];
const HLASKY = ['Kdo ví? 🤔', 'Tohle mi minule nešlo 😅', 'Dáte to bez googlení?', 'Na přijímačkách tohle prý bylo!', 'Hádám… 👀', 'Hmm, tohle znám, ne? 🎶', 'Tohle dám levou zadní 😎', 'Tomáši, tohle je pro tebe 👆'];
const KOMENTUJICI = KAMARADI.map((k, i) => [k, HLASKY[i % HLASKY.length]]);
const nahodny = (a) => a[Math.floor(Math.random() * a.length)];
const zamichej = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const iniciala = (j) => j.split(' ').filter((s) => /^[A-ZÁČĎÉĚÍŇÓŘŠŤÚŮÝŽ]/.test(s)).map((s) => s[0]).slice(-2).join('');
const prijmeni = (j) => j.split(' ').pop();
const grad = (g) => `background:linear-gradient(135deg,${g[0]},${g[1]})`;

function stavZ() {
  const st = X.st();
  st.zakulisi = st.zakulisi || { ulozene: {}, stories: {} };
  st.zakulisi.ulozene = st.zakulisi.ulozene || {}; st.zakulisi.stories = st.zakulisi.stories || {};
  return st.zakulisi;
}
const skladatele = () => X.data().dejiny.skladatele;
const skladatel = (id) => skladatele().find((s) => s.id === id);

// Ukázky a portréty se načtou jednou při prvním otevření Zákulisí.
let UKAZKY = [], PORTRETY = {}, FOTKY = [], nacteno = null;
function nactiMedia() {
  if (!nacteno) {
    const js = (f) => fetch(f, { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
    nacteno = Promise.all([js('data/ukazky.json'), js('portrety/seznam.json'), js('fotky/seznam.json')]).then(([u, p, f]) => {
      UKAZKY = (u?.ukazky || []).filter((x) => skladatel(x.skladatel));
      PORTRETY = p?.portrety || {};
      FOTKY = Object.entries(f?.fotky || {}).map(([id, x]) => ({ id, ...x, re: new RegExp(x.hesla, 'i') }));
    });
  }
  return nacteno;
}
const ukazkaSkladatele = (id) => UKAZKY.filter((u) => u.skladatel === id);
const portret = (s) => (s && PORTRETY[s.id] ? 'portrety/' + PORTRETY[s.id].soubor : null);
// Insta filtry (CSS) – vybírají se podle semínka, aby příspěvek vypadal pořád stejně
const FILTRY = ['clarendon', 'juno', 'lark', 'gingham', 'valencia', 'ludwig', 'mono', 'aden'];
const hash = (t) => { let x = 2166136261; for (const c of String(t)) { x ^= c.charCodeAt(0); x = Math.imul(x, 16777619); } return x >>> 0; };
const filtrPro = (seed) => FILTRY[hash(seed) % FILTRY.length];
// fotka k pojmu (nástroj, divadlo…) podle hesel v textu
const fotkaPro = (text) => FOTKY.find((f) => f.re.test(text || '')) || null;
const kredit = (m) => (m ? `<span class="zk-kredit">📷 ${X.esc(m.autor || 'neznámý autor')} · ${X.esc(m.licence || '')}</span>` : '');
function fotoPojmu(f, seed, prekryv) {
  const fl = filtrPro(seed);
  return `<div class="zk-obr foto portret f-${fl}"><img src="fotky/${f.soubor}" alt="" loading="lazy"><i class="zk-vrstva"></i><span class="zk-filtr">${fl}</span>${kredit(f)}<div class="zk-prekryv">${prekryv}</div><span class="zk-srdicko">♥</span></div>`;
}
function av(s, trida = '') {
  const ep = EPOCHA[s.epocha] || EPOCHA.romantismus, src = portret(s);
  return src ? `<span class="zk-av ${trida} ma-foto f-${filtrPro(s.id + 'av')}" style="${grad(ep.g)}"><img src="${src}" alt="" loading="lazy"></span>` : `<span class="zk-av ${trida}" style="${grad(ep.g)}">${iniciala(s.jmeno)}</span>`;
}
// fotka do příspěvku: portrét s filtrem, nebo kreslená fotka s motivem
function portretFoto(s, seed, prekryv, { rozmazat = false } = {}) {
  const src = portret(s);
  if (!src) return obrFoto(motivPro({ epocha: s?.epocha, text: s ? s.dila.join(' ') : '' }), seed, prekryv);
  const f = filtrPro(seed);
  return `<div class="zk-obr foto portret f-${f} ${rozmazat ? 'rozmazany' : ''}"><img src="${src}" alt="${X.esc(s.jmeno)}" loading="lazy"><i class="zk-vrstva"></i><span class="zk-filtr">${f}</span>${kredit(PORTRETY[s.id])}<div class="zk-prekryv">${prekryv}</div><span class="zk-srdicko">♥</span></div>`;
}

// ---------------------------------------------------------------------------------------------
let mediaHotova = false;
export function zakulisi(ctx) {
  X = ctx;
  X.setAktivni('skladatele');
  if (!mediaHotova) {
    X.h('<div class="zk"><p class="zk-nacitam">Načítám Zákulisí…</p></div>');
    nactiMedia().then(() => { mediaHotova = true; zakulisi(ctx); });
    return;
  }
  const z = stavZ(), dnes = X.J.dnes();
  const poradi = [...skladatele()].sort((a, b) => (z.stories[a.id] === dnes) - (z.stories[b.id] === dnes) || (b.povinny ? 1 : 0) - (a.povinny ? 1 : 0));
  const pocty = profil();
  X.h(`<div class="zk">
    <div class="zk-lista"><button class="zpet" data-zk="domu">←</button><span class="zk-logo">Zákulisí</span>
      <button class="zk-ikona" data-zk="ulozene" title="Uložené">♡<small>${Object.keys(z.ulozene).length}</small></button></div>
    <div class="zk-profil">${profilAvatar()}
      <div><b>tomas.na.jevisti</b><small>${pocty.odpovedi} odpovědí · ${pocty.uspesnost} % správně · 🎧 ${Object.keys(z.poslechy || {}).length}/${UKAZKY.length} skladeb · dějiny a kultura ${pocty.p} %</small>${levelPruh()}</div></div>
    <div class="zk-cipy"><button class="zk-live" data-zk="live"><span>⚡ Zákulisí LIVE</span><small>10 otázek na čas proti kamarádům</small></button>
      <button class="zk-live reels" data-zk="reels"><span>🎬 Reels</span><small>poslechni a hádej, kdo to složil</small></button></div>
    <div class="zk-stories">${poradi.map((s) => {
      const ep = EPOCHA[s.epocha] || EPOCHA.romantismus, videl = z.stories[s.id] === dnes;
      return `<button class="zk-story ${videl ? 'videno' : ''}" data-story="${s.id}"><span class="zk-krouzek">${av(s)}${ukazkaSkladatele(s.id).length ? '<em class="zk-nota">♫</em>' : ''}</span><small>${prijmeni(s.jmeno)}</small></button>`;
    }).join('')}</div>
    <div id="zk-feed"></div>
    <div id="zk-konec" class="zk-nacitam">Načítám další příspěvky…</div>
  </div>`);
  X.na('[data-zk="domu"]', () => { X.setAktivni(null); X.uloz(); X.domu(); });
  X.na('[data-zk="ulozene"]', ulozene);
  X.na('[data-zk="live"]', live);
  X.na('[data-zk="reels"]', () => reels());
  X.na('[data-story]', (e) => story(poradi.findIndex((s) => s.id === e.currentTarget.dataset.story), poradi));
  const feedEl = document.getElementById('zk-feed');
  // první příspěvek: nepřečtená lekce jako karusel
  for (const tid of TEMATA) if (!X.st().temata[tid]?.lekce) { feedEl.append(postKarusel(tid)); break; }
  if (UKAZKY.length) feedEl.append(postUkazka(vyberUkazku()));
  pridejPrispevky(feedEl, 5);
  zapojAutoHudbu(feedEl);
  const konec = document.getElementById('zk-konec');
  const io = new IntersectionObserver((e) => { if (e[0].isIntersecting && document.body.contains(feedEl)) pridejPrispevky(feedEl, 4); else if (!document.body.contains(feedEl)) io.disconnect(); }, { rootMargin: '600px' });
  if (!z.uvitano && UKAZKY.length) { z.uvitano = 1; setTimeout(() => notifikace('🎧', '<b>hudba.na.usi</b> přidal do Zákulisí hudbu! Pusť si ▶ a zkus 🎬 Reels'), 1200); }
  io.observe(konec);
}

function profil() {
  const st = X.st(); let uloh = 0, ok = 0;
  for (const tid of TEMATA) { const ts = st.temata[tid]; if (ts) { uloh += ts.uloh || 0; ok += ts.spravne || 0; } }
  return { odpovedi: uloh, uspesnost: uloh ? Math.round(100 * ok / uloh) : 0, p: X.J.pripravenostOddilu(st, X.kurz(), 'dejiny') };
}

// ---------------------------------------------------------------------------------------------
// Feed
let pocitadlo = 0;
function pridejPrispevky(el, n) {
  for (let i = 0; i < n; i++) {
    pocitadlo++;
    const r = Math.random();
    const hudba = UKAZKY.length > 0;
    const post = pocitadlo % 7 === 0 ? postKarusel(nahodny(TEMATA)) : r < 0.16 ? postFakt() : hudba && r < 0.36 ? postUkazka(vyberUkazku()) : hudba && r < 0.52 ? postPoznej() : postKviz();
    if (post) el.append(post);
  }
}
function prvek(html) { const d = document.createElement('div'); d.innerHTML = html.trim(); return d.firstChild; }
function hlavickaPostu(u) { return `<header class="zk-ph"><span class="zk-av" style="${grad(u.g)}">${u.av}</span><b>${u.jmeno}</b><span class="zk-tecky">⋯</span></header>`; }
function akcePostu(ulozeno, id = '') { return `<div class="zk-akce"><button class="zk-srdce ${ulozeno ? 'ano' : ''}" title="Uložit k opakování">${ulozeno ? '♥' : '♡'}</button><button class="zk-kom" title="Komentáře">💬</button><button title="Sdílet" class="zk-sdilej">➤</button><span></span><button class="zk-zalozka ${ulozeno ? 'ano' : ''}" title="Uložit">${ulozeno ? '🔖' : '🏷️'}</button></div><div class="zk-lajky" data-n="${lajky(id)}">To se líbí <b>${(lajky(id) + (ulozeno ? 1 : 0)).toLocaleString('cs-CZ')}</b> lidem</div>`; }
const lajky = (id) => 40 + (hash(id) % 2400);
function obrFoto(motiv, seed, prekryv) {
  return `<div class="zk-obr foto">${foto(motiv, seed)}<div class="zk-prekryv">${prekryv}</div><span class="zk-srdicko">♥</span></div>`;
}
function velikost(text) { const d = text.length; return d < 18 ? 'xl' : d < 40 ? 'l' : d < 80 ? 'm' : 's'; }
// srdíčko, dvojklik, uložení
function zapojLajk(el, data) {
  const z = stavZ();
  const nastav = (ano) => {
    if (ano) z.ulozene[data.id] = { ...data, kdy: X.J.dnes() }; else delete z.ulozene[data.id];
    el.querySelectorAll('.zk-srdce').forEach((b) => { b.classList.toggle('ano', ano); b.textContent = ano ? '♥' : '♡'; });
    el.querySelectorAll('.zk-zalozka').forEach((b) => { b.classList.toggle('ano', ano); b.textContent = ano ? '🔖' : '🏷️'; });
    const lj = el.querySelector('.zk-lajky'); if (lj) { lj.querySelector('b').textContent = (Number(lj.dataset.n) + (ano ? 1 : 0)).toLocaleString('cs-CZ'); lj.classList.remove('bump'); void lj.offsetWidth; lj.classList.add('bump'); }
    X.uloz();
    const ik = document.querySelector('[data-zk="ulozene"] small'); if (ik) ik.textContent = Object.keys(z.ulozene).length;
  };
  el.querySelector('.zk-srdce').addEventListener('click', (e) => { const ano = !z.ulozene[data.id]; nastav(ano); if (ano) srdicka(e.currentTarget, 5); });
  el.querySelector('.zk-zalozka').addEventListener('click', () => nastav(!z.ulozene[data.id]));
  el.querySelector('.zk-sdilej').addEventListener('click', () => X.bublina('Sdílení je jen na oko 😉'));
  let posledni = 0;
  el.querySelector('.zk-obr, .zk-karusel')?.addEventListener('pointerup', (e) => {
    const t = performance.now();
    if (t - posledni < 320) {
      nastav(true);
      const s = el.querySelector('.zk-srdicko'); if (s) { s.classList.remove('bum'); void s.offsetWidth; s.classList.add('bum'); }
      srdicka(e.currentTarget, 9, e.clientX, e.clientY);
      e.preventDefault();
    }
    posledni = t;
  });
}

// Kvíz v komentářích: úloha z tréninku (skladatelé nebo kultura) v kabátě příspěvku.
function vyberTema() {
  const st = X.st(), k = X.kurz();
  const p = TEMATA.map((tid) => X.J.porozumeni(st, k.tema(tid)));
  return Math.random() < (100 - p[0] + 5) / (200 - p[0] - p[1] + 10) ? 'skladatele' : 'kultura';
}
const nedavne = new Set();
function postKviz() {
  const tid = vyberTema(), t = X.kurz().tema(tid), st = X.st();
  const di = X.J.vyberDovednost(st, t), dov = t.dovednosti[di];
  const u = X.vytvorUlohu(t, dov, X.data(), nedavne);
  if (u.typ !== 'volba' || u.moznosti.length > 4) return null;
  nedavne.add(u.klic); if (nedavne.size > 40) nedavne.delete(nedavne.values().next().value);
  const ucet = UCTY[tid === 'skladatele' ? 'skladatele' : (dov.stitek || 'prehled')] || UCTY.prehled;
  const otazka = X.cisty(u.zadani);
  const tucne = /<b>(.*?)<\/b>/.exec(u.zadani)?.[1], kurziva = /<i>(.*?)<\/i>/.exec(u.zadani)?.[1];
  const hlavni = X.cisty(kurziva || tucne || otazka);
  const spravna = X.cisty(u.moznosti[u.spravne]);
  const skl = tid === 'skladatele' ? skladatele().find((x) => otazka.includes(x.jmeno) || spravna === x.jmeno || x.dila.includes(spravna) || x.dila.some((d) => otazka.includes(d))) : null;
  const motiv = motivPro({ tid, stitek: dov.stitek, epocha: skl?.epocha, text: otazka + ' ' + spravna });
  const kdo = nahodny(KAMARADI), uvod = nahodny(HLASKY);
  const id = 'q' + u.klic, ulozeno = !!stavZ().ulozene[id];
  const tagy = tid === 'skladatele' ? '#dejinyhudby #prijimacky #skladatele' : `#kultura #${dov.stitek || 'prehled'} #prijimacky`;
  const el = prvek(`<article class="zk-post">${hlavickaPostu(ucet)}
    ${(() => { // fotka jen podle otázky, ne podle odpovědi (aby neprozradila řešení)
      const pr = `<p class="zk-nalepka ${velikost(hlavni)}">${X.esc(hlavni)}</p><button class="zk-hraj">⚡ KVÍZ · ${CAS_KVIZU} s<small>ťukni a hraj</small></button>`;
      const sOt = skladatele().find((x) => otazka.includes(x.jmeno) || otazka.includes(prijmeni(x.jmeno)));
      if (sOt && portret(sOt) && !u.moznosti.some((m) => X.cisty(m).includes(prijmeni(sOt.jmeno)))) return portretFoto(sOt, u.klic, pr);
      const fo = fotkaPro(otazka); if (fo && !u.moznosti.some((m) => fo.re.test(X.cisty(m)))) return fotoPojmu(fo, u.klic, pr);
      return obrFoto(motiv, u.klic, pr);
    })()}
    ${akcePostu(ulozeno, id)}
    <div class="zk-popis"><b>${ucet.jmeno}</b> ${X.esc(otazka)} <span class="zk-tag">${tagy}</span></div>
    <div class="zk-komentare"><p><b>${kdo}</b> ${uvod}</p><div class="zk-kahoot-misto"></div><div class="zk-reakce"></div></div></article>`);
  const spust = () => {
    if (el.dataset.hraje) return; el.dataset.hraje = 1;
    el.querySelector('.zk-hraj').remove();
    kahoot(el.querySelector('.zk-kahoot-misto'), u, otazka, (vys) => {
      const vysv = (u.kroky || []).map(X.cisty).join(' ');
      el.querySelector('.zk-reakce').innerHTML = `${vys.j != null ? `<p><b>tomas.na.jevisti</b> ${X.esc(X.cisty(u.moznosti[vys.j]))}</p>` : ''}
        <p class="zk-odpoved-uctu"><b>${ucet.jmeno}</b> ${vys.ok ? nahodny(['✅ Přesně tak!', '✅ Bravo!', '✅ Jasně!']) : `${vys.j == null ? '⏰ Čas vypršel.' : '❌ Kdepak.'} Správně je <b>${X.esc(X.cisty(u.moznosti[u.spravne]))}</b>.`} ${X.esc(vysv)}</p>
        ${vys.ok ? '' : '<p class="mala">♡ Ťukni na srdíčko a příspěvek se ti uloží k opakování.</p>'}`;
    });
  };
  el.querySelector('.zk-hraj').addEventListener('click', (e) => { e.stopPropagation(); spust(); });
  zapojLajk(el, { id, typ: 'kviz', ucet: ucet.jmeno, av: ucet.av, g: ucet.g, emoji: ucet.av, motiv, seed: u.klic, hlavni, text: otazka, odpoved: X.cisty(u.moznosti[u.spravne]), vysv: (u.kroky || []).map(X.cisty).join(' ') });
  return el;
}

// ---------- Kahoot: 4 barevné dlaždice se symboly, odpočet, body podle rychlosti, série ----------
const CAS_KVIZU = 20;
const DLAZDICE = [['#e21b3c', '▲'], ['#1368ce', '◆'], ['#d89e00', '●'], ['#26890c', '■']];
function body(zbyva, cas, serie) { return Math.round(1000 * (0.5 + 0.5 * zbyva / cas)) + Math.min(5, Math.max(0, serie - 1)) * 100; }
// vykreslí otázku s dlaždicemi do el, po odpovědi zapíše výsledek a zavolá hotovo({ ok, j, body })
function kahoot(el, u, otazka, hotovo, { cas = CAS_KVIZU, zapis = true } = {}) {
  const z = stavZ();
  el.innerHTML = `<div class="kh"><div class="kh-otazka">${X.esc(otazka)}</div>
    <div class="kh-cas"><i></i><b>${cas}</b></div>
    <div class="kh-mrizka n${u.moznosti.length}">${u.moznosti.map((m, j) => `<button class="kh-d" data-j="${j}" style="background:${DLAZDICE[j][0]}"><span>${DLAZDICE[j][1]}</span>${m}</button>`).join('')}</div>
    <div class="kh-vysledek"></div></div>`;
  const t0 = performance.now(), pruh = el.querySelector('.kh-cas i'), cislo = el.querySelector('.kh-cas b');
  pruh.style.animationDuration = cas + 's';
  let konec = false;
  const tik = setInterval(() => {
    const zb = Math.max(0, cas - (performance.now() - t0) / 1000);
    cislo.textContent = Math.ceil(zb);
    if (zb <= 0 || !document.body.contains(el)) vyhodnot(null);
  }, 200);
  function vyhodnot(j) {
    if (konec) return; konec = true; clearInterval(tik);
    pruh.style.animationPlayState = 'paused';
    const zb = Math.max(0, cas - (performance.now() - t0) / 1000), ok = j === u.spravne;
    z.serie = ok ? (z.serie || 0) + 1 : 0;
    const b = ok ? body(zb, cas, z.serie) : 0;
    el.querySelectorAll('.kh-d').forEach((d, k) => { d.disabled = true; d.classList.add(k === u.spravne ? 'spravne' : 'spatne'); if (k === j) d.classList.add('vybrana'); });
    el.querySelector('.kh-vysledek').innerHTML = `<div class="kh-pruh ${ok ? 'ok' : 'ne'}">${ok ? `✔ Správně! <b>+${b}</b> bodů${z.serie > 1 ? ` · 🎵 ${z.serie} v řadě` : ''}` : j == null ? '⏰ Čas vypršel' : '✘ Vedle'}</div>`;
    if (zapis && document.body.contains(el)) {
      X.zapisVysledek(u, ok ? 'ok' : 'spatne', { odpoved: j == null ? 'bez odpovědi' : X.cisty(u.moznosti[j]), spravne: X.cisty(u.moznosti[u.spravne]) });
      X.J.pridejCas(X.st(), u.tid, Math.min(60000, performance.now() - t0));
      X.J.pridejXP(X.st(), ok ? 10 : 0);
      X.uloz();
    }
    const vybrana = j == null ? el : el.querySelector(`.kh-d[data-j="${j}"]`);
    if (ok) { pridejBody(b, vybrana); konfety(vybrana, z.serie >= 3 ? 70 : 40); Z.znelka.dobre(); odmenaZaSerii(z.serie); } else if (zapis || j != null) Z.znelka.spatne();
    hotovo({ ok, j, body: b, zbyva: zb });
  }
  el.querySelectorAll('.kh-d').forEach((d) => d.addEventListener('click', () => vyhodnot(Number(d.dataset.j))));
}

// Fakt o skladateli (bez kvízu): iniciály, epocha, díla v popisku.
function postFakt() {
  const s = nahodny(skladatele().filter((x) => x.povinny || Math.random() < 0.5)), ep = EPOCHA[s.epocha] || EPOCHA.romantismus;
  const fakt = nahodny(s.fakta), id = 'f' + s.id + fakt, motiv = motivPro({ epocha: s.epocha, text: fakt + ' ' + s.dila.join(' ') });
  const ulozeno = !!stavZ().ulozene[id];
  const el = prvek(`<article class="zk-post">${hlavickaPostu(UCTY.skladatele)}
    ${portret(s) ? portretFoto(s, id, `<p class="zk-nalepka m dole">${X.esc(s.jmeno)}</p><span class="zk-stitek">${s.roky} · ${ep.e} ${s.epocha}</span>`) : obrFoto(motiv, id, `<span class="zk-av obri" style="${grad(ep.g)}">${iniciala(s.jmeno)}</span><p class="zk-nalepka m">${X.esc(s.jmeno)}</p><span class="zk-stitek">${s.roky} · ${ep.e} ${s.epocha}</span>`)}
    ${akcePostu(ulozeno, id)}
    <div class="zk-popis"><b>hudebni.dejiny</b> Věděli jste? ${X.esc(s.jmeno)} – ${X.esc(fakt)}. 🎶 Nejznámější díla: ${s.dila.slice(0, 4).map(X.esc).join(', ')}. <span class="zk-tag">#${s.epocha.replace(/\W/g, '')} #${prijmeni(s.jmeno).toLowerCase()} #vedelijste</span></div>
  </article>`);
  zapojLajk(el, { id, typ: 'fakt', ucet: 'hudebni.dejiny', av: iniciala(s.jmeno), g: ep.g, emoji: ep.e, motiv, seed: id, hlavni: s.jmeno, text: `${s.jmeno} (${s.roky}) – ${fakt}`, odpoved: s.dila.slice(0, 4).join(', '), vysv: '' });
  return el;
}

// Karusel jako na Instagramu: lekce se rozseká na krátké karty (jedna karta = jeden skladatel / pojem / divadlo),
// skladatel má fotku přes celou kartu, díla jako štítky a tlačítko s ukázkou; na konci rychlý kvíz. Dojetí na konec = lekce přečtená.
const textBez = (h) => h.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
function rozsekej(html) {
  // dělí se u <br>, jinak před tučným heslem, které začíná nový úsek (předchází tečka, čárka, dvojtečka…), ne uprostřed věty
  let kusy;
  if (html.includes('<br>')) kusy = html.split(/<br\s*\/?>/);
  else { // bez lookbehind (starší Safari)
    kusy = ['']; const casti = html.split(/(?=<b>)/);
    for (const c of casti) { const pred = kusy[kusy.length - 1]; if (!pred.trim() || /[.:,;)]\s*$/.test(pred)) kusy.push(c); else kusy[kusy.length - 1] += c; }
  }
  const out = [];
  for (const k of kusy.map((x) => x.trim()).filter(Boolean)) {
    if (!k.startsWith('<b>') && out.length) out[out.length - 1].zbytek += ' ' + k;
    else if (!k.startsWith('<b>')) out.push({ klic: '', zbytek: k, uvod: true });
    else {
      const m = /^<b>(.*?)<\/b>\s*(.*)$/s.exec(k);
      out.push(m ? { klic: textBez(m[1]), zbytek: m[2] } : { klic: '', zbytek: k });
    }
  }
  return out;
}
const najdiSkladatele = (klic) => skladatele().find((x) => { const p = prijmeni(x.jmeno); return klic.includes(p) || klic === x.jmeno; });
const EMOJI_POJMU = [[/opereta/i, '💃'], [/opera/i, '🎭'], [/muzikál/i, '🎤'], [/libreto/i, '📜'], [/předehra|ouvertura/i, '🎼'], [/divadlo|semafor/i, '🏛️'], [/rudolfinum/i, '🎻'], [/jaro|festival/i, '🌸'],
  [/smyčc/i, '🎻'], [/dřev/i, '🪈'], [/žesť/i, '🎺'], [/bicí/i, '🥁'], [/dirigent/i, '🪄'], [/orchestřišt/i, '🕳️'], [/symfonie|symfonická/i, '🎼'], [/koncert/i, '🎹'], [/sonáta/i, '🎹'], [/kvartet/i, '4️⃣'], [/árie/i, '🎙️'], [/kantáta|oratorium/i, '⛪'],
  [/baroko/i, '🎻'], [/klasicismus/i, '🎹'], [/romantismus/i, '🌹'], [/století/i, '🎷']];
const emojiPojmu = (k) => (EMOJI_POJMU.find(([re]) => re.test(k)) || [0, '✨'])[1];
function kartaKarusel(it, i, n, tid) {
  const s = najdiSkladatele(it.klic), src = portret(s), dila = [...it.zbytek.matchAll(/<i>(.*?)<\/i>/g)].map((m) => textBez(m[1]));
  const roky = /\(([^)]*\d{4}[^)]*)\)/.exec(it.zbytek)?.[1];
  let veta = it.zbytek.replace(/^\s*\([^)]*\d{4}[^)]*\)\s*/, '').replace(/^[–:,\s-]+/, '').replace(/[,\s]+$/, '');
  if (s && dila.length) veta = `💡 ${X.esc(nahodny(s.fakta))}`; // u skladatele místo zbytku věty jeden úderný fakt
  const uk = s ? ukazkaSkladatele(s.id)[0] : null;
  const ep = EPOCHA[it.klic.toLowerCase()] || (s ? EPOCHA[s.epocha] : null);
  const zEpochy = !s && ep ? skladatele().filter((x) => it.zbytek.includes(prijmeni(x.jmeno)) || it.zbytek.includes(x.jmeno.split(' ')[0] + ' ' + prijmeni(x.jmeno))) : [];
  const fo = !src ? fotkaPro(it.klic) : null;
  const pozadi = src ? `<div class="zk-karta-foto portret f-${filtrPro(it.klic)}"><img src="${src}" alt="" loading="lazy"><i class="zk-vrstva"></i>${kredit(PORTRETY[s.id])}</div>`
    : fo ? `<div class="zk-karta-foto portret f-${filtrPro(it.klic)}"><img src="fotky/${fo.soubor}" alt="" loading="lazy"><i class="zk-vrstva"></i>${kredit(fo)}</div>`
    : `<div class="zk-karta-foto">${foto(motivPro({ tid, epocha: s?.epocha || (ep ? it.klic.toLowerCase() : undefined), text: it.klic + ' ' + textBez(it.zbytek) }), it.klic + i)}</div>`;
  return `<section class="zk-karta insta ${src || fo ? 'ma-foto' : ''}">${pozadi}<span class="zk-poradi">${i + 1}/${n}</span>
    <div class="zk-karta-obsah">
      ${src || fo ? '' : `<span class="zk-karta-emoji">${s ? (ep?.e || '🎼') : ep ? ep.e : emojiPojmu(it.klic)}</span>`}
      <h3>${X.esc(it.klic)}</h3>${roky ? `<span class="zk-karta-roky">${X.esc(roky)}</span>` : ''}
      ${zEpochy.length ? `<div class="zk-karta-avatary">${zEpochy.map((x) => `${av(x)}`).join('')}</div>` : ''}
      ${dila.length && s ? `<div class="zk-stitky">${dila.slice(0, 5).map((d) => `<span>${X.esc(d)}</span>`).join('')}</div>` : ''}
      ${veta ? `<p class="zk-karta-veta">${veta}</p>` : ''}
      ${uk ? `<button class="zk-karta-hraj" data-uk="${uk.id}">${EQ}<span>▶ ${X.esc(uk.dilo)}</span></button>` : ''}
    </div></section>`;
}
function postKarusel(tid) {
  const t = X.kurz().tema(tid), u = UCTY.lekce, id = 'l' + tid;
  const lekce = nahodny(t.lekce.filter((c) => !(stavZ().karusely || {})[tid + c.nadpis]) .concat(t.lekce).slice(0, t.lekce.length));
  const vse = rozsekej(lekce.text), polozky = vse.filter((x) => x.klic), uvod = vse.find((x) => x.uvod);
  const ulozeno = !!stavZ().ulozene[id];
  // kvíz na konec: ke kterému heslu patří věta?
  const q = nahodny(polozky), jine = zamichej(polozky.filter((x) => x !== q)).slice(0, 2), moz = zamichej([q, ...jine]);
  const qs = najdiSkladatele(q.klic), qd = [...q.zbytek.matchAll(/<i>(.*?)<\/i>/g)].map((m) => textBez(m[1]));
  const napoveda = qs && qd.length >= 2 ? `Kdo složil ${zamichej(qd).slice(0, 2).join(' a ')}?`
    : textBez(q.zbytek).replace(/^\s*\([^)]*\d{4}[^)]*\)\s*/, '').replace(/^[–:,\s-]+/, '').replace(new RegExp(q.klic.split(' ').pop().replace(/[.*+?^${}()|[\]\\]/g, ''), 'gi'), '…').slice(0, 120);
  const n = polozky.length + 2;
  const el = prvek(`<article class="zk-post">${hlavickaPostu(u)}
    <div class="zk-karusel-obal"><button class="zk-sipka l" aria-label="předchozí">‹</button><button class="zk-sipka p" aria-label="další">›</button><div class="zk-karusel">
      <section class="zk-karta insta obalka" style="${grad(['#46178f', '#be185d'])}"><span class="zk-poradi">1/${n}</span><div class="zk-karta-obsah"><span class="zk-karta-emoji">${t.ikona}</span><small>${X.esc(t.nazev)}</small><h3 class="velky">${X.esc(lekce.nadpis)}</h3>${uvod ? `<p>${X.esc(textBez(uvod.zbytek))}</p>` : ''}<p>${polozky.length} karet · na konci kvíz o ⚡ 300 bodů</p><span class="zk-swipe">posuň ➜</span></div></section>
      ${polozky.map((it, i) => kartaKarusel(it, i + 1, n, tid)).join('')}
      <section class="zk-karta insta kviz" style="${grad(['#1368ce', '#46178f'])}"><span class="zk-poradi">${n}/${n}</span><div class="zk-karta-obsah"><span class="zk-karta-emoji">🎯</span><h3>${qs && qd.length >= 2 ? 'Kvíz!' : 'Co je to?'}</h3><p class="zk-karta-veta">${qs && qd.length >= 2 ? X.esc(napoveda) : `„${X.esc(napoveda)}${napoveda.length >= 120 ? '…' : ''}“`}</p>
        <div class="zk-karta-volby">${moz.map((x, k) => `<button data-k="${k}" style="background:${DLAZDICE[k][0]}"><span>${DLAZDICE[k][1]}</span>${X.esc(x.klic)}</button>`).join('')}</div><div class="zk-karta-vysl"></div></div></section>
    </div></div>
    <div class="zk-body">${Array.from({ length: n }, (_, i) => `<i class="${i ? '' : 'a'}"></i>`).join('')}</div>
    ${akcePostu(ulozeno, id)}
    <div class="zk-popis"><b>${u.jmeno}</b> ${t.ikona} ${X.esc(lekce.nadpis)} v ${polozky.length} kartách – posouvej doleva ➡️ a na konci dej kvíz! <span class="zk-tag">#lekce #prijimacky #${tid}</span></div>
  </article>`);
  const kar = el.querySelector('.zk-karusel'), body = [...el.querySelectorAll('.zk-body i')];
  el.querySelector('.zk-sipka.l').addEventListener('click', () => kar.scrollBy({ left: -kar.clientWidth, behavior: 'smooth' }));
  el.querySelector('.zk-sipka.p').addEventListener('click', () => kar.scrollBy({ left: kar.clientWidth, behavior: 'smooth' }));
  let hudba = null;
  el.querySelectorAll('.zk-karta-hraj').forEach((b) => b.addEventListener('click', (e) => {
    e.stopPropagation();
    if (hudba?.hraje() && b.classList.contains('hraje')) { hudba.zastav(); return; }
    el.querySelectorAll('.zk-karta-hraj').forEach((c) => c.classList.remove('hraje'));
    const uk = UKAZKY.find((x) => x.id === b.dataset.uk); b.classList.add('hraje'); poslech(uk);
    hudba = U.hraj(uk, { priKonci: () => b.classList.remove('hraje') });
  }));
  kar.addEventListener('scroll', () => {
    const i = Math.round(kar.scrollLeft / kar.clientWidth);
    body.forEach((b, k) => b.classList.toggle('a', k === i));
    if (i === n - 1) {
      const ts = X.J.tema(X.st(), tid), z = stavZ();
      z.karusely = z.karusely || {}; z.karusely[tid + lekce.nadpis] = X.J.dnes();
      if (!ts.lekce) { ts.lekce = { kdy: X.J.dnes(), spravne: 0, otazek: 0 }; X.bublina('📖 Lekce přečtená'); }
      X.uloz();
    }
  }, { passive: true });
  el.querySelectorAll('.zk-karta-volby button').forEach((b) => b.addEventListener('click', (e) => {
    const box = el.querySelector('.zk-karta-volby'); if (box.dataset.hotovo) return; box.dataset.hotovo = 1;
    const k = Number(b.dataset.k), ok = moz[k] === q;
    box.querySelectorAll('button').forEach((c, j) => { c.disabled = true; c.classList.add(moz[j] === q ? 'spravne' : 'spatne'); });
    el.querySelector('.zk-karta-vysl').innerHTML = `<div class="kh-pruh ${ok ? 'ok' : 'ne'}">${ok ? '✔ Správně! +300 ⚡' : `✘ Je to ${X.esc(q.klic)}`}</div>`;
    const ulohaU = { tid, did: tid === 'skladatele' ? 'fakta' : /divadl/i.test(lekce.nadpis) ? 'divadlo' : /nástroj/i.test(lekce.nadpis) ? 'nastroje' : 'prehled', typ: 'volba', zadani: `Karusel ${lekce.nadpis}: ${napoveda}` };
    X.zapisVysledek(ulohaU, ok ? 'ok' : 'spatne', { odpoved: moz[k].klic, spravne: q.klic });
    if (ok) { pridejBody(300, b); konfety(b, 50); Z.znelka.dobre(); } else Z.znelka.spatne();
    X.uloz(); e.stopPropagation();
  }));
  zapojLajk(el, { id, typ: 'lekce', ucet: u.jmeno, av: u.av, g: u.g, emoji: t.ikona, hlavni: lekce.nadpis, text: polozky.map((x) => x.klic).join(' · '), odpoved: textBez(lekce.text).slice(0, 300), vysv: '', tid });
  return el;
}

// ---------------------------------------------------------------------------------------------
// Stories
function slidyStory(s) {
  const ep = EPOCHA[s.epocha] || EPOCHA.romantismus, jine = zamichej(skladatele().filter((x) => x !== s));
  const fakta = zamichej(s.fakta).slice(0, 2);
  const dilo = nahodny(s.dila), cizi = nahodny(jine.flatMap((x) => x.dila).filter((d) => !s.dila.includes(d)));
  const moznosti = zamichej([dilo, cizi]);
  return [
    { html: `${portret(s) ? '' : `<span class="zk-av obri">${iniciala(s.jmeno)}</span>`}<h2>${X.esc(s.jmeno)}</h2><p>${s.roky}</p><p>${X.esc(s.zeme)}</p><span class="zk-stitek">${ep.e} ${s.epocha}</span>` },
    { html: `<h3>🔥 Top díla</h3><ol>${s.dila.slice(0, 4).map((d) => `<li>${X.esc(d)}</li>`).join('')}</ol>` },
    ...fakta.map((f) => ({ html: `<h3>💡 Věděli jste?</h3><p class="zk-velky">${X.esc(f)}</p>` })),
    { kviz: { otazka: `Které dílo složil ${s.jmeno}?`, moznosti, spravne: moznosti.indexOf(dilo), dilo } },
  ];
}
const DELKA_SNIMKU = 5200;
function story(start, poradi) {
  const z = stavZ();
  let iS = start, slidy = slidyStory(poradi[iS]), i = 0, casovac = null, zbyva = 0, spusteno = 0;
  const ov = document.createElement('div'); ov.className = 'zk-story-ov';
  document.body.append(ov);
  const zastavCas = () => { clearTimeout(casovac); casovac = null; };
  const zavri = () => { zastavCas(); Z.pokracuj(); hudbaStory?.zastav(); ov.remove(); document.removeEventListener('keydown', klav); zakulisi(X); };
  const dalsiSkladatel = () => { iS++; if (iS >= poradi.length) return zavri(); slidy = slidyStory(poradi[iS]); i = 0; kresli(); };
  const dal = () => { if (i < slidy.length - 1) { i++; kresli(); } else dalsiSkladatel(); };
  const zpet = () => { if (i > 0) { i--; kresli(); } else if (iS > start) { iS--; slidy = slidyStory(poradi[iS]); i = 0; kresli(); } };
  const klav = (e) => { if (e.key === 'ArrowRight') dal(); else if (e.key === 'ArrowLeft') zpet(); else if (e.key === 'Escape') zavri(); };
  document.addEventListener('keydown', klav);
  const odpocet = (ms) => { zbyva = ms; spusteno = performance.now(); casovac = setTimeout(dal, ms); };
  // podržení = pauza (jako na Instagramu): odpočet stojí, proužek se zastaví, puštěním pokračuje
  const pauza = () => { if (!casovac) return; zastavCas(); zbyva -= performance.now() - spusteno; ov.classList.add('pauza'); Z.pozastav(); };
  const pokracuj = () => { if (!ov.classList.contains('pauza')) return; ov.classList.remove('pauza'); Z.pokracuj(); if (!slidy[i].kviz) odpocet(Math.max(300, zbyva)); };
  let hudbaStory = null, hudbaPro = null;
  function kresli() {
    zastavCas(); ov.classList.remove('pauza'); Z.pokracuj();
    const s = poradi[iS], ep = EPOCHA[s.epocha] || EPOCHA.romantismus, sl = slidy[i];
    // hudba na pozadí jako na Instagramu: ukázka skladatele hraje přes všechny jeho snímky
    if (hudbaPro !== s.id) {
      hudbaPro = s.id; hudbaStory?.zastav(); hudbaStory = null;
      const uk = ukazkaSkladatele(s.id);
      if (uk.length) { const u = nahodny(uk); hudbaStory = U.hraj(u); hudbaStory.u = u; poslech(u); }
    }
    z.stories[s.id] = X.J.dnes();
    const motiv = motivPro({ epocha: s.epocha, text: i === 1 ? s.dila.join(' ') : '' });
    ov.innerHTML = `<div class="zk-story-ram" style="${grad(ep.g)}">
      <div class="zk-story-foto">${portret(s) && i % 2 === 0 ? `<div class="zk-story-portret f-${filtrPro(s.id + i)}"><img src="${portret(s)}" alt=""><i class="zk-vrstva"></i></div>` : foto(i % 2 ? 'noty' : motiv, s.id + i)}</div>
      <div class="zk-pruhy">${slidy.map((_, k) => `<i class="${k < i ? 'plny' : k === i && !sl.kviz ? 'bezi' : k === i ? 'plny' : ''}"></i>`).join('')}</div>
      <div class="zk-story-hlava">${av(s)}<b>${prijmeni(s.jmeno).toLowerCase()}.story</b><small>${hudbaStory ? `<span class="zk-hudba-mini">♫ ${X.esc(hudbaStory.u.dilo)}</span>` : ep.e}</small><span class="zk-pauza-ikona">⏸</span><button class="zk-x" aria-label="zavřít">✕</button></div>
      <div class="zk-story-obsah">${sl.kviz ? `<div class="kh-anketa"><b>${X.esc(sl.kviz.otazka)}</b><div class="kh-mrizka n2">${sl.kviz.moznosti.map((m, k) => `<button class="kh-d" data-k="${k}" style="background:${DLAZDICE[k][0]}"><span>${DLAZDICE[k][1]}</span>${X.esc(m)}</button>`).join('')}</div></div>` : `<div class="zk-story-text">${sl.html}</div>`}</div>
      ${sl.kviz ? '' : '<div class="zk-tap levy"></div><div class="zk-tap pravy"></div><p class="zk-napoveda">podrž prst = pauza</p>'}
    </div>`;
    ov.querySelector('.zk-x').addEventListener('click', zavri);
    ov.querySelectorAll('.zk-tap').forEach((zona) => {
      let dolu = 0, drzi = null;
      zona.addEventListener('pointerdown', (e) => { e.preventDefault(); dolu = performance.now(); drzi = setTimeout(pauza, 180); });
      const nahoru = () => {
        if (!dolu) return; clearTimeout(drzi);
        const kratce = performance.now() - dolu < 180; dolu = 0;
        if (kratce) (zona.classList.contains('levy') ? zpet : dal)(); else pokracuj();
      };
      zona.addEventListener('pointerup', nahoru);
      zona.addEventListener('pointercancel', nahoru);
      zona.addEventListener('pointerleave', nahoru);
      zona.addEventListener('contextmenu', (e) => e.preventDefault());
    });
    if (sl.kviz) {
      ov.querySelectorAll('.kh-anketa .kh-d').forEach((b) => b.addEventListener('click', () => {
        if (sl.hotovo) return; sl.hotovo = true;
        const k = Number(b.dataset.k), ok = k === sl.kviz.spravne;
        ov.querySelectorAll('.kh-anketa .kh-d').forEach((c, q) => { c.disabled = true; c.classList.add(q === sl.kviz.spravne ? 'spravne' : 'spatne'); if (q === k) c.classList.add('vybrana'); });
        const u = { tid: 'skladatele', did: 'autor', zadani: `${sl.kviz.otazka} (${sl.kviz.moznosti.join(' / ')})`, typ: 'volba' };
        X.zapisVysledek(u, ok ? 'ok' : 'spatne', { odpoved: sl.kviz.moznosti[k], spravne: sl.kviz.dilo });
        X.J.pridejXP(X.st(), ok ? 10 : 0); X.uloz();
        ov.querySelector('.kh-anketa').insertAdjacentHTML('beforeend', `<div class="kh-pruh ${ok ? 'ok' : 'ne'}">${ok ? '✔ Bravo! +300 ⚡' : `✘ Je to ${X.esc(sl.kviz.dilo)}.`}</div>`);
        if (ok) { pridejBody(300, b); konfety(b); Z.znelka.dobre(); } else Z.znelka.spatne();
        setTimeout(() => { if (document.body.contains(ov)) dal(); }, 1900);
      }));
    } else odpocet(DELKA_SNIMKU);
  }
  kresli();
}

// ---------------------------------------------------------------------------------------------
// Zákulisí LIVE: 10 otázek na čas jako Kahoot, proti vymyšleným kamarádům, tabulka po každé otázce a stupně vítězů
function live() {
  X.setAktivni('skladatele');
  const hraci = [{ jmeno: 'tomas.na.jevisti', ja: true, body: 0, serie: 0 },
    ...zamichej(KOMENTUJICI).slice(0, 4).map(([jmeno], i) => ({ jmeno, presnost: 0.5 + 0.08 * i + Math.random() * 0.12, body: 0, serie: 0 }))];
  const N = 10, otazky = [], nd = new Set();
  for (let pokus = 0; otazky.length < N && pokus < 60; pokus++) {
    const tid = vyberTema(), t = X.kurz().tema(tid), dov = t.dovednosti[X.J.vyberDovednost(X.st(), t)];
    const u = X.vytvorUlohu(t, dov, X.data(), nd);
    if (u.typ === 'volba' && u.moznosti.length <= 4 && !nd.has(u.klic)) { nd.add(u.klic); otazky.push(u); }
  }
  const z = stavZ(); z.serie = 0;
  let i = 0, spravne = 0;
  const obrazovka = (html) => { X.h(`<div class="zl">${html}</div>`); };
  const uvod = () => {
    obrazovka(`<div class="zl-uvod"><div class="zl-logo">⚡ Zákulisí LIVE</div><p>Game PIN: <b>${Math.floor(100000 + Math.random() * 899999)}</b></p>
      <div class="zl-hraci">${hraci.map((h) => `<span class="${h.ja ? 'ja' : ''}">${h.jmeno}</span>`).join('')}</div>
      <p class="mala">${N} otázek z dějin hudby a kultury · ${CAS_KVIZU} s na každou · čím rychleji, tím víc bodů</p>
      <button class="tl hlavni velke-tl" data-zl="start">▶ Start</button><button class="zpet" data-zl="pryc">← zpět do Zákulisí</button></div>`);
    X.na('[data-zl="start"]', otazka); X.na('[data-zl="pryc"]', () => zakulisi(X));
  };
  const otazka = () => {
    if (i >= N || i >= otazky.length) return konec();
    const u = otazky[i], text = X.cisty(u.zadani);
    obrazovka(`<div class="zl-priprav"><small>Otázka ${i + 1} z ${N}</small><h2>${X.esc(text)}</h2><div class="zl-priprav-pruh"><i></i></div></div>`);
    setTimeout(() => {
      if (!document.querySelector('.zl-priprav')) return;
      obrazovka(`<div class="zl-hlava"><span>${i + 1}/${N}</span><span>⚡ ${hraci[0].body}</span></div><div id="zl-kviz"></div><div class="zl-dole"></div>`);
      kahoot(document.getElementById('zl-kviz'), u, text, (v) => {
        if (v.ok) spravne++;
        hraci[0].body += v.body;
        for (const h of hraci.slice(1)) {
          const ok = Math.random() < h.presnost; h.serie = ok ? h.serie + 1 : 0;
          if (ok) h.body += body(CAS_KVIZU * (0.25 + Math.random() * 0.65), CAS_KVIZU, h.serie);
        }
        const dole = document.querySelector('.zl-dole');
        if (dole) { dole.innerHTML = '<button class="tl hlavni" data-zl="tab">Výsledky ▶</button>'; X.na('[data-zl="tab"]', tabulka); }
      });
    }, 3000);
  };
  const tabulka = () => {
    const por = [...hraci].sort((a, b) => b.body - a.body), max = Math.max(1, por[0].body);
    const ja = por.findIndex((h) => h.ja) + 1;
    obrazovka(`<div class="zl-tab"><h2>Průběžné pořadí</h2>${por.map((h, k) => `<div class="zl-radek ${h.ja ? 'ja' : ''}"><b>${k + 1}.</b><span>${h.jmeno}</span><i style="width:${Math.round(70 * h.body / max)}%"></i><b>${h.body}</b></div>`).join('')}
      <p>${ja === 1 ? '🥇 Vedeš!' : `Jsi ${ja}. – na ${por[ja - 2].jmeno} ti chybí ${por[ja - 2].body - hraci[0].body} bodů.`}</p>
      <button class="tl hlavni" data-zl="dal">${i + 1 >= N ? 'Stupně vítězů 🏆' : 'Další otázka ▶'}</button></div>`);
    X.na('[data-zl="dal"]', () => { i++; otazka(); });
  };
  const konec = () => {
    const por = [...hraci].sort((a, b) => b.body - a.body), misto = por.findIndex((h) => h.ja) + 1;
    z.liveRekord = Math.max(z.liveRekord || 0, hraci[0].body); X.uloz();
    const stupen = (k, v) => por[k] ? `<div class="zl-stupen s${k + 1}"><span class="${por[k].ja ? 'ja' : ''}">${por[k].jmeno}</span><b>${por[k].body}</b><div style="height:${v}px">${k + 1}</div></div>` : '';
    obrazovka(`<div class="zl-konec"><h2>${misto === 1 ? '🏆 Vyhrál jsi!' : misto <= 3 ? `🎉 ${misto}. místo!` : `${misto}. místo`}</h2>
      <div class="zl-podium">${stupen(1, 90)}${stupen(0, 130)}${stupen(2, 60)}</div>
      <p>${spravne} z ${N} správně · ${hraci[0].body} bodů · rekord ${z.liveRekord}</p>
      <div class="zl-konfety">${misto <= 3 ? '🎊🎉🎶🎊🎉'.repeat(3) : ''}</div>
      <button class="tl hlavni" data-zl="znovu">↻ Hrát znovu</button> <button class="tl" data-zl="pryc">Zpět do Zákulisí</button></div>`);
    X.na('[data-zl="znovu"]', live); X.na('[data-zl="pryc"]', () => zakulisi(X));
  };
  uvod();
}

// ---------------------------------------------------------------------------------------------
// Uložené
function ulozene() {
  const z = stavZ(), vse = Object.values(z.ulozene).sort((a, b) => (b.kdy || '').localeCompare(a.kdy || ''));
  X.h(`<div class="zk">
    <div class="zk-lista"><button class="zpet" data-zk="zpet">←</button><span class="zk-logo mensi">Uložené</span><span></span></div>
    ${vse.length ? `<p class="mala">Tvoje uložené příspěvky k opakování. Ťukni na dlaždici a zobrazí se odpověď.</p><div class="zk-mrizka">${vse.map((p, i) => `<button class="zk-dlazdice" data-i="${i}" style="${grad(p.g)}">${p.motiv ? foto(p.motiv, p.seed || p.id) : ''}<span>${p.motiv ? '' : p.emoji || p.av}</span><small>${X.esc(p.hlavni).slice(0, 40)}</small></button>`).join('')}</div>` : '<p class="zk-prazdne">Zatím nic. Ve feedu dej ♡ (nebo dvakrát ťukni na obrázek) u toho, co si chceš zopakovat.</p>'}
    <div id="zk-detail"></div></div>`);
  X.na('[data-zk="zpet"]', () => zakulisi(X));
  X.na('.zk-dlazdice', (e) => {
    const p = vse[Number(e.currentTarget.dataset.i)];
    document.getElementById('zk-detail').innerHTML = `<article class="zk-post">${hlavickaPostu({ jmeno: p.ucet, av: p.av, g: p.g })}
      <div class="zk-popis"><p><b>${X.esc(p.text)}</b></p>${p.odpoved ? `<p>✅ ${X.esc(p.odpoved)}</p>` : ''}${p.vysv ? `<p class="mala">${X.esc(p.vysv)}</p>` : ''}</div>
      <div class="zk-akce">${p.ukazka ? '<button class="tl" data-pust>▶ Pustit ukázku</button>' : ''}<button class="zk-srdce ano" data-pryc="${X.esc(p.id)}">♥ odebrat z uložených</button></div></article>`;
    const uk = p.ukazka && UKAZKY.find((x) => x.id === p.ukazka);
    if (uk) document.querySelector('[data-pust]').addEventListener('click', () => U.hraj(uk));
    document.querySelector('[data-pryc]').addEventListener('click', () => { delete z.ulozene[p.id]; X.uloz(); ulozene(); });
    document.getElementById('zk-detail').scrollIntoView({ behavior: 'smooth' });
  });
}

// ---------------------------------------------------------------------------------------------
// Dopamin: úrovně, body, konfety, srdíčka, notifikace
const LEVELY = [[0, 'Komparz', '🎭'], [2500, 'Sborista', '🎶'], [6000, 'Tanečník', '💃'], [11000, 'Sólista', '🎤'], [18000, 'Hvězda', '⭐'], [28000, 'Primadona', '💎'], [42000, 'Legenda', '👑'], [60000, 'Broadway', '🏆']];
function level(b = 0) {
  let i = 0; while (i < LEVELY.length - 1 && b >= LEVELY[i + 1][0]) i++;
  const [od, nazev, ikona] = LEVELY[i], dalsi = LEVELY[i + 1];
  return { i, nazev, ikona, od, do: dalsi ? dalsi[0] : null, dalsiNazev: dalsi ? dalsi[1] : null, p: dalsi ? (b - od) / (dalsi[0] - od) : 1 };
}
function profilAvatar() {
  const z = stavZ(), l = level(z.body);
  return `<span class="zk-av-obal" style="--p:${Math.round(l.p * 100)}"><span class="zk-av velky" style="${grad(['#e0a526', '#d4473d'])}">${l.ikona}</span></span>`;
}
function levelPruh() {
  const z = stavZ(), l = level(z.body);
  return `<small class="zk-profil-body">⚡ <b>${(z.body || 0).toLocaleString('cs-CZ')}</b> bodů · ${l.ikona} ${l.nazev}${l.do ? ` · do úrovně ${l.dalsiNazev} ${(l.do - (z.body || 0)).toLocaleString('cs-CZ')}` : ''}</small><span class="zk-level"><i style="width:${Math.round(l.p * 100)}%"></i></span>`;
}
function pridejBody(n, odkud) {
  if (!n) return;
  const z = stavZ(), pred = level(z.body);
  z.body = (z.body || 0) + n; X.uloz();
  const pb = document.querySelector('.zk-profil-body'); if (pb) pb.outerHTML = levelPruh().replace(/<span class="zk-level">.*$/, '');
  const lv = document.querySelector('.zk-level i'); if (lv) lv.style.width = Math.round(level(z.body).p * 100) + '%';
  if (odkud) { // „+850“ vyletí z místa odpovědi
    const r = odkud.getBoundingClientRect(), f = document.createElement('div');
    f.className = 'zk-plus'; f.textContent = '+' + n.toLocaleString('cs-CZ');
    f.style.left = r.left + r.width / 2 + 'px'; f.style.top = r.top + r.height / 2 + 'px';
    document.body.append(f); setTimeout(() => f.remove(), 1300);
  }
  const po = level(z.body);
  if (po.i > pred.i) setTimeout(() => levelUp(po), 700);
}
function levelUp(l) {
  const ov = document.createElement('div'); ov.className = 'zk-levelup';
  ov.innerHTML = `<div><small>LEVEL UP!</small><span>${l.ikona}</span><b>${l.nazev}</b><p>Nová úroveň v Zákulisí${l.dalsiNazev ? ` · další: ${l.dalsiNazev}` : ''}</p><button class="tl hlavni">Jupí! 🎉</button></div>`;
  document.body.append(ov); konfety(ov.querySelector('span'), 120); Z.znelka.hotovo();
  ov.querySelector('button').addEventListener('click', () => ov.remove());
  setTimeout(() => ov.remove(), 6000);
}
// konfety z bodu (canvas, ~1,5 s)
export function konfety(odkud, n = 40) {
  const c = document.createElement('canvas'); c.className = 'zk-konfety';
  const W = c.width = innerWidth, H = c.height = innerHeight; document.body.append(c);
  const ctx = c.getContext('2d'), r = odkud?.getBoundingClientRect?.() || { left: W / 2, top: H / 2, width: 0, height: 0 };
  const x0 = r.left + r.width / 2, y0 = r.top + r.height / 2;
  const barvy = ['#e21b3c', '#1368ce', '#d89e00', '#26890c', '#f5c542', '#ff6ad5', '#ffffff'];
  const ks = Array.from({ length: n }, () => ({ x: x0, y: y0, vx: (Math.random() - 0.5) * 14, vy: -Math.random() * 13 - 3, r: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.4, b: nahodny(barvy), w: 5 + Math.random() * 6, n: Math.random() < 0.18 }));
  let t = 0;
  (function krok() {
    ctx.clearRect(0, 0, W, H); t++;
    for (const k of ks) {
      k.vy += 0.42; k.vx *= 0.985; k.x += k.vx; k.y += k.vy; k.r += k.vr;
      ctx.save(); ctx.translate(k.x, k.y); ctx.rotate(k.r); ctx.globalAlpha = Math.max(0, 1 - t / 90);
      if (k.n) { ctx.fillStyle = k.b; ctx.font = '18px serif'; ctx.fillText('♪', -5, 5); } else { ctx.fillStyle = k.b; ctx.fillRect(-k.w / 2, -k.w / 4, k.w, k.w / 2); }
      ctx.restore();
    }
    if (t < 90) requestAnimationFrame(krok); else c.remove();
  })();
}
// srdíčka vyletí z prvku (nebo z místa dvojkliku)
function srdicka(el, n = 6, x, y) {
  const r = el.getBoundingClientRect(), cx = x ?? r.left + r.width / 2, cy = y ?? r.top + r.height / 2;
  for (let i = 0; i < n; i++) {
    const s = document.createElement('span'); s.className = 'zk-letici'; s.textContent = nahodny(['♥', '♥', '♥', '💖', '💗']);
    s.style.left = cx + 'px'; s.style.top = cy + 'px';
    s.style.setProperty('--dx', (Math.random() - 0.5) * 160 + 'px'); s.style.setProperty('--dy', -(80 + Math.random() * 160) + 'px');
    s.style.setProperty('--r', (Math.random() - 0.5) * 60 + 'deg'); s.style.animationDelay = i * 40 + 'ms'; s.style.fontSize = 18 + Math.random() * 22 + 'px';
    document.body.append(s); setTimeout(() => s.remove(), 1400);
  }
}
// notifikace shora jako na Instagramu
export function notifikace(ikona, html) {
  let box = document.querySelector('.zk-notif-box');
  if (!box) { box = document.createElement('div'); box.className = 'zk-notif-box'; document.body.append(box); }
  const n = document.createElement('div'); n.className = 'zk-notif';
  n.innerHTML = `<span>${ikona}</span><p>${html}</p>`;
  box.append(n); setTimeout(() => n.classList.add('pryc'), 3200); setTimeout(() => n.remove(), 3700);
}
function odmenaZaSerii(serie) {
  const [kdo] = nahodny(KOMENTUJICI);
  if (serie === 3) notifikace('🔥', `<b>Série 3!</b> Jsi on fire – další správně = bonus body`);
  else if (serie === 5) notifikace('🚀', `<b>Série 5!</b> ${kdo} a ${20 + Math.floor(Math.random() * 80)} dalších sleduje tvůj výkon`);
  else if (serie > 0 && serie % 10 === 0) notifikace('👑', `<b>Série ${serie}!</b> To je legendární`);
  else if (serie > 0 && Math.random() < 0.22) notifikace('❤️', nahodny([`<b>${kdo}</b> a další dali like tvé odpovědi`, `<b>hudebni.dejiny</b> tě zmínil: „tohle je mistr 🔥“`, `<b>${kdo}</b>: jak to všechno víš?! 😮`, `<b>zakulisi.skola</b>: takhle se to dělá 👏`]));
}

// ---------------------------------------------------------------------------------------------
// Hudební ukázky
function poslech(u) { const z = stavZ(); z.poslechy = z.poslechy || {}; z.poslechy[u.id] = (z.poslechy[u.id] || 0) + 1; X.uloz(); }
// ukázka, kterou Tomáš slyšel nejméně
function vyberUkazku(krome) {
  const p = stavZ().poslechy || {}, kand = UKAZKY.filter((u) => u.id !== krome);
  const min = Math.min(...kand.map((u) => p[u.id] || 0));
  return nahodny(Math.random() < 0.7 ? kand.filter((u) => (p[u.id] || 0) === min) : kand);
}
const popisUkazky = (u) => `${u.dilo}${u.cast ? ` – ${u.cast}` : ''}${u.cyklus ? ` (z cyklu ${u.cyklus})` : ''}`;
const EQ = '<span class="zk-eq"><i></i><i></i><i></i><i></i><i></i></span>';
let autoHudba = false; // po prvním ručním puštění hraje hudba u příspěvků sama, když na ně dojedeš (jako Reels)
function prehravac(el, u, { priKonci } = {}) {
  const tl = el.querySelector('.zk-play'), pruh = el.querySelector('.zk-prubeh i');
  let ovl = null;
  const stop = () => { ovl?.zastav(); };
  const start = () => {
    if (ovl?.hraje()) return;
    ovl = U.hraj(u, {
      priPostupu: (p) => { if (pruh) pruh.style.width = (p * 100).toFixed(1) + '%'; },
      priKonci: (dohrano) => { el.classList.remove('hraje'); if (tl) tl.textContent = '▶'; if (dohrano) priKonci?.(); },
    });
    el.classList.add('hraje'); if (tl) tl.textContent = '❚❚';
    poslech(u);
  };
  tl?.addEventListener('click', (e) => { e.stopPropagation(); autoHudba = true; if (ovl?.hraje()) stop(); else start(); });
  el._hudba = { start, stop, hraje: () => !!ovl?.hraje() };
  return el._hudba;
}
function zapojAutoHudbu(feedEl) {
  const io = new IntersectionObserver((zaznamy) => {
    if (!document.body.contains(feedEl)) return io.disconnect();
    for (const z of zaznamy) {
      const h = z.target._hudba; if (!h) continue;
      if (z.intersectionRatio >= 0.75 && autoHudba && !document.querySelector('.zk-hudba.hraje') && !z.target.classList.contains('zk-poznej')) h.start();
      else if (z.intersectionRatio < 0.35 && h.hraje()) h.stop();
    }
  }, { threshold: [0, 0.35, 0.75] });
  new MutationObserver((m) => m.forEach((x) => x.addedNodes.forEach((n) => n._hudba && io.observe(n)))).observe(feedEl, { childList: true });
  feedEl.querySelectorAll('.zk-hudba').forEach((n) => io.observe(n));
}
const UCET_HUDBA = { jmeno: 'hudba.na.usi', av: '🎧', g: ['#7c3aed', '#ec4899'] };
function postUkazka(u) {
  const s = skladatel(u.skladatel), ep = EPOCHA[s.epocha] || EPOCHA.romantismus, id = 'u' + u.id, ulozeno = !!stavZ().ulozene[id];
  const el = prvek(`<article class="zk-post zk-hudba">${hlavickaPostu(UCET_HUDBA)}
    ${portretFoto(s, id, `${portret(s) ? '' : `<p class="zk-nalepka m">${X.esc(s.jmeno)}</p>`}<button class="zk-play" aria-label="přehrát">▶</button>
      <div class="zk-hudba-nalepka">${EQ}<span><b>${X.esc(u.dilo)}</b><small>${X.esc(s.jmeno)}</small></span></div><div class="zk-prubeh"><i></i></div>`)}
    ${akcePostu(ulozeno, id)}
    <div class="zk-popis"><b>${UCET_HUDBA.jmeno}</b> 🎧 ${X.esc(popisUkazky(u))} · ${X.esc(s.jmeno)}. ${X.esc(u.fakt)} <span class="zk-tag">#poslech #${prijmeni(s.jmeno).toLowerCase()} #${s.epocha.replace(/\W/g, '')}</span></div>
    <div class="zk-komentare"><p class="mala">♫ Ukázka hlavního tématu. Zapamatuj si melodii – v kvízu „Poznej skladbu“ uslyšíš jen ji.</p></div></article>`);
  prehravac(el, u); U.prednacti(u);
  zapojLajk(el, { id, typ: 'ukazka', ucet: UCET_HUDBA.jmeno, av: UCET_HUDBA.av, g: ep.g, emoji: '🎧', motiv: 'noty', seed: id, hlavni: u.dilo, text: `${popisUkazky(u)} – ${s.jmeno}`, odpoved: u.fakt, vysv: '', ukazka: u.id });
  return el;
}

// Poznej skladbu: pusť ukázku a do 25 s vyber dílo. Zapisuje se do dovednosti „díla skladatelů“.
function moznostiDel(u, n = 4) {
  const jine = zamichej(UKAZKY.filter((x) => x.dilo !== u.dilo && x.skladatel !== u.skladatel));
  const vyber = [u]; for (const x of jine) { if (vyber.length >= n) break; if (!vyber.some((y) => y.dilo === x.dilo)) vyber.push(x); }
  return zamichej(vyber);
}
function postPoznej() {
  const u = vyberUkazku(), s = skladatel(u.skladatel), id = 'p' + u.id + Math.random().toString(36).slice(2, 6);
  const moz = moznostiDel(u), spravne = moz.indexOf(u);
  const ulohaU = { tid: 'skladatele', did: 'dilo', typ: 'volba', zadani: `Poznej skladbu podle poslechu (${popisUkazky(u)})`, moznosti: moz.map((x) => `${X.esc(x.dilo)} · ${X.esc(prijmeni(skladatel(x.skladatel).jmeno))}`), spravne, kroky: [u.fakt], klic: id };
  const el = prvek(`<article class="zk-post zk-hudba zk-poznej">${hlavickaPostu({ jmeno: 'poznej.skladbu', av: '🎯', g: ['#d89e00', '#e21b3c'] })}
    ${portretFoto(s, id, `<p class="zk-nalepka l zk-otaznik">?</p><p class="zk-nalepka s">🎧 POZNEJ SKLADBU</p><button class="zk-hraj">▶ Pusť a hádej<small>25 s · body za rychlost</small></button>
      <div class="zk-hudba-nalepka skryta">${EQ}<span><b>???</b><small>poslouchej…</small></span></div><div class="zk-prubeh"><i></i></div>`, { rozmazat: true })}
    ${akcePostu(false, id)}
    <div class="zk-popis"><b>poznej.skladbu</b> Která slavná skladba to hraje? 🎶 Pusť si ukázku a ťukni na správnou dlaždici. <span class="zk-tag">#poznejskladbu #poslech #prijimacky</span></div>
    <div class="zk-komentare"><div class="zk-kahoot-misto"></div><div class="zk-reakce"></div></div></article>`);
  const h = prehravac(el, u); U.prednacti(u);
  el.querySelector('.zk-hraj').addEventListener('click', (e) => {
    e.stopPropagation(); autoHudba = true;
    e.currentTarget.remove(); el.querySelector('.zk-hudba-nalepka').classList.remove('skryta'); h.start();
    kahoot(el.querySelector('.zk-kahoot-misto'), ulohaU, '🎧 Co právě hraje?', (v) => {
      el.querySelector('.zk-obr').classList.remove('rozmazany');
      el.querySelector('.zk-otaznik')?.remove();
      el.querySelector('.zk-hudba-nalepka > span:last-child').innerHTML = `<b>${X.esc(u.dilo)}</b><small>${X.esc(s.jmeno)}</small>`;
      el.querySelector('.zk-reakce').innerHTML = `<p class="zk-odpoved-uctu"><b>poznej.skladbu</b> ${v.ok ? nahodny(['✅ Ucho jak zvon!', '✅ Poznal jsi to!', '✅ Hudební detektiv!']) : `${v.j == null ? '⏰ Čas vypršel.' : '❌ Tohle ne.'} Hrála <b>${X.esc(popisUkazky(u))}</b>.`} ${X.esc(s.jmeno)} – ${X.esc(u.fakt)}</p>`;
    }, { cas: 25 });
  });
  zapojLajk(el, { id, typ: 'ukazka', ucet: 'poznej.skladbu', av: '🎯', g: ['#d89e00', '#e21b3c'], emoji: '🎯', motiv: 'noty', seed: id, hlavni: u.dilo, text: `${popisUkazky(u)} – ${s.jmeno}`, odpoved: u.fakt, vysv: '', ukazka: u.id });
  return el;
}

// ---------------------------------------------------------------------------------------------
// Reels: celá obrazovka, posouvání nahoru, každá ukázka hraje sama; po dohrání „Kdo to složil?“ s portréty.
function reels(startId) {
  const p = stavZ().poslechy || {};
  const seznam = zamichej(UKAZKY).sort((a, b) => (p[a.id] || 0) - (p[b.id] || 0));
  if (startId) { const k = seznam.findIndex((u) => u.id === startId); if (k > 0) seznam.unshift(...seznam.splice(k, 1)); }
  const ov = document.createElement('div'); ov.className = 'zk-reels';
  ov.innerHTML = `<button class="zk-x zk-reels-x" aria-label="zavřít">✕</button><span class="zk-reels-logo">Reels</span><div class="zk-reels-pas">${seznam.map((u, k) => reel(u, k)).join('')}</div>`;
  document.body.append(ov);
  const zavri = () => { U.zastavUkazku(); io.disconnect(); ov.remove(); document.removeEventListener('keydown', klav); zakulisi(X); };
  const klav = (e) => { if (e.key === 'Escape') zavri(); };
  document.addEventListener('keydown', klav);
  ov.querySelector('.zk-reels-x').addEventListener('click', zavri);
  const pas = ov.querySelector('.zk-reels-pas'), ovl = new Map();
  const spust = (sek) => {
    const u = seznam[Number(sek.dataset.k)], pruh = sek.querySelector('.zk-prubeh i');
    U.prednacti(seznam[Number(sek.dataset.k) + 1]);
    sek.classList.add('hraje'); sek.classList.remove('hotovo');
    ovl.set(sek, U.hraj(u, {
      priPostupu: (q) => { pruh.style.width = (q * 100).toFixed(1) + '%'; },
      priKonci: (dohrano) => { sek.classList.remove('hraje'); if (dohrano) kdoToSlozil(sek, u); },
    }));
    poslech(u);
  };
  const io = new IntersectionObserver((zaznamy) => {
    for (const z of zaznamy) {
      if (z.isIntersecting && z.intersectionRatio > 0.6) { if (!ovl.get(z.target)?.hraje() && !z.target.classList.contains('hotovo')) spust(z.target); }
      else ovl.get(z.target)?.zastav();
    }
  }, { root: pas, threshold: [0.6] });
  pas.querySelectorAll('.zk-reel').forEach((sek) => {
    io.observe(sek);
    const u = seznam[Number(sek.dataset.k)], id = 'u' + u.id;
    let posledni = 0;
    const lajk = (x, y) => {
      const z = stavZ(), s = skladatel(u.skladatel);
      z.ulozene[id] = { id, typ: 'ukazka', ucet: UCET_HUDBA.jmeno, av: '🎧', g: (EPOCHA[s.epocha] || EPOCHA.romantismus).g, emoji: '🎧', motiv: 'noty', seed: id, hlavni: u.dilo, text: `${popisUkazky(u)} – ${s.jmeno}`, odpoved: u.fakt, vysv: '', ukazka: u.id, kdy: X.J.dnes() };
      X.uloz(); const b = sek.querySelector('.zk-reel-srdce'); b.classList.add('ano'); b.querySelector('b').textContent = (lajky(id) + 1).toLocaleString('cs-CZ');
      srdicka(b, 8, x, y);
    };
    sek.querySelector('.zk-reel-obr').addEventListener('pointerup', (e) => { const t = performance.now(); if (t - posledni < 320) lajk(e.clientX, e.clientY); posledni = t; });
    sek.querySelector('.zk-reel-srdce').addEventListener('click', (e) => lajk(e.clientX, e.clientY));
    sek.querySelector('.zk-reel-znovu').addEventListener('click', () => { sek.querySelector('.zk-reel-kviz').innerHTML = ''; spust(sek); });
    sek.querySelector('.zk-reel-kvizbtn').addEventListener('click', () => { ovl.get(sek)?.zastav(); kdoToSlozil(sek, u); });
  });
  function kdoToSlozil(sek, u) {
    sek.classList.add('hotovo');
    const misto = sek.querySelector('.zk-reel-kviz'); if (misto.innerHTML) return;
    const s = skladatel(u.skladatel), jini = zamichej(skladatele().filter((x) => x.id !== s.id && (portret(x) || Math.random() < 0.3))).slice(0, 3);
    const moz = zamichej([s, ...jini]), spravne = moz.indexOf(s);
    misto.innerHTML = `<div class="zk-reel-otazka"><b>Kdo to složil?</b><div class="zk-reel-volby">${moz.map((x, k) => `<button data-k="${k}" style="background:${DLAZDICE[k][0]}">${av(x, 'velky')}<span>${X.esc(x.jmeno)}</span></button>`).join('')}</div></div>`;
    const t0 = performance.now();
    misto.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => {
      if (misto.dataset.hotovo) return; misto.dataset.hotovo = 1;
      const k = Number(b.dataset.k), ok = k === spravne, z = stavZ();
      misto.querySelectorAll('button').forEach((c, q) => { c.disabled = true; c.classList.add(q === spravne ? 'spravne' : 'spatne'); });
      const ulohaU = { tid: 'skladatele', did: 'autor', typ: 'volba', zadani: `Kdo složil ${u.dilo}? (poslech)` };
      X.zapisVysledek(ulohaU, ok ? 'ok' : 'spatne', { odpoved: moz[k].jmeno, spravne: s.jmeno });
      X.J.pridejCas(X.st(), 'skladatele', Math.min(60000, performance.now() - t0));
      z.serie = ok ? (z.serie || 0) + 1 : 0;
      const bb = ok ? body(Math.max(0, 15 - (performance.now() - t0) / 1000), 15, z.serie) : 0;
      if (ok) { pridejBody(bb, b); konfety(b, 60); Z.znelka.dobre(); odmenaZaSerii(z.serie); } else Z.znelka.spatne();
      X.J.pridejXP(X.st(), ok ? 10 : 0); X.uloz();
      misto.insertAdjacentHTML('beforeend', `<div class="kh-pruh ${ok ? 'ok' : 'ne'}">${ok ? `✔ ${s.jmeno}! +${bb}` : `✘ Byl to ${X.esc(s.jmeno)}`}</div><button class="tl zk-reel-dal">Další reel ↓</button>`);
      misto.querySelector('.zk-reel-dal').addEventListener('click', () => pas.scrollBy({ top: pas.clientHeight, behavior: 'smooth' }));
    }));
  }
}
function reel(u, k) {
  const s = skladatel(u.skladatel), ep = EPOCHA[s.epocha] || EPOCHA.romantismus, id = 'u' + u.id, src = portret(s), f = filtrPro(id + 'r');
  const ulozeno = !!stavZ().ulozene[id];
  return `<section class="zk-reel" data-k="${k}" style="${grad(ep.g)}">
    <div class="zk-reel-obr ${src ? `portret f-${f}` : ''}">${src ? `<img src="${src}" alt=""><i class="zk-vrstva"></i>` : foto(motivPro({ epocha: s.epocha, text: s.dila.join(' ') }), id)}</div>
    <div class="zk-reel-stin"></div>
    <div class="zk-reel-bok"><button class="zk-reel-srdce ${ulozeno ? 'ano' : ''}">♥<b>${(lajky(id) + (ulozeno ? 1 : 0)).toLocaleString('cs-CZ')}</b></button><button class="zk-reel-kvizbtn">🎯<b>kvíz</b></button><button class="zk-reel-znovu">↻<b>znovu</b></button></div>
    <div class="zk-reel-dole"><p class="zk-reel-ucet">${av(s)}<b>${X.esc(s.jmeno)}</b><span>${ep.e} ${s.epocha} · ${s.roky}</span></p>
      <h3>${X.esc(u.dilo)}</h3><p>${X.esc(u.cast || u.cyklus || '')}${u.cast && u.cyklus ? ` · ${X.esc(u.cyklus)}` : ''}</p><p class="zk-reel-fakt">${X.esc(u.fakt)}</p>
      <div class="zk-reel-hudba">${EQ}<span class="zk-marquee"><span>♫ ${X.esc(s.jmeno)} – ${X.esc(u.dilo)} · ukázka hlavního tématu · ♫ ${X.esc(s.jmeno)} – ${X.esc(u.dilo)}</span></span></div>
      <div class="zk-prubeh"><i></i></div></div>
    <div class="zk-reel-kviz"></div>
    ${k === 0 ? '<p class="zk-reel-napoveda">dvakrát ťukni = ♥ · posuň nahoru = další</p>' : ''}
  </section>`;
}
