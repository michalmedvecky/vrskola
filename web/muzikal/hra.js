// Cesta na jeviště – příprava na teoretickou část talentovek (muzikálové herectví). Obrazovky a ovládání.
// Logika je v jadro.js (postup), ulohy.js (úlohy), osnova.js (noty), zvuk.js, mikrofon.js a sync.js (server).
import * as J from './jadro.js';
import { vytvorUlohu, zkontrolujZapis, zkontrolujCarky, zkontrolujDiktat, zkontrolujTap, odchylkaZpevu } from './ulohy.js';
import { osnova, zZapisu, naMelodii, geometrie, S as MEZERA } from './osnova.js';
import { midi, jmenoOkt, zKroku, krok, stupnice, rodToniny, PISMENA } from './hudba.js';
import * as Z from './zvuk.js';
import * as M from './mikrofon.js';
import * as S from './sync.js';
import { zakulisi } from './feed.js';
import { tv, naucenoVidei } from './tv.js';
import { podcasty, souhrnPodcastu, stavProBanner, nactiEpizody } from './podcast.js';
import { FERMATA, POROTA, prstenec, jeviste } from './kresby.js';

const app = document.getElementById('app');
let kurz, data, cil, st;
const jmeno = () => cil.jmeno || 'Tomáš';

// ---------- pomocníci ----------
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const h = (html) => { Z.zastav(); app.innerHTML = html; window.scrollTo(0, 0); };
const $ = (sel, el = app) => el.querySelector(sel);
const $$ = (sel, el = app) => [...el.querySelectorAll(sel)];
const na = (sel, fn, el = app) => $$(sel, el).forEach((x) => x.addEventListener('click', fn));
const datum = (d) => d.split('-').slice(1).reverse().map(Number).join('. ') + '.';
const cistyText = (html) => String(html || '').replace(/<svg[\s\S]*?<\/svg>/g, '[noty]').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/\s+/g, ' ').trim();
const pl = (n, a, b, c) => (n === 1 ? a : n >= 2 && n <= 4 ? b : c);

function uloz() {
  st.zmeneno = Date.now();
  J.zapisHistorii(st, kurz);
  J.uloz(localStorage, st);
  S.odesli();
  hlidejRadu();
}

// ---------- měření času (jen když je vidět úloha nebo lekce a dítě je aktivní) ----------
let aktivniTema = null, posledniAkce = Date.now(), posledniTik = Date.now();
['pointerdown', 'keydown', 'input'].forEach((e) => document.addEventListener(e, () => { posledniAkce = Date.now(); }, true));
Z.hlidejOdemceni();
setInterval(() => {
  const ted = Date.now(), dt = Math.min(ted - posledniTik, 10000);
  posledniTik = ted;
  if (aktivniTema !== null && !document.hidden && ted - posledniAkce < 90000 && st) J.pridejCas(st, aktivniTema || null, dt);
}, 5000);
setInterval(() => st && J.uloz(localStorage, st), 15000);

// ---------- konfety, bublina ----------
function konfety(n = 40) {
  const box = document.createElement('div');
  box.className = 'konfety';
  const znaky = ['⭐', '🎵', '🎭', '✨', '🎶', '🌟', '🎤', '💫'];
  for (let i = 0; i < n; i++) {
    const s = document.createElement('span');
    s.textContent = znaky[i % znaky.length];
    s.style.left = Math.random() * 100 + 'vw'; s.style.animationDelay = Math.random() * 0.6 + 's'; s.style.fontSize = 14 + Math.random() * 18 + 'px';
    box.appendChild(s);
  }
  document.body.appendChild(box);
  setTimeout(() => box.remove(), 3400);
}
function bublina(text) {
  const b = document.createElement('div');
  b.className = 'bublina'; b.textContent = text;
  document.body.appendChild(b);
  setTimeout(() => b.remove(), 1400);
}
const odznakyOznam = (nove) => nove.map((id) => `<p>${J.ODZNAKY[id].ikona} <b>${J.ODZNAKY[id].nazev}</b> – ${J.ODZNAKY[id].popis}</p>`).join('');
function oznameni(nadpis, html, dal, postava = FERMATA) {
  h(`<section class="oznameni"><div class="postava-velka">${postava}</div><h1>${nadpis}</h1>${html}<button class="tl hlavni" data-akce="dal">Pokračovat ▶</button></section>`);
  na('[data-akce]', dal);
}
function hrajZvuk(z) {
  if (!z) return 0;
  if (z.melodie) return Z.hrajMelodii(z.melodie, { tempo: z.tempo || 80, odpocet: z.odpocet || 0 });
  if (z.rytmus) return Z.hrajRytmus(z.rytmus, { tempo: z.tempo || 80, odpocet: z.odpocet ?? 4 }).delka;
  if (z.zapis) return Z.hrajMelodii(naMelodii(zZapisu(z.zapis)), { tempo: z.tempo || 90 });
  return 0;
}

// ---------- hlavička ----------
function syncIkona() {
  const s = S.stav;
  return s.ok === true ? '☁️' : s.ok === false ? '⚠️' : '⏳';
}
function hlavicka() {
  const xp = st.xp || 0, hd = J.hodnost(xp), r = J.rada(st), rm = J.radaMelodie(st);
  const pr = hd.do ? Math.round(100 * (xp - hd.od) / (hd.do - hd.od)) : 100;
  return `<header class="hlavicka">
    <div class="hl-postava">${FERMATA}</div>
    <div class="hl-text"><div class="pozdrav">Ahoj, ${esc(jmeno())}!</div>
      <div class="hodnost">${hd.nazev} · <b>${xp} ⭐</b>${hd.dalsi ? ` (další role: ${hd.dalsi} od ${hd.do})` : ''}</div>
      <div class="xp-bar"><i style="width:${pr}%"></i></div></div>
    <div class="hl-ikony">
      <button class="ikona-tl" data-akce="zvuk" title="Hlasitost">${Z.hlasitost === 0 ? '🔇' : '🔊'}</button>
      <button class="ikona-tl" data-akce="sync" title="${esc(S.stav.chyba || 'postup je uložený na serveru')}" id="sync-ikona">${syncIkona()}</button>
      <button class="rada ${rm.dnesOK ? 'dnes' : ''}" data-akce="melodie" title="dní v řadě – každý den jedna nota tvé melodie">🎵<b>${r}</b></button>
    </div>
  </header>`;
}

// ---------- cesta na jeviště (hlavní ukazatel) ----------
function cesta() {
  const p = J.plan(st, kurz, cil);
  const stavText = { hotovo: '🌟 Jsi připravený na zkoušku!', pred: `⬆ ${p.rozdil} % před plánem`, vplanu: '✓ Jdeš podle plánu', za: `⬇ ${-p.rozdil} % za plánem` }[p.stav];
  const casPct = Math.round(p.uplynulo * 100), pripPct = Math.min(100, Math.round(100 * p.ted / p.cil));
  const idealPct = Math.min(100, Math.round(100 * p.idealniTed / p.cil)), startPct = Math.round(100 * p.startPct / p.cil);
  const dny = p.doZkousky;
  return `<section class="cesta">
    <div class="cesta-hlava">
      ${jeviste(p.ted)}
      <div class="sen"><small>Vysněný cíl</small><h2>🎭 ${esc(cil.sen.nazev)}</h2>
        <div class="dny">${dny > 0 ? `do zkoušky <b>${dny}</b> ${pl(dny, 'den', 'dny', 'dní')}` : dny === 0 ? '<b>Dnes je zkouška!</b> Zlom vaz!' : 'Zkouška proběhla.'}</div>
        <small>talentovky ${datum(cil.zkouska)} ${cil.zkouska.slice(0, 4)}${(cil.dalsiZkousky || []).map((z) => ` · ${datum(z.datum)} ${esc(z.nazev)}`).join('')}</small>
        <span class="stav-plan ${p.stav}">${stavText}</span></div>
    </div>
    <div class="trat">
      <div class="trat-radek"><span>⏳ Čas</span><div class="bar cas"><i style="width:${casPct}%"></i><span class="cil" style="left:100%">📅</span></div><b>${casPct} %</b></div>
      <div class="trat-radek"><span>🎯 Připravenost</span><div class="bar prip"><i style="width:${pripPct}%"></i><span class="znacka start" style="left:${startPct}%" title="start"></span><span class="znacka" style="left:${idealPct}%" title="kde bys měl být podle plánu"></span><span class="cil" style="left:100%">🎭</span></div><b>${p.ted} %</b></div>
    </div>
    <div class="cisla">
      <div class="cislo"><b>${p.startPct} %</b><small>start ${datum(p.start)}</small></div>
      <div class="cislo zlate"><b>${p.ted} %</b><small>teď</small></div>
      <div class="cislo"><b>${p.chybi} %</b><small>chybí do cíle ${p.cil} %</small></div>
      <div class="cislo"><b>+${String(p.denne).replace('.', ',')} %</b><small>denně, asi ${p.minutDenne} min</small></div>
    </div>
    <p class="cesta-text">${p.stav === 'hotovo' ? 'Cíl splněný! Teď už jen udržovat formu – rozcvička a generálka každých pár dní.' : `Plán počítá s připraveností ${p.cil} % do ${datum(p.cilDen)}, pak zbývají ${cil.rezervaDnu} dny na opakování. Bílá čárka ukazuje, kde bys měl být podle plánu dnes (${p.idealniTed} %).`}</p>
    <button class="tl mala-tl" data-akce="graf">📈 Graf cesty</button>
  </section>`;
}

// ---------- řada dní = Tomášova melodie ----------
const tonyMelodie = () => zZapisu(cil.melodieRady.zapis).filter((p) => p.n).map((p) => p.n[0]);
function melodieDni() {
  const rm = J.radaMelodie(st), tony = tonyMelodie(), L = tony.length;
  const pozice = rm.dny.map((d, i) => ({ ...d, i }));
  if (!rm.dnesOK) pozice.push({ den: J.dnes(), typ: 'dnes', i: rm.dny.length });
  const ukaz = pozice.slice(-12), prvky = [];
  ukaz.forEach((p, j) => {
    if (j && p.i % 4 === 0) prvky.push({ carka: true });
    if (p.typ === 'pomlka') prvky.push({ p: 4 });
    else prvky.push({ n: [tony[p.i % L]], h: 4, barva: p.typ === 'dnes' ? 'duch' : undefined });
  });
  return { rm, prvky, L };
}
function kartaMelodie() {
  const { rm, prvky, L } = melodieDni();
  const kolo = Math.floor(rm.delka / L);
  const stavDnes = rm.dnesOK ? '✓ Dnešní nota je zapsaná.' : `Dnešní nota (průhledná) přibude po ${rm.chybiUloh} ${pl(rm.chybiUloh, 'úloze', 'úlohách', 'úlohách')} nebo po rozcvičce sluchu.`;
  const zachrana = rm.zachranaVolna ? '🛟 Záchranná pomlka je volná – když jeden den vynecháš, místo noty bude pomlka a řada vydrží.' : `🛟 Záchranná pomlka je použitá, další bude volná za ${rm.zachranaZa} ${pl(rm.zachranaZa, 'den', 'dny', 'dní')}.`;
  return `<section class="melodie-dni">
    <div class="md-hlava"><h2>🎵 ${esc(cil.melodieRady.nazev)} <small>${rm.delka} ${pl(rm.delka, 'den', 'dny', 'dní')} v řadě · melodie ${Math.min(rm.delka, L)}/${L}${kolo ? ` · ${kolo}× celá` : ''}</small></h2>
      ${rm.noty ? '<button class="tl mala-tl" data-akce="hraj-melodii">▶ Zahrát</button>' : ''}</div>
    <div class="noty-box">${osnova({ klic: 'g', takt: rm.delka < 4 && !rm.dny.length ? '4/4' : null, prvky: prvky.length ? prvky : [{ n: [tonyMelodie()[0]], h: 4, barva: 'duch' }], minSirka: 260 }).svg}</div>
    <p class="mala">${stavDnes} ${esc(cil.melodieRady.text)}</p>
    <p class="mala">${zachrana}</p>
  </section>`;
}
function hrajMojiMelodii() {
  const rm = J.radaMelodie(st), tony = tonyMelodie();
  const noty = rm.dny.slice(-36).map((d, j, a) => ({ m: d.typ === 'nota' ? midi(tony[(rm.dny.length - a.length + j) % tony.length]) : null, d: 1 }));
  Z.hrajMelodii(noty, { tempo: 112 });
}
// zavolá se po uložení: když dnešní den právě začal platit, přibyla nota
let radaPred = null;
function hlidejRadu() {
  const rm = J.radaMelodie(st);
  if (radaPred !== null && rm.dnesOK && rm.noty > radaPred) {
    const tony = tonyMelodie(), i = rm.dny.length - 1;
    setTimeout(() => { bublina(`🎵 Nová nota do tvé melodie! (${rm.delka}. den)`); Z.hrajMelodii(rm.dny.slice(-4).map((d, j, a) => ({ m: d.typ === 'nota' ? midi(tony[(i - a.length + 1 + j) % tony.length]) : null, d: 1 })), { tempo: 120 }); }, 900);
  }
  radaPred = rm.noty;
}

