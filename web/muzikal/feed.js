// Zákulisí: Dějiny a kultura jako sociální síť. Stories skladatelů (ťukání vpřed/vzad, anketa = kvíz),
// nekonečný feed příspěvků (kvíz v komentářích, fakta, karusel s lekcí), dvojklik = srdíčko = uloženo k opakování.
// Odpovědi se zapisují do stejných dovedností jako trénink (témata skladatele a kultura), takže roste porozumění,
// připravenost i řada dní. Účty i komentující jsou vymyšlení; skladatelé nemají portréty, jen iniciály.
import { foto, motivPro } from './obrazky.js';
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
const KOMENTUJICI = [['kamarad.ondra', 'Kdo ví? 🤔'], ['ema.zpiva', 'Tohle mi minule nešlo 😅'], ['tonda_bici', 'Dáte to bez googlení?'], ['klara.v.muzikalu', 'Na přijímačkách tohle prý bylo!'], ['vojta.basak', 'Hádám… 👀'], ['bara.tanci', 'Hmm, tohle znám, ne? 🎶']];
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

// ---------------------------------------------------------------------------------------------
export function zakulisi(ctx) {
  X = ctx;
  X.setAktivni('skladatele');
  const z = stavZ(), dnes = X.J.dnes();
  const poradi = [...skladatele()].sort((a, b) => (z.stories[a.id] === dnes) - (z.stories[b.id] === dnes) || (b.povinny ? 1 : 0) - (a.povinny ? 1 : 0));
  const pocty = profil();
  X.h(`<div class="zk">
    <div class="zk-lista"><button class="zpet" data-zk="domu">←</button><span class="zk-logo">Zákulisí</span>
      <button class="zk-ikona" data-zk="ulozene" title="Uložené">♡<small>${Object.keys(z.ulozene).length}</small></button></div>
    <div class="zk-profil"><span class="zk-av velky" style="${grad(['#e0a526', '#d4473d'])}">🎭</span>
      <div><b>tomas.na.jevisti</b><small>${pocty.odpovedi} odpovědí · ${pocty.uspesnost} % správně · dějiny a kultura ${pocty.p} %</small><small class="zk-profil-body">⚡ ${z.body || 0} bodů</small></div></div>
    <button class="zk-live" data-zk="live"><span>⚡ Zákulisí LIVE</span><small>10 otázek na čas proti kamarádům · body za rychlost</small></button>
    <div class="zk-stories">${poradi.map((s) => {
      const ep = EPOCHA[s.epocha] || EPOCHA.romantismus, videl = z.stories[s.id] === dnes;
      return `<button class="zk-story ${videl ? 'videno' : ''}" data-story="${s.id}"><span class="zk-krouzek"><span class="zk-av" style="${grad(ep.g)}">${iniciala(s.jmeno)}</span></span><small>${prijmeni(s.jmeno)}</small></button>`;
    }).join('')}</div>
    <div id="zk-feed"></div>
    <div id="zk-konec" class="zk-nacitam">Načítám další příspěvky…</div>
  </div>`);
  X.na('[data-zk="domu"]', () => { X.setAktivni(null); X.uloz(); X.domu(); });
  X.na('[data-zk="ulozene"]', ulozene);
  X.na('[data-zk="live"]', live);
  X.na('[data-story]', (e) => story(poradi.findIndex((s) => s.id === e.currentTarget.dataset.story), poradi));
  const feedEl = document.getElementById('zk-feed');
  // první příspěvek: nepřečtená lekce jako karusel
  for (const tid of TEMATA) if (!X.st().temata[tid]?.lekce) { feedEl.append(postKarusel(tid)); break; }
  pridejPrispevky(feedEl, 5);
  const konec = document.getElementById('zk-konec');
  const io = new IntersectionObserver((e) => { if (e[0].isIntersecting && document.body.contains(feedEl)) pridejPrispevky(feedEl, 4); else if (!document.body.contains(feedEl)) io.disconnect(); }, { rootMargin: '600px' });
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
    const post = pocitadlo % 7 === 0 ? postKarusel(nahodny(TEMATA)) : r < 0.22 ? postFakt() : postKviz();
    if (post) el.append(post);
  }
}
function prvek(html) { const d = document.createElement('div'); d.innerHTML = html.trim(); return d.firstChild; }
function hlavickaPostu(u) { return `<header class="zk-ph"><span class="zk-av" style="${grad(u.g)}">${u.av}</span><b>${u.jmeno}</b><span class="zk-tecky">⋯</span></header>`; }
function akcePostu(ulozeno) { return `<div class="zk-akce"><button class="zk-srdce ${ulozeno ? 'ano' : ''}" title="Uložit k opakování">${ulozeno ? '♥' : '♡'}</button><button class="zk-kom" title="Komentáře">💬</button><button title="Sdílet" class="zk-sdilej">➤</button><span></span><button class="zk-zalozka ${ulozeno ? 'ano' : ''}" title="Uložit">${ulozeno ? '🔖' : '🏷️'}</button></div>`; }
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
    X.uloz();
    const ik = document.querySelector('[data-zk="ulozene"] small'); if (ik) ik.textContent = Object.keys(z.ulozene).length;
  };
  el.querySelector('.zk-srdce').addEventListener('click', () => nastav(!z.ulozene[data.id]));
  el.querySelector('.zk-zalozka').addEventListener('click', () => nastav(!z.ulozene[data.id]));
  el.querySelector('.zk-sdilej').addEventListener('click', () => X.bublina('Sdílení je jen na oko 😉'));
  let posledni = 0;
  el.querySelector('.zk-obr, .zk-karusel')?.addEventListener('pointerup', (e) => {
    const t = performance.now();
    if (t - posledni < 320) {
      nastav(true);
      const s = el.querySelector('.zk-srdicko'); if (s) { s.classList.remove('bum'); void s.offsetWidth; s.classList.add('bum'); }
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
  const [kdo, uvod] = nahodny(KOMENTUJICI);
  const id = 'q' + u.klic, ulozeno = !!stavZ().ulozene[id];
  const tagy = tid === 'skladatele' ? '#dejinyhudby #prijimacky #skladatele' : `#kultura #${dov.stitek || 'prehled'} #prijimacky`;
  const el = prvek(`<article class="zk-post">${hlavickaPostu(ucet)}
    ${obrFoto(motiv, u.klic, `<p class="zk-nalepka ${velikost(hlavni)}">${X.esc(hlavni)}</p><button class="zk-hraj">⚡ KVÍZ · ${CAS_KVIZU} s<small>ťukni a hraj</small></button>`)}
    ${akcePostu(ulozeno)}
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
    z.body = (z.body || 0) + b;
    el.querySelectorAll('.kh-d').forEach((d, k) => { d.disabled = true; d.classList.add(k === u.spravne ? 'spravne' : 'spatne'); if (k === j) d.classList.add('vybrana'); });
    el.querySelector('.kh-vysledek').innerHTML = `<div class="kh-pruh ${ok ? 'ok' : 'ne'}">${ok ? `✔ Správně! <b>+${b}</b> bodů${z.serie > 1 ? ` · 🎵 ${z.serie} v řadě` : ''}` : j == null ? '⏰ Čas vypršel' : '✘ Vedle'}</div>`;
    if (zapis && document.body.contains(el)) {
      X.zapisVysledek(u, ok ? 'ok' : 'spatne', { odpoved: j == null ? 'bez odpovědi' : X.cisty(u.moznosti[j]), spravne: X.cisty(u.moznosti[u.spravne]) });
      X.J.pridejCas(X.st(), u.tid, Math.min(60000, performance.now() - t0));
      X.J.pridejXP(X.st(), ok ? 10 : 0);
      X.uloz();
      const pb = document.querySelector('.zk-profil-body'); if (pb) pb.textContent = `⚡ ${z.body} bodů`;
    }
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
    ${obrFoto(motiv, id, `<span class="zk-av obri" style="${grad(ep.g)}">${iniciala(s.jmeno)}</span><p class="zk-nalepka m">${X.esc(s.jmeno)}</p><span class="zk-stitek">${s.roky} · ${ep.e} ${s.epocha}</span>`)}
    ${akcePostu(ulozeno)}
    <div class="zk-popis"><b>hudebni.dejiny</b> Věděli jste? ${X.esc(s.jmeno)} – ${X.esc(fakt)}. 🎶 Nejznámější díla: ${s.dila.slice(0, 4).map(X.esc).join(', ')}. <span class="zk-tag">#${s.epocha.replace(/\W/g, '')} #${prijmeni(s.jmeno).toLowerCase()} #vedelijste</span></div>
  </article>`);
  zapojLajk(el, { id, typ: 'fakt', ucet: 'hudebni.dejiny', av: iniciala(s.jmeno), g: ep.g, emoji: ep.e, motiv, seed: id, hlavni: s.jmeno, text: `${s.jmeno} (${s.roky}) – ${fakt}`, odpoved: s.dila.slice(0, 4).join(', '), vysv: '' });
  return el;
}

// Karusel: karty lekce, posouvání do strany. Dojetí na konec = lekce přečtená.
function postKarusel(tid) {
  const t = X.kurz().tema(tid), u = UCTY.lekce, id = 'l' + tid;
  const n = t.lekce.length, ulozeno = !!stavZ().ulozene[id];
  const el = prvek(`<article class="zk-post">${hlavickaPostu(u)}
    <div class="zk-karusel-obal"><button class="zk-sipka l" aria-label="předchozí">‹</button><button class="zk-sipka p" aria-label="další">›</button><div class="zk-karusel">${t.lekce.map((c, i) => `<section class="zk-karta" style="${grad(i % 2 ? ['#3a1c33', '#5a1430'] : ['#2a1424', '#3a145a'])}"><span class="zk-poradi">${i + 1}/${n}</span><h3>${X.esc(c.nadpis)}</h3><div>${c.text}</div></section>`).join('')}</div></div>
    <div class="zk-body">${t.lekce.map((_, i) => `<i class="${i ? '' : 'a'}"></i>`).join('')}</div>
    ${akcePostu(ulozeno)}
    <div class="zk-popis"><b>${u.jmeno}</b> ${t.ikona} ${X.esc(t.nazev)} v ${n} kartách – posouvej doleva ➡️ <span class="zk-tag">#lekce #prijimacky</span></div>
  </article>`);
  const kar = el.querySelector('.zk-karusel'), body = [...el.querySelectorAll('.zk-body i')];
  el.querySelector('.zk-sipka.l').addEventListener('click', () => kar.scrollBy({ left: -kar.clientWidth, behavior: 'smooth' }));
  el.querySelector('.zk-sipka.p').addEventListener('click', () => kar.scrollBy({ left: kar.clientWidth, behavior: 'smooth' }));
  kar.addEventListener('scroll', () => {
    const i = Math.round(kar.scrollLeft / kar.clientWidth);
    body.forEach((b, k) => b.classList.toggle('a', k === i));
    if (i === n - 1) {
      const ts = X.J.tema(X.st(), tid);
      if (!ts.lekce) { ts.lekce = { kdy: X.J.dnes(), spravne: 0, otazek: 0 }; X.uloz(); X.bublina('📖 Lekce přečtená'); }
    }
  }, { passive: true });
  zapojLajk(el, { id, typ: 'lekce', ucet: u.jmeno, av: u.av, g: u.g, emoji: t.ikona, hlavni: t.nazev, text: t.lekce.map((c) => c.nadpis).join(' · '), odpoved: '', vysv: '', tid });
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
    { html: `<span class="zk-av obri">${iniciala(s.jmeno)}</span><h2>${X.esc(s.jmeno)}</h2><p>${s.roky}</p><p>${X.esc(s.zeme)}</p><span class="zk-stitek">${ep.e} ${s.epocha}</span>` },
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
  const zavri = () => { zastavCas(); ov.remove(); document.removeEventListener('keydown', klav); zakulisi(X); };
  const dalsiSkladatel = () => { iS++; if (iS >= poradi.length) return zavri(); slidy = slidyStory(poradi[iS]); i = 0; kresli(); };
  const dal = () => { if (i < slidy.length - 1) { i++; kresli(); } else dalsiSkladatel(); };
  const zpet = () => { if (i > 0) { i--; kresli(); } else if (iS > start) { iS--; slidy = slidyStory(poradi[iS]); i = 0; kresli(); } };
  const klav = (e) => { if (e.key === 'ArrowRight') dal(); else if (e.key === 'ArrowLeft') zpet(); else if (e.key === 'Escape') zavri(); };
  document.addEventListener('keydown', klav);
  const odpocet = (ms) => { zbyva = ms; spusteno = performance.now(); casovac = setTimeout(dal, ms); };
  // podržení = pauza (jako na Instagramu): odpočet stojí, proužek se zastaví, puštěním pokračuje
  const pauza = () => { if (!casovac) return; zastavCas(); zbyva -= performance.now() - spusteno; ov.classList.add('pauza'); };
  const pokracuj = () => { if (!ov.classList.contains('pauza')) return; ov.classList.remove('pauza'); if (!slidy[i].kviz) odpocet(Math.max(300, zbyva)); };
  function kresli() {
    zastavCas(); ov.classList.remove('pauza');
    const s = poradi[iS], ep = EPOCHA[s.epocha] || EPOCHA.romantismus, sl = slidy[i];
    z.stories[s.id] = X.J.dnes();
    const motiv = motivPro({ epocha: s.epocha, text: i === 1 ? s.dila.join(' ') : '' });
    ov.innerHTML = `<div class="zk-story-ram" style="${grad(ep.g)}">
      <div class="zk-story-foto">${foto(i % 2 ? 'noty' : motiv, s.id + i)}</div>
      <div class="zk-pruhy">${slidy.map((_, k) => `<i class="${k < i ? 'plny' : k === i && !sl.kviz ? 'bezi' : k === i ? 'plny' : ''}"></i>`).join('')}</div>
      <div class="zk-story-hlava"><span class="zk-av" style="${grad(ep.g)}">${iniciala(s.jmeno)}</span><b>${prijmeni(s.jmeno).toLowerCase()}.story</b><small>${ep.e}</small><span class="zk-pauza-ikona">⏸</span><button class="zk-x" aria-label="zavřít">✕</button></div>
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
        ov.querySelector('.kh-anketa').insertAdjacentHTML('beforeend', `<div class="kh-pruh ${ok ? 'ok' : 'ne'}">${ok ? '✔ Bravo! +10 ⭐' : `✘ Je to ${X.esc(sl.kviz.dilo)}.`}</div>`);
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
      <div class="zk-akce"><button class="zk-srdce ano" data-pryc="${X.esc(p.id)}">♥ odebrat z uložených</button></div></article>`;
    document.querySelector('[data-pryc]').addEventListener('click', () => { delete z.ulozene[p.id]; X.uloz(); ulozene(); });
    document.getElementById('zk-detail').scrollIntoView({ behavior: 'smooth' });
  });
}
