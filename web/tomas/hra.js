// Tomášova mise – obrazovky a ovládání. Logika je v jadro.js, kurz.js, mat.js a cj.js.
import * as J from './jadro.js';
import { pripravKurz, vytvorUlohu, cistyText } from './kurz.js';
import { zkontroluj, fmt } from './mat.js';
import { parsujVetu, zkontrolujRozbor, ocekavanePero, vyhovuje, PERA } from './cj.js';
import { KVIDO, KOMETA, prstenec } from './kresby.js';

const JMENO = 'Tomáš';
const app = document.getElementById('app');
let kurz, st;
const uloz = () => J.uloz(localStorage, st);

// ---------- pomocníci ----------
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const h = (html) => { app.innerHTML = html; app.scrollTop = 0; window.scrollTo(0, 0); };
const $ = (sel, el = app) => el.querySelector(sel);
const $$ = (sel, el = app) => [...el.querySelectorAll(sel)];
const na = (sel, fn, el = app) => $$(sel, el).forEach((x) => x.addEventListener('click', fn));
const barvaPredmetu = { mat: 'mat', cj: 'cj', bonus: 'bonus' };

// Věta se značkami → HTML s barevným podtržením (v briefech).
function vetaZnacky(zapis) {
  const v = parsujVetu(zapis);
  const slova = v.slova.map((w) => {
    const pero = w.znacka === 'pk' || w.znacka === 'pn' ? 'pa' : w.znacka && w.znacka.startsWith('pu') ? 'pu' : w.znacka;
    return (pero && (pero !== 'pu' || urceniVLekci) ? `<span class="r-${pero}">${esc(w.text)}</span>` : esc(w.text)) + w.interp;
  });
  return `<span class="veta">${v.nevyj ? `<span class="nevyj">(${esc(v.nevyj)})</span> ` : ''}${slova.join(' ')}</span>`;
}
let urceniVLekci = false;
const textLekce = (html, pu = false) => { urceniVLekci = pu; const r = html.replace(/\[\[(.+?)\]\]/g, (m, s) => vetaZnacky(s)); urceniVLekci = false; return r; };

// ---------- měření času (jen když je vidět úloha nebo brief a Tomáš je aktivní) ----------
let aktivniTema = null, posledniAkce = Date.now(), posledniTik = Date.now();
['pointerdown', 'keydown', 'input'].forEach((e) => document.addEventListener(e, () => { posledniAkce = Date.now(); }, true));
setInterval(() => {
  const ted = Date.now(), dt = Math.min(ted - posledniTik, 10000);
  posledniTik = ted;
  if (aktivniTema !== null && !document.hidden && ted - posledniAkce < 90000) { J.pridejCas(st, aktivniTema, dt); }
}, 5000);
setInterval(() => st && uloz(), 15000);
document.addEventListener('visibilitychange', () => { if (document.hidden && st) uloz(); });

// ---------- konfety a XP bublina ----------
function konfety(n = 40) {
  const box = document.createElement('div');
  box.className = 'konfety';
  const znaky = ['⭐', '✨', '🎉', '🚀', '💫', '🟡', '🟣', '🔵'];
  for (let i = 0; i < n; i++) {
    const s = document.createElement('span');
    s.textContent = znaky[i % znaky.length];
    s.style.left = Math.random() * 100 + 'vw';
    s.style.animationDelay = Math.random() * 0.6 + 's';
    s.style.fontSize = 14 + Math.random() * 18 + 'px';
    box.appendChild(s);
  }
  document.body.appendChild(box);
  setTimeout(() => box.remove(), 3200);
}
function bublina(text) {
  const b = document.createElement('div');
  b.className = 'bublina-xp';
  b.textContent = text;
  document.body.appendChild(b);
  setTimeout(() => b.remove(), 1400);
}
function odznakyOznam(nove) {
  if (!nove.length) return '';
  return `<div class="nove-odznaky">${nove.map((id) => `<div class="odznak novy"><span>${J.ODZNAKY[id].ikona}</span><b>${J.ODZNAKY[id].nazev}</b><small>${J.ODZNAKY[id].popis}</small></div>`).join('')}</div>`;
}

// ---------- základna (domovská obrazovka) ----------
function hlavicka() {
  const ho = J.hodnost(st.xp || 0), r = J.rada(st);
  const pct = ho.do ? Math.round(100 * (st.xp - ho.od) / (ho.do - ho.od)) : 100;
  return `<header class="hlavicka">
    <div class="kvido-mini">${KVIDO}</div>
    <div class="hl-text"><div class="pozdrav">Ahoj, ${JMENO}!</div>
      <div class="hodnost">${ho.nazev} · <b>${st.xp || 0}</b> ⚡${ho.dalsi ? ` <small>(do hodnosti ${ho.dalsi} ${ho.do - st.xp})</small>` : ''}</div>
      <div class="xp-bar"><i style="width:${pct}%"></i></div></div>
    <div class="rada" title="Dny v řadě">🔥<b>${r}</b></div>
  </header>`;
}

const datum = (d) => d.split('-').slice(1).reverse().map(Number).join('. ') + '.';

function planeta(t) {
  const p = J.porozumeni(st, t), u = J.uroven(p), hvezda = st.temata[t.id]?.kontrola?.splneno;
  return `<button class="planeta ${barvaPredmetu[t.predmet]} u-${u.id}" data-tema="${t.id}">
    <div class="pl-kruh">${prstenec(p)}<span class="pl-ikona">${t.ikona}</span>${hvezda ? '<span class="pl-hvezda">⭐</span>' : ''}</div>
    <div class="pl-nazev">${esc(t.nazev)}</div>
    <div class="pl-pct">${p} % · ${u.nazev}</div>
    ${t.test && t.test >= J.dnes() ? `<div class="pl-test">📝 test ${datum(t.test)}</div>` : ''}
  </button>`;
}

function ukolyHTML() {
  const uk = J.ukoly(st, kurz);
  if (!uk.length) return '';
  const vse = uk.every((u) => u.hotovo);
  return `<section class="ukoly ${vse ? 'splneno' : ''}"><h2>📌 ${esc(kurz.ukoly.nadpis || 'Úkoly od učitelů')}${vse ? ' <small>✔ vše splněno</small>' : ''}</h2>
    ${uk.filter((u) => !u.hotovo).map(ukolHTML).join('')}
    ${!vse && uk.some((u) => u.hotovo) ? `<details class="ukoly-hotove"><summary>✅ Splněno: ${uk.filter((u) => u.hotovo).length}</summary>${uk.filter((u) => u.hotovo).map(ukolHTML).join('')}</details>` : vse ? uk.map(ukolHTML).join('') : ''}</section>`;
}
function ukolHTML(u) {
  const ikona = u.hotovo ? '✅' : '⬜';
  if (u.rucne) return `<div class="ukol ${u.hotovo ? 'hotovo' : ''}"><button class="ukol-check" data-ukol="${u.id}" title="Odškrtni, až to bude hotové">${ikona}</button><span>${u.text}${u.odkaz ? ` <a href="${u.odkaz}" target="_blank" rel="noopener">otevřít ↗</a>` : ''}<small>${u.pozn || 'tohle je na webu Umíme to – odškrtni sám, až to doděláš'}</small></span></div>`;
  return `<button class="ukol ${u.hotovo ? 'hotovo' : ''}" ${u.list ? `data-akce="list" data-list="${u.list}"` : u.sada ? `data-akce="sada" data-sada="${u.sada}" data-tema="${u.tema}" data-dov="${u.dovednost}"` : `data-akce="trenink" data-tema="${u.tema}"`}><span class="ukol-check">${ikona}</span><span>${u.text}${u.postup ? `<small>${u.postup}</small>` : ''}</span><span class="mu-stav">▶</span></button>`;
}

function vyzvaHTML() {
  const v = J.stavVyzvy(st, kurz);
  if (!v) return '';
  if (v.splneno) return `<section class="vyzva splneno"><div class="vyzva-ikona">🎴</div><div><b>${esc(v.nazev)} splněna ${v.splneno.split('-').reverse().join('. ')}!</b><br>Všech ${v.celkem} témat bylo nad ${v.prah} %. Řekni ${v.od === 'táta' ? 'tátovi' : esc(v.od)}: ${esc(v.odmena)} 🎉<small>Drž procenta nahoře, ať je to pořád pravda.</small></div></section>`;
  const nej = v.chybi[0];
  return `<section class="vyzva"><div class="vyzva-ikona">🎴</div><div class="vyzva-text">
    <b>${esc(v.nazev)}:</b> dostaň <b>všech ${v.celkem} témat</b> z matiky a češtiny nad <b>${v.prah} %</b> a ${esc(v.od)} ti koupí <b>${esc(v.odmena)}</b>!
    <div class="vyzva-bar"><i style="width:${Math.round(100 * v.nad / v.celkem)}%"></i><span>${v.nad} / ${v.celkem} témat</span></div>
    <div class="vyzva-chipy">${v.temata.map((t) => `<button class="chip ${t.p >= v.prah ? 'ok' : t.p >= 60 ? 'blizko' : ''}" data-tema="${t.id}" title="${esc(t.nazev)}">${t.ikona} ${t.p}</button>`).join('')}</div>
    <small>${nej ? `Nejblíž cíli: ${nej.ikona} ${esc(nej.nazev)} (${nej.p} %). ` : ''}Počítá se, když jsou všechna najednou nad ${v.prah} % – co dlouho neopakuješ, pomalu klesá.</small></div></section>`;
}