// ---------- Zákulisí: dějiny a kultura jako feed (feed.js) ----------
function zakulisiBanner() {
  const z = st.zakulisi || {}, dnes = J.dnes(), nove = data.dejiny.skladatele.filter((x) => z.stories?.[x.id] !== dnes).length;
  return `<button class="zk-banner" data-akce="zakulisi"><span class="zk-banner-kruhy">${data.dejiny.skladatele.slice(0, 4).map((x) => `<i>${x.jmeno.split(' ').pop()[0]}</i>`).join('')}</span>
    <span><b>📱 Zákulisí</b><small>${nove ? `${nove} nových stories` : 'stories viděné'} · feed s kvízy, fakty a lekcemi</small></span><span class="pr-stav">▶</span></button>`;
}
function otevriZakulisi() {
  zakulisi({ st: () => st, kurz: () => kurz, data: () => data, J, h, na, esc, bublina, uloz, domu, vytvorUlohu, zapisVysledek, cisty: cistyText, setAktivni: (t) => { aktivniTema = t; } });
}

// ---------- MuzikálTV: Svět muzikálu jako YouTube (tv.js) ----------
function tvBanner() {
  const n = naucenoVidei(st);
  return `<button class="tv-banner" data-akce="tv"><span class="tv-banner-logo">▶</span>
    <span><b>MuzikálTV</b><small>videa z muzikálů s výkladem a otázkami${n ? ` · naučeno ${n}` : ''} · ⚡ Shorts</small></span><span class="pr-stav">▶</span></button>`;
}
function otevriTV(id = null) {
  tv({ st: () => st, kurz: () => kurz, J, h, na, esc, bublina, uloz, domu, zapisVysledek, tema: obrazovkaTematu, setAktivni: (t) => { aktivniTema = t; } }, id);
}

// ---------- Podcasty Za oponou: samostatná sekce (podcast.js) ----------
function podcastBanner() {
  const b = stavProBanner(st);
  const info = b.rozposlechnuto ? `rozposlechnuto ${b.rozposlechnuto} · pokračuj` : b.dohrano ? `dohráno ${b.dohrano}${b.kahoot ? ' · Kahoot ✓' : ' · čeká Kahoot'}` : 'příběhy muzikálů do sluchátek · pak ⚡ Kahoot';
  return `<section class="podcasty-sekce"><h2>🎧 Podcasty</h2><button class="pod-banner" data-akce="podcasty"><span class="pod-banner-cover"><b>ZA<br>OPONOU</b><i>🎙️</i></span>
    <span><b>Za oponou</b><small>${info}</small></span><span class="pr-stav">▶</span></button></section>`;
}
function otevriPodcasty(id = null) {
  aktivniTema = null;
  podcasty({ st: () => st, J, h, na, esc, bublina, uloz, domu, zapisVysledek }, id);
}

// ---------- domovská obrazovka ----------
function kartaTematu(t) {
  const p = J.porozumeni(st, t), u = J.uroven(p), ts = st.temata[t.id];
  return `<button class="tema" data-tema="${t.id}">${ts?.porota?.splneno ? '<span class="hvezda">★</span>' : ''}
    <div class="kruh">${prstenec(p)}<span>${t.ikona}</span></div><b>${esc(t.nazev)}</b><small>${p} % · ${u.nazev}</small></button>`;
}
function domu() {
  aktivniTema = null;
  const nove = J.zkontrolujPlakaty(st, kurz, cil);
  uloz();
  if (nove.length) return novyPlakat(nove, domu);
  const program = J.dnesniProgram(st, kurz), d = st.dny[J.dnes()] || {};
  const radek = (x) => {
    if (x.typ === 'rozcvicka') return `<button class="pr-ukol" data-akce="rozcvicka"><span class="pr-ikona">👂</span><span><b>Rozcvička sluchu</b><small>${J.ROZCVICKA_ULOH} krátkých úloh poslechem, asi 5 minut</small></span><span class="pr-stav">▶</span></button>`;
    if (x.typ === 'generalka') return `<button class="pr-ukol" data-akce="generalka"><span class="pr-ikona">🎬</span><span><b>Generálka</b><small>zkouška nanečisto jako u přijímaček (asi 25 min)</small></span><span class="pr-stav">▶</span></button>`;
    const t = x.tema, ts = st.temata[t.id], o = kurz.oddily.find((q) => q.id === t.oddil);
    return `<button class="pr-ukol" data-tema="${t.id}" data-akce="trenink"><span class="pr-ikona">${t.ikona}</span><span><b>${esc(t.nazev)}</b><small>${o.nazev} · ${ts?.lekce ? 'jedno kolo tréninku (8 úloh)' : 'začni lekcí, pak trénink'}</small></span><span class="pr-stav">▶</span></button>`;
  };
  const vr = navigator.xr ? '<button class="tl" data-akce="vr" id="vr-tl" hidden>🥽 Jeviště ve VR</button>' : '';
  h(`${hlavicka()}
  ${cesta()}
  ${kartaMelodie()}
  <section class="program"><h2>🎬 Dnešní program ${d.rozcvicka ? '<small>rozcvička ✓</small>' : ''}</h2>${program.map(radek).join('')}</section>
  ${podcastBanner()}
  ${kurz.oddily.map((o) => `<section class="oddil ${o.id}"><h2>${esc(o.nazev)} <small>${J.pripravenostOddilu(st, kurz, o.id)} % · ${esc(o.popis)}</small></h2>
    ${o.id === 'dejiny' ? zakulisiBanner() : ''}${o.id === 'svet' ? tvBanner() : ''}
    <div class="temata">${kurz.temata.filter((t) => t.oddil === o.id).map(kartaTematu).join('')}</div></section>`).join('')}
  <footer class="paticka">
    <button class="tl" data-akce="zkusebni">📝 Zkušební test</button>
    <button class="tl" data-akce="generalka">🎬 Generálka</button>
    <button class="tl" data-akce="plakaty">🎭 Plakáty (${Object.keys(st.plakaty).length}/${kurz.temata.length})</button>
    <button class="tl" data-akce="odznaky">🏅 Odznaky (${Object.keys(st.odznaky).length}/${Object.keys(J.ODZNAKY).length})</button>
    ${vr}
    <button class="tl" data-akce="rodice">👪 Pro rodiče</button>
  </footer>`);
  if (navigator.xr) navigator.xr.isSessionSupported('immersive-vr').then((ok) => { const b = $('#vr-tl'); if (b && ok) b.hidden = false; }).catch(() => {});
  na('.tema', (e) => obrazovkaTematu(e.currentTarget.dataset.tema));
  na('[data-akce]', (e) => {
    const a = e.currentTarget.dataset.akce, tid = e.currentTarget.dataset.tema;
    if (a === 'trenink') { const t = kurz.tema(tid); if (!st.temata[tid]?.lekce) lekce(t); else trenink(t); }
    else if (a === 'rozcvicka') rozcvicka();
    else if (a === 'generalka') generalkaUvod();
    else if (a === 'zkusebni') zkusebniUvod();
    else if (a === 'plakaty') plakaty();
    else if (a === 'odznaky') odznaky();
    else if (a === 'rodice') rodice();
    else if (a === 'graf') graf();
    else if (a === 'zvuk') zvukNastaveni();
    else if (a === 'sync') rodice('sync');
    else if (a === 'vr') spustVR();
    else if (a === 'hraj-melodii') hrajMojiMelodii();
    else if (a === 'zakulisi') otevriZakulisi();
    else if (a === 'tv') otevriTV();
    else if (a === 'podcasty') otevriPodcasty();
    else if (a === 'melodie') { document.querySelector('.melodie-dni')?.scrollIntoView({ behavior: 'smooth', block: 'center' }); hrajMojiMelodii(); }
  });
}
async function spustVR() {
  try { const vr = await import('./vr.js'); await vr.spustVR(VR_API); } catch (e) { alert('VR se nepodařilo spustit: ' + e.message); }
}

// ---------- téma ----------
function obrazovkaTematu(tid) {
  aktivniTema = null;
  const t = kurz.tema(tid), ts = J.tema(st, tid), p = J.porozumeni(st, t), u = J.uroven(p);
  const porotaOK = p >= J.ODEMKNI_POROTU, splneno = ts.porota?.splneno;
  h(`<div class="horni"><button class="zpet" data-akce="domu">← Domů</button></div>
  <section class="tema-hlava">
    <div class="th-kruh">${prstenec(p, 110)}<span>${t.ikona}</span></div>
    <div><h1>${esc(t.nazev)}</h1><p>Porozumění <b>${p} %</b> · ${u.nazev}${splneno ? ' · ★ porota splněna' : ''}</p>
    <p class="mala">${kurz.oddily.find((o) => o.id === t.oddil).nazev}</p></div>
  </section>
  <div class="pozadavek"><b>U zkoušky chtějí:</b> ${esc(t.pozadavek)}</div>
  ${t.oddil === 'dejiny' ? zakulisiBanner() : ''}${t.oddil === 'svet' ? tvBanner() : ''}
  <section class="kroky-tematu">
    <button class="krok-t ${ts.lekce ? 'hotovo' : 'dalsi'}" data-akce="lekce"><span>📖</span><b>1. Lekce</b><small>${ts.lekce ? 'přečteno – můžeš si ji zopakovat' : 'teorie s příklady, začni tady'}</small></button>
    <button class="krok-t ${ts.lekce && !porotaOK ? 'dalsi' : ''}" data-akce="trenink"><span>🏋️</span><b>2. Trénink</b><small>kolo ${J.KOLO} úloh, porozumění roste</small></button>
    <button class="krok-t ${porotaOK ? (splneno ? 'hotovo' : 'dalsi') : 'zamceno'}" data-akce="porota"><span>🎖️</span><b>3. Před porotou</b><small>${porotaOK ? `${J.POROTA_ULOH} úloh bez nápovědy, smíš 1 chybu` : `odemkne se při ${J.ODEMKNI_POROTU} % porozumění`}</small></button>
  </section>
  <section class="dovednosti"><h2>Co se tu učíš</h2>${t.dovednosti.map((d) => {
    const s = Math.round(100 * J.skoreDovednosti(ts.dov[d.id]));
    return `<div class="dov"><span>${esc(d.nazev)}${d.zvuk ? ' 🔊' : ''}</span><div class="dov-bar"><i style="width:${s}%" class="u-${J.uroven(s).id}"></i></div><small>${s} %</small></div>`;
  }).join('')}</section>`);
  na('[data-akce]', (e) => {
    const a = e.currentTarget.dataset.akce;
    if (a === 'domu') domu();
    else if (a === 'lekce') lekce(t);
    else if (a === 'trenink') (ts.lekce ? trenink(t) : lekce(t));
    else if (a === 'porota' && porotaOK) porota(t);
    else if (a === 'zakulisi') otevriZakulisi();
    else if (a === 'tv') otevriTV();
  });
}

