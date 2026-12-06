// Dukáty a dostihy – hlavní logika hry (obrazovky, truhly, dukáty, obchod, stáj, dostihy, ukládání).
// Postup se ukládá jen v prohlížeči (localStorage), žádný server. Kostra převzatá ze Strážců klýčú.
import { Mapa } from './mapa.js';
import { nakresliJezdkyni, VOLBY, POPISY, VYCHOZI, VOLBY_HOBBY, POPISY_HOBBY, VYCHOZI_HOBBY, NAZVY_VOLEB } from './postava.js';
import { vytvorUlohu, OPERACE, ZNAK, zamichej, hezky } from './ulohy.js';
import { spustUlohu, psaciPlocha } from './ulohy-ui.js';
import { nactiModel, ulozVzorek, smazRukopis, pocetVzorku } from './cislice.js';
import { zvuk, nastavZtlumeni } from './zvuky.js';
import { nakresliKone, VYCHOZI_KUN, SRST, NAZVY_SRSTI, HRIVA, DOPLNKY, VZORY, VZACNE, strop, stupne, dalsiVec, bonusKrasy, prezdivka } from './kun.js';
import { narodHribe, partneriDne, moznyTalent, sanceVzhledu, ZAVODNI, RUST } from './chov.js';
import { novaSezona, ligaKola, zapisKolo, tabulka, konecSezony } from './sampionat.js';
import { spustDostih } from './dostihy-ui.js';
import { MAX_STUPEN, STROP, souperiLigy } from './dostihy.js';
import { Spolu } from './spolu.js';
import { novyStatek, uroven, boxuNavic, odpocinekMene, rustHribat, hodnotaStatku, nakresliStatek, W as SW, H as SH } from './statek.js';

const KLIC = 'dostihy-v1';
const $ = (s) => document.querySelector(s);
const params = new URLSearchParams(location.search);

// ---------- stav ----------
const VYCHOZI_NASTAVENI = {
  operace: { '+': true, '-': true, '×': true, ':': true }, minObt: 1, maxObt: 5, zivoty: 2, pauza: 1, obnova: 15,
  odpocinek: null, prenos: true, psani: true, pomoc: 0, zvuk: true, mapa: null,
};
let stav = nactiStav();
function nactiStav() {
  try {
    const s = JSON.parse(localStorage.getItem(KLIC));
    if (s && s.verze === 1) return migruj({ ...s, nastaveni: { ...VYCHOZI_NASTAVENI, ...s.nastaveni, operace: { ...VYCHOZI_NASTAVENI.operace, ...s.nastaveni?.operace } } });
  } catch { /* prázdné nebo zakázané úložiště */ }
  return migruj({
    verze: 1, postava: null, hobby: null, kone: [{ ...VYCHOZI_KUN, koupeno: [], talent: {}, dostihy: { zavodu: 0, vyher: 0 } }], aktivni: 'herka',
    dukaty: 0, vydelano: 0, utraceno: 0,
    truhly: {}, pozice: null, dostihy: { zavodu: 0, vyher: 0, ligy: {} }, stat: {}, chyby: [],
    nastaveni: { ...VYCHOZI_NASTAVENI },
  });
}
// Starší uložení měla jednoho koně (stav.kun) a společný odpočinek; teď je stáj s více koňmi.
function migruj(s) {
  if (!s.kone) {
    s.kone = [{ ...VYCHOZI_KUN, ...(s.kun || {}), id: 'herka', odpocinek: s.odpocinek || 0, talent: {}, dostihy: { zavodu: s.dostihy?.zavodu || 0, vyher: s.dostihy?.vyher || 0 } }];
    s.aktivni = 'herka';
    delete s.kun; delete s.odpocinek;
  }
  if (!s.kone.some((k) => k.id === s.aktivni)) s.aktivni = s.kone[0].id;
  s.sampionat ||= novaSezona(1);
  s.vitrina ||= [];
  s.atlas ||= { vzory: [], barvy: [] };
  s.statek ||= novyStatek();
  s.podkovy ??= 0;
  return s;
}
function uloz() {
  try { localStorage.setItem(KLIC, JSON.stringify(stav)); } catch { /* nevadí */ }
  if (spolu.prihlasena) { clearTimeout(casZalohy); casZalohy = setTimeout(zalohuj, 8000); } // záloha na server chvilku po poslední změně
}
const spolu = new Spolu();
let casZalohy = null;

let mapa = null, dataMapy = null, mapyIndex = null, ukoly = null, obchod = null, zavodiste = null, chov = null, statek = null;
let panelOtevreny = false;

async function nactiJson(cesta) {
  const r = await fetch(cesta, { cache: 'no-cache' });
  if (!r.ok) throw new Error(`${cesta}: ${r.status}`);
  return r.json();
}
async function nactiData() {
  [mapyIndex, ukoly, obchod, zavodiste, chov, statek] = await Promise.all(['mapy', 'ukoly', 'obchod', 'dostihy', 'chov', 'statek'].map((s) => nactiJson(`data/${s}.json`)));
  const idMapy = params.get('mapa') || stav.nastaveni.mapa;
  const m = mapyIndex.mapy.find((x) => x.id === idMapy) || mapyIndex.mapy[0];
  if (stav.nastaveni.mapa && stav.nastaveni.mapa !== m.id) stav.truhly = {};
  stav.nastaveni.mapa = m.id;
  dataMapy = await nactiJson('data/' + m.soubor);
}

const startId = () => dataMapy.start;
const mesto = (id) => dataMapy.mesta.find((m) => m.id === id);
const mestoNazev = (id) => mesto(id)?.nazev || id;
const vKounicich = () => dataMapy.vLokale || `v ${mestoNazev(startId())}`;
const mestaSTruhlou = () => dataMapy.mesta.filter((m) => m.id !== startId());
const zapnuteOperace = () => { const o = OPERACE.filter((x) => stav.nastaveni.operace[x]); return o.length ? o : OPERACE; };
const kun = () => stav.kone.find((k) => k.id === stav.aktivni) || stav.kone[0];
const st = (k = kun()) => stupne(k, obchod);
const veStaji = () => stav.kone.filter((k) => !k.naPastve);
const boxu = () => (chov?.boxy || 3) + (stav.boxyNavic || 0) + boxuNavic(stav.statek);
const rust = () => rustHribat(stav.statek, RUST); // jízdárna s překážkami: hříbata rostou rychleji
const prumerZavodni = (s) => (s.rychlost + s.kondice + s.skok) / 3;
const odpocinekPo = () => stav.nastaveni.odpocinek ?? zavodiste.odpocinek ?? 2;
const dukatu = (n) => `${n} ${n === 1 ? 'dukát' : n >= 2 && n <= 4 ? 'dukáty' : 'dukátů'}`;
const bodu = (n) => `${n} ${n === 1 ? 'bod' : n >= 2 && n <= 4 ? 'body' : 'bodů'}`;
const PK = '<i class="pk" title="zlatá podkovička"></i>';
const podkovicek = (n) => `${n} ${n === 1 ? 'zlatou podkovičku' : n >= 2 && n <= 4 ? 'zlaté podkovičky' : 'zlatých podkoviček'}`;
const cenaText = (v) => `🪙 ${v.cena}${v.podkovy ? ` + ${PK}${v.podkovy}` : ''}`;
const mamNa = (v) => stav.dukaty >= v.cena && (stav.podkovy || 0) >= (v.podkovy || 0);
const zaplat = (v) => { stav.dukaty -= v.cena; stav.utraceno += v.cena; stav.podkovy = (stav.podkovy || 0) - (v.podkovy || 0); };
const coChybi = (v) => (stav.dukaty < v.cena ? `Chybí ještě ${dukatu(v.cena - stav.dukaty)}.` : `Chybí ještě ${PK} ${(v.podkovy || 0) - (stav.podkovy || 0)}: zlaté podkovičky jsou jen v těžkých truhlách (🪙🪙🪙🪙 a víc).`);
// odměny za truhly (data/ukoly.json → odmeny): těžké truhly se vyplatí víc než několik lehkých
const odm = () => ukoly.odmeny || {};
const dukatyTruhly = (o) => odm().dukaty?.[o - 1] ?? o;
const peceTruhly = (o) => odm().pece?.[o - 1] ?? 1;
const podkovyTruhly = (o) => odm().podkovy?.[o - 1] ?? 0;
const truhel = (n) => `${n} ${n === 1 ? 'truhlu' : n >= 2 && n <= 4 ? 'truhly' : 'truhel'}`;

// ---------- truhly ----------
// Obtížnost truhly (= počet dukátů) roste se vzdáleností od Kounic, s trochou náhody.
// Operace se střídají tak, aby jich na mapě bylo zhruba stejně.
function novaTruhla(id) {
  const s = mesto(startId()), m = mesto(id);
  const max = Math.max(...mestaSTruhlou().map((x) => Math.hypot(x.x - s.x, x.y - s.y)));
  const d = Math.hypot(m.x - s.x, m.y - s.y) / max;
  const n = stav.nastaveni;
  const lo = Math.min(n.minObt, n.maxObt), hi = Math.max(n.minObt, n.maxObt);
  const obtiznost = Math.max(lo, Math.min(hi, Math.round(1 + d * 4 + (Math.random() - 0.5) * 2.2)));
  const pocty = Object.fromEntries(zapnuteOperace().map((o) => [o, 0]));
  for (const t of Object.values(stav.truhly)) if (t.stav !== 'prazdna' && pocty[t.op] !== undefined) pocty[t.op]++;
  const nejmene = Math.min(...Object.values(pocty));
  const op = zamichej(Object.keys(pocty).filter((o) => pocty[o] === nejmene))[0];
  stav.truhly[id] = { obtiznost, op, stav: 'plna', do: 0 };
}
function pripravTruhly() {
  for (const m of mestaSTruhlou()) {
    const t = stav.truhly[m.id];
    if (!t || !zapnuteOperace().includes(t.op) || (t.stav === 'plna' && (t.obtiznost < stav.nastaveni.minObt || t.obtiznost > stav.nastaveni.maxObt))) novaTruhla(m.id);
  }
  uloz();
}
function stavMesta(id) {
  if (id === startId()) return null;
  let t = stav.truhly[id];
  if (!t) { novaTruhla(id); t = stav.truhly[id]; uloz(); }
  if (t.stav !== 'plna' && t.do <= Date.now()) {
    if (t.stav === 'prazdna') novaTruhla(id); else t.stav = 'plna';
    t = stav.truhly[id]; uloz();
  }
  return { ...t, zbyva: t.stav === 'plna' ? 0 : (t.do - Date.now()) / 1000 };
}

// ---------- HUD ----------
function obnovHud() {
  $('#hud').hidden = false;
  $('#dukaty').textContent = stav.dukaty;
  $('#podkovy-hud').hidden = !stav.podkovy && !stav.podkovyCelkem;
  $('#podkovy-hud').innerHTML = `${PK}<b>${stav.podkovy || 0}</b>`;
  const k = kun(), o = k.odpocinek > 0;
  $('#kun-stav').innerHTML = `${k.hribe ? '🐣' : '🐴'} <small>${esc(k.jmeno)}: ${k.hribe ? `roste ${k.rust}/${rust()}` : o ? `odpočívá (${k.odpocinek})` : 'připravená'}</small>`;
  $('#kun-stav').classList.toggle('odpociva', o);
  nastavZtlumeni(!stav.nastaveni.zvuk);
}
function pridejDukaty(n, odkud) {
  const cil = $('#mesec').getBoundingClientRect();
  const z = odkud?.getBoundingClientRect?.() || { left: innerWidth / 2, top: innerHeight / 2, width: 0, height: 0 };
  for (let i = 0; i < n; i++) {
    const d = div('letici-dukat', '🪙');
    d.style.left = z.left + z.width / 2 + 'px'; d.style.top = z.top + z.height / 2 + 'px';
    d.style.setProperty('--dx', cil.left + cil.width / 2 - (z.left + z.width / 2) + 'px');
    d.style.setProperty('--dy', cil.top + cil.height / 2 - (z.top + z.height / 2) + 'px');
    d.style.animationDelay = i * 0.12 + 's';
    document.body.append(d);
    setTimeout(() => d.remove(), 1200 + i * 120);
  }
  stav.dukaty += n; stav.vydelano += n; uloz();
  zvuk.mince(n);
  setTimeout(() => { obnovHud(); $('#mesec').classList.remove('cink'); void $('#mesec').offsetWidth; $('#mesec').classList.add('cink'); }, 700 + n * 120);
}

let bublinaCas = null;
function bublina(text, ms = 6000) {
  const b = $('#bublina');
  b.innerHTML = text; b.hidden = false; b.classList.remove('ukaz'); void b.offsetWidth; b.classList.add('ukaz');
  clearTimeout(bublinaCas);
  if (ms) bublinaCas = setTimeout(() => { b.hidden = true; }, ms);
}
function napovez() {
  const k = kun();
  const dalsi = obchod.vlastnosti.map((v) => dalsiVec(k, obchod, v)).filter((x) => x.vec && !x.chybiZdravi).sort((a, b) => a.vec.cena - b.vec.cena)[0];
  const vseKoupeno = obchod.vlastnosti.every((v) => dalsiVec(k, obchod, v).hotovo);
  if (dalsi && stav.dukaty >= dalsi.vec.cena) bublina(`Máš ${dukatu(stav.dukaty)}! <b>${vKounicich()}</b> si můžeš koupit ${dalsi.vec.ikona} ${dalsi.vec.nazev}. 🛒`);
  else if (k.hribe) bublina(`Hříbě ${esc(k.jmeno)} roste: otevři ještě ${truhel(Math.max(1, rust() - k.rust))} a bude z něj závodní kůň. 🍼`);
  else if (vseKoupeno && stav.kone.length === 1 && stav.dukaty >= 25) bublina(`${esc(k.jmeno)} má všechno! <b>${vKounicich()}</b> v hřebčínu může mít hříbě s talentem. 💞`);
  else if (k.odpocinek <= 0 && stav.dostihy.zavodu === 0) bublina(`${esc(k.jmeno)} je připravená na první dostih <b>${vKounicich()}</b>. 🏇 Nebo nejdřív sbírej dukáty v truhličkách!`);
  else if (k.odpocinek > 0) bublina(`${esc(k.jmeno)} odpočívá. Otevři ještě ${truhel(k.odpocinek)} a může znovu závodit. ✨`);
  else bublina('Klepni na vesnici se zlatou truhličkou. Čím víc dukátů nad ní, tím těžší příklad. ✨');
}