// ---------- Album vesmírných karet ----------
const hvezdy = (n) => '★'.repeat(n);
function kartaHTML(k, velka = false) {
  if (!k.ziskana) {
    const jak = k.specialni ? `${k.postup}/${k.kolik}` : `${k.p} % · ${k.kometa ? '☄️ ✔' : k.p >= kurz.vyzva.album.prah ? 'poraz kometu!' : 'kometa ✘'}`;
    return `<button class="vkarta zamcena ${velka ? 'velka' : ''}" ${k.tema ? `data-tema="${k.tema}"` : ''}><span class="vk-ikona">❔</span><b>???</b><small>${k.specialni ? esc(k.popis) : esc(k.nazevTematu)}</small><span class="vk-postup">${jak}</span></button>`;
  }
  return `<div class="vkarta ${k.predmet || 'spec'} h${k.hvezdy} ${k.lesk ? '' : 'vybledla'} ${velka ? 'velka' : ''}"><span class="vk-hvezdy">${hvezdy(k.hvezdy)}</span><span class="vk-ikona">${k.ikona}</span><b>${esc(k.jmeno)}</b><small>${esc(k.popis)}</small>${k.lesk ? '' : `<span class="vk-postup">vybledlá – ${esc(k.nazevTematu)} je pod ${kurz.vyzva.album.prah} %</span>`}</div>`;
}
function albumHTML() {
  const a = J.stavAlba(st, kurz);
  if (!a) return '';
  const kdo = a.od === 'táta' ? 'tátovi' : esc(a.od);
  return `<section class="album-pruh"><div class="vyzva-ikona">🃏</div><div class="vyzva-text">
    <b>${esc(a.nazev)}:</b> ${a.splneno ? `cíl splněn ${a.splneno.split('-').reverse().join('. ')}! Řekni ${kdo}: ${esc(a.cil.odmena)} 🎉` : `planeta na <b>Mistra (${a.prah} %)</b> + poražená kometa = karta. Pak si vyber <b>jeden cíl</b>, odměnu dostaneš jednu:`}
    <div class="vyzva-bar mala-bar"><i style="width:${Math.round(100 * a.hlavni.lesk / a.hlavni.celkem)}%"></i><span>${a.hlavni.lesk} / ${a.hlavni.celkem} karet z matiky a češtiny</span></div>
    ${a.splneno ? '' : a.cile.map((c) => `<div class="cil ${a.cil?.id === c.id ? 'muj' : ''}"><span class="cil-ikona">${c.ikona}</span><div class="cil-text"><b>${c.prah} %</b> → ${esc(c.odmena)}<div class="vyzva-bar"><i style="width:${Math.round(100 * c.nad / a.hlavni.celkem)}%"></i><span>${c.nad} / ${a.hlavni.celkem} planet s kartou nad ${c.prah} %</span></div></div>${a.cil?.id === c.id ? '<span class="cil-muj">✔ můj cíl</span>' : `<button class="tl" data-cil="${c.id}">Jdu na to</button>`}</div>`).join('')}
    <small>${a.splneno ? 'Sbírej dál bonusové a legendární karty.' : `Počítá se, když jsou všechny planety s kartou nad prahem najednou. Cíl můžeš změnit, dokud ho nesplníš. Karta bledne pod ${a.prah} %.`} Celkem máš ${a.ziskano} z ${a.celkem} karet.</small>
    <button class="tl" data-akce="album">Otevřít album</button></div></section>`;
}
function album() {
  aktivniTema = null;
  const a = J.stavAlba(st, kurz);
  const skup = [['mat', 'Matematika'], ['cj', 'Čeština'], ['bonus', 'Bonusová galaxie']];
  h(`<div class="horni"><button class="zpet" data-akce="domu">← Základna</button></div><h1 class="nadpis">🃏 ${esc(a.nazev)}</h1>
  <p class="mala">Karta za planetu: porozumění aspoň ${a.prah} % (Mistr) a poražená kometa Popleta. Zamčenou kartou otevřeš planetu.</p>
  ${skup.map(([p, n]) => `<h2 class="nadpis">${n} <small>${a.karty.filter((k) => k.predmet === p && k.ziskana).length}/${a.karty.filter((k) => k.predmet === p).length}</small></h2><div class="vkarty">${a.karty.filter((k) => k.predmet === p).map((k) => kartaHTML(k)).join('')}</div>`).join('')}
  <h2 class="nadpis">Legendární</h2><div class="vkarty">${a.karty.filter((k) => k.specialni).map((k) => kartaHTML(k)).join('')}</div>`);
  na('[data-akce="domu"]', domu);
  na('.vkarta[data-tema]', (e) => obrazovkaTematu(e.currentTarget.dataset.tema));
}
// První cíl je splněný a Tomáš si ještě nevybral: vezme odměnu hned, nebo jde dál na vyšší?
function volbaCile(a, dal) {
  const [nizsi, vyssi] = [...a.cile].sort((x, y) => x.prah - y.prah);
  h(`<section class="oznameni"><h1>Máš všechny planety nad ${nizsi.prah} %! ${nizsi.ikona}</h1>
    <p>Teď se rozhodni. Odměnu dostaneš <b>jednu</b>:</p>
    <div class="cil-volba">
      <button class="tl hlavni" data-cil="${nizsi.id}">${nizsi.ikona} Beru ${esc(nizsi.odmena)}</button>
      ${vyssi && vyssi !== nizsi ? `<button class="tl" data-cil="${vyssi.id}">${vyssi.ikona} Jdu dál na ${vyssi.prah} % – ${esc(vyssi.odmena)}</button>` : ''}
    </div>
    <p class="mala">Rozmyslet se můžeš i později – volbu najdeš v albu na základně.</p>
    <button class="tl" data-akce="pozdeji">Rozmyslím si to</button></section>`);
  na('[data-cil]', (e) => { J.zvolCil(st, e.currentTarget.dataset.cil); uloz(); if (!ukazKarty(dal)) dal(); });
  na('[data-akce="pozdeji"]', () => { st.album = { ...(st.album || {}), odlozeno: J.dnes() }; uloz(); dal(); });
}

// Ukáže nově získané karty (a splněné album). Vrací true, když něco ukázal.
function ukazKarty(dal) {
  const r = J.zkontrolujKarty(st, kurz);
  if (!r.nove.length && !r.album && !r.volba) return false;
  uloz();
  const a = J.stavAlba(st, kurz);
  if (!r.nove.length && r.volba) { volbaCile(a, dal); return true; }
  konfety(r.album ? 120 : 60);
  if (r.volba) dal = ((d) => () => { if (!ukazKarty(d)) d(); })(dal);
  h(`<section class="oznameni"><h1>${r.album ? `Cíl splněn! ${a.cil.ikona} 🎉` : r.nove.length > 1 ? 'Nové karty do alba!' : 'Nová karta do alba!'}</h1>
    <div class="vkarty stred">${r.nove.map((k) => kartaHTML(k, r.nove.length <= 3)).join("")}</div>
    ${r.album ? `<p class="vyzva-velka">Všech ${a.hlavni.celkem} planet s kartou je nad ${a.cil.prah} %! Řekni ${a.od === 'táta' ? 'tátovi' : esc(a.od)}: ${esc(a.cil.odmena)} 🎁</p>` : `<p>Karty z matiky a češtiny: <b>${a.hlavni.lesk}/${a.hlavni.celkem}</b>.</p>`}
    <button class="tl hlavni" data-akce="dal">Pokračovat ▶</button></section>`);
  na('[data-akce="dal"]', dal);
  return true;
}

function vyzvaSplnena(dal) {
  const v = J.stavVyzvy(st, kurz);
  konfety(120); setTimeout(() => konfety(80), 1200);
  oznameni(`🎴 ${esc(v.nazev)} SPLNĚNA!`, `<p class="velke-cislo">${v.celkem} / ${v.celkem} témat nad ${v.prah} %</p><p>Tomáši, dokázal jsi to! Teď jdi za ${v.od === 'táta' ? 'tátou' : esc(v.od)} – slíbil ti <b>${esc(v.odmena)}</b>.</p><p class="mala">Splněno ${v.splneno.split('-').reverse().join('. ')}. Rodiče to uvidí i ve svém souhrnu.</p>`, dal);
}