// ---------- lekce ----------
function notyKarty(n) {
  return osnova({ klic: n.klic || 'g', predz: n.predz || 0, takt: n.takt || null, jednaLinka: !!n.jednaLinka, popisky: !!n.popisky, prvky: zZapisu(n.zapis), minSirka: 200 }).svg;
}
function lekce(t) {
  aktivniTema = t.id;
  let i = 0, spravne = 0, otazek = 0;
  const odp = {};
  const kresli = () => {
    const k = t.lekce[i], posledni = i === t.lekce.length - 1, ot = k.otazka, muzeDal = !ot || odp[i] != null;
    h(`<div class="horni"><button class="zpet" data-akce="zpet">← ${esc(t.nazev)}</button><div class="tecky">${t.lekce.map((x, j) => `<i class="${j < i ? 'h' : j === i ? 'a' : ''}"></i>`).join('')}</div></div>
    <article class="karta">
      <div class="karta-postava">${FERMATA}</div>
      <h2>${esc(k.nadpis)}</h2>
      <div class="karta-text">${k.text}</div>
      ${k.noty ? `<div class="noty-box">${notyKarty(k.noty)}</div>` : ''}
      ${k.zvuk || k.zvukRytmus ? `<div class="prehraj"><button class="tl" data-akce="hraj">▶ Poslechnout</button></div>` : ''}
      ${ot ? `<div class="mini-otazka"><p><b>Rozumíš?</b> ${esc(ot.text)}</p><div class="volby">${ot.moznosti.map((m, j) => `<button class="volba ${odp[i] != null ? (j === ot.spravne ? 'spravne' : j === odp[i] ? 'spatne' : '') : ''}" data-j="${j}" ${odp[i] != null ? 'disabled' : ''}>${esc(m)}</button>`).join('')}</div>
        ${odp[i] != null ? `<div class="vysledek ${odp[i] === ot.spravne ? 'ok' : 'ne'}">${odp[i] === ot.spravne ? '✔ Přesně tak! ' : '✘ Ne tak docela. '}${esc(ot.vysvetleni || '')}</div>` : ''}</div>` : ''}
    </article>
    <div class="dole">${i > 0 ? '<button class="tl" data-akce="pred">← Zpět</button>' : '<span></span>'}
      <button class="tl hlavni" data-akce="dal" ${muzeDal ? '' : 'disabled'}>${posledni ? 'Hotovo, jdu trénovat ▶' : 'Dál →'}</button></div>`);
    na('.volba', (e) => {
      const j = Number(e.currentTarget.dataset.j);
      odp[i] = j; otazek++;
      if (j === ot.spravne) { spravne++; J.pridejXP(st, 5); bublina('+5 ⭐'); }
      kresli();
    });
    na('[data-akce]', (e) => {
      const a = e.currentTarget.dataset.akce;
      if (a === 'zpet') obrazovkaTematu(t.id);
      else if (a === 'hraj') { if (k.zvukRytmus) Z.hrajRytmus(naMelodii(zZapisu(k.zvukRytmus.zapis)).map((x) => (x.m == null ? -x.d : x.d)), { tempo: k.zvukRytmus.tempo, odpocet: 4 }); else hrajZvuk(k.zvuk); }
      else if (a === 'pred') { i--; kresli(); }
      else if (a === 'dal') {
        if (!posledni) { i++; kresli(); return; }
        const ts = J.tema(st, t.id), poprve = !ts.lekce;
        ts.lekce = { kdy: J.dnes(), spravne, otazek };
        if (poprve) { J.pridejXP(st, 20); bublina('+20 ⭐'); }
        const nove = J.zkontrolujOdznaky(st, kurz);
        uloz();
        if (nove.length) { konfety(20); oznameni('Lekce hotová!', odznakyOznam(nove), () => trenink(t)); } else trenink(t);
      }
    });
  };
  kresli();
}

// =====================================================================================
// Úloha (všechny typy). rezim: trenink (druhý pokus, vysvětlení) | porota | rozcvicka (jeden pokus) | test (bez zpětné vazby)
// hotovo(vysledek, info) – vysledek 'ok' | 'castecne' | 'spatne'
// =====================================================================================
const druhyPokus = (u) => u.typ !== 'volba' || u.moznosti.length >= 4;
function uloha(u, { horni = '', rezim = 'trenink', hotovo, nadUlohou = '', dalsiText = 'Další ▶' }) {
  window.__muzikalUloha = u;
  let pokus = 1, konec = false;
  h(`<div class="horni">${horni}</div>${nadUlohou}
  <article class="uloha">
    <div class="zadani">${u.zadani}</div>
    ${u.notyHTML ? `<div class="noty-box ${u.notyVelke ? 'velke' : ''}">${u.notyHTML}</div>` : ''}
    ${u.zvuk ? `<div class="zvuk-tl"><button class="tl velke-prehrat" data-akce="hraj">▶ Přehrát</button></div>` : ''}
    <div id="telo"></div>
    <div id="vysledek"></div>
    <div class="dole" id="dole"></div>
  </article>`);
  const telo = $('#telo'), vys = $('#vysledek'), dole = $('#dole');
  if (u.zvuk) { na('[data-akce="hraj"]', () => hrajZvuk(u.zvuk)); if (u.typ !== 'tap' && u.typ !== 'zpev') setTimeout(() => { if (window.__muzikalUloha === u) hrajZvuk(u.zvuk); }, 450); }
  const kroky = () => (u.kroky && u.kroky.length ? `<ul>${u.kroky.map((k) => `<li>${k}</li>`).join('')}</ul>` : '');
  const tlDalsi = (vysledek, info) => {
    dole.innerHTML = `<span></span><button class="tl hlavni" id="dalsi">${dalsiText}</button>`;
    $('#dalsi').addEventListener('click', () => { Z.zastav(); hotovo(vysledek, info); });
    $('#dalsi').focus({ preventScroll: true });
  };
  // renderer hlásí odpověď sem
  const odpoved = (ok, info = {}) => {
    if (konec) return;
    if (rezim === 'test') { konec = true; return hotovo(ok ? 'ok' : 'spatne', info); }
    if (ok) {
      konec = true;
      const vysledek = info.castecne ? 'castecne' : pokus === 1 ? 'ok' : 'castecne';
      vys.innerHTML = `<div class="vysledek ok">✔ ${vysledek === 'ok' ? nahodnaPochvala() : 'Správně, napodruhé.'}${rezim === 'trenink' && pokus > 1 ? kroky() : ''}</div>`;
      r.zamkni?.(true);
      return tlDalsi(vysledek, info);
    }
    if (rezim === 'trenink' && pokus === 1 && druhyPokus(u) && !info.konec) {
      pokus = 2;
      vys.innerHTML = `<div class="vysledek ne">✘ Ještě ne. ${esc(info.zprava || 'Zkus to ještě jednou.')}</div>`;
      r.znovu?.(info);
      return;
    }
    konec = true;
    r.zamkni?.(false, info);
    vys.innerHTML = `<div class="vysledek ne">✘ ${esc(info.zprava || 'Tohle nebylo ono.')}${kroky()}</div>`;
    tlDalsi('spatne', info);
  };
  const r = RENDERERY[u.typ](u, telo, odpoved, rezim);
  return r;
}
const POCHVALY = ['Bravo!', 'Výborně!', 'Přesně tak!', 'Skvělé!', 'Jako profík!', 'Potlesk!'];
const nahodnaPochvala = () => POCHVALY[Math.floor(Math.random() * POCHVALY.length)];