// ---------- panel ----------
function otevriPanel(obsah, { zavritelny = true, trida = '' } = {}) {
  panelOtevreny = true;
  $('#bublina').hidden = true;
  const p = $('#panel');
  p.hidden = false;
  p.querySelector('.panel').className = 'panel ' + trida;
  $('#panel-zavrit').hidden = !zavritelny;
  const el = $('#panel-obsah');
  el.innerHTML = '';
  if (typeof obsah === 'string') el.innerHTML = obsah; else if (obsah) el.append(obsah);
  p.querySelector('.panel').scrollTop = 0;
  return el;
}
function zavriPanel() {
  panelOtevreny = false;
  $('#panel').hidden = true;
  $('#panel-obsah').innerHTML = '';
  animace.clear();
}
let naZavreni = null;
$('#panel-zavrit').onclick = () => { zvuk.klik(); const f = naZavreni; naZavreni = null; zavriPanel(); if (f) f(); };
const tlacitko = (text, onclick, trida = '') => { const b = document.createElement('button'); b.className = 'tl velke ' + trida; b.innerHTML = text; b.onclick = () => { zvuk.klik(); onclick(b); }; return b; };
const div = (trida, html = '') => { const d = document.createElement('div'); d.className = trida; d.innerHTML = html; return d; };

// kreslení náhledů na canvas v panelu (postavička, kůň) – jedna smyčka pro všechny
const animace = new Set();
(function smyckaNahledu() {
  const t = performance.now() / 1000;
  for (const f of animace) f(t);
  requestAnimationFrame(smyckaNahledu);
})();
function platno(trida, w, h, kresli) {
  const cv = document.createElement('canvas');
  cv.className = trida; cv.width = w * 2; cv.height = h * 2;
  const f = (t) => { if (!cv.isConnected) return; const c = cv.getContext('2d'); c.setTransform(2, 0, 0, 2, 0, 0); c.clearRect(0, 0, w, h); kresli(c, t); };
  animace.add(f);
  return cv;
}
const vzhledKone = (k = kun()) => ({ vzhled: k, st: st(k) });
const jezdec = () => {
  const p = { ...VYCHOZI, ...(stav.postava || {}) };
  return { kuze: VOLBY.kuze[p.kuze % VOLBY.kuze.length], vlasy: VOLBY.barvaVlasu[p.barvaVlasu % VOLBY.barvaVlasu.length], triko: VOLBY.triko[p.triko % VOLBY.triko.length],
    helma: VOLBY.barvaHelmy[p.barvaHelmy % VOLBY.barvaHelmy.length], kalhoty: VOLBY.barvaSpodku[p.barvaSpodku % VOLBY.barvaSpodku.length] };
};
const platnoKone = (w = 300, h = 200, meritko = 1.6, k = null) => platno('nahled-kone', w, h, (c, t) => {
  c.translate(w / 2 - 6, h - 14); c.scale(meritko, meritko);
  nakresliKone(c, k && !k.koupeno ? k : vzhledKone(k || kun()), { t });
});

// ---------- holčička a hobbyhorse ----------
function obrazovkaPostavy(poDokonceni) {
  const vz = { ...VYCHOZI, ...(stav.postava || {}) };
  const hb = { ...VYCHOZI_HOBBY, ...(stav.hobby || {}) };
  const obal = div('postava-editor');
  obal.append(div('nadpis', stav.postava ? 'Uprav holčičku a koníka' : 'Kdo vyrazí na cestu?'));
  const radek = div('editor-radek');
  const cv = platno('nahled', 220, 270, (c, t) => {
    c.translate(100, 250); c.scale(2.9, 2.9);
    nakresliJezdkyni(c, vz, hb, { t, chuze: Math.sin(t * 0.7) > 0.3 ? 1 : 0, radost: 0 });
  });
  const volby = div('volby');
  radek.append(cv, volby);
  obal.append(radek);
  const zalozky = div('zalozky');
  const obsah = div('volby-obsah');
  const kreslitVolby = (co) => {
    obsah.innerHTML = '';
    zalozky.querySelectorAll('button').forEach((b) => b.classList.toggle('vybrany', b.dataset.co === co));
    const [V, P, cil] = co === 'holka' ? [VOLBY, POPISY, vz] : [VOLBY_HOBBY, POPISY_HOBBY, hb];
    const jmeno = document.createElement('input');
    jmeno.className = 'jmeno'; jmeno.maxLength = 16; jmeno.value = cil.jmeno || '';
    jmeno.placeholder = co === 'holka' ? 'Tvoje jméno' : 'Jméno koníka (nemusíš)';
    jmeno.oninput = () => { cil.jmeno = jmeno.value.trim(); };
    obsah.append(jmeno);
    for (const k of Object.keys(V)) {
      const r = div('volba');
      r.append(div('popis', P[k]));
      const moz = div('volba-moznosti');
      V[k].forEach((v, i) => {
        const b = document.createElement('button');
        b.className = 'vzorek' + (cil[k] === i ? ' vybrany' : '');
        if (String(v).startsWith('#')) b.style.background = v;
        else b.textContent = NAZVY_VOLEB[v] || v;
        b.onclick = () => { zvuk.klik(); cil[k] = i; moz.querySelectorAll('.vzorek').forEach((x, j) => x.classList.toggle('vybrany', j === i)); };
        moz.append(b);
      });
      r.append(moz);
      obsah.append(r);
    }
  };
  for (const [co, text] of [['holka', '👧 Holčička'], ['kun', '🐴 Hobbyhorse']]) {
    const b = document.createElement('button');
    b.className = 'tl zalozka'; b.dataset.co = co; b.textContent = text;
    b.onclick = () => { zvuk.klik(); kreslitVolby(co); };
    zalozky.append(b);
  }
  volby.append(zalozky, obsah);
  kreslitVolby('holka');
  obal.append(tlacitko('Hotovo, jedeme! ➜', () => { stav.postava = { ...vz }; stav.hobby = { ...hb }; uloz(); zavriPanel(); poDokonceni(); }, 'hlavni'));
  otevriPanel(obal, { zavritelny: !!stav.postava, trida: 'siroky' });
  naZavreni = null;
}

function uvod(dalsi) {
  const jmeno = stav.postava?.jmeno ? `, ${stav.postava.jmeno}` : '';
  const obal = div('uvod');
  obal.append(platnoKone(320, 190, 1.5));
  obal.append(div('pribeh', `<p><b>Ahoj${jmeno}!</b> ${vKounicich()[0].toUpperCase() + vKounicich().slice(1)} na tebe ve stáji čeká kobyla <b>${esc(kun().jmeno)}</b>.</p>
    <p>Je stará, nemotorná, zablácená a sotva chodí. Na dostizích zakopne o každou překážku. Ale ty z ní můžeš udělat šampionku!</p>
    <p>Jezdi na koníkovi po kraji a otevírej truhličky. Každá se otevře, když spočítáš její příklad, a dá ti <b>1 až 5 dukátů</b>.
    Za dukáty ${vKounicich()} koupíš koni dobré jídlo, péči i trénink. A pak hurá na dostihy!</p>`));
  obal.append(tlacitko('Vyrazit! 🐴', () => { zavriPanel(); dalsi(); }, 'hlavni'));
  otevriPanel(obal, { zavritelny: false, trida: 'siroky' });
}

// ---------- vesnice a truhla ----------
function truhlaSvg(st, oteviraSe = false) {
  const vika = st === 'otevrena'
    ? `<path class="${oteviraSe ? 'vika-otevira' : ''}" d="M20 62 L26 22 Q70 6 114 22 L120 62Z" fill="#c68642" stroke="#7a4a1e" stroke-width="3"/>`
    : '<path d="M18 62 Q70 22 122 62Z" fill="#c68642" stroke="#7a4a1e" stroke-width="3"/>';
  const zare = st === 'otevrena' ? '<ellipse cx="70" cy="62" rx="46" ry="12" fill="#fff3a0" opacity=".9"/>' : '';
  const retez = st === 'zamcena' ? '<g stroke="#7f8c8d" stroke-width="6" stroke-linecap="round"><path d="M18 64 L122 116"/><path d="M122 64 L18 116"/></g><text x="70" y="98" font-size="26" text-anchor="middle">⏳</text>' : '';
  const zamek = st === 'zavrena' ? '<g transform="translate(70 80)"><path d="M-8 0 v-8 a8 8 0 0 1 16 0 v8" fill="none" stroke="#7b5e57" stroke-width="4"/><rect x="-12" y="-1" width="24" height="20" rx="4" fill="#f5c518" stroke="#a0782b" stroke-width="2"/><circle cx="0" cy="8" r="3" fill="#5d4037"/></g>' : '';
  return `<svg class="truhla-svg ${st}" viewBox="0 0 140 130">
    <ellipse cx="70" cy="122" rx="56" ry="7" fill="rgba(0,0,0,.18)"/>
    ${zare}<rect x="18" y="62" width="104" height="56" rx="6" fill="#8d5524" stroke="#5d3412" stroke-width="3"/>
    <rect x="18" y="74" width="104" height="7" fill="#f5c518"/>${vika}${zamek}${retez}</svg>`;
}
const stitekTruhly = (t) => `<div class="stitek-truhly"><span class="op">${ZNAK[t.op]}</span><span class="mince">${'🪙'.repeat(t.obtiznost)}</span><small>${ukoly.operace[t.op].nazev} · obtížnost ${t.obtiznost} · 🪙 ${dukatyTruhly(t.obtiznost)}${podkovyTruhly(t.obtiznost) ? ` + ${PK}${podkovyTruhly(t.obtiznost)}` : ''}</small></div>`;

async function navstevaMesta(id) {
  const t = stavMesta(id);
  const obal = div('mesto');
  obal.append(div('nadpis', mestoNazev(id)));
  const scena = div('truhla-scena');
  obal.append(scena);
  const plocha = div('plocha');
  obal.append(plocha);
  otevriPanel(obal, { trida: 'uloha-panel' });
  naZavreni = napovez;

  if (t.stav === 'prazdna') {
    scena.innerHTML = truhlaSvg('otevrena');
    const m = Math.ceil(t.zbyva / 60);
    plocha.append(div('pribeh', `Truhlička je prázdná, dukáty už máš. Znovu se naplní ${m <= 1 ? 'za chvilku' : `asi za ${m} minut`}. Zkus jinou vesnici!`));
    plocha.append(tlacitko('Jet dál ➜', () => { zavriPanel(); napovez(); }));
    return;
  }
  if (t.stav === 'zamcena') {
    scena.innerHTML = truhlaSvg('zamcena');
    const m = Math.ceil(t.zbyva / 60);
    plocha.append(div('pribeh', `Truhlička je zakletá ještě ${m <= 1 ? 'chvilku' : `asi ${m} minut`}. Zkus mezitím jinou vesnici a pak se vrať!`));
    plocha.append(tlacitko('Jet jinam ➜', () => { zavriPanel(); napovez(); }));
    return;
  }
  scena.innerHTML = truhlaSvg('zavrena');
  scena.insertAdjacentHTML('beforeend', stitekTruhly(t));
  const pk = podkovyTruhly(t.obtiznost), pece = peceTruhly(t.obtiznost);
  plocha.append(div('pribeh', `Truhlička skrývá <b>${dukatu(dukatyTruhly(t.obtiznost))}</b>${pk ? ` a <b>${PK} ${podkovicek(pk)}</b>` : ''}. Otevře se, když správně spočítáš příklad.`));
  const navic = [];
  if (odm().bezChyby) navic.push(`Bez jediné chyby +${dukatu(odm().bezChyby)} navíc ✨`);
  if (pece > 1) navic.push(`Koním ubere ${truhel(pece)} odpočinku 🐴`);
  if (t.obtiznost >= (odm().prvniChybaZdarmaOd ?? 99)) navic.push('🛡️ První chyba se nepočítá');
  if (t.obtiznost >= (odm().bezZamceniOd ?? 99)) navic.push('Když to nevyjde, truhla se nezamkne');
  if (navic.length) plocha.append(div('pribeh male', navic.join(' · ')));
  const tl = div('tlacitka');
  tl.append(tlacitko('🔓 Otevřít truhlu', () => resitTruhlu(id, t, scena, plocha), 'hlavni'));
  plocha.append(tl);
}