function sadaUloh(sadaId, tid, did) {
  const t = kurz.tema(tid), ul = kurz.sady[sadaId].ulohy;
  let i = ul.findIndex((x) => !(st.pevne[x.id]?.ok));
  if (i < 0) i = 0;
  const beh = { ok: 0, n: 0 };
  const dalsi = () => {
    if (i >= ul.length) {
      aktivniTema = null;
      const nove = J.zkontrolujOdznaky(st, kurz);
      uloz();
      if (beh.ok === beh.n && beh.n) konfety(40);
      return oznameni('Příklady z hodiny hotové ✔', `<p>${beh.ok} z ${beh.n} napoprvé. ${beh.ok < beh.n ? 'Kde to drhlo, zkus znovu – úlohy s chybou se příště nabídnou první.' : 'Paráda, paní učitelka bude koukat!'}</p>${odznakyOznam(nove)}`, domu);
    }
    const u = vytvorUlohu(kurz, t, t.dovednosti.find((d) => d.id === did), { st, uloha: ul[i].id });
    const horni = () => `<div class="horni"><button class="zpet" data-akce-zpet>✕</button><div class="postup-kola">${ul.map((x, j) => `<i class="${j < i ? 'h' : j === i ? 'a' : ''}"></i>`).join('')}</div><div class="combo">📌</div></div>`;
    uloha(u, {
      rezim: 'trenink', horni, popisek: `Otázka ${i + 1} z ${ul.length}`,
      hotovo: (r) => {
        J.zapisUlohu(st, { tid, did, vysledek: r.vysledek, chyba: r.chyba, past: r.past });
        const p = (st.pevne[u.pevne] = st.pevne[u.pevne] || { n: 0, ok: 0 }); p.n++; if (r.vysledek === 'ok') p.ok++;
        beh.n++; if (r.vysledek === 'ok') beh.ok++;
        i++; uloz(); dalsi();
      },
    });
    hookZpet(domu);
  };
  dalsi();
}

function domu() {
  aktivniTema = null;
  if (J.zkontrolujVyzvu(st, kurz)) { uloz(); return vyzvaSplnena(domu); }
  if (ukazKarty(domu)) return;
  const mat = J.doporuceneTema(st, kurz, 'mat'), cj = J.doporuceneTema(st, kurz, 'cj');
  const vd = J.vetyDne(st, kurz.vety.length);
  const d = st.dny[J.dnes()] || { uloh: 0, vety: 0 };
  uloz();
  const pocet = (p) => kurz.predmety[p].temata.length;
  const prumer = (p) => Math.round(kurz.predmety[p].temata.reduce((a, t) => a + J.porozumeni(st, t), 0) / pocet(p));
  h(`${hlavicka()}
  ${ukolyHTML()}
  ${albumHTML()}
  ${vyzvaHTML()}
  <section class="mise">
    <h2>🛰️ Dnešní mise</h2>
    <button class="mise-ukol ${d.uloh >= 10 ? 'hotovo' : ''}" data-tema="${mat.id}" data-akce="trenink"><span class="mu-ikona">${mat.ikona}</span><span><b>Matematika:</b> ${esc(mat.nazev)}<small>${J.stavTematu(st, mat) === 'nezacato' ? 'začni briefem a pak trénink' : 'jedno kolo tréninku (8 úloh)'}</small></span><span class="mu-stav">${d.uloh >= 10 ? '✔' : '▶'}</span></button>
    <button class="mise-ukol ${vd.hotovo >= J.VET_DENNE ? 'hotovo' : ''}" data-akce="vety"><span class="mu-ikona">✏️</span><span><b>Věty dne:</b> ${vd.hotovo}/${J.VET_DENNE}<small>rozbor krátkých vět, asi 5 minut</small></span><span class="mu-stav">${vd.hotovo >= J.VET_DENNE ? '✔' : '▶'}</span></button>
    <button class="mise-ukol" data-tema="${cj.id}" data-akce="tema"><span class="mu-ikona">${cj.ikona}</span><span><b>Čeština:</b> ${esc(cj.nazev)}<small>doporučená planeta</small></span><span class="mu-stav">▶</span></button>
  </section>
  <section class="galaxie mat"><h2>Matematika <small>${prumer('mat')} %</small></h2><div class="planety">${kurz.predmety.mat.temata.map(planeta).join('')}</div></section>
  <section class="galaxie cj"><h2>Čeština <small>${prumer('cj')} %</small></h2><div class="planety">${kurz.predmety.cj.temata.map(planeta).join('')}</div></section>
  <section class="galaxie bonus"><h2>Bonusová galaxie <small>další kapitoly a ostatní předměty, 📝 = brzy test</small></h2><div class="planety">${kurz.predmety.bonus.temata.map(planeta).join('')}</div></section>
  <footer class="paticka">
    <button class="tl" data-akce="album">🃏 Album</button>
    <button class="tl" data-akce="odznaky">🏅 Odznaky (${Object.keys(st.odznaky).length}/${Object.keys(J.ODZNAKY).length})</button>
    <button class="tl" data-akce="rodice">👪 Pro rodiče</button>
  </footer>`);
  na('.planeta, .chip', (e) => { e.stopPropagation(); obrazovkaTematu(e.currentTarget.dataset.tema); });
  na('.album-pruh [data-cil]', (e) => { J.zvolCil(st, e.currentTarget.dataset.cil); uloz(); domu(); });
  na('.ukol-check[data-ukol]', (e) => { const id = e.currentTarget.dataset.ukol; if (st.ukoly[id]) delete st.ukoly[id]; else { st.ukoly[id] = J.dnes(); J.pridejXP(st, 15); bublina('+15 ⚡'); } uloz(); domu(); });
  na('[data-akce]', (e) => {
    const a = e.currentTarget.dataset.akce, tid = e.currentTarget.dataset.tema;
    if (a === 'trenink') { const t = kurz.tema(tid); if (!st.temata[tid]?.lekce) brief(t); else trenink(t); }
    else if (a === 'tema') obrazovkaTematu(tid);
    else if (a === 'vety') vetyDne();
    else if (a === 'odznaky') odznaky();
    else if (a === 'album') album();
    else if (a === 'rodice') rodice();
    else if (a === 'list') pracovniList(e.currentTarget.dataset.list);
    else if (a === 'sada') { const d = e.currentTarget.dataset; const t = kurz.tema(d.tema); if (!st.temata[d.tema]?.lekce) brief(t); else sadaUloh(d.sada, d.tema, d.dov); }
  });
}

// ---------- planeta (téma) ----------
function obrazovkaTematu(tid) {
  aktivniTema = null;
  if (ukazKarty(() => obrazovkaTematu(tid))) return;
  const t = kurz.tema(tid), ts = J.tema(st, tid), p = J.porozumeni(st, t), u = J.uroven(p);
  const kontrolaOK = p >= J.ODEMKNI_KONTROLU, splneno = ts.kontrola?.splneno;
  h(`<div class="horni"><button class="zpet" data-akce="domu">← Základna</button></div>
  <section class="tema-hlava ${barvaPredmetu[t.predmet]}">
    <div class="th-kruh">${prstenec(p, 120)}<span class="th-ikona">${t.ikona}</span></div>
    <div><h1>${esc(t.nazev)}</h1><p>${esc(t.popis)}</p><p class="th-uroven u-${u.id}">Porozumění <b>${p} %</b> · ${u.nazev}${splneno ? ' · ⭐ kontrola splněna' : ''}</p>${(() => { const v = J.stavVyzvy(st, kurz); return v && v.temata.some((x) => x.id === t.id) ? `<p class="th-vyzva">🎴 ${p >= v.prah ? `Tohle téma už do výzvy počítá (${v.nad}/${v.celkem}).` : `Do výzvy chybí ${v.prah - p} %.`}</p>` : ''; })()}</div>
  </section>
  <section class="kroky-tematu">
    <button class="krok-t ${ts.lekce ? 'hotovo' : 'dalsi'}" data-akce="brief"><span>📖</span><b>1. Brief</b><small>${ts.lekce ? 'přečteno – můžeš si ho zopakovat' : 'krátký výklad, začni tady'}</small></button>
    <button class="krok-t ${ts.lekce && !kontrolaOK ? 'dalsi' : ''}" data-akce="trenink"><span>🏋️</span><b>2. Trénink</b><small>kolo ${J.KOLO} úloh, porozumění roste</small></button>
    <button class="krok-t ${kontrolaOK ? (splneno ? 'hotovo' : 'dalsi') : 'zamceno'}" data-akce="kontrola"><span>☄️</span><b>3. Souboj s kometou</b><small>${kontrolaOK ? `${J.KONTROLA_ULOH} úloh bez nápovědy, smíš 1 chybu` : `odemkne se při ${J.ODEMKNI_KONTROLU} % porozumění`}</small></button>
  </section>
  <section class="dovednosti"><h2>Co se tu učíš</h2>${t.dovednosti.map((d) => {
    const s = Math.round(100 * J.skoreDovednosti(ts.dov[d.id]));
    return `<div class="dov"><span>${esc(d.nazev)}</span><div class="dov-bar"><i style="width:${s}%" class="u-${J.uroven(s).id}"></i></div><small>${s} %</small></div>`;
  }).join('')}</section>`);
  na('[data-akce]', (e) => {
    const a = e.currentTarget.dataset.akce;
    if (a === 'domu') domu();
    else if (a === 'brief') brief(t);
    else if (a === 'trenink') (ts.lekce ? trenink(t) : brief(t));
    else if (a === 'kontrola' && kontrolaOK) kontrola(t);
  });
}