const RENDERERY = {
  // ----- volba -----
  volba(u, telo, odpoved) {
    telo.innerHTML = `<div class="volby ${u.svgMoznosti ? 'svg' : ''} ${u.siroke ? 'siroke' : ''}">${u.moznosti.map((m, j) => `<button class="volba ${u.svgMoznosti ? 'svg' : ''}" data-j="${j}">${m}</button>`).join('')}</div>`;
    let vybrano = null;
    na('.volba', (e) => {
      const j = Number(e.currentTarget.dataset.j); vybrano = j;
      if (j !== u.spravne) e.currentTarget.classList.add('spatne');
      odpoved(j === u.spravne, { vybrano: j, odpoved: cistyText(u.moznosti[j]), spravne: cistyText(u.moznosti[u.spravne]) });
    }, telo);
    return {
      znovu() { $$('.volba.spatne', telo).forEach((b) => { b.disabled = true; }); },
      zamkni() { $$('.volba', telo).forEach((b, j) => { b.disabled = true; if (j === u.spravne) b.classList.add('spravne'); }); },
    };
  },

  // ----- zápis not do osnovy -----
  zapis(u, telo, odpoved) {
    const N = u.ocekavane.length, akord = u.rezim === 'akord';
    let sloty = akord ? [...u.dane] : Array.from({ length: N }, (_, i) => u.dane[i] || null);
    let posuvka = 0, duch = null, hotovo = false, barvy = null;
    const dano = u.dane.length;
    const vyplnene = () => (akord ? sloty : sloty.filter(Boolean));
    telo.innerHTML = `<div class="editor"><div class="noty-box" id="ed"></div>
      <div class="nastroje">
        <button class="nastroj aktivni" data-p="0" title="bez posuvky">♩</button>
        <button class="nastroj" data-p="1" title="křížek"><span class="ng"></span></button>
        <button class="nastroj" data-p="-1" title="béčko"><span class="ng"></span></button>
        <span class="nahled-ton" id="nahled"></span>
        <button class="nastroj" data-a="zpet" title="smazat poslední">⌫</button>
        <button class="nastroj" data-a="vse" title="smazat vše">🗑</button>
      </div>
      <p class="mala">Ťukni nebo táhni prstem na linku či mezeru${akord ? ' – noty se skládají nad sebe do akordu' : ' – noty se zapisují zleva doprava'}. Křížek / béčko vyber předem${akord ? ', znovu ťuknutí na notu ji smaže' : ''}.</p>
      <div class="dole"><span></span><button class="tl hlavni" id="kontrola">✓ Zkontrolovat</button></div></div>`;
    const ed = $('#ed', telo), nahled = $('#nahled', telo);
    const placeholder = zKroku(u.klicOsnovy === 'g' ? 13 : 1);
    const kresli = () => {
      let prvky;
      if (akord) {
        const tony = sloty.map((t, i) => ({ ...t, barva: barvy ? barvy[i] : i < dano ? 'dane' : undefined }));
        if (duch) { const j = tony.findIndex((t) => krok(t) === krok(duch)); if (j >= dano || j < 0) { if (j >= 0) tony.splice(j, 1); tony.push({ ...duch, barva: 'duch' }); } }
        prvky = [{ n: tony.length ? tony : [placeholder], h: u.hodnota, barva: tony.length ? undefined : 'skryta', odraz: false }];
      } else {
        prvky = sloty.map((t, i) => {
          if (duch && duch.i === i && i >= dano) return { n: [{ ...duch, barva: 'duch' }], h: u.hodnota };
          if (!t) return { n: [placeholder], h: u.hodnota, barva: 'skryta' };
          return { n: [t], h: u.hodnota, barva: barvy ? barvy[i] : i < dano ? 'dane' : undefined };
        });
      }
      const g0 = geometrie(u.klicOsnovy, 0);
      const o = osnova({ klic: u.klicOsnovy, prvky, minSirka: akord ? 200 : 120 + N * 30, rozsah: [g0.k0 - 6, g0.k0 + 14] });
      ed.innerHTML = o.svg; ed._o = o; ed.style.setProperty('--n', akord ? 2 : N);
      nahled.textContent = duch ? jmenoOkt(duch) : '';
    };
    const poloha = (e) => {
      const svg = ed.querySelector('svg'); if (!svg) return null;
      const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
      const p = pt.matrixTransform(svg.getScreenCTM().inverse());
      const g = geometrie(u.klicOsnovy, Number(svg.dataset.horni));
      // hystereze: tón se změní, až když myš/prst ujede kus za polovinu kroku (žádné poskakování na hraně linky)
      const presne = g.k0 + (g.dole - p.y) / (MEZERA / 2);
      let k = Math.round(presne);
      if (duch && Math.abs(presne - krok(duch)) < 0.75) k = krok(duch);
      k = Math.max(g.k0 - 5, Math.min(g.k0 + 14, k));
      let i = 0;
      if (!akord) { const s = ed._o.sloupce; let best = 1e9; s.forEach((c, j) => { const d = Math.abs(c.x - p.x); if (d < best) { best = d; i = j; } }); }
      return { ...zKroku(k, posuvka), i };
    };
    let tazeni = false;
    ed.addEventListener('pointerdown', (e) => { if (hotovo) return; tazeni = true; try { ed.setPointerCapture(e.pointerId); } catch { /* nic */ } duch = poloha(e); kresli(); e.preventDefault(); });
    ed.addEventListener('pointermove', (e) => { if (hotovo || (!tazeni && e.pointerType !== 'mouse')) return; duch = poloha(e); kresli(); });
    ed.addEventListener('pointerleave', () => { if (!tazeni) { duch = null; kresli(); } });
    ed.addEventListener('pointercancel', () => { tazeni = false; duch = null; kresli(); });
    ed.addEventListener('pointerup', (e) => {
      if (hotovo || !tazeni) return;
      tazeni = false;
      const t = poloha(e); duch = null;
      if (t) {
        const ton = { l: t.l, a: t.a, o: t.o };
        if (akord) {
          const j = sloty.findIndex((x) => krok(x) === krok(ton));
          if (j >= 0 && j < dano) { /* daný tón se nemění */ }
          else if (j >= 0) { if (sloty[j].a === ton.a) sloty.splice(j, 1); else sloty[j] = ton; }
          else sloty.push(ton);
        } else if (t.i >= dano) sloty[t.i] = ton;
        Z.hrajTon(midi(ton), 0, 0.8, 0.6);
      }
      barvy = null;
      kresli();
    });
    na('.nastroj[data-p]', (e) => { posuvka = Number(e.currentTarget.dataset.p); $$('.nastroj[data-p]', telo).forEach((b) => b.classList.toggle('aktivni', b === e.currentTarget)); }, telo);
    na('.nastroj[data-a]', (e) => {
      if (hotovo) return;
      if (e.currentTarget.dataset.a === 'vse') sloty = akord ? [...u.dane] : sloty.map((x, i) => (i < dano ? x : null));
      else if (akord) { if (sloty.length > dano) sloty.pop(); } else { for (let i = N - 1; i >= dano; i--) if (sloty[i]) { sloty[i] = null; break; } }
      barvy = null; kresli();
    }, telo);
    $('#kontrola', telo).addEventListener('click', () => {
      if (hotovo) return;
      const tony = akord ? sloty : sloty.filter(Boolean);
      if (!akord && tony.length < N) { $('#vysledek').innerHTML = `<div class="vysledek info">Doplň všech ${N} not (máš ${tony.length}).</div>`; return; }
      const v = zkontrolujZapis(u, tony);
      if (!v.ok) {
        const ocek = new Set(u.ocekavane.map((t) => `${t.l}:${t.a}:${t.o}`));
        barvy = akord ? sloty.map((t, i) => (i < dano ? 'dane' : ocek.has(`${t.l}:${t.a}:${t.o}`) ? 'ok' : 'chyba')) : sloty.map((t, i) => (i < dano ? 'dane' : (v.spatne || []).includes(i) ? 'chyba' : 'ok'));
        kresli();
      }
      odpoved(v.ok, { zprava: v.zprava, odpoved: vyplnene().map(jmenoOkt).join(' '), spravne: u.ocekavane.map(jmenoOkt).join(' ') });
    });
    kresli();
    return {
      zamkni(ok) {
        hotovo = true;
        barvy = akord ? sloty.map(() => (ok ? 'ok' : undefined)) : sloty.map(() => (ok ? 'ok' : undefined));
        if (!ok) { barvy = null; kresli(); }
        else kresli();
        $$('.nastroje button, #kontrola', telo).forEach((b) => { b.disabled = true; });
        if (!ok) telo.insertAdjacentHTML('beforeend', `<p class="mala">Správně:</p><div class="noty-box">${osnova({ klic: u.klicOsnovy, popisky: !akord, prvky: akord ? [{ n: u.ocekavane, h: u.hodnota, barva: 'ok' }] : u.ocekavane.map((t) => ({ n: [t], h: u.hodnota, barva: 'ok' })), minSirka: 200 }).svg}</div>`);
      },
    };
  },

  // ----- taktové čáry -----
  carky(u, telo, odpoved) {
    const vybrane = new Set();
    let barvy = null, hotovo = false;
    telo.innerHTML = '<div class="noty-box" id="ck"></div><div class="dole"><span class="mala">Ťuknutím čáru přidáš, dalším ji smažeš.</span><button class="tl hlavni" id="kontrola">✓ Zkontrolovat</button></div>';
    const box = $('#ck', telo);
    const kresli = (reseni = false) => {
      const prvky = [];
      u.prvky.forEach((p, i) => {
        prvky.push(p);
        if (i < u.prvky.length - 1) {
          const ma = reseni ? u.ocekavane.includes(i) : vybrane.has(i);
          const barva = barvy ? (u.ocekavane.includes(i) && vybrane.has(i) ? 'ok' : vybrane.has(i) || u.ocekavane.includes(i) ? 'chyba' : undefined) : undefined;
          prvky.push({ mezera: i, vybrana: ma || (barvy && u.ocekavane.includes(i)), barva, skryj: hotovo });
        }
      });
      prvky.push({ carka: true, dvojita: true });
      const o = osnova({ klic: 'g', takt: u.takt, prvky, minSirka: 300 });
      box.innerHTML = o.svg; box._o = o;
    };
    box.addEventListener('click', (e) => {
      if (hotovo) return;
      const svg = box.querySelector('svg'), pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
      const x = pt.matrixTransform(svg.getScreenCTM().inverse()).x;
      let best = null, bd = 1e9;
      for (const m of box._o.mezery) { const d = Math.abs(m.x - x); if (d < bd) { bd = d; best = m; } }
      if (!best || bd > 22) return;
      if (vybrane.has(best.i)) vybrane.delete(best.i); else vybrane.add(best.i);
      barvy = null; kresli();
    });
    $('#kontrola', telo).addEventListener('click', () => { if (hotovo) return; const v = zkontrolujCarky(u, vybrane); if (!v.ok) { barvy = true; kresli(); } odpoved(v.ok, { zprava: v.zprava, odpoved: [...vybrane].join(','), spravne: u.ocekavane.join(',') }); });
    kresli();
    return { znovu() { setTimeout(() => { barvy = null; kresli(); }, 1500); }, zamkni(ok) { hotovo = true; barvy = !ok; kresli(); $('#kontrola', telo).disabled = true; } };
  },

  // ----- diktát na klaviatuře -----
  diktat(u, telo, odpoved) {
    const n = u.melodie.length, sk = stupnice(u.tonina, rodToniny(u.tonina) === 'moll' ? 'harmonicka' : 'dur', 1);
    const spell = (m) => {
      const pc = ((m % 12) + 12) % 12, ze = sk.find((t) => ((midi(t) % 12) + 12) % 12 === pc);
      let base = ze ? { l: ze.l, a: ze.a } : null;
      if (!base) { const krizky = u.predz >= 0; const zakl = [0, 2, 4, 5, 7, 9, 11]; for (let l = 0; l < 7; l++) { const d = pc - zakl[l]; if (d === 0 || d === (krizky ? 1 : -1) || d === (krizky ? -11 : 11)) { base = { l, a: d === 11 ? -1 : d === -11 ? 1 : d }; break; } } }
      for (let o = -1; o <= 4; o++) if (midi({ ...base, o }) === m) return { ...base, o };
      return zKroku(0);
    };
    const mel = u.melodie.map((x) => midi(x.ton));
    const lo = Math.min(...mel) - 5, hi = Math.max(...mel) + 4;
    let zadane = [mel[0]], hotovo = false, barvy = null, prehrano = 0;
    const bile = []; for (let m = lo; m <= hi; m++) if (![1, 3, 6, 8, 10].includes(((m % 12) + 12) % 12)) bile.push(m);
    const w = 100 / bile.length;
    const klavesy = [];
    for (let m = lo; m <= hi; m++) {
      const c = [1, 3, 6, 8, 10].includes(((m % 12) + 12) % 12);
      if (c) { const i = bile.indexOf(m - 1); if (i < 0) continue; klavesy.push(`<div class="kl c" data-m="${m}" style="left:${(i + 1) * w - w * 0.3}%;width:${w * 0.6}%"></div>`); }
      else { const i = bile.indexOf(m); klavesy.push(`<div class="kl b" data-m="${m}" style="left:${i * w}%;width:${w}%"><span>${m % 12 === 0 ? jmenoOkt(spell(m)) : ''}</span></div>`); }
    }
    telo.innerHTML = `<div class="noty-box" id="dk"></div><div class="nastroje"><span class="mala" id="pocet"></span><span style="flex:1"></span><button class="nastroj" data-a="zpet">⌫</button><button class="nastroj" data-a="vse">🗑</button></div>
      <div class="klaviatura">${klavesy.join('')}</div>
      <div class="dole"><span class="mala">První tón je zapsaný. Melodii si můžeš přehrát víckrát.</span><button class="tl hlavni" id="kontrola">✓ Zkontrolovat</button></div>`;
    const box = $('#dk', telo);
    const kresli = () => {
      const prvky = u.melodie.map((x, i) => {
        const h = x.d >= 2 ? 2 : 4;
        if (i < zadane.length) return { n: [spell(zadane[i])], h, barva: barvy ? barvy[i] : i === 0 ? 'dane' : undefined };
        return { n: [zKroku(13)], h, barva: 'skryta' };
      });
      const delkaTaktu = 4; let p = 0; const s = [];
      prvky.forEach((x, i) => { s.push(x); p += u.melodie[i].d; if (p % delkaTaktu === 0) s.push({ carka: true, dvojita: i === prvky.length - 1 }); });
      box.innerHTML = osnova({ klic: 'g', predz: u.predz, takt: u.takt, prvky: s, minSirka: 320 }).svg;
      $('#pocet', telo).textContent = `${zadane.length}/${n} tónů`;
    };
    $$('.kl', telo).forEach((k) => k.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      const m = Number(k.dataset.m); Z.hrajTon(m, 0, 0.9, 0.7);
      k.classList.add('stisk'); setTimeout(() => k.classList.remove('stisk'), 180);
      if (hotovo || zadane.length >= n) return;
      zadane.push(m); barvy = null; kresli();
    }));
    na('.nastroj[data-a]', (e) => { if (hotovo) return; if (e.currentTarget.dataset.a === 'vse') zadane = [mel[0]]; else if (zadane.length > 1) zadane.pop(); barvy = null; kresli(); }, telo);
    $('#kontrola', telo).addEventListener('click', () => {
      if (hotovo) return;
      if (zadane.length < n) { $('#vysledek').innerHTML = `<div class="vysledek info">Melodie má ${n} tónů, zatím máš ${zadane.length}.</div>`; return; }
      const v = zkontrolujDiktat(u, zadane);
      if (!v.ok) { barvy = zadane.map((m, i) => (i === 0 ? 'dane' : (v.spatne || []).includes(i) ? 'chyba' : 'ok')); kresli(); }
      odpoved(v.ok, { zprava: v.zprava, odpoved: zadane.map((m) => jmenoOkt(spell(m))).join(' '), spravne: u.melodie.map((x) => jmenoOkt(x.ton)).join(' ') });
    });
    kresli();
    return {
      zamkni(ok) {
        hotovo = true; $('#kontrola', telo).disabled = true;
        if (ok) { barvy = zadane.map(() => 'ok'); kresli(); }
        else telo.insertAdjacentHTML('beforeend', `<p class="mala">Správně:</p><div class="noty-box">${osnova({ klic: 'g', predz: u.predz, popisky: true, prvky: u.melodie.map((x) => ({ n: [x.ton], h: x.d >= 2 ? 2 : 4, barva: 'ok' })), minSirka: 300 }).svg}</div>`);
      },
    };
  },

  // ----- tleskání -----
  tap(u, telo, odpoved) {
    const doba = 60 / u.tempo, nTaktu = { '2/4': 2, '3/4': 3, '4/4': 4 }[u.takt] || 4;
    const pocet = u.delky.filter((d) => d > 0).length, celkem = u.delky.reduce((a, d) => a + Math.abs(d), 0);
    let casy = [], t0 = null, nahravam = false, konecT = null, hotovo = false;
    telo.innerHTML = `<button class="pad" id="pad" disabled>👏</button><div class="odpocet" id="odpocet">Ťukej na tlačítko 👏 nebo mačkej mezerník.</div>
      <svg class="casova-osa" id="osa" viewBox="0 0 400 70"></svg>
      <div class="dole"><span></span><button class="tl hlavni" id="start">▶ ${u.prehrat ? 'Poslechnout a tleskat' : 'Začít'}</button></div>`;
    const pad = $('#pad', telo), od = $('#odpocet', telo), osa = $('#osa', telo), start = $('#start', telo);
    const tlesk = () => {
      if (!nahravam) return;
      const t = performance.now() - t0;
      if (t < -doba * 400) return;
      casy.push(t); Z.tlesk(0, 0.6);
      pad.classList.add('tlesk'); setTimeout(() => pad.classList.remove('tlesk'), 90);
      if (casy.length >= pocet) { clearTimeout(konecT); konecT = setTimeout(vyhodnot, 350); }
    };
    pad.addEventListener('pointerdown', (e) => { e.preventDefault(); tlesk(); });
    const klavesa = (e) => { if (e.code === 'Space' && nahravam) { e.preventDefault(); tlesk(); } };
    document.addEventListener('keydown', klavesa);
    const kresliOsu = (v) => {
      const b = v.b || doba * 1000, a = v.a || 0, max = celkem * b + 400, x = (t) => 10 + 380 * (t - a + 200) / max;
      let s = '<line x1="10" y1="35" x2="390" y2="35" stroke="#ffffff33" stroke-width="2"/>';
      (v.ocek || []).forEach((d) => { s += `<line x1="${x(a + d * b).toFixed(1)}" y1="18" x2="${x(a + d * b).toFixed(1)}" y2="52" stroke="#ffffffaa" stroke-width="2"/>`; });
      casy.forEach((t, i) => { s += `<circle cx="${x(t).toFixed(1)}" cy="35" r="7" fill="${(v.spatne || []).includes(i) ? '#ff6b7a' : v.ok ? '#5fe08a' : '#ffcf4d'}"/>`; });
      s += '<text x="10" y="66" font-size="11" fill="#d3b9c4">čárky = správně, tečky = tvoje tlesknutí</text>';
      osa.innerHTML = s;
    };
    const vyhodnot = () => {
      if (!nahravam) return;
      nahravam = false; pad.disabled = true; pad.classList.remove('aktivni'); od.textContent = '';
      clearTimeout(konecT);
      const v = zkontrolujTap(u, casy);
      kresliOsu(v);
      odpoved(v.ok, { zprava: v.zprava, odpoved: `${casy.length} tlesknutí`, spravne: `${pocet} tlesknutí` });
    };
    const spust = async () => {
      if (hotovo) return;
      start.disabled = true; casy = []; osa.innerHTML = '';
      if (u.prehrat) {
        od.textContent = '🎧 Poslouchej…';
        const r = Z.hrajRytmus(u.delky, { tempo: u.tempo, odpocet: nTaktu });
        await new Promise((ok) => setTimeout(ok, (r.delka + doba) * 1000));
      }
      if (hotovo) return;
      const delkaOdpoctu = Z.odpocitej(nTaktu, u.tempo);
      t0 = performance.now() + delkaOdpoctu * 1000;
      nahravam = true; pad.disabled = false; pad.classList.add('aktivni');
      for (let i = 0; i < nTaktu; i++) setTimeout(() => { if (nahravam && performance.now() < t0) od.textContent = `${i + 1}…`; }, i * doba * 1000);
      setTimeout(() => { if (nahravam) od.textContent = '👏 Teď!'; }, delkaOdpoctu * 1000);
      konecT = setTimeout(vyhodnot, (delkaOdpoctu + (celkem + 2) * doba) * 1000);
    };
    start.addEventListener('click', spust);
    return {
      znovu() { start.disabled = false; start.textContent = '↻ Zkusit znovu'; },
      zamkni(ok) { hotovo = true; start.disabled = true; document.removeEventListener('keydown', klavesa); if (u.notyPoTom) telo.insertAdjacentHTML('beforeend', `<p class="mala">Takhle vypadal rytmus v notách:</p><div class="noty-box">${u.notyPoTom}</div>`); },
    };
  },

  // ----- zpěv do mikrofonu -----
  zpev(u, telo, odpoved) {
    let bezi = false, drzeno = 0, startT = 0, posledni = 0, raf = null, hotovo = false;
    telo.innerHTML = `<div class="dole" style="justify-content:flex-start"><button class="tl hlavni" id="zpivam">🎤 Zpívám</button><button class="tl" id="bez">Bez mikrofonu</button></div>
      <div class="ladicka"><div class="stred"></div><div class="rucka" id="rucka"></div><div class="popis"><span>níž</span><span>trefa</span><span>výš</span></div></div>
      <div class="drz"><i id="drz"></i></div><div class="zpiva" id="zpiva">Pusť si tón ▶, pak ťukni na 🎤 a zpívej. Drž tón asi vteřinu.</div><div id="sebe"></div>`;
    const rucka = $('#rucka', telo), drz = $('#drz', telo), zpiva = $('#zpiva', telo);
    const stop = () => { bezi = false; cancelAnimationFrame(raf); M.vypni(); };
    const smycka = (t) => {
      if (!bezi) return;
      const dt = posledni ? Math.min(100, t - posledni) : 0; posledni = t;
      const m = M.zmer();
      if (m) {
        const c = odchylkaZpevu(u.cil, m.hz), trefa = Math.abs(c) <= 40;
        rucka.style.left = `${50 + Math.max(-48, Math.min(48, c * 0.8))}%`;
        rucka.classList.toggle('trefa', trefa);
        const mm = Math.round(69 + 12 * Math.log2(m.hz / 440));
        zpiva.textContent = `zpíváš ${jmenoOkt(zKroku(Math.floor((mm - 60) / 12) * 7 + 7 + [0, 0, 1, 1, 2, 3, 3, 4, 4, 5, 5, 6][((mm % 12) + 12) % 12], [0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0][((mm % 12) + 12) % 12]))} ${c > 40 ? '↓ trochu níž' : c < -40 ? '↑ trochu výš' : '✓'}`;
        if (trefa) drzeno += dt; else drzeno = Math.max(0, drzeno - dt * 0.5);
      } else drzeno = Math.max(0, drzeno - dt * 0.3);
      drz.style.width = `${Math.min(100, drzeno / 9)}%`;
      if (drzeno >= 900) { stop(); hrajZvuk(u.kontrola); return odpoved(true, {}); }
      if (t - startT > 12000) { stop(); zpiva.textContent = 'Čas vypršel.'; hrajZvuk(u.kontrola); return odpoved(false, { zprava: 'Tón se nepodařilo udržet. Poslechni si ho a zkus znovu.', odpoved: 'netrefil', spravne: 'tón' }); }
      raf = requestAnimationFrame(smycka);
    };
    $('#zpivam', telo).addEventListener('click', async () => {
      if (hotovo || bezi) return;
      if (!M.podporovano()) { zpiva.textContent = 'Tenhle prohlížeč mikrofon nedovolí – použij „Bez mikrofonu“.'; return; }
      try { await M.zapni(); } catch { zpiva.textContent = 'Mikrofon není povolený. Povol ho v prohlížeči, nebo použij „Bez mikrofonu“.'; return; }
      Z.zastav(); bezi = true; drzeno = 0; posledni = 0; startT = performance.now(); zpiva.textContent = 'Zpívej…';
      raf = requestAnimationFrame(smycka);
    });
    $('#bez', telo).addEventListener('click', () => {
      if (hotovo) return;
      stop();
      $('#sebe', telo).innerHTML = '<p>Zazpívej tón nahlas. Pak si pusť správný tón a řekni po pravdě, jestli ses trefil.</p><div class="dole" style="justify-content:flex-start"><button class="tl" id="spravny">▶ Správný tón</button><button class="tl" id="ano">✔ Trefil jsem se</button><button class="tl" id="ne">✘ Netrefil</button></div>';
      $('#spravny', telo).addEventListener('click', () => hrajZvuk(u.kontrola));
      $('#ano', telo).addEventListener('click', () => odpoved(true, { castecne: true }));
      $('#ne', telo).addEventListener('click', () => odpoved(false, { zprava: 'Nevadí, poslechni si tón ještě jednou a zabroukej ho.', konec: true, odpoved: 'netrefil (sebehodnocení)', spravne: 'tón' }));
    });
    return { znovu() { drzeno = 0; drz.style.width = '0'; zpiva.textContent = 'Zkus to znovu: ▶ a pak 🎤.'; }, zamkni() { hotovo = true; stop(); $$('button', telo).forEach((b) => { if (b.id !== 'spravny') b.disabled = true; }); } };
  },
};