async function resitTruhlu(id, t, scena, plocha) {
  scena.classList.add('mala');
  plocha.innerHTML = '';
  const uEl = div('uloha');
  plocha.append(uEl);
  const uloha = vytvorUlohu(ukoly, t.op, t.obtiznost);
  const zivoty = stav.nastaveni.zivoty + (t.obtiznost >= 3 ? 1 : 0) + (t.obtiznost >= 5 ? 1 : 0);
  if (stav.nastaveni.psani) await nactiModel().catch(() => {}); // bez sítě zůstane klávesnice
  $('#panel-zavrit').hidden = true; // úloha se dodělá (nebo prohraje), neutíká se od ní
  const vysledek = await spustUlohu(uEl, uloha, { zivoty, prenos: stav.nastaveni.prenos, psani: stav.nastaveni.psani, prvniZdarma: t.obtiznost >= (odm().prvniChybaZdarmaOd ?? 99) });
  $('#panel-zavrit').hidden = false;
  zapisStatistiku(t, uloha, vysledek);
  plocha.innerHTML = '';
  scena.classList.remove('mala');
  if (vysledek.ok) {
    stav.truhly[id] = { ...stav.truhly[id], stav: 'prazdna', do: Date.now() + stav.nastaveni.obnova * 60000 };
    const vyrostla = [], pece = peceTruhly(t.obtiznost), pk = podkovyTruhly(t.obtiznost);
    const zaklad = dukatyTruhly(t.obtiznost), bonus = vysledek.chyby.length ? 0 : odm().bezChyby || 0;
    for (const k of stav.kone) {
      if (k.odpocinek > 0) k.odpocinek = Math.max(0, k.odpocinek - pece);
      if (k.hribe) { k.rust = Math.min(rust(), k.rust + pece); if (k.rust >= rust()) { k.hribe = false; vyrostla.push(k); } }
    }
    if (pk) { stav.podkovy += pk; stav.podkovyCelkem = (stav.podkovyCelkem || 0) + pk; }
    uloz();
    scena.innerHTML = truhlaSvg('otevrena', true) + `<div class="vyletujici-dukaty">${'🪙'.repeat(Math.min(8, zaklad + bonus))}${pk ? PK.repeat(pk) : ''}</div>`;
    pridejDukaty(zaklad + bonus, scena);
    mapa.postava.radost = 1; setTimeout(() => { mapa.postava.radost = 0; }, 2000);
    plocha.append(div('pribeh', `<b>Hurá! Správně!</b> V truhle bylo <b>${dukatu(zaklad)}</b>${bonus ? ` a za příklad bez chyby <b>+${dukatu(bonus)}</b> ✨` : ''}${pk ? `. A ještě <b>${PK} ${podkovicek(pk)}</b>!` : '.'}`));
    if (t.obtiznost >= 4) zapocitejVyzvu(t.obtiznost);
    if (kun().odpocinek === 0 && !kun().hribe && stav.dostihy.zavodu > 0) plocha.append(div('pribeh male', `🐴 ${esc(kun().jmeno)} si odpočinula a může zase závodit!`));
    for (const k of vyrostla) plocha.append(div('pribeh male vyrostlo', `🎉 Hříbě <b>${esc(k.jmeno)}</b> vyrostlo! Teď může trénovat a závodit.`));
    plocha.append(tlacitko('Do měšce! 💰', () => { zavriPanel(); napovez(); }, 'hlavni'));
  } else {
    const tezka = t.obtiznost >= (odm().bezZamceniOd ?? 99);
    const pul = t.obtiznost >= (odm().polovinaOd ?? 99) && vysledek.podil >= 0.5 ? Math.floor(dukatyTruhly(t.obtiznost) / 2) : 0;
    if (!tezka) stav.truhly[id] = { ...stav.truhly[id], stav: 'zamcena', do: Date.now() + stav.nastaveni.pauza * 60000 };
    uloz();
    zvuk.smutne();
    scena.innerHTML = truhlaSvg(tezka ? 'zavrena' : 'zamcena');
    plocha.append(div('pribeh', tezka ? '<b>Ajaj, tentokrát to nevyšlo.</b> Těžká truhla se ale nezamkla.' : '<b>Ajaj, tentokrát to nevyšlo.</b> Truhla se zase zamkla.'));
    if (pul) { plocha.append(div('pribeh male', `💪 Půlku příkladu jsi zvládla, tak aspoň <b>${dukatu(pul)}</b> za snahu.`)); pridejDukaty(pul, scena); }
    plocha.append(div('reseni', `<div class="reseni-nadpis">Správně to mělo být:</div>${uloha.reseni}`));
    if (tezka) {
      const tl = div('tlacitka');
      tl.append(tlacitko('🔁 Zkusit znovu (jiný příklad)', () => resitTruhlu(id, t, scena, plocha), 'hlavni'), tlacitko('Jet jinam ➜', () => { zavriPanel(); napovez(); }));
      plocha.append(tl);
      return;
    }
    plocha.append(div('pribeh male', `Musíš z vesnice odjet. Truhla se dá znovu zkusit za ${stav.nastaveni.pauza} ${stav.nastaveni.pauza === 1 ? 'minutu' : stav.nastaveni.pauza < 5 ? 'minuty' : 'minut'}.`));
    plocha.append(tlacitko('Odjet z vesnice ➜', () => { zavriPanel(); odjedZMesta(id); }));
  }
}

// Po neúspěchu holčička sama odjede k nejbližší sousední vesnici.
function odjedZMesta(id) {
  const nej = (mapa.sousede.get(id) || []).slice().sort((a, b) => a.len - b.len)[0];
  if (!nej) return napovez();
  const kam = nej.a === id ? nej.b : nej.a;
  bublina('Zkus jinou vesnici a pak se vrať. ⏳');
  mapa.jdi(kam).then(() => { stav.pozice = kam; uloz(); });
}

function zapisStatistiku(t, uloha, v) {
  const s = (stav.stat[t.op] ||= { ok: 0, chyb: 0, obt: {} });
  const o = (s.obt[t.obtiznost] ||= { ok: 0, chyb: 0 });
  if (v.ok) { s.ok++; o.ok++; } else { s.chyb++; o.chyb++; }
  for (const c of v.chyby) stav.chyby.unshift({ kdy: Date.now(), op: t.op, text: c });
  stav.chyby = stav.chyby.slice(0, 60);
  uloz();
}

// ---------- Kounice: stáj, obchod, hřebčín, dostihy ----------
const ikonaKone = (k) => (k.hribe ? '🐣' : k.pohlavi === 'hrebec' ? '♂' : '♀');
function stavKone(k) {
  if (k.naPastve) return '🌿 na pastvině';
  if (k.hribe) return `🍼 roste ${k.rust}/${rust()}`;
  return k.odpocinek > 0 ? `😴 odpočívá (${k.odpocinek})` : '🏇 připravená';
}
// řada koní ve stáji: klepnutím se vybere, se kterým se teď závodí a nakupuje
function radaKoni(poVyberu) {
  const rada = div('rada-koni');
  for (const k of veStaji()) {
    const b = document.createElement('button');
    b.className = 'kun-karta' + (k.id === stav.aktivni ? ' vybrany' : '');
    b.append(platno('mini-kun', 120, 80, (c, t) => { c.translate(58, 72); c.scale(0.55, 0.55); nakresliKone(c, vzhledKone(k), { t }); }));
    b.append(div('kk-jmeno', `${ikonaKone(k)} ${esc(k.jmeno)}`), div('kk-stav', stavKone(k)));
    b.onclick = () => { zvuk.klik(); stav.aktivni = k.id; uloz(); obnovHud(); poVyberu(); };
    rada.append(b);
  }
  for (let i = veStaji().length; i < boxu(); i++) rada.append(div('kun-karta prazdny', '<div class="kk-box">prázdný box</div><small>hříbě z hřebčína 💞</small>'));
  return rada;
}
function navstevaKounic() {
  const k = kun();
  const obal = div('kounice');
  obal.append(div('nadpis', `${mestoNazev(startId())} – stáj a závodiště`));
  const s = st();
  const horni = div('kounice-horni');
  horni.append(platnoKone(300, 190, 1.45));
  const info = div('kun-info');
  const odpociva = k.odpocinek > 0;
  info.innerHTML = `<div class="kun-jmeno">${ikonaKone(k)} ${esc(k.jmeno)}</div><div class="kun-prezdivka">${k.hribe ? 'hříbě' : prezdivka(s)}${talentText(k)}</div>
    ${radkyVlastnosti(s, k)}
    <div class="kun-odpocinek ${odpociva || k.hribe ? 'odpociva' : ''}">${k.hribe ? `🍼 Roste. Závodit může, až otevřeš ještě <b>${truhel(Math.max(1, rust() - k.rust))}</b>.` : odpociva ? `😴 Odpočívá. Může závodit, až otevřeš ještě <b>${truhel(k.odpocinek)}</b>.` : '🏇 Je připravená závodit!'}</div>
    ${k.dostihy?.zavodu ? `<div class="kun-skore">🏁 dostihů: <b>${k.dostihy.zavodu}</b> · 🥇 výher: <b>${k.dostihy.vyher}</b></div>` : ''}`;
  horni.append(info);
  obal.append(horni);
  if (stav.kone.length > 1 || stav.vitrina.length) obal.append(radaKoni(() => navstevaKounic()));
  const tl = div('tlacitka kounice-tl');
  tl.append(tlacitko('🏇 Dostihy', () => vyberDostihu(), 'hlavni'));
  tl.append(tlacitko('🛒 Obchod pro koně', () => obchodPanel()));
  tl.append(tlacitko('🪮 Stáj', () => stajPanel()));
  tl.append(tlacitko('💞 Hřebčín', () => hrebcinPanel()));
  tl.append(tlacitko('🏡 Statek', () => statekPanel()));
  tl.append(tlacitko(`🏆 Vitrína${stav.vitrina.length ? ` (${stav.vitrina.length})` : ''}`, () => vitrinaPanel()));
  tl.append(tlacitko('👧 Holčička a koník', () => obrazovkaPostavy(() => navstevaKounic())));
  obal.append(tl);
  otevriPanel(obal, { trida: 'siroky' });
  naZavreni = napovez;
}
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const talentText = (k) => {
  const t = ZAVODNI.filter((id) => k.talent?.[id]);
  return t.length ? ` · talent ${t.map((id) => obchod.vlastnosti.find((v) => v.id === id).ikona + '⭐'.repeat(k.talent[id])).join(' ')}` : '';
};
// pruh vlastnosti: 8 běžných stupňů + až 2 hvězdné (talent)
const pruh = (s, k, v) => `<span class="v-pruh">${[...Array(Math.max(MAX_STUPEN, strop(k, v.id)))].map((_, i) => `<i class="${i < s[v.id] ? 'plny' : ''}${i >= MAX_STUPEN ? ' hvezdny' : ''}"></i>`).join('')}</span>`;
function radkyVlastnosti(s, k = kun()) {
  return `<div class="vlastnosti">${obchod.vlastnosti.map((v) => `<div class="vlastnost"><span class="v-ikona">${v.ikona}</span><span class="v-nazev">${v.nazev}</span>
    ${pruh(s, k, v)}</div>`).join('')}</div>`;
}

function obchodPanel() {
  const obal = div('obchod');
  obal.append(div('nadpis', '🛒 Obchod pro koně'));
  const horni = div('obchod-horni');
  horni.append(platnoKone(240, 150, 1.15));
  const mesec = div('obchod-mesec');
  horni.append(mesec);
  obal.append(horni);
  obal.append(div('pribeh male', obchod.popis));
  const karty = div('obchod-karty');
  obal.append(karty);
  const kresli = () => {
    const k = kun();
    mesec.innerHTML = `${ikonaKone(k)} <b>${esc(k.jmeno)}</b><br>V měšci máš<br><b>🪙 ${stav.dukaty}</b>${stav.podkovy ? `<br><b>${PK} ${stav.podkovy}</b>` : ''}`;
    karty.innerHTML = '';
    const s = st();
    for (const v of obchod.vlastnosti) {
      const kk = div('karta-vlastnosti');
      kk.innerHTML = `<div class="kv-hlava"><span>${v.ikona} <b>${v.nazev}</b></span>${pruh(s, k, v)}</div>
        <div class="kv-ucinek">${v.ucinek}</div>
        <div class="kv-koupeno">${v.veci.filter((x) => !x.talent || (k.talent?.[v.id] || 0) >= x.talent).map((x) => `<span class="${k.koupeno.includes(x.id) ? 'mam' : ''}${x.talent ? ' hvezdna' : ''}" title="${esc(x.nazev)}">${x.ikona}</span>`).join('')}</div>`;
      const d = dalsiVec(k, obchod, v);
      if (d.hribe) kk.append(div('kv-proc', '🍼 Hříbě ještě netrénuje. Až vyroste, půjde to.'));
      else if (d.hotovo) kk.append(div('kv-hotovo', s[v.id] >= STROP ? '🌟 Hvězdné maximum!' : ZAVODNI.includes(v.id) && s[v.id] >= MAX_STUPEN ? '⭐ Všechno koupeno! Stupně 9 a 10 jen pro koně s talentem z hřebčína.' : '⭐ Všechno koupeno!'));
      else {
        const vec = div('kv-vec', `<span class="kv-ikona">${d.vec.ikona}</span><span class="kv-nazev">${d.vec.talent ? '⭐ ' : ''}${d.vec.nazev}</span>`);
        const b = document.createElement('button');
        b.className = 'tl koupit';
        const malo = !mamNa(d.vec);
        b.innerHTML = `Koupit za ${cenaText(d.vec)}`;
        b.disabled = malo || d.chybiZdravi > 0;
        b.onclick = () => koupit(v, d.vec, b);
        vec.append(b);
        kk.append(vec);
        if (d.chybiZdravi > 0) kk.append(div('kv-proc', `❤️ Nejdřív potřebuje víc zdraví (aspoň ${d.zdravi}).`));
        else if (malo) kk.append(div('kv-proc', coChybi(d.vec)));
      }
      karty.append(kk);
    }
  };
  const koupit = (v, vec, b) => {
    if (!mamNa(vec)) return;
    zaplat(vec);
    kun().koupeno.push(vec.id);
    uloz(); obnovHud(); zvuk.nakup(); konfety(30);
    b.closest('.karta-vlastnosti').classList.add('koupeno');
    bublina(`${vec.ikona} <b>${vec.nazev}</b>! ${esc(kun().jmeno)} je zase o kousek lepší. ${v.ikona}`, 3500);
    setTimeout(kresli, 350);
  };
  kresli();
  if (veStaji().length > 1) obal.insertBefore(radaKoni(() => { kresli(); }), karty);
  obal.append(tlacitko('← Zpět do stáje', () => navstevaKounic()));
  otevriPanel(obal, { trida: 'siroky' });
  naZavreni = napovez;
}