// ---------- brief ----------
function brief(t) {
  aktivniTema = t.id;
  let i = 0, spravne = 0, otazek = 0;
  const odpovezeno = {};
  const kresli = () => {
    const k = t.lekce[i], posledni = i === t.lekce.length - 1, ot = k.otazka;
    const muzeDal = !ot || odpovezeno[i] != null;
    h(`<div class="horni"><button class="zpet" data-akce="zpet">← ${esc(t.nazev)}</button><div class="tecky">${t.lekce.map((x, j) => `<i class="${j < i ? 'h' : j === i ? 'a' : ''}"></i>`).join('')}</div></div>
    <article class="karta ${barvaPredmetu[t.predmet]}">
      <div class="karta-kvido">${KVIDO}</div>
      <h2>${esc(k.nadpis)}</h2>
      <div class="karta-text">${textLekce(k.text, t.id === 'urceni')}</div>
      ${ot ? `<div class="mini-otazka"><p><b>Rozumíš?</b> ${esc(ot.text)}</p><div class="volby">${ot.moznosti.map((m, j) => `<button class="volba ${odpovezeno[i] != null ? (j === ot.spravne ? 'spravne' : j === odpovezeno[i] ? 'spatne' : '') : ''}" data-j="${j}" ${odpovezeno[i] != null ? 'disabled' : ''}>${esc(m)}</button>`).join('')}</div>
        ${odpovezeno[i] != null ? `<p class="vysvetleni ${odpovezeno[i] === ot.spravne ? 'ok' : 'ne'}">${odpovezeno[i] === ot.spravne ? '✔ Přesně tak! ' : '✘ Ne tak docela. '}${esc(ot.vysvetleni || '')}</p>` : ''}</div>` : ''}
    </article>
    <div class="dole">
      ${i > 0 ? '<button class="tl" data-akce="pred">← Zpět</button>' : '<span></span>'}
      <button class="tl hlavni" data-akce="dal" ${muzeDal ? '' : 'disabled'}>${posledni ? 'Hotovo, jdu trénovat ▶' : 'Dál →'}</button>
    </div>`);
    na('.volba', (e) => {
      const j = Number(e.currentTarget.dataset.j);
      odpovezeno[i] = j; otazek++;
      if (j === ot.spravne) { spravne++; J.pridejXP(st, 5); bublina('+5 ⚡'); }
      kresli();
    });
    na('[data-akce]', (e) => {
      const a = e.currentTarget.dataset.akce;
      if (a === 'zpet') obrazovkaTematu(t.id);
      else if (a === 'pred') { i--; kresli(); }
      else if (a === 'dal') {
        if (!posledni) { i++; kresli(); return; }
        const ts = J.tema(st, t.id), poprve = !ts.lekce;
        ts.lekce = { kdy: J.dnes(), spravne, otazek };
        if (poprve) { J.pridejXP(st, 20); bublina('+20 ⚡'); }
        const nove = J.zkontrolujOdznaky(st, kurz);
        uloz();
        if (nove.length) { konfety(20); oznameni(`Brief hotový!`, odznakyOznam(nove), () => trenink(t)); } else trenink(t);
      }
    });
  };
  kresli();
}

function oznameni(nadpis, html, dal) {
  h(`<section class="oznameni"><div class="kvido-velky">${KVIDO}</div><h1>${nadpis}</h1>${html}<button class="tl hlavni" data-akce="dal">Pokračovat ▶</button></section>`);
  na('[data-akce]', dal);
}

// ---------- úloha: vykreslení a vyhodnocení ----------
// rezim: 'trenink' | 'kontrola' | 'vety'. hotovo(vysledek) se zavolá po Dál.
const POCHVALY = ['Výborně!', 'Přesně tak!', 'Paráda!', 'Trefa!', 'Super!', 'Jako z praku!'];
const INSTRUKCE = {
  po: 'Klepni na <b>podmět</b>. Když ve větě není, zapni „podmět nevyjádřený“.',
  pr: 'Klepni na <b>přísudek</b> – celý, i když má víc slov.',
  pt: 'Klepni na všechny <b>předměty</b>.',
  pa: 'Klepni na všechny <b>přívlastky</b>.',
  'pk,pn': 'Najdi přívlastky a urči je: <b>shodný</b>, nebo <b>neshodný</b>?',
  'po,pr': 'Najdi <b>základní skladební dvojici</b>: podmět a přísudek.',
  'po,pr,pt': 'Označ <b>podmět, přísudek a předměty</b>.',
  'po,pr,pt,pa': '<b>Celý rozbor:</b> podmět, přísudek, předměty a přívlastky. Ostatní slova nech bez barvy.',
  pu: 'Klepni na všechna <b>příslovečná určení</b> (kde? kdy? jak? proč?). Předložky neřeš.',
  'po,pr,pt,pa,pu': '<b>Celý rozbor včetně příslovečných určení:</b> každé slovo kromě předložek a spojek má svou barvu.',
};