// =====================================================================================
// Trénink, porota, rozcvička, generálka
// =====================================================================================
function zapisVysledek(u, vysledek, info) {
  const chyba = vysledek === 'ok' ? null : { zadani: cistyText(u.zadani).slice(0, 160), odpoved: info.odpoved || '', spravne: info.spravne || '' };
  J.zapisUlohu(st, { tid: u.tid, did: u.did, vysledek, chyba, past: vysledek === 'spatne' && info.zprava && u.typ === 'zapis' ? info.zprava : null });
}
function trenink(t, kolo = { i: 0, ok: 0, chyb: 0, fronta: [], p0: null, xp0: null, nedavne: new Set(), minula: null }) {
  aktivniTema = t.id;
  if (kolo.p0 === null) { kolo.p0 = J.porozumeni(st, t); kolo.xp0 = st.xp || 0; }
  if (kolo.i >= J.KOLO) return konecKola(t, kolo);
  let di;
  const z = kolo.fronta.findIndex((f) => f.za <= 0);
  if (z >= 0) { di = kolo.fronta[z].di; kolo.fronta.splice(z, 1); } else di = J.vyberDovednost(st, t, Math.random, kolo.minula);
  kolo.fronta.forEach((f) => f.za--);
  kolo.minula = di;
  const dov = t.dovednosti[di], u = vytvorUlohu(t, dov, data, kolo.nedavne);
  kolo.nedavne.add(u.klic);
  const tecky = Array.from({ length: J.KOLO }, (_, j) => `<i class="${j < kolo.i ? 'h' : j === kolo.i ? 'a' : ''}"></i>`).join('');
  uloha(u, {
    horni: `<button class="zpet" data-zpet>← ${esc(t.nazev)}</button><div class="tecky">${tecky}</div>`,
    hotovo: (vysledek, info) => {
      zapisVysledek(u, vysledek, info);
      if (vysledek === 'ok') { kolo.ok++; J.pridejXP(st, 10); bublina('+10 ⭐'); } else if (vysledek === 'castecne') J.pridejXP(st, 4);
      if (vysledek !== 'ok') { kolo.chyb++; kolo.fronta.push({ di, za: 2 }); }
      kolo.i++; uloz();
      trenink(t, kolo);
    },
  });
  na('[data-zpet]', () => { uloz(); obrazovkaTematu(t.id); });
}
function konecKola(t, kolo) {
  aktivniTema = null;
  const p = J.porozumeni(st, t), cisto = kolo.chyb === 0;
  if (cisto) J.pridejXP(st, 15);
  const nove = J.zkontrolujOdznaky(st, kurz, { cisteKolo: cisto });
  uloz();
  if (cisto) konfety(30);
  const porotaOK = p >= J.ODEMKNI_POROTU && !st.temata[t.id]?.porota?.splneno;
  h(`<section class="oznameni"><div class="postava-velka">${FERMATA}</div>
    <h1>${cisto ? 'Čisté kolo! ✨' : 'Kolo hotové!'}</h1>
    <p>${kolo.ok} z ${J.KOLO} napoprvé · porozumění ${kolo.p0} % → <b>${p} %</b> · +${(st.xp || 0) - kolo.xp0} ⭐</p>
    <div style="width:120px;margin:0 auto;position:relative">${prstenec(p, 120)}</div>
    ${odznakyOznam(nove)}
    ${porotaOK ? '<p>🎖️ <b>Porota tě čeká!</b> Máš dost na to, abys předstoupil.</p>' : ''}
    <div class="dole stred">
      <button class="tl" data-akce="tema">← ${esc(t.nazev)}</button>
      ${porotaOK ? '<button class="tl hlavni" data-akce="porota">🎖️ Před porotu</button>' : ''}
      <button class="tl ${porotaOK ? '' : 'hlavni'}" data-akce="znovu">Další kolo ▶</button>
    </div></section>`);
  na('[data-akce]', (e) => { const a = e.currentTarget.dataset.akce; if (a === 'tema') obrazovkaTematu(t.id); else if (a === 'porota') porota(t); else trenink(t); });
}
function porotaHTML(hlaska = '', kdo = -1) {
  return `<div class="porota">${POROTA.map((p, i) => `<div class="porotce" style="${kdo === i ? 'transform:scale(1.12)' : ''}">${p.kresba}<span>${p.jmeno}</span></div>`).join('')}</div><div class="porota-hlaska">${esc(hlaska)}</div>`;
}
function porota(t) {
  aktivniTema = t.id;
  const plan = J.planPoroty(st, t);
  let i = 0, zivoty = J.POROTA_ZIVOTY, hlaska = 'Dobrý den, posaďte se… vlastně postavte. Začneme.', kdo = 0;
  const nedavne = new Set();
  const dalsi = () => {
    if (zivoty <= 0) return konec(false);
    if (i >= plan.length) return konec(true);
    const u = vytvorUlohu(t, t.dovednosti[plan[i]], data, nedavne); nedavne.add(u.klic);
    uloha(u, {
      rezim: 'porota',
      horni: `<button class="zpet" data-zpet>← utéct</button><div><span class="zivoty">${'❤️'.repeat(zivoty)}${'🖤'.repeat(J.POROTA_ZIVOTY - zivoty)}</span> · ${i + 1}/${plan.length}</div>`,
      nadUlohou: porotaHTML(hlaska, kdo),
      hotovo: (vysledek, info) => {
        zapisVysledek(u, vysledek === 'castecne' ? 'castecne' : vysledek, info);
        kdo = Math.floor(Math.random() * 3);
        if (vysledek === 'spatne') { zivoty--; hlaska = POROTA[kdo].vytka; } else hlaska = POROTA[kdo].pochvala;
        i++; uloz(); dalsi();
      },
    });
    na('[data-zpet]', () => obrazovkaTematu(t.id));
  };
  const konec = (ok) => {
    aktivniTema = null;
    const ts = J.tema(st, t.id);
    ts.porota = { ...(ts.porota || {}), pokusy: (ts.porota?.pokusy || 0) + 1, ...(ok && !ts.porota?.splneno ? { splneno: J.dnes() } : {}) };
    if (ok) { J.pridejXP(st, 50); konfety(50); }
    const nove = J.zkontrolujOdznaky(st, kurz), plak = J.zkontrolujPlakaty(st, kurz, cil);
    uloz();
    const pokracuj = () => (plak.length ? novyPlakat(plak, () => obrazovkaTematu(t.id)) : obrazovkaTematu(t.id));
    h(`<section class="oznameni">${porotaHTML(ok ? 'Přijat! Tohle téma ovládáš.' : 'Děkujeme, ozveme se… Zkus to po dalším tréninku.', ok ? 0 : 2)}
      <h1>${ok ? '🎖️ Porota je nadšená!' : 'Tentokrát ne'}</h1><p>${ok ? '+50 ⭐ a hvězda u tématu.' : 'Porota chtěla vidět víc jistoty. Jedno nebo dvě kola tréninku a zkus to znovu.'}</p>${odznakyOznam(nove)}
      <div class="dole stred"><button class="tl hlavni" data-akce="dal">Pokračovat ▶</button></div></section>`);
    na('[data-akce]', pokracuj);
  };
  dalsi();
}
function novyPlakat(plak, dal) {
  konfety(60);
  h(`<section class="oznameni"><h1>🎭 Nový plakát!</h1><p>Téma na úrovni Mistr a porota splněna – plakát visí v tvé šatně.</p>
    <div class="plakaty" style="max-width:${plak.length > 1 ? 480 : 200}px;margin:12px auto">${plak.map((p) => plakatHTML({ ...p, ziskan: J.dnes(), lesk: true })).join('')}</div>
    <p class="mala">${Object.keys(st.plakaty).length}/${kurz.temata.length} plakátů – všech ${kurz.temata.length} = jsi připravený na komisi.</p>
    <button class="tl hlavni" data-akce="dal">Pokračovat ▶</button></section>`);
  na('[data-akce]', dal);
}