function stajPanel() {
  const k = kun();
  const obal = div('staj');
  obal.append(div('nadpis', '🪮 Stáj'));
  obal.append(radaKoni(() => stajPanel()));
  const radek = div('editor-radek');
  radek.append(platnoKone(300, 200, 1.55));
  const volby = div('volby');
  const jmeno = document.createElement('input');
  jmeno.className = 'jmeno'; jmeno.maxLength = 16; jmeno.value = k.jmeno; jmeno.placeholder = 'Jméno koně';
  jmeno.oninput = () => { k.jmeno = jmeno.value.trim() || 'Koník'; uloz(); };
  volby.append(jmeno);
  const s = st();
  const volba = (popis, klic, barvy, nazvy, poznamka = '') => {
    const r = div('volba');
    r.append(div('popis', popis + (poznamka ? ` <small>${poznamka}</small>` : '')));
    const moz = div('volba-moznosti');
    barvy.forEach((b, i) => {
      const e = document.createElement('button');
      e.className = 'vzorek' + (k[klic] === i ? ' vybrany' : '');
      e.style.background = b; if (nazvy) e.title = nazvy[i];
      e.onclick = () => { zvuk.klik(); k[klic] = i; uloz(); moz.querySelectorAll('.vzorek').forEach((x, j) => x.classList.toggle('vybrany', j === i)); };
      moz.append(e);
    });
    r.append(moz); volby.append(r);
  };
  if (k.vzacna) volby.append(div('popis', `${VZACNE[k.vzacna].ikona} Vzácná barva: <b>${VZACNE[k.vzacna].nazev}</b> (narodila se s ní)`));
  else volba('Barva srsti', 'srst', SRST, NAZVY_SRSTI, s.krasa < 1 ? '(pod blátem ji uvidíš až po koupeli 🛁)' : '');
  volba('Barva hřívy', 'hriva', HRIVA, null, s.krasa < 1 ? '(po koupeli 🛁)' : '');
  volba('Mašle a čabraka', 'doplnek', DOPLNKY, null, s.krasa < 5 ? '(mašle a čabraku koupíš v obchodě 🎀)' : '');
  if (k.vzor) volby.append(div('popis', `${VZORY[k.vzor].ikona} Kresba: <b>${VZORY[k.vzor].nazev}</b> (${VZORY[k.vzor].popis})`));
  radek.append(volby);
  obal.append(radek);
  const puvod = k.rodice ? ` Rodiče: ${esc(k.rodice[0])} a ${esc(k.rodice[1])}.` : '';
  obal.append(div('pribeh male', `${esc(k.jmeno)} je ${k.hribe ? 'hříbě' : `teď <b>${prezdivka(s)}</b>`}.${puvod} ${s.kondice < 2 && !k.hribe ? 'Je vyhublá a kulhá, potřebuje zdraví ❤️. ' : ''}${s.krasa < 1 ? 'Je celá zablácená, chtělo by to koupel 🛁.' : ''}`));
  // pastvina: koně, kteří se nevejdou do boxů (nezávodí, ale zůstávají v kolekci)
  const tl = div('tlacitka');
  if (veStaji().length > 1) tl.append(tlacitko('🌿 Poslat na pastvinu', () => { k.naPastve = true; stav.aktivni = veStaji()[0].id; uloz(); obnovHud(); stajPanel(); }));
  const naPastve = stav.kone.filter((x) => x.naPastve);
  obal.append(tl);
  if (naPastve.length) {
    const p = div('pastvina');
    p.append(div('popis', `🌿 Na pastvině (${naPastve.length}) – nezávodí, ale můžeš je vrátit do volného boxu:`));
    for (const x of naPastve) {
      const b = tlacitko(`${ikonaKone(x)} ${esc(x.jmeno)} ↩`, () => {
        if (veStaji().length >= boxu()) { bublina('Ve stáji není volný box. Pošli nejdřív jiného koně na pastvinu. 🌿', 3500); return; }
        x.naPastve = false; stav.aktivni = x.id; uloz(); obnovHud(); stajPanel();
      }, 'male-tl');
      p.append(b);
    }
    obal.append(p);
  }
  obal.append(tlacitko('← Zpět do stáje', () => navstevaKounic()));
  otevriPanel(obal, { trida: 'siroky' });
  naZavreni = napovez;
}

// ---------- hřebčín ----------
const procenta = (p) => (p >= 0.995 ? 'jistě' : p < 0.01 ? 'skoro nikdy' : `${Math.round(p * 100)} %`);
function hrebcinPanel() {
  const k = kun();
  const obal = div('hrebcin');
  obal.append(div('nadpis', `💞 ${chov.nazev}`));
  obal.append(div('pribeh male', chov.popis));
  if (stav.kone.length > 1) obal.append(radaKoni(() => hrebcinPanel()));
  const zpet = () => { obal.append(tlacitko('← Zpět do stáje', () => navstevaKounic())); otevriPanel(obal, { trida: 'siroky' }); naZavreni = napovez; };
  if (k.hribe) { obal.append(div('pribeh', `🍼 ${esc(k.jmeno)} je ještě hříbě. Vyber jiného koně, nebo počkej, až vyroste.`)); obal.append(atlas()); return zpet(); }
  const s = st();
  const volnyBox = veStaji().length < boxu();
  obal.append(div('pribeh', `Rodič ze tvé stáje: <b>${ikonaKone(k)} ${esc(k.jmeno)}</b>${talentText(k)}. ${ZAVODNI.some((id) => s[id] >= MAX_STUPEN) ? 'Vlastnosti vytrénované na maximum pomáhají hříběti k talentu. 💪' : 'Tip: koně s vlastnostmi na maximu (8) mají hříbata s větším talentem.'}`));
  if (!volnyBox) obal.append(div('pribeh male upozorneni', '🌿 Ve stáji není volný box. Ve stáji pošli některého koně na pastvinu, ať má hříbě kde bydlet.'));
  const seznam = div('partneri');
  for (const p of partneriDne(chov, k)) {
    const c = div('partner');
    c.append(platno('mini-kun', 150, 100, (cx, t) => { cx.translate(72, 92); cx.scale(0.7, 0.7); nakresliKone(cx, { vzhled: { ...p, doplnek: 2 }, st: { krasa: 6, kondice: 8, rychlost: 6 } }, { t }); }));
    const talent = ZAVODNI.map((id) => {
      const v = obchod.vlastnosti.find((x) => x.id === id);
      const pr = moznyTalent(k, p, id, s);
      const nej = pr.indexOf(Math.max(...pr));
      return `<span title="${v.nazev}">${v.ikona}${'⭐'.repeat(p.talent?.[id] || 0) || '·'}<small>→ hříbě ${nej ? '⭐'.repeat(nej) : 'bez'}${pr[2] && nej < 2 ? ` (⭐⭐ ${procenta(pr[2])})` : ''}</small></span>`;
    }).join('');
    const { vzory, barvy } = sanceVzhledu(k, p);
    const vz = Object.entries(vzory).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([v, pp]) => `${VZORY[v].ikona} ${VZORY[v].nazev} ${procenta(pp)}`).join(' · ');
    const vb = Object.entries(barvy).filter(([, pp]) => pp > 0.05).map(([b, pp]) => `${VZACNE[b].ikona} ${VZACNE[b].nazev} ${procenta(pp)}`).join(' · ');
    c.append(div('partner-text', `<b>${p.pohlavi === 'hrebec' ? '♂' : '♀'} ${esc(p.jmeno)}</b>${p.vzacna ? ` <span class="vzacna">${VZACNE[p.vzacna].ikona} ${VZACNE[p.vzacna].nazev}</span>` : ''}${p.vzor ? ` · ${VZORY[p.vzor].ikona} ${VZORY[p.vzor].nazev}` : ''}
      <div class="partner-talent">${talent}</div><small>Kresba hříběte: ${vz || 'nejspíš žádná'}${vb ? `<br>Vzácná barva: ${vb}` : '<br>Vzácná barva: jen zázrakem (2 %)'}</small>`));
    const b = document.createElement('button');
    b.className = 'tl hlavni';
    b.innerHTML = `Hříbě<br>${cenaText(p)}`;
    b.disabled = !mamNa(p) || !volnyBox;
    b.onclick = () => { zvuk.klik(); pripust(k, p); };
    c.append(b);
    seznam.append(c);
  }
  obal.append(seznam);
  obal.append(div('pribeh male', '🔄 Zítra tu budou jiní partneři.'));
  obal.append(atlas());
  zpet();
}
function pripust(k, p) {
  if (!mamNa(p) || veStaji().length >= boxu()) return;
  zaplat(p);
  const h = narodHribe(k, p, st(k), obchod);
  stav.kone.push(h);
  stav.aktivni = h.id;
  const nove = [];
  if (h.vzor && !stav.atlas.vzory.includes(h.vzor)) { stav.atlas.vzory.push(h.vzor); nove.push(`${VZORY[h.vzor].ikona} ${VZORY[h.vzor].nazev}`); }
  if (h.vzacna && !stav.atlas.barvy.includes(h.vzacna)) { stav.atlas.barvy.push(h.vzacna); nove.push(`${VZACNE[h.vzacna].ikona} ${VZACNE[h.vzacna].nazev}`); }
  uloz(); obnovHud();
  const obal = div('narozeni');
  obal.append(div('nadpis', h.vzacna ? '✨ Zázrak! Narodilo se vzácné hříbě! ✨' : '🐣 Narodilo se hříbě!'));
  obal.append(platnoKone(300, 170, 1.9, h));
  const jmeno = document.createElement('input');
  jmeno.className = 'jmeno'; jmeno.maxLength = 16; jmeno.value = h.jmeno; jmeno.placeholder = 'Jméno hříběte';
  jmeno.oninput = () => { h.jmeno = jmeno.value.trim() || 'Hříbě'; uloz(); };
  obal.append(div('popis', 'Jak se bude jmenovat?'), jmeno);
  const talent = ZAVODNI.filter((id) => h.talent[id]).map((id) => { const v = obchod.vlastnosti.find((x) => x.id === id); return `${v.ikona} ${v.nazev} ${'⭐'.repeat(h.talent[id])}`; });
  obal.append(div('pribeh', `${h.pohlavi === 'hrebec' ? '♂ Je to hříbek (hřebeček).' : '♀ Je to klisnička.'}
    ${talent.length ? `<br><b>Talent:</b> ${talent.join(', ')} – tyhle vlastnosti půjdou až na ${STROP}!` : '<br>Talent nemá, ale může mít hříbata s talentem, až bude mistr.'}
    ${h.vzor ? `<br><b>Kresba:</b> ${VZORY[h.vzor].ikona} ${VZORY[h.vzor].nazev}` : ''}${h.vzacna ? `<br><b>Vzácná barva:</b> ${VZACNE[h.vzacna].ikona} ${VZACNE[h.vzacna].nazev}!` : ''}
    ${nove.length ? `<br>📖 Nové v atlasu: ${nove.join(', ')}` : ''}
    <br>Po rodičích umí první dva stupně zdraví, síly a obratnosti. Teď musí vyrůst: otevři <b>${truhel(rust())}</b>. 🍼`));
  obal.append(tlacitko('Do stáje ➜', () => navstevaKounic(), 'hlavni'));
  otevriPanel(obal, { zavritelny: false });
  zvuk.fanfara(); konfety(h.vzacna ? 160 : 70);
}
function atlas() {
  const a = div('atlas');
  const vz = Object.entries(VZORY).map(([id, v]) => `<div class="atlas-pole ${stav.atlas.vzory.includes(id) ? 'mam' : ''}"><span>${stav.atlas.vzory.includes(id) ? v.ikona : '❔'}</span><small>${v.nazev}</small></div>`);
  const vb = Object.entries(VZACNE).map(([id, v]) => `<div class="atlas-pole vzacne ${stav.atlas.barvy.includes(id) ? 'mam' : ''}"><span>${stav.atlas.barvy.includes(id) ? v.ikona : '❔'}</span><small>${v.nazev}</small></div>`);
  a.innerHTML = `<div class="popis">📖 Atlas srstí: ${stav.atlas.vzory.length + stav.atlas.barvy.length} z ${vz.length + vb.length}</div><div class="atlas-mrizka">${vz.join('')}${vb.join('')}</div>`;
  return a;
}

// ---------- vitrína s poháry ----------
function vitrinaPanel() {
  const obal = div('vitrina');
  obal.append(div('nadpis', '🏆 Vitrína'));
  const sp = zavodiste.sampionat;
  if (!stav.vitrina.length) obal.append(div('pribeh', `Zatím je prázdná. Poháry se vyhrávají v šampionátu <b>${sp.nazev}</b>: tři nejlepší po čtyřech kolech dostanou podkovu. 👑`));
  else {
    const p = div('police');
    for (const t of stav.vitrina.slice().reverse()) p.append(div('pohar ' + ['zlata', 'stribrna', 'bronzova'][t.misto - 1], `<span>${['🥇', '🥈', '🥉'][t.misto - 1]}</span><b>${['Zlatá', 'Stříbrná', 'Bronzová'][t.misto - 1]} podkova</b><small>sezóna ${t.sezona} · ${esc(t.kone.join(', '))}</small>`));
    obal.append(p);
  }
  obal.append(div('pribeh male', `Dostihů celkem: <b>${stav.dostihy.zavodu}</b>, výher: <b>${stav.dostihy.vyher}</b>. Koní ve stáji i na pastvině: <b>${stav.kone.length}</b>.`));
  obal.append(tlacitko('← Zpět do stáje', () => navstevaKounic()));
  otevriPanel(obal, { trida: 'siroky' });
  naZavreni = napovez;
}

// odhad šance podle síly koně proti soupeřům ligy (jen pro dítě jako vodítko)
function sanceLigy(liga) {
  const kn = prumerZavodni(st());
  const nej = Math.max(...liga.souperi.map((r) => (r[0] + r[1]) / 2));
  const r = kn - nej;
  return r < -2.2 ? ['malá', 'mala'] : r < -0.6 ? ['střední', 'stredni'] : ['velká', 'velka'];
}
function sanceSampionatu() {
  const sp = zavodiste.sampionat;
  const nej = Math.max(...sp.souperi.map((s) => s.zaklad)) + sp.rust * Math.min(sp.maxRust ?? 99, stav.sampionat.sezona - 1);
  const r = prumerZavodni(st()) - nej;
  return r < -0.6 ? ['malá', 'mala'] : r < 0.4 ? ['střední', 'stredni'] : ['velká', 'velka'];
}