function uloha(u, { rezim, horni, hotovo, popisek }) {
  const t = kurz.tema(u.tid);
  aktivniTema = u.tid;
  let pokus = 0, napoveda = false, konec = false, vysledek = null;
  let posledniPast = null, posledniZamena = null, prvniOdpoved = null;
  // stav vstupů, aby přežil překreslení
  let hodnoty = u.typ === 'pomer' ? u.odpoved.map(() => '') : '';
  const spatneVolby = new Set();
  let zvolena = null;
  const barvy = u.typ === 'rozbor' ? u.veta.slova.map(() => null) : null;
  let pero = u.typ === 'rozbor' ? u.pera[0] : null, nevyj = false, chybnaSlova = new Set();
  const start = Date.now();
  window.__tomasUloha = u; // pro testy

  const vstup = () => {
    const dis = konec ? 'disabled' : '';
    if (u.typ === 'cislo') return `<div class="vstup">${u.pred ? `<span class="pred">${esc(u.pred)}</span>` : ''}<input id="odp" inputmode="decimal" autocomplete="off" enterkeyhint="done" value="${esc(hodnoty)}" ${dis}>${u.jednotka ? `<span class="jednotka">${esc(u.jednotka)}</span>` : ''}</div>`;
    if (u.typ === 'pomer') return `<div class="vstup pomer">${hodnoty.map((x, i) => `${i ? '<span class="dvojtecka">:</span>' : ''}<input class="pp" inputmode="numeric" autocomplete="off" value="${esc(x)}" ${dis}>`).join('')}</div>`;
    if (u.typ === 'volba') {
      return `<div class="volby velke">${u.moznosti.map((m, j) => {
        const c = (konec && j === u.spravne) || (j === zvolena && vysledek && vysledek !== 'chyba') ? 'spravne' : spatneVolby.has(j) ? 'spatne' : '';
        return `<button class="volba ${c}" data-j="${j}" ${konec || spatneVolby.has(j) ? 'disabled' : ''}>${m}</button>`;
      }).join('')}</div>`;
    }
    if (u.typ === 'rozbor') {
      const v = u.veta;
      return `<p class="instrukce">${INSTRUKCE[u.pera.join(',')] || 'Označ větné členy.'}</p>
      ${u.pera.length > 1 ? `<div class="pera">${u.pera.map((p) => `<button class="pero r-${p} ${p === pero ? 'aktivni' : ''}" data-pero="${p}">${esc(kurz.nazvyPer[p])}</button>`).join('')}</div>` : ''}
      <div class="rozbor">${v.slova.map((w, i) => `<button class="slovo ${barvy[i] ? 'r-' + barvy[i] : ''} ${chybnaSlova.has(i) ? 'chybne' : ''} ${w.neutralni ? 'neutralni' : ''}" data-i="${i}" ${konec ? 'disabled' : ''}>${esc(w.text)}</button>${w.interp ? `<span class="interp">${esc(w.interp)}</span>` : ''}`).join(' ')}</div>
      ${u.pera.includes('po') ? `<button class="nevyj-tl ${nevyj ? 'zap' : ''}" data-akce="nevyj" ${konec ? 'disabled' : ''}>${nevyj ? '☑' : '☐'} podmět nevyjádřený (já, ty, on, my…)</button>` : ''}`;
    }
    return '';
  };

  const ctiVstupy = () => {
    if (u.typ === 'cislo' && $('#odp')) hodnoty = $('#odp').value;
    if (u.typ === 'pomer' && $('.pp')) hodnoty = $$('.pp').map((x) => x.value);
  };

  const kresli = (zpetna = '') => {
    h(`${horni()}
    <article class="uloha ${barvaPredmetu[t.predmet]}">
      <div class="uloha-stitek">${t.ikona} ${esc(popisek || t.dovednosti.find((d) => d.id === u.did)?.nazev || '')}</div>
      ${u.kontextHTML || ''}
      ${u.typ === 'rozbor' ? '' : `<div class="zadani">${u.zadani}</div>`}
      ${vstup()}
      <div id="zpetna">${zpetna}</div>
    </article>
    <div class="dole">
      ${rezim === 'trenink' && !konec && !napoveda ? '<button class="tl" data-akce="napoveda">💡 Nápověda</button>' : '<span></span>'}
      ${konec ? '<button class="tl hlavni" data-akce="dal">Dál ▶</button>' : u.typ === 'volba' ? '' : '<button class="tl hlavni" data-akce="kontrola">Zkontrolovat ✔</button>'}
    </div>`);
    const prvni = $('#odp') || $('.pp');
    if (prvni && !konec && !('ontouchstart' in window)) prvni.focus({ preventScroll: true });
    if (konec) $('[data-akce="dal"]')?.focus({ preventScroll: true });
    $$('input').forEach((el) => el.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); over(); } }));
    na('.volba', (e) => over(Number(e.currentTarget.dataset.j)));
    na('.pero', (e) => { pero = e.currentTarget.dataset.pero; $$('.pero').forEach((b) => b.classList.toggle('aktivni', b.dataset.pero === pero)); });
    na('.slovo', (e) => {
      if (konec) return;
      const i = Number(e.currentTarget.dataset.i);
      barvy[i] = barvy[i] === pero ? null : pero;
      chybnaSlova.delete(i);
      e.currentTarget.className = `slovo ${barvy[i] ? 'r-' + barvy[i] : ''} ${u.veta.slova[i].neutralni ? 'neutralni' : ''}`;
    });
    na('[data-akce]', (e) => {
      const a = e.currentTarget.dataset.akce;
      if (a === 'kontrola') over();
      else if (a === 'dal') dal();
      else if (a === 'nevyj') { nevyj = !nevyj; e.currentTarget.classList.toggle('zap', nevyj); e.currentTarget.textContent = `${nevyj ? '☑' : '☐'} podmět nevyjádřený (já, ty, on, my…)`; }
      else if (a === 'napoveda') { ctiVstupy(); napoveda = true; kresli(napovedaHTML()); }
    });
  };

  const napovedaHTML = () => {
    if (u.typ === 'rozbor') {
      const prs = u.veta.slova.filter((w) => w.znacka === 'pr').map((w) => w.text).join(' ');
      return `<div class="napoveda">💡 ${u.pera.map((p) => `<b>${esc(kurz.nazvyPer[p])}</b>: ${esc(kurz.pera[p].otazka)}`).join('<br>')}${u.pera.some((p) => p !== 'pr') && prs ? `<br>Začni přísudkem: <b>${esc(prs)}</b>.` : ''}</div>`;
    }
    return `<div class="napoveda">💡 ${u.kroky[0] || 'Zkus si to nakreslit.'}</div>`;
  };

  const textOdpovedi = (odp) => (u.typ === 'pomer' ? odp.join(' : ') : u.typ === 'volba' ? cistyText(u.moznosti[odp] || '') : String(odp));
  const textSpravne = () => (u.typ === 'cislo' ? `${u.pred ? u.pred + ' ' : ''}${fmt(u.odpoved)}${u.jednotka ? ' ' + u.jednotka : ''}` : u.typ === 'pomer' ? u.odpoved.join(' : ') : u.typ === 'volba' ? u.moznosti[u.spravne] : '');
  const postupHTML = () => `<div class="postup-nadpis">Postup:</div><ol class="postup">${u.kroky.map((k) => `<li>${k}</li>`).join('')}</ol>`;

  const over = (volba) => {
    if (konec) { dal(); return; }
    ctiVstupy();
    let r;
    if (u.typ === 'rozbor') {
      r = zkontrolujRozbor(u.veta, u.pera, barvy, nevyj);
      if (!r.ok) posledniZamena = r.zamena;
    } else {
      const odp = u.typ === 'volba' ? volba : hodnoty;
      r = zkontroluj(u, odp);
      if (r.neplatne) { kresli('<div class="info">Napiš odpověď číslem (desetinná čárka je v pořádku).</div>'); return; }
      if (r.upozorneni) { kresli(`<div class="info">🙂 ${esc(r.upozorneni)}</div>`); return; }
      if (prvniOdpoved == null) prvniOdpoved = textOdpovedi(odp);
      if (!r.ok && r.past) posledniPast = r.past.msg;
      if (!r.ok && u.urci) posledniZamena = [[u.urci.ocek, u.urci.moznosti[odp]]];
      if (u.typ === 'volba') { zvolena = volba; if (!r.ok) spatneVolby.add(volba); }
    }
    pokus++;
    if (r.ok) {
      vysledek = pokus === 1 && !napoveda ? 'ok' : 'castecne';
      konec = true;
      const xp = vysledek === 'ok' ? 10 : 4;
      J.pridejXP(st, xp);
      const pozn = u.typ === 'rozbor' && u.veta.pozn ? `<p class="mala">${esc(u.veta.pozn)}</p>` : '';
      kresli(`<div class="vysledek ok">✔ ${vysledek === 'ok' ? POCHVALY[Math.floor(Math.random() * POCHVALY.length)] : 'Správně!'} <span class="xp">+${xp} ⚡</span></div>${pozn}`);
      return;
    }
    // Chyba: v tréninku a ve větách dne jeden opravný pokus, v kontrole hned konec.
    if (pokus === 1 && rezim !== 'kontrola' && !(u.typ === 'volba' && u.moznosti.length <= 2)) {
      if (u.typ === 'rozbor') {
        chybnaSlova = new Set(r.chyby.map((c) => c.i));
        kresli(`<div class="vysledek ne">Skoro! ${r.chyby.length ? `Červeně orámovaná slova (${r.chyby.length}) máš špatně.` : ''}${r.nevyjChyba ? ` Podívej se ještě na <b>podmět</b>${u.veta.nevyj ? ' – je ve větě vůbec?' : ' – ve větě je.'}` : ''} Oprav to.</div>`);
      } else {
        kresli(`<div class="vysledek ne">${posledniPast ? `🪤 ${esc(posledniPast)}` : 'Tohle nesedí. Zkus to ještě jednou.'}</div>`);
      }
      return;
    }
    vysledek = 'chyba';
    konec = true;
    if (u.typ === 'rozbor') {
      u.veta.slova.forEach((w, i) => { barvy[i] = ocekavanePero(w, u.pera); });
      nevyj = !!u.veta.nevyj;
      chybnaSlova = new Set();
      kresli(`<div class="vysledek ne">Takhle je to správně:</div><ul class="postup">${u.kroky.map((k) => `<li>${esc(k)}</li>`).join('')}</ul>`);
    } else {
      kresli(`<div class="vysledek ne">${posledniPast ? `🪤 ${esc(posledniPast)}<br>` : ''}Správně je <b>${textSpravne()}</b>.</div>${postupHTML()}`);
    }
  };

  const dal = () => {
    const chyba = vysledek === 'ok' ? null : {
      zadani: u.typ === 'rozbor' ? `Rozbor: ${u.veta.slova.map((w) => w.text + w.interp).join(' ')} (${u.pera.map((p) => kurz.nazvyPer[p]).join(', ')})` : cistyText(u.zadani),
      odp: u.typ === 'rozbor' ? (vysledek === 'castecne' ? 'opravil napodruhé' : 'nezvládl') : (prvniOdpoved ?? '–') + (vysledek === 'castecne' ? (pokus === 1 ? ' (s nápovědou)' : ' → pak opravil') : ''),
      spravne: u.typ === 'rozbor' ? u.kroky.slice(0, u.pera.length).join('; ') : cistyText(textSpravne()),
    };
    hotovo({ vysledek, cas: Date.now() - start, chyba, past: posledniPast, zamena: posledniZamena });
  };

  kresli('');
}