// Rozcvička sluchu: 10 úloh poslechem, slabší dovednosti častěji.
const ROZCVICKA = [['intervaly', 'sluch'], ['kvintakordy', 'sluch'], ['kvintakordy', 'sluch4'], ['stupnice', 'sluch'], ['sluch', 'tonorod'], ['sluch', 'pocet'], ['sluch', 'vyssi'], ['sluch', 'intervaly'], ['rytmus', 'poznej'], ['septakord', 'sluch'], ['diktat', 'smer'], ['diktat', 'rytmus']];
function rozcvicka() {
  aktivniTema = 'rozcvicka';
  const vahy = ROZCVICKA.map(([tid, did]) => 1.15 - (st.temata[tid]?.dov[did]?.s || 0));
  const plan = [];
  for (let n = 0; n < J.ROZCVICKA_ULOH; n++) {
    let r = Math.random() * vahy.reduce((a, b) => a + b, 0), k = 0;
    while (r > vahy[k]) { r -= vahy[k]; k++; }
    plan.push(ROZCVICKA[Math.min(k, ROZCVICKA.length - 1)]);
    vahy[k] *= 0.4;
  }
  let i = 0, ok = 0;
  const vysl = [];
  const nedavne = new Set();
  const dalsi = () => {
    if (i >= plan.length) return konec();
    const [tid, did] = plan[i], t = kurz.tema(tid), u = vytvorUlohu(t, t.dovednosti.find((d) => d.id === did), data, nedavne);
    nedavne.add(u.klic);
    uloha(u, {
      rezim: 'rozcvicka',
      horni: `<button class="zpet" data-zpet>← Domů</button><div class="tecky">${plan.map((_, j) => `<i class="${j < i ? (vysl[j] ? 'ok' : 'ne') : j === i ? 'a' : ''}"></i>`).join('')}</div>`,
      nadUlohou: '<p class="mala">👂 Rozcvička sluchu – zahřej uši.</p>',
      hotovo: (vysledek, info) => { zapisVysledek(u, vysledek, info); vysl.push(vysledek === 'ok'); if (vysledek === 'ok') { ok++; J.pridejXP(st, 6); } i++; uloz(); dalsi(); },
    });
    na('[data-zpet]', () => { uloz(); domu(); });
  };
  const konec = () => {
    aktivniTema = null;
    J.den(st).rozcvicka = 1; J.pridejXP(st, 30);
    const nove = J.zkontrolujOdznaky(st, kurz);
    uloz(); konfety(25);
    oznameni('Uši rozehřáté! 👂', `<p>${ok} z ${plan.length} správně · +30 ⭐ navíc za rozcvičku.</p>${odznakyOznam(nove)}`, domu);
  };
  dalsi();
}