function vyberDostihu() {
  const k = kun();
  const obal = div('vyber-dostihu');
  obal.append(div('nadpis', `🏇 ${zavodiste.nazev}`));
  if (veStaji().length > 1) obal.append(radaKoni(() => vyberDostihu()));
  if (k.hribe || k.odpocinek > 0) {
    obal.append(div('pribeh', k.hribe ? `🍼 <b>${esc(k.jmeno)}</b> je ještě hříbě. Závodit může, až otevřeš ještě <b>${truhel(Math.max(1, rust() - k.rust))}</b>.`
      : `😴 <b>${esc(k.jmeno)}</b> je po posledním dostihu unavená. Otevři ještě <b>${truhel(k.odpocinek)}</b> a může znovu běžet.`));
    const jiny = veStaji().find((x) => !x.hribe && x.odpocinek <= 0);
    if (jiny) obal.append(div('pribeh male', `Nahoře si můžeš vybrat jiného koně: ${esc(jiny.jmeno)} je připravená. 👆`));
    obal.append(tlacitko('Jdu na truhličky ➜', () => { zavriPanel(); napovez(); }, 'hlavni'));
    obal.append(tlacitko('← Zpět do stáje', () => navstevaKounic()));
    otevriPanel(obal, { trida: 'siroky' });
    naZavreni = napovez;
    return;
  }
  obal.append(div('pribeh male', 'Drž 🥕 <b>Pobídni</b>, ať kůň zrychlí (dokud má síly). Klepni na ⤴ <b>Skoč!</b>, když je kůň v zeleném pruhu před překážkou.'));
  const seznam = div('ligy');
  for (const liga of zavodiste.ligy) {
    const [sance, tr] = sanceLigy(liga);
    const l = div('liga');
    const vyhry = stav.dostihy.ligy[liga.id]?.vyher || 0;
    l.innerHTML = `<div class="liga-ikona">${liga.ikona}</div><div class="liga-text"><b>${liga.nazev}</b><small>${liga.popis}</small>
      <small>Výhra: 🥇 ${liga.ceny[0]} · 🥈 ${liga.ceny[1]} · 🥉 ${liga.ceny[2]} dukátů${vyhry ? ` · vyhráno ${vyhry}×` : ''}</small>
      <small class="sance ${tr}">Šance na výhru: ${sance}</small></div>`;
    const b = document.createElement('button');
    b.className = 'tl hlavni';
    b.innerHTML = liga.startovne ? `Startovné<br>🪙 ${liga.startovne}` : 'Start<br>zdarma';
    b.disabled = stav.dukaty < liga.startovne;
    b.onclick = () => { zvuk.klik(); zavod(liga); };
    l.append(b);
    seznam.append(l);
  }
  seznam.append(kartaSampionatu());
  obal.append(seznam);
  obal.append(tlacitko('← Zpět do stáje', () => navstevaKounic()));
  otevriPanel(obal, { trida: 'siroky' });
  naZavreni = napovez;
}
function kartaSampionatu() {
  const sp = zavodiste.sampionat, s = stav.sampionat;
  const l = div('liga sampionat');
  const muze = prumerZavodni(st()) >= sp.podminka;
  const tab = tabulka(sp, s, kun().jmeno).map((x, i) => `<span class="${x.hrac ? 'ja' : ''}">${i + 1}. ${esc(x.hrac ? 'ty' : x.jmeno)} ${x.body}</span>`).join('');
  const [sance, tr] = sanceSampionatu();
  l.innerHTML = `<div class="liga-ikona">${sp.ikona}</div><div class="liga-text"><b>${sp.nazev}</b><small>${sp.popis}</small>
    <small><b>Sezóna ${s.sezona}</b>, ${s.kolo + 1}. kolo ze ${sp.kola.length}: ${sp.kola[s.kolo].nazev} (${sp.kola[s.kolo].delka} m, ${sp.kola[s.kolo].prekazky} překážek)</small>
    <small class="tabulka">${tab}</small>
    <small>Za sezónu: 🥇 ${sp.odmeny[0]} · 🥈 ${sp.odmeny[1]} · 🥉 ${sp.odmeny[2]} dukátů a podkova do vitríny. Body za kolo ${sp.body.join('/')}.</small>
    ${muze ? `<small class="sance ${tr}">Šance na výhru: ${sance}</small>` : `<small class="sance mala">🔒 Kůň musí mít zdraví, sílu a obratnost v průměru aspoň ${sp.podminka}.</small>`}</div>`;
  const b = document.createElement('button');
  b.className = 'tl hlavni';
  b.innerHTML = `Startovné<br>🪙 ${sp.startovne}`;
  b.disabled = !muze || stav.dukaty < sp.startovne;
  b.onclick = () => { zvuk.klik(); zavodSampionatu(); };
  l.append(b);
  return l;
}

async function zavod(liga, online = null) {
  const k = kun();
  if (stav.dukaty < liga.startovne || k.odpocinek > 0 || k.hribe) return null;
  stav.dukaty -= liga.startovne; stav.utraceno += liga.startovne;
  uloz(); obnovHud();
  zavriPanel();
  $('#hud').hidden = true;
  const s = st();
  const vysledek = await spustDostih(liga, { jmeno: k.jmeno, st: s, vzhled: k, jezdec: jezdec(), pomoc: liga.gumicka === false ? 0 : stav.nastaveni.pomoc }, online);
  const { misto, poradi } = vysledek;
  const cena = liga.ceny[misto - 1] || 0;
  const bonus = bonusKrasy(s.krasa);
  stav.dostihy.zavodu++;
  k.dostihy ||= { zavodu: 0, vyher: 0 };
  k.dostihy.zavodu++;
  const l = (stav.dostihy.ligy[liga.id] ||= { zavodu: 0, vyher: 0, nejlepsi: 9 });
  l.zavodu++; l.nejlepsi = Math.min(l.nejlepsi, misto);
  if (misto === 1) { stav.dostihy.vyher++; l.vyher++; k.dostihy.vyher++; }
  k.odpocinek = Math.max(odpocinekPo() > 0 ? 1 : 0, odpocinekPo() - odpocinekMene(stav.statek)); // jízdárna: o truhlu kratší
  uloz(); obnovHud();
  const obal = div('vysledek-dostihu');
  const medaile = ['🥇', '🥈', '🥉', '🎗️'][misto - 1] || '🎗️';
  obal.append(div('nadpis', misto === 1 ? `Vítězství! ${medaile}` : `${misto}. místo ${medaile}`));
  obal.append(div('medaile-velka', medaile));
  obal.append(div('poradi', poradi.map((x, i) => `<div class="${x.hrac ? 'ja' : x.kamaradka ? 'kamaradka' : ''}"><b>${i + 1}.</b> ${esc(x.jmeno)}${x.hrac ? ' (ty)' : x.kamaradka ? ` (${esc(x.kamaradka)})` : ''}</div>`).join('')));
  const texty = [];
  if (cena) texty.push(`Výhra: <b>${dukatu(cena)}</b>`);
  if (bonus) texty.push(`Diváci za krásu: <b>+${dukatu(bonus)}</b> ✨`);
  obal.append(div('pribeh', texty.length ? texty.join('<br>') : 'Tentokrát bez výhry. Příště to vyjde!'));
  if (online) obal.append(div('pribeh male', poradi.some((x) => x.kamaradka && poradi.indexOf(x) < misto - 1) ? 'Kamarádka byla tentokrát rychlejší. Odveta? 😉' : 'Pošli kamarádce zprávu, jak se ti běželo! 💬'));
  else if (!liga.kolo && liga.kolo !== 0) obal.append(div('pribeh male', misto === 1 ? 'Paráda! Zkus někdy těžší dostih. 🏆' : misto <= 2 ? 'Skoro! Zkus skákat přesně v zeleném pruhu a šetřit síly na konec.' : 'Lepší kůň běží snáz: kup mu v obchodě sílu, obratnost a zdraví. 🛒'));
  const dalsiPripraveny = veStaji().find((x) => !x.hribe && x.odpocinek <= 0);
  obal.append(div('pribeh male', `😴 Teď si ${esc(k.jmeno)} musí odpočinout: otevři ${truhel(k.odpocinek)}.${dalsiPripraveny ? ` Mezitím může běžet ${esc(dalsiPripraveny.jmeno)}.` : ''}`));
  const tl = tlacitko('Do stáje ➜', () => navstevaKounic(), 'hlavni');
  obal.append(tl);
  otevriPanel(obal, { zavritelny: false });
  if (misto === 1) { zvuk.fanfara(); konfety(); }
  if (cena + bonus) setTimeout(() => pridejDukaty(cena + bonus, obal.querySelector('.medaile-velka')), 500);
  return { ...vysledek, obal };
}

async function zavodSampionatu() {
  const sp = zavodiste.sampionat, s = stav.sampionat;
  const liga = { ...ligaKola(sp, s), ceny: sp.ceny, startovne: sp.startovne, nazev: `${sp.kola[s.kolo].nazev} · ${s.kolo + 1}. kolo` };
  const v = await zavod(liga);
  if (!v) return;
  const { body } = zapisKolo(sp, s, v.poradi);
  const tab = tabulka(sp, s, kun().jmeno);
  const t = div('tabulka-sampionatu');
  t.innerHTML = `<div class="popis">${sp.ikona} ${sp.nazev}, sezóna ${s.sezona}: ${body ? `+${bodu(body)}` : 'bez bodů'}</div>` +
    tab.map((x, i) => `<div class="${x.hrac ? 'ja' : ''}"><b>${i + 1}.</b> ${esc(x.hrac ? `${x.jmeno} (ty)` : x.jmeno)} <span>${x.body} b.</span></div>`).join('');
  const tl = v.obal.querySelector('.tl.hlavni');
  v.obal.insertBefore(t, tl);
  if (konecSezony(sp, s)) {
    const misto = tab.findIndex((x) => x.hrac) + 1;
    const odmena = sp.odmeny[misto - 1] || 0;
    const zaver = div('pribeh konec-sezony');
    if (misto <= 3) {
      stav.vitrina.push({ sezona: s.sezona, misto, kone: [kun().jmeno], kdy: Date.now() });
      zaver.innerHTML = `🎉 <b>Konec sezóny: ${misto}. místo!</b> ${['Zlatá', 'Stříbrná', 'Bronzová'][misto - 1]} podkova jde do vitríny a k tomu <b>${dukatu(odmena)}</b>. Příští sezóna bude těžší! 💪`;
      setTimeout(() => { pridejDukaty(odmena, zaver); konfety(misto === 1 ? 150 : 60); if (misto === 1) zvuk.fanfara(); }, 1600);
    } else zaver.innerHTML = `Konec sezóny: ${misto}. místo. Tentokrát bez podkovy, ale nová sezóna začíná znovu od nuly bodů. Zkus koně s talentem z hřebčína! 💞`;
    v.obal.insertBefore(zaver, tl);
    stav.sampionat = novaSezona(misto <= 3 ? s.sezona + 1 : s.sezona);
  }
  uloz();
}

// ---------- statek v Kounicích ----------
const platnoStatku = (s, kone, sirka = SW) => platno('platno-statku', sirka, Math.round((sirka * SH) / SW), (c, t) => { c.scale(sirka / SW, sirka / SW); nakresliStatek(c, s, statek, t, kone); });
const koneNaStatku = () => stav.kone.map((k) => vzhledKone(k));
function statekPanel(zalozka = 'budovy') {
  const s = stav.statek;
  const obal = div('statek-panel');
  obal.append(div('nadpis', `🏡 ${statek.nazev}`));
  obal.append(platnoStatku(s, koneNaStatku()));
  if (!hodnotaStatku(s, statek)) obal.append(div('pribeh male', statek.popis));
  const zal = div('zalozky');
  for (const [id, text] of [['budovy', '🏠 Stavby'], ['zvirata', '🐔 Zvířátka'], ['ozdoby', '🌻 Zahrada']]) {
    const b = document.createElement('button');
    b.className = 'zalozka' + (id === zalozka ? ' vybrana' : ''); b.textContent = text;
    b.onclick = () => { zvuk.klik(); statekPanel(id); };
    zal.append(b);
  }
  obal.append(zal);
  const seznam = div('statek-veci');
  const koupit = (vec, provedeni) => (b) => {
    if (!mamNa(vec)) return;
    zaplat(vec);
    provedeni();
    uloz(); obnovHud(); zvuk.mince(2); konfety(30);
    statekPanel(zalozka);
  };
  const karta = (ikona, nazev, popis, vec, hotovo, akce, text = 'Koupit') => {
    const k = div('statek-vec' + (hotovo ? ' hotovo' : ''), `<div class="sv-ikona">${ikona}</div><div class="sv-text"><b>${nazev}</b><small>${popis}</small></div>`);
    if (hotovo) k.append(div('sv-mam', '✓ máš'));
    else { const b = tlacitko(`${text}<br>${cenaText(vec)}`, akce, 'hlavni male'); b.disabled = !mamNa(vec); k.append(b); if (vec.podkovy && b.disabled && stav.dukaty >= vec.cena) b.title = 'Chybí zlaté podkovičky z těžkých truhel'; }
    seznam.append(k);
  };
  if (zalozka === 'budovy') {
    for (const bd of statek.budovy) {
      const u = uroven(s, bd.id), dalsi = bd.urovne[u + 1];
      const ted = bd.urovne[u];
      if (dalsi) karta(bd.ikona, `${dalsi.nazev}`, `${dalsi.popis} <i>Teď: ${ted.nazev}.</i>`, dalsi, false, koupit(dalsi, () => { s.budovy[bd.id] = u + 1; }), u ? 'Vylepšit' : 'Postavit');
      else karta(bd.ikona, ted.nazev, ted.popis, ted, true);
    }
  } else if (zalozka === 'zvirata') {
    for (const z of statek.zvirata) karta(z.ikona, z.nazev, z.kde === 'rybnik' ? 'Nejradši plave v rybníčku.' : z.kde === 'louka' ? 'Pase se na louce s koňmi.' : 'Pobíhá po dvoře.', z, s.zvirata.includes(z.id), koupit(z, () => s.zvirata.push(z.id)));
  } else {
    for (const o of statek.ozdoby) karta(o.ikona, o.nazev, '', o, s.ozdoby.includes(o.id), koupit(o, () => s.ozdoby.push(o.id)));
  }
  obal.append(seznam);
  obal.append(tlacitko('← Zpět do stáje', () => navstevaKounic()));
  otevriPanel(obal, { trida: 'siroky' });
  naZavreni = napovez;
}
function navstevaStatku(c) {
  const v = c.vizitka;
  const obal = div('statek-panel');
  obal.append(div('nadpis', `🏡 Statek: ${esc(c.jmeno)}`));
  obal.append(platnoStatku({ budovy: {}, zvirata: [], ozdoby: [], ...v.statek }, (v.koneStatku || [v.kun]).filter(Boolean)));
  const s = v.statek, d = statek.budovy.find((b) => b.id === 'dum');
  obal.append(div('pribeh male', `${d.urovne[uroven(s, 'dum')]?.nazev || 'Chaloupka'} · ${s.zvirata?.length || 0} zvířátek · ${s.ozdoby?.length || 0} ozdob na zahradě`));
  obal.append(tlacitko('← Zpět do klubu', () => spoluPanel()));
  otevriPanel(obal, { trida: 'siroky' });
  naZavreni = napovez;
}