// ---------- trénink ----------
function trenink(t, kolo = { i: 0, ok: 0, chyb: 0, fronta: [], xp0: null, p0: null, nedavne: new Set(), minula: null }) {
  if (kolo.xp0 === null) { kolo.xp0 = st.xp || 0; kolo.p0 = J.porozumeni(st, t); }
  if (kolo.i >= J.KOLO) return konecKola(t, kolo);
  let u;
  const opakovani = kolo.fronta.findIndex((f) => f.za <= 0);
  kolo.fronta.forEach((f) => f.za--);
  if (opakovani >= 0) { const f = kolo.fronta.splice(opakovani, 1)[0]; u = vytvorUlohu(kurz, t, t.dovednosti.find((d) => d.id === f.did), { st, nedavne: kolo.nedavne }); }
  else {
    const di = J.vyberDovednost(st, t, Math.random, kolo.minula);
    kolo.minula = di;
    u = vytvorUlohu(kurz, t, t.dovednosti[di], { st, nedavne: kolo.nedavne });
  }
  kolo.nedavne.add(u.klic);
  const horni = () => `<div class="horni"><button class="zpet" data-akce-zpet>✕</button><div class="postup-kola">${[...Array(J.KOLO).keys()].map((j) => `<i class="${j < kolo.i ? 'h' : j === kolo.i ? 'a' : ''}"></i>`).join('')}</div><div class="combo">${kolo.serie >= 2 ? `🔥×${kolo.serie}` : ''}</div></div>`;
  uloha(u, {
    rezim: 'trenink', horni,
    hotovo: (r) => {
      J.zapisUlohu(st, { tid: t.id, did: u.did, vysledek: r.vysledek, chyba: r.chyba, past: r.past, zamena: r.zamena });
      if (u.pevne) { const p = (st.pevne[u.pevne] = st.pevne[u.pevne] || { n: 0, ok: 0 }); p.n++; if (r.vysledek === 'ok') p.ok++; }
      if (r.vysledek === 'ok') { kolo.ok++; kolo.serie = (kolo.serie || 0) + 1; if (kolo.serie >= 3) J.pridejXP(st, Math.min(kolo.serie, 5)); }
      else { kolo.serie = 0; if (r.vysledek === 'chyba') { kolo.chyb++; if (!kolo.fronta.some((f) => f.did === u.did)) kolo.fronta.push({ did: u.did, za: 2 }); } }
      kolo.i++;
      uloz();
      trenink(t, kolo);
    },
  });
  hookZpet(() => obrazovkaTematu(t.id));
}
// Křížek v hlavičce se po překreslení úlohy musí navázat znovu.
let zpetFn = null;
function hookZpet(fn) { zpetFn = fn; }
app.addEventListener('click', (e) => { if (e.target.closest('[data-akce-zpet]') && zpetFn) { uloz(); zpetFn(); } });

function konecKola(t, kolo) {
  aktivniTema = null;
  const p1 = J.porozumeni(st, t), xp = (st.xp || 0) - kolo.xp0;
  const nove = J.zkontrolujOdznaky(st, kurz, { cisteKolo: kolo.ok === J.KOLO });
  if (J.zkontrolujVyzvu(st, kurz)) { uloz(); return vyzvaSplnena(() => obrazovkaTematu(t.id)); }
  uloz();
  const vy = J.stavVyzvy(st, kurz), vVyzve = vy && vy.temata.some((x) => x.id === t.id);
  const vyzvaRadek = !vVyzve || vy.splneno ? '' : kolo.p0 < vy.prah && p1 >= vy.prah ? `<p class="odemceno">🎴 Další téma nad ${vy.prah} %! Výzva: ${vy.nad}/${vy.celkem}</p>` : `<p class="mala">🎴 Výzva: ${vy.nad}/${vy.celkem} témat nad ${vy.prah} %${p1 < vy.prah ? ` · tady chybí ${vy.prah - p1} %` : ''}</p>`;
  if (kolo.ok >= J.KOLO - 1 || nove.length) konfety(kolo.ok === J.KOLO ? 50 : 25);
  const odemceno = kolo.p0 < J.ODEMKNI_KONTROLU && p1 >= J.ODEMKNI_KONTROLU;
  h(`<section class="oznameni">
    <div class="kvido-velky">${KVIDO}</div>
    <h1>${kolo.ok === J.KOLO ? 'Bez chyby! 🌟' : kolo.ok >= 6 ? 'Skvělé kolo!' : kolo.ok >= 4 ? 'Dobrá práce!' : 'Trénink dělá mistra!'}</h1>
    <p class="velke-cislo">${kolo.ok} / ${J.KOLO} napoprvé</p>
    <div class="zmena-porozumeni"><span>Porozumění</span><div class="dov-bar velky"><i style="width:${kolo.p0}%" class="pred"></i><i style="width:${p1}%" class="u-${J.uroven(p1).id} anim"></i></div><b>${kolo.p0} % → ${p1} %</b></div>
    <p>+${xp} ⚡</p>
    ${odemceno ? '<p class="odemceno">☄️ Odemkl jsi souboj s kometou!</p>' : ''}
    ${vyzvaRadek}
    ${odznakyOznam(nove)}
    <div class="dole stred">
      <button class="tl" data-akce="planeta">Na planetu</button>
      ${p1 >= J.ODEMKNI_KONTROLU && !st.temata[t.id]?.kontrola?.splneno ? '<button class="tl" data-akce="kontrola">☄️ Souboj</button>' : ''}
      <button class="tl hlavni" data-akce="znovu">Další kolo ▶</button>
    </div></section>`);
  na('[data-akce]', (e) => {
    const a = e.currentTarget.dataset.akce;
    if (a === 'planeta') obrazovkaTematu(t.id);
    else if (a === 'kontrola') kontrola(t);
    else trenink(t);
  });
}

// ---------- kontrola: souboj s kometou Popletou ----------
function kontrola(t) {
  const plan = J.planKontroly(st, t), boj = { i: 0, zivoty: J.KONTROLA_ZIVOTY, zasahy: 0, nedavne: new Set() };
  const dalsi = () => {
    if (boj.zasahy >= J.KONTROLA_ULOH - (J.KONTROLA_ZIVOTY - boj.zivoty) && boj.i >= plan.length) return vyhra();
    if (boj.zivoty <= 0) return prohra();
    if (boj.i >= plan.length) return vyhra();
    const u = vytvorUlohu(kurz, t, t.dovednosti[plan[boj.i]], { st, nedavne: boj.nedavne });
    boj.nedavne.add(u.klic);
    const horni = () => `<div class="horni souboj"><button class="zpet" data-akce-zpet>✕</button>
      <div class="kometa-box ${boj.trefa ? 'trefa' : ''}">${KOMETA}<div class="hp">${plan.map((x, j) => `<i class="${j < boj.zasahy ? 'pryc' : ''}"></i>`).join('')}</div></div>
      <div class="zivoty">${'❤️'.repeat(boj.zivoty)}${'🖤'.repeat(J.KONTROLA_ZIVOTY - boj.zivoty)}</div></div>`;
    uloha(u, {
      rezim: 'kontrola', horni, popisek: `Souboj ${boj.i + 1}/${plan.length}`,
      hotovo: (r) => {
        J.zapisUlohu(st, { tid: t.id, did: u.did, vysledek: r.vysledek, chyba: r.chyba, past: r.past, zamena: r.zamena });
        boj.trefa = r.vysledek === 'ok';
        if (r.vysledek === 'ok') boj.zasahy++; else boj.zivoty--;
        boj.i++;
        uloz();
        dalsi();
      },
    });
    hookZpet(() => obrazovkaTematu(t.id));
  };
  const vyhra = () => {
    aktivniTema = null;
    const ts = J.tema(st, t.id), poprve = !ts.kontrola?.splneno;
    ts.kontrola = { splneno: true, kdy: J.dnes(), pokusy: (ts.kontrola?.pokusy || 0) + 1 };
    if (poprve) J.pridejXP(st, 50);
    const nove = J.zkontrolujOdznaky(st, kurz);
    uloz();
    konfety(60);
    oznameni(`Kometa Popleta poražena! ⭐`, `<p>${boj.zasahy} zásahů z ${plan.length}. ${poprve ? 'Planeta dostává hvězdu a ty +50 ⚡.' : 'Hvězdu už máš, ale cvičení se počítá!'}</p>${odznakyOznam(nove)}`, () => obrazovkaTematu(t.id));
  };
  const prohra = () => {
    aktivniTema = null;
    const ts = J.tema(st, t.id);
    ts.kontrola = { ...(ts.kontrola || {}), splneno: !!ts.kontrola?.splneno, pokusy: (ts.kontrola?.pokusy || 0) + 1 };
    uloz();
    oznameni('Kometa uletěla…', '<p>Dvě chyby a Popleta zmizela v mlhovině. Dej si jedno kolo tréninku a zkus to znovu – příště ji dostaneš!</p>', () => obrazovkaTematu(t.id));
  };
  dalsi();
}