// Generálka: písemná část + ústní část, bez zpětné vazby během, na konci rozbor.
const GENERALKA = {
  pisemna: [['noty', 'g-urci'], ['noty', 'f-zapis'], ['noty', 'posuvky'], ['stupnice', 'zapis'], ['stupnice', 'predz'], ['intervaly', 'zapis'], ['intervaly', 'sluch'], ['kvintakordy', 'zapis'], ['kvintakordy', 'sluch'], ['septakord', 'zapis'], ['septakord', 'tonina'], ['takt', 'carky'], ['takt', 'urci'], ['diktat', 'kratky']],
  ustni: [['ton', 'pojmy'], ['nazvoslovi', 'tempo'], ['nazvoslovi', 'dynamika'], ['rytmus', 'opakuj'], ['sluch', 'tonorod'], ['sluch', 'intervaly'], ['sluch', 'pocet'], ['hlasy', 'poradi'], ['skladatele', 'dilo'], ['skladatele', 'autor'], ['kultura', 'divadlo'], ['kultura', 'prehled']],
};
// Zkušební test (Tomáš si řekl 30. 12.): nauka, rytmus/sluch/diktát, dějiny a svět muzikálu, po oddílech, bez zpětné vazby během.
const ZKUSEBNI = [
  { id: 'nauka', nazev: '🎼 Nauka', ulohy: [['ton', 'pojmy'], ['ton', 'oktava'], ['ton', 'enharm'], ['nazvoslovi', 'tempo'], ['nazvoslovi', 'poradi'], ['nazvoslovi', 'dynamika'], ['nazvoslovi', 'zpusob'], ['nazvoslovi', 'prednes'], ['nazvoslovi', 'tempo'], ['hlasy', 'poradi'], ['hlasy', 'rozsah'], ['hlasy', 'soubory'], ['hlasy', 'soubory']] },
  { id: 'sluch', nazev: '👂 Rytmus, sluch a diktát', ulohy: [['rytmus', 'poznej'], ['rytmus', 'opakuj'], ['rytmus', 'rytmizace'], ['sluch', 'vyssi'], ['sluch', 'pocet'], ['sluch', 'tonorod'], ['sluch', 'intervaly'], ['sluch', 'intervaly'], ['diktat', 'smer'], ['diktat', 'rytmus'], ['rytmus', 'list'], ['diktat', 'kratky']] },
  { id: 'dejiny', nazev: '🎩 Dějiny a kultura', ulohy: [['skladatele', 'dilo'], ['skladatele', 'autor'], ['skladatele', 'epocha'], ['skladatele', 'fakta'], ['skladatele', 'dilo'], ['kultura', 'divadlo'], ['kultura', 'nastroje'], ['kultura', 'prehled'], ['kultura', 'prehled']] },
  { id: 'svet', nazev: '🌟 Svět muzikálu', ulohy: [['muzikaly', 'svet'], ['muzikaly', 'cesky'], ['muzikaly', 'pojmy'], ['sceny', 'svet'], ['sceny', 'cr'], ['sceny', 'provoz'], ['herci', 'svet'], ['herci', 'cesky'], ['herci', 'ceny'], ['muzikaly', 'svet']] },
];
const pocetZkusebni = ZKUSEBNI.reduce((a, x) => a + x.ulohy.length, 0);
function zkusebniUvod() {
  aktivniTema = null;
  const posl = st.generalky.filter((g) => g.druh === 'zkusebni').slice(0, 5);
  h(`<div class="horni"><button class="zpet" data-akce="domu">← Domů</button></div>
  <section class="oznameni">${porotaHTML('Zkušební test. Klid, tohle je jen trénink.', 2)}
    <h1>📝 Zkušební test</h1>
    <p>${pocetZkusebni} úloh ve čtyřech částech: ${ZKUSEBNI.map((x) => `<b>${esc(x.nazev)}</b> (${x.ulohy.length})`).join(', ')}. Úlohy se pokaždé vylosují nové. Během testu se nedozvíš, jestli je odpověď správně – výsledek po částech a rozbor chyb dostaneš na konci. Zabere asi 30 minut, pusť si zvuk (sluch a diktát).</p>
    ${posl.length ? `<p class="mala">Předchozí zkušební testy: ${posl.map((g) => `${datum(g.kdy)} <b>${g.skore} %</b>`).join(' · ')}</p>` : ''}
    <div class="dole stred"><button class="tl hlavni" data-akce="start">Začít test ▶</button></div></section>`);
  na('[data-akce]', (e) => (e.currentTarget.dataset.akce === 'start' ? generalka('zkusebni') : domu()));
}
function generalkaUvod() {
  aktivniTema = null;
  const posl = st.generalky.slice(0, 5);
  h(`<div class="horni"><button class="zpet" data-akce="domu">← Domů</button></div>
  <section class="oznameni">${porotaHTML('Vítejte u přijímacích zkoušek. Tohle je nanečisto.', 0)}
    <h1>🎬 Generálka</h1>
    <p>Zkouška nanečisto ve stejném pořadí jako u přijímaček: <b>písemný test</b> (${GENERALKA.pisemna.length} úloh – noty, stupnice, intervaly, akordy, takt, diktát) a <b>ústní část</b> (${GENERALKA.ustni.length} úloh – nauka, rytmus, sluch, dějiny). Během zkoušky se nedozvíš, jestli je odpověď správně – rozbor dostaneš na konci. Zabere asi 25 minut.</p>
    ${posl.length ? `<p class="mala">Předchozí generálky: ${posl.map((g) => `${datum(g.kdy)} <b>${g.skore} %</b>`).join(' · ')}</p>` : ''}
    <div class="dole stred"><button class="tl hlavni" data-akce="start">Začít generálku ▶</button></div></section>`);
  na('[data-akce]', (e) => (e.currentTarget.dataset.akce === 'start' ? generalka() : domu()));
}
function generalka(druh = 'generalka') {
  aktivniTema = 'generalka';
  const zk = druh === 'zkusebni', nazevCasti = (c) => (zk ? ZKUSEBNI.find((x) => x.id === c).nazev : c === 'pisemna' ? '📝 Písemný test' : '🗣️ Ústní část');
  const plan = zk ? ZKUSEBNI.flatMap((x) => x.ulohy.map((u) => [...u, x.id]))
    : [...GENERALKA.pisemna.map((x) => [...x, 'pisemna']), ...GENERALKA.ustni.map((x) => [...x, 'ustni'])];
  const t0 = Date.now(), vysl = [];
  let i = 0;
  const dalsi = () => {
    if (i >= plan.length) return konec();
    const [tid, did, cast] = plan[i], t = kurz.tema(tid), dov = t.dovednosti.find((d) => d.id === did);
    // stejná dovednost může být v plánu víckrát – otázka se ale nesmí opakovat
    let u = vytvorUlohu(t, dov, data);
    for (let pokus = 0; pokus < 20 && vysl.some((v) => v.u.zadani === u.zadani && (v.u.klic ?? 1) === (u.klic ?? 1)); pokus++) u = vytvorUlohu(t, dov, data);
    const min = Math.floor((Date.now() - t0) / 60000);
    uloha(u, {
      rezim: 'test', dalsiText: 'Další ▶',
      horni: `<button class="zpet" data-zpet>← přerušit</button><div class="mala">${esc(nazevCasti(cast))} · ${i + 1}/${plan.length} · ⏱ ${min} min</div>`,
      hotovo: (vysledek, info) => { zapisVysledek(u, vysledek, info); vysl.push({ u, cast, ok: vysledek === 'ok', info }); i++; uloz(); dalsi(); },
    });
    na('[data-zpet]', () => { if (confirm(`Opravdu přerušit ${zk ? 'test' : 'generálku'}? Výsledek se nezapočítá.`)) domu(); });
  };
  const konec = () => {
    aktivniTema = null;
    const proc = (c) => { const x = vysl.filter((v) => !c || v.cast === c); return x.length ? Math.round(100 * x.filter((v) => v.ok).length / x.length) : 0; };
    const g = zk ? { t: Date.now(), kdy: J.dnes(), druh, skore: proc(), casti: Object.fromEntries(ZKUSEBNI.map((x) => [x.id, proc(x.id)])), cas: Date.now() - t0 }
      : { t: Date.now(), kdy: J.dnes(), skore: proc(), pisemna: proc('pisemna'), ustni: proc('ustni'), cas: Date.now() - t0 };
    st.generalky.unshift(g);
    J.pridejXP(st, 60 + Math.round(g.skore / 2));
    const nove = J.zkontrolujOdznaky(st, kurz);
    uloz();
    if (g.skore >= 80) konfety(60);
    const chyby = vysl.filter((v) => !v.ok);
    h(`<section class="oznameni">${porotaHTML(g.skore >= 80 ? 'Výborně, s tímhle bychom vás přijali!' : g.skore >= 60 ? 'Slušné, ale ještě je co dohánět.' : 'Na přijímačky to zatím nestačí. Pokračujte v tréninku.', g.skore >= 80 ? 0 : 1)}
      <h1>${zk ? 'Zkušební test' : 'Generálka'}: ${g.skore} %</h1>
      <div class="cisla" style="max-width:${zk ? 640 : 420}px;margin:0 auto">${zk ? ZKUSEBNI.map((x) => `<div class="cislo"><b>${g.casti[x.id]} %</b><small>${esc(x.nazev)}</small></div>`).join('') : `<div class="cislo"><b>${g.pisemna} %</b><small>písemný test</small></div><div class="cislo"><b>${g.ustni} %</b><small>ústní část</small></div>`}<div class="cislo"><b>${J.minuty(g.cas)}</b><small>čas</small></div><div class="cislo zlate"><b>+${60 + Math.round(g.skore / 2)}</b><small>⭐</small></div></div>
      ${odznakyOznam(nove)}</section>
      ${chyby.length ? `<section class="uloha" style="margin-top:12px"><h2>Rozbor chyb (${chyby.length})</h2>${chyby.map((v) => `<div class="vysledek ne" style="margin-top:8px"><b>${esc(kurz.tema(v.u.tid).nazev)}:</b> ${cistyText(v.u.zadani)}${v.info.odpoved ? `<br>Tvoje odpověď: ${esc(v.info.odpoved)}` : ''}${v.info.spravne ? ` · správně: <b>${esc(v.info.spravne)}</b>` : ''}${v.u.kroky?.length ? `<ul>${v.u.kroky.map((k) => `<li>${k}</li>`).join('')}</ul>` : ''}</div>`).join('')}</section>` : ''}
      <div class="dole stred"><button class="tl hlavni" data-akce="domu">Domů ▶</button></div>`);
    na('[data-akce]', domu);
  };
  dalsi();
}

// ---------- plakáty, odznaky, graf ----------
function plakatHTML(p) {
  const tr = !p.ziskan ? 'ne' : !p.lesk ? 'bledy' : '';
  return `<div class="plakat ${tr}" style="background:linear-gradient(170deg, ${p.barva || '#7a0f22'}, #1a0610)">
    <small>KONZERVATOŘ UVÁDÍ</small><div class="em">${p.emoji}</div><b>${esc(p.nazev)}</b><small>${esc(p.podtitul || '')}</small><span class="tema-p">${esc(p.tema)}</span>
    ${!p.ziskan ? `<span class="zamek">🔒 ${p.p} % · ${p.porota ? 'porota ✓' : 'chybí porota'}</span>` : ''}</div>`;
}
function plakaty() {
  aktivniTema = null;
  const pl = J.stavPlakatu(st, kurz, cil), n = pl.filter((p) => p.ziskan).length;
  h(`<div class="horni"><button class="zpet" data-akce="domu">← Domů</button><b>${n}/${pl.length}</b></div>
  <h1>🎭 Šatna s plakáty</h1>
  <p>Každé téma má svůj plakát vymyšleného muzikálu. Získáš ho, když máš téma aspoň na <b>${J.ZVLADNUTO} %</b> a uspěješ před porotou. Když porozumění klesne, plakát vybledne – stačí si téma zopakovat. Všech ${pl.length} plakátů = jsi připravený na komisi ${datum(cil.zkouska)}.</p>
  <div class="plakaty">${pl.map(plakatHTML).join('')}</div>`);
  na('[data-akce]', domu);
}
function odznaky() {
  h(`<div class="horni"><button class="zpet" data-akce="domu">← Domů</button></div><h1>🏅 Odznaky</h1>
  ${Object.entries(J.ODZNAKY).map(([id, o]) => `<div class="pr-ukol ${st.odznaky[id] ? '' : 'hotovo'}" style="opacity:${st.odznaky[id] ? 1 : 0.45}"><span class="pr-ikona">${o.ikona}</span><span><b>${o.nazev}</b><small>${o.popis}${st.odznaky[id] ? ` · ${datum(st.odznaky[id])}` : ''}</small></span></div>`).join('')}`);
  na('[data-akce]', domu);
}
function grafSVG() {
  const p = J.plan(st, kurz, cil), W = 640, H = 300, L = 40, R = 16, T = 16, B = 34;
  const dny = J.dnyMezi(p.start, cil.zkouska), x = (d) => L + (W - L - R) * J.dnyMezi(p.start, d) / Math.max(1, dny), y = (v) => T + (H - T - B) * (1 - v / 100);
  let s = '';
  for (const v of [0, 25, 50, 75, 100]) s += `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="#ffffff14"/><text x="${L - 6}" y="${y(v) + 4}" text-anchor="end">${v} %</text>`;
  s += `<line x1="${L}" x2="${W - R}" y1="${y(p.cil)}" y2="${y(p.cil)}" stroke="#ffcf4d" stroke-dasharray="6 4"/><text x="${W - R}" y="${y(p.cil) - 5}" text-anchor="end" fill="#ffcf4d">cíl ${p.cil} %</text>`;
  s += `<polyline fill="none" stroke="#c9a0ff" stroke-width="2" stroke-dasharray="4 4" points="${x(p.start)},${y(p.startPct)} ${x(p.cilDen)},${y(p.cil)} ${x(cil.zkouska)},${y(p.cil)}"/>`;
  const hist = Object.entries(st.historie).filter(([d]) => d >= p.start).sort();
  if (hist.length) s += `<polyline fill="none" stroke="#ff7fae" stroke-width="3" points="${hist.map(([d, v]) => `${x(d).toFixed(1)},${y(v).toFixed(1)}`).join(' ')}"/>` + hist.map(([d, v]) => `<circle cx="${x(d).toFixed(1)}" cy="${y(v).toFixed(1)}" r="3.5" fill="#ff7fae"/>`).join('');
  for (const g of st.generalky) if (g.kdy >= p.start) s += `<text x="${x(g.kdy)}" y="${y(g.skore) + 5}" text-anchor="middle" font-size="16">⭐</text>`;
  const dnes = J.dnes();
  s += `<line x1="${x(dnes)}" x2="${x(dnes)}" y1="${T}" y2="${H - B}" stroke="#7cc4ff" stroke-width="2"/><text x="${x(dnes)}" y="${H - B + 14}" text-anchor="middle" fill="#7cc4ff">dnes</text>`;
  s += `<text x="${L}" y="${H - 6}">${datum(p.start)}</text><text x="${W - R}" y="${H - 6}" text-anchor="end">🎭 zkouška ${datum(cil.zkouska)}</text>`;
  return `<svg class="graf" viewBox="0 0 ${W} ${H}">${s}</svg>`;
}
function graf() {
  const p = J.plan(st, kurz, cil);
  h(`<div class="horni"><button class="zpet" data-akce="domu">← Domů</button></div><h1>📈 Graf cesty na jeviště</h1>
  ${grafSVG()}
  <p class="mala">Růžová = tvoje připravenost den po dni, fialová čárkovaná = plán, ⭐ = generálky. Teď ${p.ted} %, plán na dnešek ${p.idealniTed} %.</p>
  <h2>Oddíly zkoušky</h2>
  ${kurz.oddily.map((o) => { const v = J.pripravenostOddilu(st, kurz, o.id); return `<div class="dov"><span>${esc(o.nazev)}</span><div class="dov-bar"><i style="width:${v}%" class="u-${J.uroven(v).id}"></i></div><small>${v} %</small></div>`; }).join('')}`);
  na('[data-akce]', domu);
}