// ---------- spolu s kamarádkami (každá na svém tabletu, přes server) ----------
const kunProSit = (k = kun()) => ({ jmeno: k.jmeno, st: st(k), vzhled: { ...k, koupeno: undefined, dostihy: undefined }, jezdec: jezdec() });
const vizitka = () => ({ kun: kunProSit(), dukaty: stav.dukaty, vyher: stav.dostihy.vyher, zavodu: stav.dostihy.zavodu, koni: stav.kone.length, pohary: stav.vitrina.length,
  statek: stav.statek, koneStatku: stav.kone.slice(0, 6).map((k) => ({ vzhled: { ...k, koupeno: undefined, dostihy: undefined }, st: st(k) })) });
async function zalohuj() {
  clearTimeout(casZalohy);
  try { await spolu.zalohuj(stav, vizitka()); stav.zalohovano = Date.now(); localStorage.setItem(KLIC, JSON.stringify(stav)); return true; }
  catch { return false; }
}
const casZpravy = (t) => new Date(t).toLocaleTimeString('cs-CZ', { hour: '2-digit', minute: '2-digit' });
const RYCHLE = ['Ahoj! 👋', 'Pojď závodit! 🏇', 'Gratuluju! 🏆', 'Mám nové hříbě! 🐣', 'Díky za dárek! 🎁', '🐴', '❤️', '😂', '👍', '🥕'];
let zavodKun = null, bezimZavod = null;
const pripravenyKun = (k = kun()) => !k.hribe && k.odpocinek <= 0 && !k.naPastve;

function obnovOdznak() {
  const o = $('#tl-spolu .odznak');
  const pozvanek = spolu.zavody.filter((z) => z.stav === 'lobby' && !z.lide.some((l) => l.id === spolu.id)).length;
  const odmena = spolu.vyzva?.splneno && !spolu.vyzva.vyzvednuto.includes(spolu.id) ? 1 : 0;
  const n = spolu.neprectene + pozvanek + odmena;
  o.hidden = !n; o.textContent = n > 9 ? '9+' : n;
  $('#tl-spolu').classList.toggle('offline', spolu.prihlasena && !spolu.pripojeno);
}
const spoluOtevreno = () => document.querySelector('#panel-obsah > .spolu');

function spoluPanel() {
  const obal = div('spolu');
  obal.append(div('nadpis', '👭 Spolu s kamarádkami'));
  if (!spolu.prihlasena) {
    obal.append(div('pribeh', 'Každá hraje na svém tabletu. V <b>klubu</b> uvidíš koně kamarádek, můžete si psát, posílat dukáty a běžet <b>spolu jeden dostih</b>. 🏇🏇'));
    const f = document.createElement('form'); f.className = 'spolu-formular';
    f.innerHTML = '<label>Jak ti mají kamarádky říkat?<input name="jmeno" maxlength="16" autocomplete="off" placeholder="tvoje jméno"></label>';
    const chyba = div('chyba');
    f.append(tlacitko('Začít ➜', () => f.requestSubmit(), 'hlavni'), chyba);
    f.onsubmit = async (e) => {
      e.preventDefault();
      const jm = f.jmeno.value.trim();
      if (!jm) { chyba.textContent = 'Napiš jméno. 🙂'; return; }
      try { await spolu.registruj(jm); await zalohuj(); spoluPanel(); } catch (err) { chyba.textContent = err.message; }
    };
    obal.append(f);
    obal.append(div('pribeh male', 'Holčička už hrála na jiném tabletu? Kód obnovy najdou rodiče v nastavení ⚙️.'));
  } else if (!spolu.klub) {
    obal.append(div('pribeh', `Ahoj <b>${esc(spolu.jmeno)}</b>! Založ klub a řekni kamarádce jeho kód, nebo napiš kód, který ti dala ona.`));
    const chyba = div('chyba');
    const tl = div('tlacitka');
    tl.append(tlacitko('🏠 Založit nový klub', async () => { try { await spolu.zalozKlub(); spoluPanel(); } catch (err) { chyba.textContent = err.message; } }, 'hlavni'));
    obal.append(tl);
    const f = document.createElement('form'); f.className = 'spolu-formular';
    f.innerHTML = '<label>Kód klubu od kamarádky<input name="kod" maxlength="8" autocomplete="off" autocapitalize="characters" placeholder="např. 8K7VBA"></label>';
    f.append(tlacitko('Přidat se ➜', () => f.requestSubmit()), chyba);
    f.onsubmit = async (e) => { e.preventDefault(); try { await spolu.vstup(f.kod.value); spoluPanel(); } catch (err) { chyba.textContent = err.message; } };
    obal.append(f);
  } else {
    const hlava = div('spolu-hlava', `Klub <b class="kod">${esc(spolu.klub)}</b><small>Tenhle kód řekni kamarádce, ať se přidá.</small><span class="spojeni"></span>`);
    obal.append(hlava, div('clenove'), div('vyzva-misto'));
    const akce = div('tlacitka spolu-akce');
    akce.append(tlacitko('🏇 Pozvat na dostih', () => pozvatNaDostih(), 'hlavni'));
    obal.append(akce, div('otevrene-zavody'));
    const chat = div('chat');
    chat.append(div('zpravy'));
    const rychle = div('rychle');
    for (const r of RYCHLE) { const b = document.createElement('button'); b.textContent = r; b.onclick = () => { zvuk.klik(); posliZpravu(r); }; rychle.append(b); }
    const f = document.createElement('form'); f.className = 'psani-zpravy';
    f.innerHTML = '<input name="text" maxlength="200" autocomplete="off" placeholder="Napiš zprávu…"><button class="tl">Poslat 💬</button>';
    f.onsubmit = (e) => { e.preventDefault(); const t = f.text.value.trim(); if (t) { posliZpravu(t); f.text.value = ''; } };
    chat.append(rychle, f);
    obal.append(chat);
    obal.append(tlacitko('Opustit klub', async () => {
      const b = obal.querySelector('.opustit');
      if (!b.dataset.potvrd) { b.dataset.potvrd = 1; b.innerHTML = 'Opravdu odejít z klubu? Klepni znovu.'; return; }
      await spolu.opust().catch(() => {}); spoluPanel();
    }, 'male-tl opustit'));
  }
  otevriPanel(obal, { trida: 'siroky' });
  naZavreni = napovez;
  obnovSpolu();
}
async function posliZpravu(text) {
  try { await spolu.napis(text); } catch (err) { bublina(esc(err.message), 3000); }
}
// překreslí jen seznam členů, zprávy a otevřené dostihy (psaní zprávy se nepřeruší)
function obnovSpolu() {
  obnovOdznak();
  const obal = spoluOtevreno();
  if (!obal) return;
  const spoj = obal.querySelector('.spojeni');
  if (spoj) { spoj.className = 'spojeni ' + (spolu.pripojeno ? 'ano' : 'ne'); spoj.textContent = spolu.pripojeno ? 'připojeno' : 'připojuji…'; }
  const cl = obal.querySelector('.clenove');
  if (cl) {
    cl.innerHTML = '';
    for (const c of spolu.clenove) {
      const ja = c.id === spolu.id, v = c.vizitka;
      const karta = div('clen' + (ja ? ' ja' : ''));
      if (v?.kun) karta.append(platno('mini-kun', 120, 80, (cx, t) => { cx.translate(58, 72); cx.scale(0.55, 0.55); nakresliKone(cx, v.kun, { t, jezdec: v.kun.jezdec }); }));
      else karta.append(div('mini-kun prazdny', '🐴'));
      karta.append(div('clen-jmeno', `<i class="tecka ${ja || c.online ? 'online' : ''}"></i>${esc(c.jmeno)}${ja ? ' (ty)' : ''}`));
      if (v) karta.append(div('clen-info', `${esc(v.kun?.jmeno || '')}<br>🐴 ${v.koni || 1} · 🥇 ${v.vyher || 0} · 🏆 ${v.pohary || 0}`));
      if (v?.statek) karta.append(tlacitko(ja ? '🏡 Můj statek' : '🏡 Statek', () => (ja ? statekPanel() : navstevaStatku(c)), 'male-tl'));
      if (!ja) karta.append(tlacitko('🎁 Dukáty', () => darPanel(c), 'male-tl'));
      cl.append(karta);
    }
  }
  const vm = obal.querySelector('.vyzva-misto');
  if (vm) { vm.innerHTML = ''; const kv = kartaVyzvy(); if (kv) vm.append(kv); }
  const oz = obal.querySelector('.otevrene-zavody');
  if (oz) {
    oz.innerHTML = '';
    for (const z of spolu.zavody.filter((x) => x.stav === 'lobby')) {
      const jsem = z.lide.some((l) => l.id === spolu.id);
      const r = div('otevreny-zavod', `🏇 <b>${esc(z.nazev)}</b> · ${z.lide.map((l) => esc(l.jmeno)).join(', ')}`);
      r.append(tlacitko(jsem ? 'Otevřít' : 'Přidat se ➜', () => (jsem ? lobbyPanel(z.id) : pridatSe(z)), 'male-tl'));
      oz.append(r);
    }
  }
  const zp = obal.querySelector('.zpravy');
  if (zp) {
    const dole = zp.scrollHeight - zp.scrollTop - zp.clientHeight < 40;
    zp.innerHTML = spolu.zpravy.length ? spolu.zpravy.map((z) => `<div class="zprava ${z.od === spolu.id ? 'moje' : ''}"><b>${esc(z.jmeno)}</b> ${esc(z.text)} <small>${casZpravy(z.t)}</small></div>`).join('')
      : '<div class="prazdno">Zatím tu nejsou žádné zprávy. Napiš první! ✏️</div>';
    if (dole || !zp.dataset.hotovo) { zp.scrollTop = zp.scrollHeight; zp.dataset.hotovo = 1; }
    spolu.precteno();
  }
}

function darPanel(c) {
  const obal = div('dar');
  obal.append(div('nadpis', `🎁 Dukáty pro ${esc(c.jmeno)}`));
  obal.append(div('pribeh', `V měšci máš <b>${dukatu(stav.dukaty)}</b>. Kolik pošleš?`));
  const chyba = div('chyba');
  const tl = div('tlacitka castky');
  for (const n of [5, 10, 20, 50, 100]) {
    const b = tlacitko(`🪙 ${n}`, async () => {
      tl.querySelectorAll('button').forEach((x) => { x.disabled = true; });
      try {
        await spolu.daruj(c.id, n);
        stav.dukaty -= n; stav.darovano = (stav.darovano || 0) + n; uloz(); obnovHud();
        zvuk.mince(2);
        obal.innerHTML = '';
        obal.append(div('nadpis', '🎁 Posláno!'), div('pribeh', `${esc(c.jmeno)} dostane <b>${dukatu(n)}</b>, hned jak bude mít hru zapnutou. 💌`));
        obal.append(tlacitko('Zpět do klubu ➜', () => spoluPanel(), 'hlavni'));
        posliZpravu(`Posílám ti ${dukatu(n)}! 🎁`);
      } catch (err) { chyba.textContent = err.message; tl.querySelectorAll('button').forEach((x) => { x.disabled = stav.dukaty < Number(x.dataset.n); }); }
    });
    b.dataset.n = n; b.disabled = stav.dukaty < n;
    tl.append(b);
  }
  obal.append(tl, chyba, tlacitko('← Zpět', () => spoluPanel()));
  otevriPanel(obal);
  naZavreni = napovez;
}
// klubová výzva týdne: těžké truhly se počítají za celý klub; bez internetu se uloží a pošlou později
function zapocitejVyzvu(obtiznost) {
  if (!spolu.prihlasena) return;
  stav.vyzvaFronta = (stav.vyzvaFronta || 0) + 1; uloz();
  posliVyzvu(obtiznost);
}
async function posliVyzvu(obtiznost = 4) {
  if (!spolu.klub || !stav.vyzvaFronta) return;
  const n = stav.vyzvaFronta;
  try { await spolu.zapocitej(obtiznost, n); stav.vyzvaFronta = Math.max(0, (stav.vyzvaFronta || 0) - n); uloz(); } catch { /* zkusí se po dalším připojení */ }
}
function kartaVyzvy() {
  const v = spolu.vyzva;
  if (!v) return null;
  const el = div('vyzva' + (v.splneno ? ' splneno' : ''));
  const jmeno = (id) => esc(spolu.clen(id)?.jmeno || '?');
  const podil = Math.min(100, Math.round((100 * v.soucet) / v.cil));
  el.innerHTML = `<div class="vyzva-nadpis">🏅 Výzva týdne: spolu vyřešte <b>${v.cil} těžkých truhel</b> (🪙🪙🪙🪙 a víc)</div>
    <div class="vyzva-pruh"><i style="width:${podil}%"></i><span>${Math.min(v.soucet, v.cil)} / ${v.cil}</span></div>
    <small>${Object.entries(v.pocty).map(([id, n]) => `${jmeno(id)} ${n}`).join(' · ') || 'Zatím nikdo. Kdo začne?'} · odměna pro každou: 🪙 ${v.odmena.dukaty} + ${PK}${v.odmena.podkovy}</small>`;
  if (v.splneno && !v.vyzvednuto.includes(spolu.id)) {
    el.append(tlacitko(`🎉 Splněno! Vyzvednout 🪙 ${v.odmena.dukaty} + ${PK}${v.odmena.podkovy}`, async (b) => {
      b.disabled = true;
      try {
        const o = await spolu.odmenaVyzvy();
        stav.podkovy += o.podkovy; stav.podkovyCelkem = (stav.podkovyCelkem || 0) + o.podkovy;
        pridejDukaty(o.dukaty, b); stav.vydelano -= o.dukaty; uloz();
        zvuk.fanfara(); konfety(90);
      } catch (err) { bublina(esc(err.message), 3000); }
    }, 'hlavni'));
  } else if (v.splneno) el.append(div('male', '✅ Splněno, odměnu máš. Nová výzva začne v pondělí.'));
  return el;
}
let vyzvedavam = false;
async function vyzvedniDary() {
  if (vyzvedavam || document.querySelector('.dostih') || !spolu.dary.length) return;
  vyzvedavam = true;
  try {
    for (const d of [...spolu.dary]) {
      const n = await spolu.vyzvedni(d).catch(() => 0);
      if (!n) continue;
      stav.darem = (stav.darem || 0) + n;
      pridejDukaty(n);
      stav.vydelano -= n; uloz(); // dárek se nepočítá do vydělaných (statistika pro rodiče)
      bublina(`🎁 <b>${esc(d.jmeno)}</b> ti poslala <b>${dukatu(n)}</b>!`, 6000);
      await new Promise((ok) => setTimeout(ok, 1500));
    }
  } finally { vyzvedavam = false; }
}