// ---------- Věty dne ----------
function vetyDne() {
  const vd = J.vetyDne(st, kurz.vety.length);
  const t = kurz.tema('rozbor');
  if (vd.hotovo >= vd.idx.length) {
    oznameni('Věty dne máš hotové ✔', `<p>Dnes už je splněno. Chceš ještě? Zkus <b>Velký rozbor věty</b> – tam je vět dost.</p>`, domu);
    return;
  }
  const i = vd.idx[vd.hotovo], veta = kurz.vety[i];
  const pera = vyhovuje(veta, { musi: ['pudruh'] }) ? ['po', 'pr', 'pt', 'pa', 'pu'] : ['po', 'pr', 'pt', 'pa'];
  const u = { typ: 'rozbor', veta, vetaIdx: i, pera, tid: 'rozbor', did: 'cely', klic: 'v' + i, kroky: (() => { const sk = {}; veta.slova.forEach((w) => { const p = ocekavanePero(w, pera); if (p) (sk[p] = sk[p] || []).push(w.text); }); return pera.map((p) => (p === 'po' && veta.nevyj && !sk.po ? `podmět: nevyjádřený (${veta.nevyj})` : `${kurz.nazvyPer[p]}: ${sk[p] ? sk[p].join(', ') : 've větě není'}`)).concat(veta.pozn ? [veta.pozn] : []); })() };
  const horni = () => `<div class="horni"><button class="zpet" data-akce-zpet>✕</button><div class="postup-kola">${vd.idx.map((x, j) => `<i class="${j < vd.hotovo ? 'h' : j === vd.hotovo ? 'a' : ''}"></i>`).join('')}</div><div class="combo">✏️ Věty dne</div></div>`;
  uloha(u, {
    rezim: 'vety', horni, popisek: `Věta ${vd.hotovo + 1} z ${vd.idx.length}`,
    hotovo: (r) => {
      J.zapisUlohu(st, { tid: 'rozbor', did: 'cely', vysledek: r.vysledek, chyba: r.chyba, zamena: r.zamena });
      J.zapisVetu(st, i, r.vysledek === 'ok');
      vd.hotovo++;
      if (r.vysledek !== 'ok') vd.chyb++;
      const d = (st.dny[J.dnes()] = st.dny[J.dnes()] || { cas: 0, uloh: 0, spravne: 0, vety: 0 });
      d.vety = vd.hotovo;
      if (vd.hotovo >= vd.idx.length) {
        J.pridejXP(st, 30);
        const nove = J.zkontrolujOdznaky(st, kurz);
        uloz();
        konfety(40);
        aktivniTema = null;
        oznameni('Věty dne splněny! ✏️', `<p>${vd.idx.length - vd.chyb} z ${vd.idx.length} bez chyby. +30 ⚡. Zítra tu budou nové.</p>${odznakyOznam(nove)}`, domu);
      } else { uloz(); vetyDne(); }
    },
  });
  hookZpet(domu);
}

