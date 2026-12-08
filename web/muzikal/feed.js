// Zákulisí: Dějiny a kultura jako sociální síť. Stories skladatelů (ťukání vpřed/vzad, anketa = kvíz),
// nekonečný feed příspěvků (kvíz v komentářích, fakta, karusel s lekcí), dvojklik = srdíčko = uloženo k opakování.
// Odpovědi se zapisují do stejných dovedností jako trénink (témata skladatele a kultura), takže roste porozumění,
// připravenost i řada dní. Účty i komentující jsou vymyšlení; skladatelé nemají portréty, jen iniciály.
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
      <div><b>tomas.na.jevisti</b><small>${pocty.odpovedi} odpovědí · ${pocty.uspesnost} % správně · dějiny a kultura ${pocty.p} %</small></div></div>
    <div class="zk-stories">${poradi.map((s) => {
      const ep = EPOCHA[s.epocha] || EPOCHA.romantismus, videl = z.stories[s.id] === dnes;
      return `<button class="zk-story ${videl ? 'videno' : ''}" data-story="${s.id}"><span class="zk-krouzek"><span class="zk-av" style="${grad(ep.g)}">${iniciala(s.jmeno)}</span></span><small>${prijmeni(s.jmeno)}</small></button>`;
    }).join('')}</div>
    <div id="zk-feed"></div>
    <div id="zk-konec" class="zk-nacitam">Načítám další příspěvky…</div>
  </div>`);
  X.na('[data-zk="domu"]', () => { X.setAktivni(null); X.uloz(); X.domu(); });
  X.na('[data-zk="ulozene"]', ulozene);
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
function obrText(text, emoji, g, mensi = '') {
  const delka = text.length, vel = delka < 18 ? 'xl' : delka < 40 ? 'l' : delka < 80 ? 'm' : 's';
  return `<div class="zk-obr" style="${grad(g)}"><span class="zk-obr-emoji">${emoji}</span><p class="zk-obr-text ${vel}">${X.esc(text)}</p>${mensi ? `<small>${X.esc(mensi)}</small>` : ''}<span class="zk-srdicko">♥</span></div>`;
}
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
  if (u.typ !== 'volba') return null;
  nedavne.add(u.klic); if (nedavne.size > 40) nedavne.delete(nedavne.values().next().value);
  const ucet = UCTY[tid === 'skladatele' ? 'skladatele' : (dov.stitek || 'prehled')] || UCTY.prehled;
  const otazka = X.cisty(u.zadani);
  // obrázek: u skladatelů hlavní pojem z otázky (dílo / jméno / fakt), jinak celá otázka
  const tucne = /<b>(.*?)<\/b>/.exec(u.zadani)?.[1], kurziva = /<i>(.*?)<\/i>/.exec(u.zadani)?.[1];
  const hlavni = X.cisty(kurziva || tucne || otazka);
  const emoji = tid === 'skladatele' ? nahodny(['🎼', '🎵', '🎶', '🎹', '🎻']) : ucet.av;
  const [kdo, uvod] = nahodny(KOMENTUJICI);
  const id = 'q' + u.klic;
  const ulozeno = !!stavZ().ulozene[id];
  const tagy = tid === 'skladatele' ? '#dejinyhudby #prijimacky #skladatele' : `#kultura #${dov.stitek || 'prehled'} #prijimacky`;
  const el = prvek(`<article class="zk-post">${hlavickaPostu(ucet)}
    ${obrText(hlavni, emoji, ucet.g, hlavni !== otazka ? otazka : '')}
    ${akcePostu(ulozeno)}
    <div class="zk-popis"><b>${ucet.jmeno}</b> ${X.esc(otazka)} <span class="zk-tag">${tagy}</span></div>
    <div class="zk-komentare">
      <p><b>${kdo}</b> ${uvod}</p>
      <div class="zk-odpovedi">${u.moznosti.map((m, j) => `<button class="zk-chip" data-j="${j}">${m}</button>`).join('')}</div>
      <div class="zk-reakce"></div>
    </div></article>`);
  const t0 = performance.now();
  el.querySelectorAll('.zk-chip').forEach((b) => b.addEventListener('click', () => {
    if (el.dataset.hotovo) return; el.dataset.hotovo = 1;
    const j = Number(b.dataset.j), ok = j === u.spravne;
    el.querySelectorAll('.zk-chip').forEach((c, k) => { c.disabled = true; if (k === u.spravne) c.classList.add('ok'); else if (k === j) c.classList.add('ne'); });
    const vysv = (u.kroky || []).map(X.cisty).join(' ');
    el.querySelector('.zk-reakce').innerHTML = `<p><b>tomas.na.jevisti</b> ${X.esc(X.cisty(u.moznosti[j]))}</p>
      <p class="zk-odpoved-uctu"><b>${ucet.jmeno}</b> ${ok ? nahodny(['✅ Přesně tak!', '✅ Bravo!', '✅ Jasně!']) : `❌ Kdepak, správně je <b>${X.esc(X.cisty(u.moznosti[u.spravne]))}</b>.`} ${X.esc(vysv)}</p>
      ${ok ? '' : '<p class="mala">♡ Ťukni na srdíčko a příspěvek se ti uloží k opakování.</p>'}`;
    X.zapisVysledek(u, ok ? 'ok' : 'spatne', { odpoved: X.cisty(u.moznosti[j]), spravne: X.cisty(u.moznosti[u.spravne]) });
    X.J.pridejCas(X.st(), tid, Math.min(60000, performance.now() - t0));
    X.J.pridejXP(X.st(), ok ? 10 : 0);
    if (ok) X.bublina('+10 ⭐');
    X.uloz();
  }));
  zapojLajk(el, { id, typ: 'kviz', ucet: ucet.jmeno, av: ucet.av, g: ucet.g, emoji, hlavni, text: otazka, odpoved: X.cisty(u.moznosti[u.spravne]), vysv: (u.kroky || []).map(X.cisty).join(' ') });
  return el;
}