// ---- společný dostih ----
function pozvatNaDostih() {
  const k = kun();
  const obal = div('vyber-dostihu');
  obal.append(div('nadpis', '🏇 Společný dostih'));
  if (veStaji().length > 1) obal.append(radaKoni(() => pozvatNaDostih()));
  if (!pripravenyKun(k)) {
    obal.append(div('pribeh', k.hribe ? `🍼 <b>${esc(k.jmeno)}</b> je ještě hříbě.` : `😴 <b>${esc(k.jmeno)}</b> odpočívá. Otevři ještě <b>${truhel(k.odpocinek)}</b>, nebo vyber nahoře jiného koně.`));
    obal.append(tlacitko('← Zpět do klubu', () => spoluPanel()));
    otevriPanel(obal, { trida: 'siroky' });
    return;
  }
  obal.append(div('pribeh male', 'Vyber dostih. Kamarádky dostanou pozvánku. Startovné se neplatí, výhra je jako v obyčejném dostihu.'));
  const seznam = div('ligy');
  for (const liga of zavodiste.ligy) {
    const l = div('liga');
    l.innerHTML = `<div class="liga-ikona">${liga.ikona}</div><div class="liga-text"><b>${liga.nazev}</b><small>${liga.popis}</small><small>Výhra: 🥇 ${liga.ceny[0]} · 🥈 ${liga.ceny[1]} · 🥉 ${liga.ceny[2]} dukátů</small></div>`;
    l.append(tlacitko('Pozvat ➜', async (b) => {
      b.disabled = true;
      try {
        const z = await spolu.zalozZavod(liga.id, liga.nazev, souperiLigy(liga), kunProSit(k));
        zavodKun = k.id;
        if (!spolu.zavody.some((x) => x.id === z.id)) spolu.zavody.push(z);
        posliZpravu(`Pojď se mnou na dostih ${liga.nazev}! 🏇`);
        lobbyPanel(z.id);
      } catch (err) { b.disabled = false; bublina(esc(err.message), 4000); }
    }, 'hlavni'));
    seznam.append(l);
  }
  obal.append(seznam, tlacitko('← Zpět do klubu', () => spoluPanel()));
  otevriPanel(obal, { trida: 'siroky' });
  naZavreni = napovez;
}
async function pridatSe(z) {
  skryjPozvanku();
  const k = kun();
  if (!pripravenyKun(k)) {
    const jiny = veStaji().find((x) => pripravenyKun(x));
    if (!jiny) { bublina(`😴 ${esc(k.jmeno)} teď nemůže závodit${k.hribe ? ' (je to hříbě)' : `: otevři ještě ${truhel(k.odpocinek)}`}.`, 5000); return; }
    stav.aktivni = jiny.id; uloz(); obnovHud();
  }
  try {
    await spolu.pridejSe(z.id, kunProSit());
    zavodKun = kun().id;
    lobbyPanel(z.id);
  } catch (err) { bublina(esc(err.message), 4000); }
}
function lobbyPanel(id) {
  const z = spolu.zavody.find((x) => x.id === id);
  if (!z) { spoluPanel(); return; }
  const obal = div('lobby');
  obal.dataset.zavod = id;
  obal.append(div('nadpis', `🏇 ${esc(z.nazev)}`));
  const lide = div('clenove');
  for (const l of z.lide) {
    const karta = div('clen' + (l.id === spolu.id ? ' ja' : ''));
    karta.append(platno('mini-kun', 120, 80, (cx, t) => { cx.translate(58, 72); cx.scale(0.55, 0.55); nakresliKone(cx, l.kun, { t, jezdec: l.kun.jezdec }); }));
    karta.append(div('clen-jmeno', `${esc(l.jmeno)}${l.id === spolu.id ? ' (ty)' : ''}`), div('clen-info', esc(l.kun.jmeno)));
    lide.append(karta);
  }
  for (let i = z.lide.length; i < 2; i++) lide.append(div('clen prazdny', '<div class="mini-kun prazdny">❔</div><div class="clen-info">čekáme na kamarádku…</div>'));
  obal.append(lide);
  const zakladatelka = z.zakladatel === spolu.id;
  obal.append(div('pribeh male', zakladatelka ? (z.lide.length < 2 ? 'Až se kamarádka přidá, klepni na Start. Dostih začne na všech tabletech naráz.' : 'Všechny připravené? Klepni na Start! 🏁')
    : `Čekáme, až ${esc(z.lide.find((l) => l.id === z.zakladatel)?.jmeno || 'kamarádka')} klepne na Start…`));
  const tl = div('tlacitka');
  if (zakladatelka) {
    const b = tlacitko('🏁 Start!', async () => { b.disabled = true; try { await spolu.odstartuj(id); } catch (err) { b.disabled = false; bublina(esc(err.message), 4000); } }, 'hlavni');
    b.disabled = z.lide.length < 2;
    tl.append(b);
  }
  tl.append(tlacitko(zakladatelka ? 'Zrušit dostih' : 'Odejít', async () => { await spolu.odejdi(id); spoluPanel(); }));
  obal.append(tl);
  otevriPanel(obal, { trida: 'siroky', zavritelny: false });
  naZavreni = null;
}
async function zavodSpolu(z) {
  if (bezimZavod === z.id) return;
  const liga = zavodiste.ligy.find((l) => l.id === z.liga);
  if (!liga) return;
  bezimZavod = z.id;
  skryjPozvanku();
  if (zavodKun && stav.kone.some((k) => k.id === zavodKun)) stav.aktivni = zavodKun;
  await zavod({ ...liga, nazev: `${liga.nazev} · spolu`, startovne: 0, gumicka: false }, { zavod: z, ja: spolu.id, spolu });
  zavodKun = null;
  setTimeout(vyzvedniDary, 3000);
}
function ukazPozvanku(z) {
  const p = $('#pozvanka');
  const kdo = z.lide.find((l) => l.id === z.zakladatel)?.jmeno || 'Kamarádka';
  p.innerHTML = `<div>🏇 <b>${esc(kdo)}</b> tě zve na dostih <b>${esc(z.nazev)}</b>!</div>`;
  p.dataset.zavod = z.id;
  const tl = div('tlacitka');
  tl.append(tlacitko('Přidat se ➜', () => pridatSe(z), 'hlavni'), tlacitko('Teď ne', () => skryjPozvanku(), 'male-tl'));
  p.append(tl);
  p.hidden = false;
  zvuk.mince(1);
}
function skryjPozvanku() { $('#pozvanka').hidden = true; }

addEventListener('visibilitychange', () => { if (document.hidden && spolu.prihlasena) zalohuj(); }); // tablet jde spát → záloha hned
spolu.addEventListener('klub', obnovSpolu);
spolu.addEventListener('pripojeno', () => { obnovSpolu(); setTimeout(vyzvedniDary, 1500); setTimeout(posliVyzvu, 2500); });
spolu.addEventListener('vyzva', (e) => {
  if (!e.detail.prave || document.querySelector('.dostih')) return;
  bublina(`🏅 <b>Výzva týdne je splněná!</b> V klubu 👭 si vyzvedni 🪙 ${e.detail.odmena.dukaty} + ${PK}${e.detail.odmena.podkovy}.`, 7000);
  zvuk.fanfara();
});
spolu.addEventListener('odpojeno', obnovSpolu);
spolu.addEventListener('dar', () => setTimeout(vyzvedniDary, 300));
spolu.addEventListener('dekuji', (e) => { if (!document.querySelector('.dostih')) bublina(`💌 ${esc(e.detail.jmeno)} si vyzvedla tvůj dárek.`, 4000); });
spolu.addEventListener('zprava', (e) => {
  const z = e.detail;
  if (z.od === spolu.id || spoluOtevreno() || document.querySelector('.dostih')) return;
  bublina(`💬 <b>${esc(z.jmeno)}</b>: ${esc(z.text)}`, 5000);
  zvuk.klik();
});
spolu.addEventListener('zavod', (e) => {
  const z = e.detail, jsem = z.lide.some((l) => l.id === spolu.id);
  obnovSpolu();
  const lobby = document.querySelector('#panel-obsah > .lobby');
  if (z.stav === 'bezi' && jsem && z.startAt && spolu.ted() < z.startAt + 20000) { zavodSpolu(z); return; }
  if (lobby?.dataset.zavod === z.id) { if (z.stav === 'lobby' && jsem) lobbyPanel(z.id); else { spoluPanel(); if (z.stav === 'konec') bublina('Dostih byl zrušený.', 3000); } }
  if (z.stav === 'lobby' && !jsem && z.zakladatel !== spolu.id && !document.querySelector('.dostih') && $('#pozvanka').dataset.zavod !== z.id) ukazPozvanku(z);
  if (z.stav !== 'lobby' && $('#pozvanka').dataset.zavod === z.id) skryjPozvanku();
});

// ---------- nastavení pro rodiče ----------
function branaRodicu() {
  const obal = div('brana-rodicu');
  obal.append(div('nadpis', 'Pro rodiče'));
  obal.append(div('pribeh', 'Podrž tlačítko 2 sekundy.'));
  const b = document.createElement('button');
  b.className = 'tl velke drzet'; b.innerHTML = '<span class="plneni"></span><span class="txt">Podržet</span>';
  let cas = null;
  const zrus = () => { clearTimeout(cas); b.classList.remove('drzim'); };
  b.addEventListener('pointerdown', () => { b.classList.add('drzim'); cas = setTimeout(() => { zavriPanel(); nastaveni(); }, 2000); });
  b.addEventListener('pointerup', zrus); b.addEventListener('pointerleave', zrus); b.addEventListener('pointercancel', zrus);
  obal.append(b);
  otevriPanel(obal);
  naZavreni = null;
}