// ---------- pracovní list ----------
function pracovniList(id, zpet = domu) {
  aktivniTema = null;
  const L = kurz.ukoly.listy[id];
  const ul = (st.listy[id] = st.listy[id] || { odpovedi: {}, upraveno: null });
  const pocty = () => J.stavListu(st, L);
  const sekceStav = (s, ss) => (s.min ? `${Math.min(ss.vyplneno, s.min)}/${s.min}${ss.vyplneno >= s.min ? ' ✔' : ''}` : `${ss.vyplneno}/${ss.celkem}`);
  const attr = (t) => esc(t).replace(/"/g, '&quot;');
  const s0 = pocty();
  h(`<div class="horni tisk-skryt"><button class="zpet" data-akce="zpet">← Zpět</button><div class="combo">📝 Pracovní list</div></div>
  <section class="list">
    <h1>${esc(L.nazev)}</h1>
    <p class="mala">${JMENO}${L.od ? ` · zadala ${esc(L.od)}` : ''}</p>
    <p class="tisk-skryt">${L.uvod}</p>
    ${L.videa?.length ? `<div class="list-videa tisk-skryt">${L.videa.map((v, i) => `<a class="tl" href="${v.url}" target="_blank" rel="noopener">▶ ${esc(v.nazev || 'Video ' + (i + 1))} ↗</a>`).join('')}</div>` : ''}
    ${L.sekce.map((s, si) => `<div class="list-sekce" data-sekce="${s.id}"><h2>${esc(s.nadpis)} <small class="list-pocet">${sekceStav(s, s0.sekce[si])}</small></h2>${s.pozn ? `<p class="mala">${esc(s.pozn)}</p>` : ''}
      ${s.polozky.map((q, j) => `<label class="list-q"><span>${s.radek ? '' : `<b>${j + 1}.</b> `}${esc(q.text)}</span>${s.radek ? `<input type="text" data-q="${q.id}" maxlength="300" value="${attr(ul.odpovedi[q.id] || '')}">` : `<textarea data-q="${q.id}" rows="3" maxlength="2000">${esc(ul.odpovedi[q.id] || '')}</textarea>`}<div class="list-tisk">${esc(ul.odpovedi[q.id] || '')}</div></label>`).join('')}</div>`).join('')}
    <div class="dole tisk-skryt"><button class="tl" data-akce="tisk">🖨️ Vytisknout pro paní učitelku</button><button class="tl hlavni" data-akce="zpet">Hotovo</button></div>
    <p class="mala tisk-skryt" id="list-info">${s0.hotovo ? '✔ Minimum je splněné.' : `Do splnění: ${s0.postup}`}</p>
  </section>`);
  let bylo = s0.hotovo, casovac = null;
  const prepocti = () => {
    const s = pocty();
    L.sekce.forEach((sek, si) => { $(`[data-sekce="${sek.id}"] .list-pocet`).textContent = sekceStav(sek, s.sekce[si]); });
    $('#list-info').textContent = s.hotovo ? '✔ Minimum je splněné.' : `Do splnění: ${s.postup}`;
    if (s.hotovo && !bylo) { bylo = true; J.pridejXP(st, 40); uloz(); konfety(40); bublina('+40 ⚡'); }
  };
  $$('[data-q]').forEach((el) => el.addEventListener('input', () => {
    ul.odpovedi[el.dataset.q] = el.value; ul.upraveno = J.dnes(); el.parentElement.querySelector('.list-tisk').textContent = el.value;
    clearTimeout(casovac); casovac = setTimeout(() => { uloz(); prepocti(); }, 400);
  }));
  const odejdi = () => { clearTimeout(casovac); uloz(); zpet(); };
  na('[data-akce="zpet"]', odejdi);
  na('[data-akce="tisk"]', () => { uloz(); document.body.classList.add('tisk-list'); window.print(); document.body.classList.toggle('tisk-list', false); });
  hookZpet(odejdi);
}

// ---------- odznaky ----------
function odznaky() {
  aktivniTema = null;
  h(`<div class="horni"><button class="zpet" data-akce="domu">← Základna</button></div><h1 class="nadpis">🏅 Odznaky</h1>
  <div class="odznaky">${Object.entries(J.ODZNAKY).map(([id, o]) => `<div class="odznak ${st.odznaky[id] ? '' : 'zamceny'}"><span>${o.ikona}</span><b>${o.nazev}</b><small>${o.popis}${st.odznaky[id] ? `<br>získáno ${st.odznaky[id].split('-').reverse().join('. ')}` : ''}</small></div>`).join('')}</div>
  <h2 class="nadpis">Hodnosti</h2><div class="hodnosti">${J.HODNOSTI.map(([xp, n]) => `<div class="${(st.xp || 0) >= xp ? 'mam' : ''}"><b>${n}</b><small>${xp} ⚡</small></div>`).join('')}</div>`);
  na('[data-akce="domu"]', domu);
}

// ---------- pro rodiče ----------
function rodice() {
  aktivniTema = null;
  const s = J.souhrn(st, kurz);
  const datum = (d) => (d ? d.split('-').reverse().join('. ') : '–');
  const maxCas = Math.max(1, ...s.dny14.map((d) => d.cas));
  h(`<div class="horni"><button class="zpet" data-akce="domu">← Základna</button></div>
  <section class="rodice">
    <h1>Souhrn pro rodiče</h1>
    <p class="mala">${JMENO} · stav k ${datum(s.kdy)} · data jsou uložená jen v tomto prohlížeči</p>
    <div class="dlazdice">
      <div><b>${J.minuty(s.celkem.cas)}</b><small>aktivního času</small></div>
      <div><b>${s.celkem.dnu}</b><small>dní s tréninkem</small></div>
      <div><b>${s.celkem.uloh}</b><small>úloh</small></div>
      <div><b>${s.celkem.uloh ? Math.round(100 * s.celkem.spravne / s.celkem.uloh) : 0} %</b><small>napoprvé správně</small></div>
      <div><b>${s.rada}</b><small>dní v řadě</small></div>
    </div>
    <h2>Posledních 14 dní</h2>
    <div class="graf-dny">${s.dny14.map((d) => `<div title="${datum(d.den)}: ${J.minuty(d.cas)}, ${d.uloh} úloh, vět ${d.vety}"><i style="height:${Math.round(100 * d.cas / maxCas)}%" class="${J.denAktivni(d) ? 'aktivni' : ''}"></i><small>${d.den.slice(8)}.</small></div>`).join('')}</div>
    <p class="mala">Výška = čas, plný sloupec = den, kdy splnil denní minimum (10 úloh nebo Věty dne).</p>
    ${s.vyzva ? `<h2>🎴 ${esc(s.vyzva.nazev)}: ${esc(s.vyzva.odmena)}</h2><p>${s.vyzva.splneno ? `<b>Splněno ${datum(s.vyzva.splneno)}</b> – všechna témata byla najednou nad ${s.vyzva.prah} %. Teď je řada na ${s.vyzva.od === 'táta' ? 'tátovi' : esc(s.vyzva.od)} 🙂` : `Nad ${s.vyzva.prah} % je <b>${s.vyzva.nad} z ${s.vyzva.celkem}</b> témat matematiky a češtiny. Nejblíž: ${s.vyzva.chybi.slice(0, 3).map((x) => `${esc(x.nazev)} ${x.p} %`).join(', ')}.`}</p><p class="mala">Tomáš ji vidí na základně. Podmínka se mění v souboru <code>data/vyzva.json</code>.</p>` : ''}
    ${s.album ? `<h2>🃏 ${esc(s.album.nazev)}</h2><p>Cíle: ${s.album.cile.map((c) => `${c.ikona} ${c.prah} % → ${esc(c.odmena)} (${c.nad}/${s.album.hlavni.celkem})`).join(' · ')}. ${s.album.cil ? `Tomáš si vybral: <b>${esc(s.album.cil.odmena)}</b>.` : 'Tomáš si cíl zatím nevybral.'} ${s.album.splneno ? `<b>Splněno ${datum(s.album.splneno)}.</b> ` : ''}Lesklé karty z matematiky a češtiny: <b>${s.album.hlavni.lesk} z ${s.album.hlavni.celkem}</b> (karta = planeta aspoň na ${s.album.prah} % a poražená kometa). Celkem karet včetně bonusových: ${s.album.ziskano} z ${s.album.celkem}.${s.album.splneno || s.album.hlavni.lesk === s.album.hlavni.celkem ? '' : ` Chybí karty: ${s.album.karty.filter((k) => k.hlavni && !(k.ziskana && k.lesk)).map((k) => `${esc(k.nazevTematu)} (${k.p} %${k.kometa ? '' : ', kometa'})`).join(', ')}.`}</p><p class="mala">Odměny, prahy a karty se mění v <code>data/vyzva.json</code> (klíč <code>album</code>).</p>` : ''}
    ${s.ukoly.length ? `<h2>📌 Úkoly od učitelky</h2><ul class="ukoly-rodice">${s.ukoly.map((u) => `<li>${u.hotovo ? '✅' : '⬜'} ${u.text}${u.postup ? ` <small>(${u.postup})</small>` : ''}${u.rucne ? ' <small>– odškrtává Tomáš sám</small>' : ''}</li>`).join('')}</ul>` : ''}
    ${Object.values(kurz.ukoly.listy || {}).filter((L) => st.listy[L.id]?.upraveno).map((L) => { const s = J.stavListu(st, L); return `<h2>📝 ${esc(L.nazev)}</h2><p>${s.sekce.map((x) => `${esc(x.nadpis.split(':')[0])}: ${x.vyplneno}/${x.celkem}`).join(' · ')} · naposledy ${datum(s.upraveno)} <button class="tl tisk-skryt" data-akce="list" data-list="${L.id}">Otevřít</button></p>`; }).join('')}
    <h2>Doporučení</h2><ul class="doporuceni">${s.doporuceni.map((d) => `<li>${esc(d)}</li>`).join('')}</ul>
    ${s.predmety.map((p) => `<h2>${esc(p.nazev)}</h2><table class="tab-temata"><thead><tr><th>Téma</th><th>Porozumění</th><th>Stav</th><th>Úlohy</th><th>Čas</th><th>Naposledy</th></tr></thead><tbody>
      ${p.temata.map((t) => `<tr><td>${t.ikona} ${esc(t.nazev)}</td><td><div class="dov-bar"><i style="width:${t.porozumeni}%" class="u-${J.uroven(t.porozumeni).id}"></i></div>${t.porozumeni} %</td><td>${J.STAV_TEXT[t.stav]}</td><td>${t.uloh ? `${t.uloh} (${t.uspesnost} %)` : '–'}</td><td>${t.cas ? J.minuty(t.cas) : '–'}</td><td>${datum(t.posledni)}</td></tr>`).join('')}
    </tbody></table>`).join('')}
    <h2>Kde chybuje</h2>
    ${s.slabe.length ? `<ul>${s.slabe.map((x) => `<li><b>${esc(x.dovednost)}</b> (${esc(x.tema)}) – ${x.uspesnost} % správně z ${x.n} úloh</li>`).join('')}</ul>` : '<p class="mala">Zatím žádná dovednost s opakovanými chybami.</p>'}
    ${s.pasti.length ? `<h3>Na co se chytá</h3><ul>${s.pasti.map((x) => `<li>${esc(x.msg)} <small>(${esc(x.tema)}, ${x.n}×)</small></li>`).join('')}</ul>` : ''}
    ${s.zameny.length ? `<h3>Větná skladba – co plete</h3><ul>${s.zameny.map((x) => `<li>${esc(x.text)} <small>(${x.n}×)</small></li>`).join('')}</ul>` : ''}
    ${s.chyby.length ? `<h3>Poslední chyby</h3><table class="tab-chyby"><thead><tr><th>Úloha</th><th>Odpověděl</th><th>Správně</th></tr></thead><tbody>${s.chyby.map((c) => `<tr><td>${esc(c.zadani)}</td><td>${esc(c.odp)}</td><td>${esc(c.spravne)}</td></tr>`).join('')}</tbody></table>` : ''}
    <h2>Jak se počítá porozumění</h2>
    <p class="mala">Každá dovednost má skóre 0–100 %. Úloha vyřešená napoprvé bez nápovědy ho zvedne zhruba o třetinu zbývající cesty, s nápovědou nebo napodruhé jen málo, chyba ho sníží. Po 3 dnech bez procvičení pomalu klesá. Porozumění tématu = 10 % za přečtený brief + 90 % průměr dovedností. Od 60 % se odemkne kontrola (6 úloh bez nápovědy, smí 1 chybu), od 85 % je téma „Mistr“.</p>
    <div class="dole tisk-skryt">
      <button class="tl" data-akce="tisk">🖨️ Tisk / PDF</button>
      <button class="tl" data-akce="kopie">📋 Zkopírovat text</button>
      <button class="tl" data-akce="export">💾 Záloha</button>
      <label class="tl">📂 Načíst zálohu<input type="file" accept="application/json" id="import" hidden></label>
      <button class="tl varovani" data-akce="smazat">🗑️ Smazat postup</button>
    </div>
    <p id="rodice-info" class="mala"></p>
  </section>`);
  const info = (t) => { $('#rodice-info').textContent = t; };
  na('[data-akce]', async (e) => {
    const a = e.currentTarget.dataset.akce;
    if (a === 'domu') domu();
    else if (a === 'list') pracovniList(e.currentTarget.dataset.list, rodice);
    else if (a === 'tisk') window.print();
    else if (a === 'kopie') { try { await navigator.clipboard.writeText(J.souhrnText(s, JMENO)); info('Zkopírováno – můžete vložit do e-mailu nebo zprávy.'); } catch (err) { info('Kopírování se nepovedlo, použijte tisk.'); } }
    else if (a === 'export') {
      const blob = new Blob([JSON.stringify(st)], { type: 'application/json' });
      const odkaz = document.createElement('a');
      odkaz.href = URL.createObjectURL(blob); odkaz.download = `tomasova-mise-${J.dnes()}.json`; odkaz.click();
      info('Záloha stažena. Na jiném zařízení ji načtete tlačítkem „Načíst zálohu“.');
    } else if (a === 'smazat') {
      const b = e.currentTarget;
      if (b.dataset.potvrd) { localStorage.removeItem(J.KLIC); st = J.novyStav(); uloz(); domu(); }
      else { b.dataset.potvrd = '1'; b.textContent = '⚠️ Opravdu smazat vše? Klepněte znovu'; setTimeout(() => { if (b.isConnected) { delete b.dataset.potvrd; b.textContent = '🗑️ Smazat postup'; } }, 5000); }
    }
  });
  $('#import').addEventListener('change', async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    try {
      const data = JSON.parse(await f.text());
      if (data.verze !== 1) throw new Error('verze');
      st = { ...J.novyStav(), ...data }; uloz(); rodice(); info('Záloha načtena.');
    } catch (err) { info('Soubor se nepodařilo načíst.'); }
  });
}

// ---------- start ----------
async function start() {
  const nacti = (n) => fetch(`data/${n}.json`).then((r) => { if (!r.ok) throw new Error(n); return r.json(); });
  const [mat, cj, bonus, vety, cermat, finance, ukoly, vyzva] = await Promise.all(['mat', 'cj', 'bonus', 'vety', 'cermat', 'finance', 'ukoly', 'vyzva'].map(nacti));
  kurz = pripravKurz({ mat, cj, bonus, vety, cermat, finance, ukoly, vyzva });
  st = J.nacti(localStorage);
  document.getElementById('nacitani')?.remove();
  // Ladění a testy: window.__tomas.
  window.__tomas = { get st() { return st; }, kurz, J, domu, sadaUloh, obrazovkaTematu, trenink, kontrola, vetyDne, rodice, brief, uloz, pracovniList, album };
  domu();
}
start().catch((e) => { document.getElementById('nacitani').textContent = 'Nepodařilo se načíst data: ' + e.message; });