// ---------- zvuk ----------
function zvukNastaveni() {
  const m = document.createElement('div');
  m.className = 'modal';
  m.innerHTML = `<div><h2>🔊 Hlasitost</h2><div class="hlasitost"><span>🔈</span><input type="range" min="0" max="100" value="${Math.round(Z.hlasitost * 100)}" id="hl"><span>🔊</span></div>
    <p class="mala">Klavír, metronom a tleskání. Doporučujeme sluchátka nebo tichý pokoj.</p>
    <div class="dole"><button class="tl" id="test">▶ Vyzkoušet</button><button class="tl hlavni" id="ok">Hotovo</button></div></div>`;
  document.body.appendChild(m);
  m.querySelector('#hl').addEventListener('input', (e) => Z.nastavHlasitost(e.target.value / 100));
  m.querySelector('#test').addEventListener('click', () => Z.hrajMelodii([{ m: 60, d: 0.5 }, { m: 64, d: 0.5 }, { m: 67, d: 0.5 }, { m: [60, 64, 67, 72], d: 2 }], { tempo: 100 }));
  const zavri = () => { m.remove(); domu(); };
  m.querySelector('#ok').addEventListener('click', zavri);
  m.addEventListener('click', (e) => { if (e.target === m) zavri(); });
}

// ---------- pro rodiče ----------
function rodice(kotva) {
  aktivniTema = null;
  const s = J.souhrn(st, kurz, cil), max = Math.max(1, ...s.dny14.map((d) => d.cas));
  h(`<div class="horni"><button class="zpet" data-akce="domu">← Domů</button></div>
  <div class="rodice"><h1>👪 Pro rodiče</h1>
  <section><h2>Připravenost na zkoušku ${datum(cil.zkouska)}</h2>
    <p><b>${s.plan.ted} %</b> (start ${s.plan.startPct} %, cíl ${s.plan.cil} %, podle plánu by měl mít dnes ${s.plan.idealniTed} %). Do zkoušky ${s.plan.doZkousky} dní, potřeba asi +${String(s.plan.denne).replace('.', ',')} % denně.</p>
    <p>Celkem ${J.minuty(s.celkem.cas)} aktivního tréninku, ${s.celkem.dnu} dní, ${s.celkem.uloh} úloh, úspěšnost ${s.celkem.uloh ? Math.round(100 * s.celkem.spravne / s.celkem.uloh) : 0} %. Řada dní: ${s.rada}.</p>
    <div class="sloupce">${s.dny14.map((d) => `<div style="height:${Math.round(100 * d.cas / max)}%" title="${datum(d.den)}: ${J.minuty(d.cas)}, ${d.uloh} úloh"><span>${Number(d.den.slice(8))}</span></div>`).join('')}</div><p class="mala" style="margin-top:22px">Minuty tréninku za posledních 14 dní.</p></section>
  <section><h2>Doporučení</h2><ul>${s.doporuceni.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></section>
  ${s.oddily.map((o) => `<section><h2>${esc(o.nazev)} – ${o.p} %</h2><table><tr><th>Oblast</th><th>Porozumění</th><th>Úlohy</th><th>Čas</th><th>Naposledy</th></tr>
    ${o.temata.map((t) => `<tr><td>${t.ikona} ${esc(t.nazev)}${t.porota ? ' ★' : ''}</td><td>${t.p} %</td><td>${t.uloh}${t.uloh ? ` (${t.uspesnost} %)` : ''}</td><td>${J.minuty(t.cas)}</td><td>${t.posledni ? datum(t.posledni) : '–'}</td></tr>`).join('')}</table></section>`).join('')}
  ${s.generalky.length ? `<section><h2>Generálky a zkušební testy</h2><table><tr><th>Datum</th><th>Druh</th><th>Celkem</th><th>Po částech</th><th>Čas</th></tr>${s.generalky.map((g) => `<tr><td>${datum(g.kdy)}</td><td>${g.druh === 'zkusebni' ? '📝 zkušební test' : '🎬 generálka'}</td><td><b>${g.skore} %</b></td><td>${g.druh === 'zkusebni' ? ZKUSEBNI.map((x) => `${esc(x.nazev.split(' ').slice(1).join(' '))} ${g.casti?.[x.id] ?? '–'} %`).join(' · ') : `písemná ${g.pisemna} % · ústní ${g.ustni} %`}</td><td>${J.minuty(g.cas)}</td></tr>`).join('')}</table></section>` : ''}
  ${souhrnPodcastu(st, esc)}
  ${s.slabe.length ? `<section><h2>Kde chybuje</h2><ul>${s.slabe.map((x) => `<li>${esc(x.dovednost)} (${esc(x.tema)}): ${x.uspesnost} % správně z ${x.n}</li>`).join('')}</ul></section>` : ''}
  ${s.chyby.length ? `<section><h2>Posledních ${s.chyby.length} chyb</h2><table><tr><th>Zadání</th><th>Odpověď</th><th>Správně</th></tr>${s.chyby.map((c) => `<tr><td>${esc(c.zadani)}</td><td>${esc(c.odpoved)}</td><td>${esc(c.spravne)}</td></tr>`).join('')}</table></section>` : ''}
  <section id="sync"><h2>☁️ Postup na více zařízeních</h2>
    ${S.stav.kod ? `<p>Kód postupu: <span class="kod-velky">${S.hezkyKod(S.stav.kod)}</span></p><p class="mala">Na telefonu, počítači nebo v Questu otevři tuto stránku, sem dolů zadej kód a postup bude všude stejný. ${S.stav.ok ? `Naposledy uloženo ${S.stav.naposledy ? new Date(S.stav.naposledy).toLocaleTimeString('cs') : ''}.` : esc(S.stav.chyba || '')}</p>` : `<p>${esc(S.stav.chyba || 'Připojuji se k serveru…')}</p>`}
    <p><input class="pole" id="kod" maxlength="9" placeholder="ABCD-EFGH"> <button class="tl" data-akce="pripoj">Připojit toto zařízení</button></p><p class="mala" id="kod-info"></p></section>
  <section><h2>Záloha a tisk</h2><div class="dole" style="justify-content:flex-start">
    <button class="tl" data-akce="tisk">🖨️ Tisk / PDF</button><button class="tl" data-akce="kopie">📋 Kopírovat souhrn</button>
    <button class="tl" data-akce="zaloha">💾 Záloha</button><label class="tl">📂 Načíst zálohu<input type="file" accept=".json" id="soubor" hidden></label></div></section>
  </div>`);
  if (kotva) $('#' + kotva)?.scrollIntoView();
  na('[data-akce]', async (e) => {
    const a = e.currentTarget.dataset.akce;
    if (a === 'domu') domu();
    else if (a === 'tisk') window.print();
    else if (a === 'kopie') { await navigator.clipboard?.writeText(J.souhrnText(s, jmeno())); bublina('Zkopírováno'); }
    else if (a === 'zaloha') { const b = new Blob([JSON.stringify(st)], { type: 'application/json' }); const l = document.createElement('a'); l.href = URL.createObjectURL(b); l.download = `muzikal-zaloha-${J.dnes()}.json`; l.click(); }
    else if (a === 'pripoj') { const info = $('#kod-info'); info.textContent = 'Připojuji…'; const chyba = await S.pripoj($('#kod').value); info.textContent = chyba || 'Hotovo – postup je spojený.'; if (!chyba) setTimeout(() => rodice('sync'), 800); }
  });
  $('#soubor').addEventListener('change', async (e) => {
    try { const z = JSON.parse(await e.target.files[0].text()); if (z.verze !== 1) throw new Error(); st = J.sluc(st, z); uloz(); bublina('Záloha načtena'); rodice(); } catch { alert('Tohle není záloha z této aplikace.'); }
  });
}

// ---------- rozhraní pro VR (vr.js) ----------
const VR_API = {
  get st() { return st; }, get kurz() { return kurz; }, get data() { return data; }, get cil() { return cil; },
  J, vytvorUlohu, zkontrolujTap, zkontrolujDiktat, uloz, zapisVysledek, hrajZvuk, Z,
  poKonci: () => domu(),
};

// ---------- start ----------
async function start() {
  const nacti = (f) => fetch('data/' + f, { cache: 'no-cache' }).then((r) => r.json());
  const [k, n, d, c] = await Promise.all([nacti('kurz.json'), nacti('nazvoslovi.json'), nacti('dejiny.json'), nacti('cil.json')]);
  const mapa = Object.fromEntries(k.temata.map((t) => [t.id, t]));
  kurz = { ...k, tema: (id) => mapa[id] };
  data = { nazvoslovi: n, dejiny: d };
  cil = c;
  st = J.nacti(localStorage);
  J.zapisHistorii(st, kurz);
  J.uloz(localStorage, st);
  document.getElementById('nacitani')?.remove();
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {}); // offline appka + stažené podcasty (sw.js)
  nactiEpizody();
  window.__muzikal = { get st() { return st; }, kurz, data, cil, J, S, domu, obrazovkaTematu, trenink, porota, rozcvicka, generalka, zkusebniUvod, rodice, uloha, otevriTV, otevriZakulisi, otevriPodcasty };
  try { await document.fonts.load('40px Noty'); } catch { /* nic */ }
  hlidejRadu();
  domu();
  if (new URLSearchParams(location.search).has('vrnahled')) import('./vr.js').then(async (vr) => { window.__muzikalVR = await vr.nahledVR(VR_API); });
  S.spust(() => st, (novy) => { const sync = st.sync; st = { ...novy }; if (sync) st.sync = sync; J.uloz(localStorage, st); }, () => { const i = document.getElementById('sync-ikona'); if (i) { i.textContent = syncIkona(); i.title = S.stav.chyba || 'postup je uložený na serveru'; } });
}
start();