function nastaveni() {
  const n = stav.nastaveni;
  const obal = div('nastaveni');
  obal.append(div('nadpis', 'Nastavení'));
  const radek = (popis, prvek) => { const r = div('nast-radek'); r.append(div('nast-popis', popis), prvek); obal.append(r); return r; };
  const posuvnik = (min, max, hodnota, format, zmena) => {
    const w = div('posuvnik');
    const i = document.createElement('input'); i.type = 'range'; i.min = min; i.max = max; i.value = hodnota;
    const out = div('hodnota', format(hodnota));
    i.oninput = () => { out.textContent = format(+i.value); zmena(+i.value); uloz(); };
    w.append(i, out); return w;
  };
  const ops = div('temata');
  for (const o of OPERACE) {
    const l = document.createElement('label');
    const c = document.createElement('input'); c.type = 'checkbox'; c.checked = !!n.operace[o];
    c.onchange = () => { n.operace[o] = c.checked; pripravTruhly(); };
    l.append(c, ` ${ZNAK[o]}  ${ukoly.operace[o].nazev}`);
    ops.append(l);
  }
  radek('Co se počítá', ops);
  radek('Nejnižší obtížnost truhly', posuvnik(1, 5, n.minObt, (v) => '🪙'.repeat(v), (v) => { n.minObt = v; pripravTruhly(); }));
  radek('Nejvyšší obtížnost truhly', posuvnik(1, 5, n.maxObt, (v) => '🪙'.repeat(v), (v) => { n.maxObt = v; pripravTruhly(); }));
  radek('Srdíček v úloze (u obtížnosti 3+ o jedno, u 5 o dvě víc)', posuvnik(1, 5, n.zivoty, (v) => '❤️'.repeat(v), (v) => { n.zivoty = v; }));
  radek('Pauza truhly po chybě', posuvnik(1, 15, n.pauza, (v) => `${v} min`, (v) => { n.pauza = v; }));
  radek('Prázdná truhla se znovu naplní za', posuvnik(1, 120, n.obnova, (v) => `${v} min`, (v) => { n.obnova = v; }));
  radek('Odpočinek koně po dostihu', posuvnik(0, 6, odpocinekPo(), (v) => (v ? `${truhel(v)}` : 'bez odpočinku'), (v) => { n.odpocinek = v; for (const k of stav.kone) if (k.odpocinek > v) k.odpocinek = v; obnovHud(); }));
  radek('Soupeři v dostizích čekají na slabšího koně', posuvnik(0, 3, n.pomoc * 2, (v) => ['normálně', 'trochu víc', 'víc', 'hodně'][v], (v) => { n.pomoc = v / 2; }));
  const pr = document.createElement('input'); pr.type = 'checkbox'; pr.checked = n.prenos;
  pr.onchange = () => { n.prenos = pr.checked; uloz(); };
  radek('Ukazovat přenos nad sloupcem („1 si pamatuj“)', pr);
  const ps = document.createElement('input'); ps.type = 'checkbox'; ps.checked = n.psani;
  ps.onchange = () => { n.psani = ps.checked; uloz(); if (n.psani) nactiModel().catch(() => {}); };
  const psObal = div('psani-nast');
  psObal.append(ps, div('male', `Vypnuto = číselná klávesnice. ${pocetVzorku() ? `Hra zná ${pocetVzorku()} vzorků rukopisu.` : 'Hra se zatím neučila rukopis.'}`),
    tlacitko('✏️ Naučit hru můj rukopis', () => { zavriPanel(); uceniRukopisu(); }));
  if (pocetVzorku()) { const sm = tlacitko('Zapomenout rukopis', () => { smazRukopis(); sm.remove(); }, 'male-tl'); psObal.append(sm); }
  radek('Číslice psát tužkou nebo prstem', psObal);
  const zv = document.createElement('input'); zv.type = 'checkbox'; zv.checked = n.zvuk;
  zv.onchange = () => { n.zvuk = zv.checked; uloz(); obnovHud(); };
  radek('Zvuky', zv);

  const sta = div('statistika');
  let html = '<table><tr><th>Počítání</th><th>vyřešeno</th><th>nepovedlo se</th><th>podle obtížnosti (✓/✗)</th></tr>';
  for (const o of OPERACE) {
    const s = stav.stat[o];
    html += `<tr><td>${ZNAK[o]} ${ukoly.operace[o].nazev}</td><td>${s?.ok || 0}</td><td>${s?.chyb || 0}</td><td>${[1, 2, 3, 4, 5].map((i) => (s?.obt?.[i] ? `${i}: ${s.obt[i].ok}/${s.obt[i].chyb}` : '')).filter(Boolean).join(' · ')}</td></tr>`;
  }
  html += '</table>';
  html += `<p>Dukátů vyděláno celkem: <b>${stav.vydelano}</b>, utraceno: <b>${stav.utraceno}</b>. Dostihů: <b>${stav.dostihy.zavodu}</b>, výher: <b>${stav.dostihy.vyher}</b>. Zlaté podkovičky z těžkých truhel: <b>${stav.podkovy || 0}</b> (celkem ${stav.podkovyCelkem || 0}).${stav.darem ? ` Dárky od kamarádek: ${stav.darem}.` : ''}</p>`;
  if (stav.chyby.length) {
    html += '<div class="posledni-chyby"><b>Poslední chyby</b><ul>' + stav.chyby.slice(0, 25).map((c) =>
      `<li><small>${new Date(c.kdy).toLocaleString('cs-CZ', { day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' })}</small> ${esc(c.text)}</li>`).join('') + '</ul></div>';
  }
  sta.innerHTML = html;
  radek('Jak se daří', sta);

  radek('Hraní spolu (přes internet)', nastaveniSpolu());

  const tl = div('tlacitka');
  tl.append(tlacitko('Upravit holčičku a koníka', () => { zavriPanel(); obrazovkaPostavy(napovez); }));
  if (document.fullscreenEnabled) tl.append(tlacitko('Celá obrazovka', () => { document.documentElement.requestFullscreen?.(); }));
  const reset = tlacitko('Začít úplně znovu', () => {
    if (!reset.dataset.potvrd) { reset.dataset.potvrd = 1; reset.innerHTML = 'Opravdu smazat dukáty, koně i postup? Klepni znovu.'; return; }
    localStorage.removeItem(KLIC); location.reload();
  }, 'nebezpecne');
  tl.append(reset);
  obal.append(tl);
  otevriPanel(obal, { trida: 'siroky' });
  naZavreni = napovez;
}

function nastaveniSpolu() {
  const w = div('spolu-nast');
  if (spolu.prihlasena) {
    w.append(div('male', `Profil <b>${esc(spolu.jmeno)}</b>${spolu.klub ? `, klub <b>${esc(spolu.klub)}</b>` : ''}. ${stav.zalohovano ? `Poslední záloha ${new Date(stav.zalohovano).toLocaleString('cs-CZ', { day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' })}.` : 'Zatím nezálohováno.'}`));
    w.append(div('male', `Kód obnovy (opište si ho; na jiném tabletu vrátí profil i postup): <code class="kod-obnovy">${esc(spolu.pas)}</code>`));
    const b = tlacitko('Zálohovat teď', async () => { b.disabled = true; b.innerHTML = (await zalohuj()) ? 'Zálohováno ✓' : 'Záloha se nepovedla (server nedostupný)'; }, 'male-tl');
    w.append(b);
    if (spolu.klub) {
      const sm = tlacitko('Smazat všechny zprávy v klubu', async () => {
        if (!sm.dataset.potvrd) { sm.dataset.potvrd = 1; sm.innerHTML = 'Smazat zprávy všem v klubu? Klepni znovu.'; return; }
        try { await spolu.smazZpravy(); sm.innerHTML = 'Smazáno ✓'; } catch (err) { sm.innerHTML = esc(err.message); }
      }, 'male-tl');
      w.append(sm);
    }
    const od = tlacitko('Odpojit tento tablet', () => {
      if (!od.dataset.potvrd) { od.dataset.potvrd = 1; od.innerHTML = 'Odpojit? Bez kódu obnovy se k profilu nepůjde vrátit. Klepni znovu.'; return; }
      spolu.zapomen(); obnovOdznak(); od.innerHTML = 'Odpojeno';
    }, 'male-tl');
    w.append(od);
  } else w.append(div('male', 'Holčička zatím nemá profil. Založí si ho tlačítkem 👭 nahoře.'));
  const f = document.createElement('form'); f.className = 'obnova';
  f.innerHTML = '<input name="kod" autocomplete="off" placeholder="kód obnovy z jiného tabletu">';
  const chyba = div('chyba');
  f.append(tlacitko('Obnovit', () => f.requestSubmit(), 'male-tl'), chyba);
  f.onsubmit = async (e) => {
    e.preventDefault();
    if (!f.kod.value.trim()) return;
    try {
      const zaloha = await spolu.obnov(f.kod.value);
      if (zaloha?.verze === 1) { localStorage.setItem(KLIC, JSON.stringify(zaloha)); location.reload(); }
      else { chyba.textContent = 'Profil obnoven, ale záloha postupu na serveru zatím není.'; obnovOdznak(); }
    } catch (err) { chyba.textContent = err.message; }
  };
  w.append(f);
  return w;
}

// ---------- učení rukopisu: každou číslici napsat dvakrát ----------
function uceniRukopisu() {
  const poradi = [...zamichej([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]), ...zamichej([0, 1, 2, 3, 4, 5, 6, 7, 8, 9])];
  let i = 0, poznano = 0;
  const obal = div('uceni-rukopisu');
  obal.append(div('nadpis', '✏️ Naučím se tvůj rukopis'));
  const vyzva = div('vyzva-rukopis');
  const prubeh = div('male');
  const ukaz = () => { vyzva.innerHTML = `Napiš číslici <b>${poradi[i]}</b>`; prubeh.textContent = `${i + 1} / ${poradi.length}`; };
  const plocha = psaciPlocha(() => {}, false, (r) => {
    if (i >= poradi.length) return;
    ulozVzorek(poradi[i], r.rysy);
    if (Number(r.cislice) === poradi[i]) poznano++;
    zvuk.klik();
    i++;
    if (i < poradi.length) { ukaz(); return; }
    plocha.remove();
    vyzva.innerHTML = `Hotovo! 🎉 Hned napoprvé jsem správně přečetl <b>${poznano} z ${poradi.length}</b> číslic. Teď už tvůj rukopis znám líp.`;
    prubeh.textContent = '';
    const tl = div('tlacitka'); tl.append(tlacitko('Hotovo', () => zavriPanel(), 'hlavni')); obal.append(tl);
  });
  ukaz();
  obal.append(vyzva, plocha, prubeh);
  otevriPanel(obal);
  naZavreni = napovez;
}

// ---------- drobnosti ----------
function splash() {
  return new Promise((hotovo) => {
    const el = $('#splash');
    el.querySelector('.splash-stat').innerHTML = stav.postava
      ? `V měšci: <b>🪙 ${stav.dukaty}</b> · ${esc(kun().jmeno)} je ${kun().hribe ? 'hříbě' : prezdivka(st())}${stav.dostihy.vyher ? ` · 🥇 ${stav.dostihy.vyher}×` : ''}`
      : '';
    const cv = el.querySelector('canvas');
    const f = (t) => {
      if (el.hidden) return;
      const c = cv.getContext('2d'); c.setTransform(2, 0, 0, 2, 0, 0); c.clearRect(0, 0, 340, 170);
      c.save(); c.translate(150, 160); c.scale(1.35, 1.35);
      nakresliKone(c, { vzhled: { srst: 2, hriva: 2, doplnek: 1 }, st: { krasa: 8, kondice: 8, rychlost: 6 } }, { t, faze: t * 9, beh: 1, jezdec: jezdec() });
      c.restore();
    };
    animace.add(f);
    el.hidden = false;
    el.querySelector('.splash-hrat').onclick = () => {
      zvuk.mince(3);
      el.classList.add('pryc');
      setTimeout(() => { el.hidden = true; el.classList.remove('pryc'); animace.delete(f); hotovo(); }, 500);
    };
  });
}
function konfety(pocet = 80) {
  const el = $('#konfety');
  const barvy = ['#e74c3c', '#f1c40f', '#2ecc71', '#3498db', '#9b59b6', '#ff6fa8'];
  for (let i = 0; i < pocet; i++) {
    const k = document.createElement('i');
    k.style.left = Math.random() * 100 + 'vw';
    k.style.background = barvy[i % barvy.length];
    k.style.animationDelay = Math.random() * 0.6 + 's';
    k.style.animationDuration = 1.8 + Math.random() * 1.5 + 's';
    el.append(k);
    setTimeout(() => k.remove(), 4200);
  }
}

// ---------- start ----------
let posledniKrok = 0;
async function start() {
  if (stav.nastaveni.psani) nactiModel().catch(() => {}); // psaní tužkou: síť se načte dopředu
  try { await nactiData(); }
  catch (e) { $('#nacitani').textContent = 'Mapu se nepodařilo načíst: ' + e.message; return; }
  if (!dataMapy.mesta.some((m) => m.id === stav.pozice)) stav.pozice = startId();
  pripravTruhly();

  mapa = new Mapa($('#mapa'), dataMapy, {
    naKlepnuti: async (id) => {
      if (panelOtevreny || mapa.postava.cesta || document.querySelector('.dostih')) return;
      zvuk.klik();
      $('#bublina').hidden = true;
      if (mapa.postava.mesto !== id) {
        const dojel = await mapa.jdi(id);
        if (!dojel) return;
        stav.pozice = id; uloz();
      }
      if (id === startId()) navstevaKounic(); else navstevaMesta(id);
    },
    stavMesta,
    vzhled: () => stav.postava || VYCHOZI,
    hobby: () => stav.hobby || VYCHOZI_HOBBY,
    krok: (s) => { if (s - posledniKrok > 30 || s < posledniKrok) { posledniKrok = s; zvuk.kopyto(); } },
  });
  mapa.postavaNa(stav.pozice);
  let posledni = performance.now();
  const smycka = (t) => {
    const dt = Math.min(0.05, (t - posledni) / 1000); posledni = t;
    if (!document.querySelector('.dostih')) mapa.snimek(dt); // během dostihu se mapa nekreslí
    requestAnimationFrame(smycka);
  };
  requestAnimationFrame(smycka);
  $('#nacitani').hidden = true;

  $('#tl-nastaveni').onclick = () => { if (!mapa.postava.cesta && !panelOtevreny) { zvuk.klik(); branaRodicu(); } };
  $('#tl-spolu').onclick = () => { if (!mapa.postava.cesta && !document.querySelector('.dostih') && (!panelOtevreny || document.querySelector('#panel-obsah > .spolu, #panel-obsah > .dar, #panel-obsah > .kounice'))) { zvuk.klik(); spoluPanel(); } };
  spolu.pripoj();
  obnovOdznak();
  $('#mesec').onclick = () => { zvuk.klik(); napovez(); };
  $('#kun-stav').onclick = async () => {
    if (panelOtevreny || mapa.postava.cesta) return;
    zvuk.klik();
    if (mapa.postava.mesto !== startId()) { bublina(`Jedeme za ${esc(kun().jmeno)} do Kounic! 🐴`, 2500); const ok = await mapa.jdi(startId()); if (!ok) return; stav.pozice = startId(); uloz(); }
    navstevaKounic();
  };

  await splash();
  if (!stav.postava) obrazovkaPostavy(() => { obnovHud(); uvod(napovez); });
  else { obnovHud(); napovez(); }
}
// Tajný kód pro rodiče: napsat HOPHOP na klávesnici = 20 dukátů (na zkoušení obchodu a dostihů bez počítání).
let tajne = '';
addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
  if (e.key.length !== 1) return;
  tajne = (tajne + e.key.toUpperCase()).slice(-6);
  if (tajne !== 'HOPHOP') return;
  tajne = '';
  pridejDukaty(20);
  bublina('🪄 Kouzlo HOPHOP! Do měšce přibylo 20 dukátů.', 3000);
});

start();

// háčky pro automatické testy
window.__ds = { get stav() { return stav; }, spolu, statekPanel, spoluPanel, pozvatNaDostih, lobbyPanel, zalohuj, get mapa() { return mapa; }, uloz, nastaveni, uceniRukopisu, obnovHud, navstevaMesta, navstevaKounic, obchodPanel, stajPanel, vyberDostihu, zavod, zavodSampionatu, hrebcinPanel, vitrinaPanel, pripust, pridejDukaty, hezky, get chov() { return chov; } };