// Fakt o skladateli (bez kvízu): iniciály, epocha, díla v popisku.
function postFakt() {
  const s = nahodny(skladatele().filter((x) => x.povinny || Math.random() < 0.5)), ep = EPOCHA[s.epocha] || EPOCHA.romantismus;
  const fakt = nahodny(s.fakta), id = 'f' + s.id + fakt;
  const ulozeno = !!stavZ().ulozene[id];
  const el = prvek(`<article class="zk-post">${hlavickaPostu(UCTY.skladatele)}
    <div class="zk-obr fakt" style="${grad(ep.g)}"><span class="zk-av obri">${iniciala(s.jmeno)}</span><p class="zk-obr-text m">${X.esc(s.jmeno)}</p><small>${s.roky} · ${X.esc(s.zeme)} · ${ep.e} ${s.epocha}</small><span class="zk-srdicko">♥</span></div>
    ${akcePostu(ulozeno)}
    <div class="zk-popis"><b>hudebni.dejiny</b> Věděli jste? ${X.esc(s.jmeno)} – ${X.esc(fakt)}. 🎶 Nejznámější díla: ${s.dila.slice(0, 4).map(X.esc).join(', ')}. <span class="zk-tag">#${s.epocha.replace(/\W/g, '')} #${prijmeni(s.jmeno).toLowerCase()} #vedelijste</span></div>
  </article>`);
  zapojLajk(el, { id, typ: 'fakt', ucet: 'hudebni.dejiny', av: iniciala(s.jmeno), g: ep.g, emoji: ep.e, hlavni: s.jmeno, text: `${s.jmeno} (${s.roky}) – ${fakt}`, odpoved: s.dila.slice(0, 4).join(', '), vysv: '' });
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
function story(start, poradi) {
  const z = stavZ();
  let iS = start, slidy = slidyStory(poradi[iS]), i = 0, casovac = null;
  const ov = document.createElement('div'); ov.className = 'zk-story-ov';
  document.body.append(ov);
  const zavri = () => { clearTimeout(casovac); ov.remove(); document.removeEventListener('keydown', klav); zakulisi(X); };
  const dalsiSkladatel = () => { iS++; if (iS >= poradi.length) return zavri(); slidy = slidyStory(poradi[iS]); i = 0; kresli(); };
  const dal = () => { if (i < slidy.length - 1) { i++; kresli(); } else dalsiSkladatel(); };
  const zpet = () => { if (i > 0) { i--; kresli(); } else if (iS > start) { iS--; slidy = slidyStory(poradi[iS]); i = 0; kresli(); } };
  const klav = (e) => { if (e.key === 'ArrowRight') dal(); else if (e.key === 'ArrowLeft') zpet(); else if (e.key === 'Escape') zavri(); };
  document.addEventListener('keydown', klav);
  function kresli() {
    clearTimeout(casovac);
    const s = poradi[iS], ep = EPOCHA[s.epocha] || EPOCHA.romantismus, sl = slidy[i];
    z.stories[s.id] = X.J.dnes();
    ov.innerHTML = `<div class="zk-story-ram" style="${grad(ep.g)}">
      <div class="zk-pruhy">${slidy.map((_, k) => `<i class="${k < i ? 'plny' : k === i && !sl.kviz ? 'bezi' : k === i ? 'plny' : ''}"></i>`).join('')}</div>
      <div class="zk-story-hlava"><span class="zk-av" style="${grad(ep.g)}">${iniciala(s.jmeno)}</span><b>${prijmeni(s.jmeno).toLowerCase()}.story</b><small>${ep.e}</small><button class="zk-x" aria-label="zavřít">✕</button></div>
      <div class="zk-story-obsah">${sl.kviz ? `<div class="zk-anketa"><b>${X.esc(sl.kviz.otazka)}</b>${sl.kviz.moznosti.map((m, k) => `<button data-k="${k}">${X.esc(m)}</button>`).join('')}</div>` : sl.html}</div>
      <div class="zk-tap levy"></div><div class="zk-tap pravy"></div>
    </div>`;
    ov.querySelector('.zk-x').addEventListener('click', zavri);
    ov.querySelector('.zk-tap.levy').addEventListener('click', zpet);
    ov.querySelector('.zk-tap.pravy').addEventListener('click', dal);
    if (sl.kviz) {
      ov.querySelectorAll('.zk-anketa button').forEach((b) => b.addEventListener('click', () => {
        if (sl.hotovo) return; sl.hotovo = true;
        const k = Number(b.dataset.k), ok = k === sl.kviz.spravne;
        ov.querySelectorAll('.zk-anketa button').forEach((c, q) => { c.classList.add(q === sl.kviz.spravne ? 'ok' : 'ne'); c.innerHTML += q === sl.kviz.spravne ? ' ✅' : ''; });
        const u = { tid: 'skladatele', did: 'autor', zadani: `${sl.kviz.otazka} (${sl.kviz.moznosti.join(' / ')})`, typ: 'volba' };
        X.zapisVysledek(u, ok ? 'ok' : 'spatne', { odpoved: sl.kviz.moznosti[k], spravne: sl.kviz.dilo });
        X.J.pridejXP(X.st(), ok ? 10 : 0); X.uloz();
        ov.querySelector('.zk-anketa').insertAdjacentHTML('beforeend', `<p>${ok ? 'Bravo! +10 ⭐' : `Je to ${X.esc(sl.kviz.dilo)}.`}</p>`);
        casovac = setTimeout(dal, 1800);
      }));
    } else casovac = setTimeout(dal, 5200);
  }
  kresli();
}

// ---------------------------------------------------------------------------------------------
// Uložené
function ulozene() {
  const z = stavZ(), vse = Object.values(z.ulozene).sort((a, b) => (b.kdy || '').localeCompare(a.kdy || ''));
  X.h(`<div class="zk">
    <div class="zk-lista"><button class="zpet" data-zk="zpet">←</button><span class="zk-logo mensi">Uložené</span><span></span></div>
    ${vse.length ? `<p class="mala">Tvoje uložené příspěvky k opakování. Ťukni na dlaždici a zobrazí se odpověď.</p><div class="zk-mrizka">${vse.map((p, i) => `<button class="zk-dlazdice" data-i="${i}" style="${grad(p.g)}"><span>${p.emoji || p.av}</span><small>${X.esc(p.hlavni).slice(0, 40)}</small></button>`).join('')}</div>` : '<p class="zk-prazdne">Zatím nic. Ve feedu dej ♡ (nebo dvakrát ťukni na obrázek) u toho, co si chceš zopakovat.</p>'}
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
