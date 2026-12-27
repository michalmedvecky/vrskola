// Testy čisté logiky hry Berounsko – 25. hodina (web/berounsko): jízdní řád, všechny kombinace jízdenek,
// zmeškaný vlak, opakované platby, sklo (foukání, brus), hádanka, obnova stavu, jediná odměna, nezávislost na FPS.
// Spuštění: node nastroje/berounsko-test.mjs
import { readFileSync } from 'node:fs';
import { hhmm, usek, nahled, platnost, spojeProUsek, nabidkaAktivace } from '../web/berounsko/jizdne.js';
import * as S from '../web/berounsko/sklo.js';
import { vyreseno, reseni, START_OTOCENI, chyby } from '../web/berounsko/hadanka.js';
import { proved, novyStav, platnyStav, pocetHodin } from '../web/berounsko/pribeh.js';
import { bezpecneUloziste, nacti, uloz, KLIC, KLIC_POSKOZENO } from '../web/berounsko/uloziste.js';
import { novaSimulace, vstup, posun } from '../web/berounsko/simulace.js';

const rad = JSON.parse(readFileSync(new URL('../web/berounsko/jizdni-rad.json', import.meta.url)));
let ok = 0, chyb = 0;
function ocekavej(podm, zprava) { if (podm) ok++; else { chyb++; console.error('✗', zprava); } }
const rovno = (a, b, zprava) => ocekavej(JSON.stringify(a) === JSON.stringify(b), `${zprava}: ${JSON.stringify(a)} ≠ ${JSON.stringify(b)}`);
const m = (s) => { const [h, mm] = s.split(':').map(Number); return h * 60 + mm; };

// ---------- jízdní řád ----------
rovno(hhmm(541), '09:01', 'hhmm');
const tam = usek(rad, '7709', 'beroun', 'nizbor');
rovno([tam.odjezd, tam.prijezd], [m('09:01'), m('09:13')], 'Os 7709 Beroun → Nižbor');
rovno(tam.zastavky.map((z) => [z.stanice, hhmm(z.prijezd), hhmm(z.odjezd)]),
  [['beroun', '09:01', '09:01'], ['zavodi', '09:03', '09:04'], ['hyskov', '09:08', '09:09'], ['nizbor', '09:13', '09:13']], 'zastávky 7709');
rovno(tam.pasma, [4], 'všechny stanice v pásmu 4');
const z1 = usek(rad, '7708', 'nizbor', 'beroun');
rovno([hhmm(z1.zastavky[0].prijezd), hhmm(z1.odjezd), hhmm(z1.prijezd)], ['10:42', '10:43', '10:55'], 'Os 7708');
const z2 = usek(rad, '7710', 'nizbor', 'beroun');
rovno([hhmm(z2.zastavky[0].prijezd), hhmm(z2.odjezd), hhmm(z2.prijezd)], ['12:28', '12:29', '12:41'], 'Os 7710');
rovno(z2.zastavky.map((z) => hhmm(z.prijezd)), ['12:28', '12:33', '12:38', '12:41'], 'zastávky 7710');
for (const s of rad.spoje) for (const z of s.zastaveni) {
  const c = Array.isArray(z.cas) ? z.cas : [z.cas];
  ocekavej(c.every(Number.isInteger), `celé minuty ${s.cislo} ${z.stanice}`);
  if (c.length === 2) ocekavej(c[0] <= c[1], `příjezd před odjezdem ${s.cislo} ${z.stanice}`);
}

// ---------- všechny kombinace jízdenek ----------
const platnostKratka0854 = platnost(rad, 'kratka', m('08:54'));
rovno([hhmm(platnostKratka0854.od), hhmm(platnostKratka0854.do)], ['08:55', '09:10'], 'krátká 08:54 končí 09:10');
const p0858 = platnost(rad, 'kratka', m('08:58'));
rovno([hhmm(p0858.od), hhmm(p0858.do)], ['08:59', '09:14'], 'krátká 08:58 platí 08:59–09:14');
const ocekavane = {
  // spoj: {aktivace: [kratka, dlouha]}
  7709: { '08:54': [false, true], '08:58': [true, true], '09:01': [false, false] },
  7708: { '10:36': [false, true], '10:40': [true, true], '10:43': [false, false] },
  7710: { '12:22': [false, true], '12:26': [true, true], '12:29': [false, false] },
};
for (const [spoj, akt] of Object.entries(ocekavane)) {
  rovno(nabidkaAktivace(rad, spoj).map(hhmm), Object.keys(akt), `nabídka aktivací ${spoj}`);
  const u = spoj === '7709' ? rad.useky.tam : rad.useky.zpet;
  for (const [cas, [k, d]] of Object.entries(akt)) {
    const nk = nahled(rad, { spoj, od: u.od, do: u.do, typ: 'kratka', aktivace: m(cas) });
    const nd = nahled(rad, { spoj, od: u.od, do: u.do, typ: 'dlouha', aktivace: m(cas) });
    ocekavej(nk.ok === k, `${spoj} krátká ${cas}: ${nk.ok} (${nk.duvody})`);
    ocekavej(nd.ok === d, `${spoj} dlouhá ${cas}: ${nd.ok} (${nd.duvody})`);
    ocekavej(nk.cena === 12 && nd.cena === 18, 'ceny 12 a 18 Kč');
    if (cas.endsWith(':01') || cas === '10:43' || cas === '12:29') ocekavej(nk.duvody.includes('pozde') && nd.duvody.includes('pozde'), `${cas} je pozdě pro obě`);
  }
}
ocekavej(nahled(rad, { spoj: '7709', od: 'beroun', do: 'nizbor', typ: 'kratka', aktivace: m('08:54') }).duvody.includes('kratka'), 'krátká 08:54 nevystačí (důvod)');
ocekavej(!nahled(rad, { spoj: 'S7 ukázka', od: 'beroun', do: 'praha', typ: 'dlouha', aktivace: m('08:54') }).ok, 'S7 mimo výukový tarif');
ocekavej(nahled(rad, { spoj: '7708', od: 'nizbor', do: 'beroun', typ: 'kratka', aktivace: m('10:36'), ted: m('10:40') }).duvody.includes('minulost'), 'aktivace v minulosti');
rovno(spojeProUsek(rad, 'zpet', m('10:55')).map((x) => [x.spoj, x.odjel]), [['7708', true], ['7710', false]], 'v 10:55 je 7708 pryč');

// ---------- referenční průchod přes reducer ----------
function hraj(stav, akce, popis) {
  const r = proved(rad, stav, akce);
  ocekavej(!r.chyba, `${popis}: chyba ${r.chyba} ${JSON.stringify(r.duvody || r.strany || '')}`);
  return r.stav;
}
function foukej3x(f) { for (let i = 0; i < 3; i++) f = S.kratkaDavka(f); return f; }
function referencniDavky() {
  let f = S.novyFoukani();
  f = foukej3x(f); f = S.otocit(f, 1); f = foukej3x(f); f = S.otocit(f, 1); f = foukej3x(f);
  return f.davky;
}
rovno(referencniDavky(), [30, 30, 30], '3× krátká dávka v každé poloze');

function doSklarny(forma = 'kulata', typTam = 'kratka', aktTam = '08:58') {
  let s = novyStav(rad);
  s = hraj(s, { typ: 'seberStrep' }, 'střep');
  s = hraj(s, { typ: 'natocStrep' }, 'světlo');
  s = hraj(s, { typ: 'projdiBranou' }, 'brána');
  s = hraj(s, { typ: 'dojdiNaNadrazi' }, 'nádraží');
  rovno(hhmm(s.vyprava.cas), '08:53', 'příchod na nádraží');
  const spatna = proved(rad, s, { typ: 'zvolLinku', linka: 'S7' });
  ocekavej(spatna.chyba === 'spatna-linka' && spatna.stav.vyprava.penize === 36, 'S7 je omyl, nic nestojí');
  s = hraj(s, { typ: 'zvolLinku', linka: 'S75' }, 'S75');
  s = hraj(s, { typ: 'kupANastup', spoj: '7709', jizdenka: typTam, aktivace: m(aktTam) }, 'nákup tam');
  s = hraj(s, { typ: 'vystup' }, 'výstup Nižbor');
  rovno(hhmm(s.vyprava.cas), '09:13', 'příjezd Nižbor');
  s = hraj(s, { typ: 'dojdiDoSklarny' }, 'sklárna');
  rovno(hhmm(s.vyprava.cas), '09:18', 'příchod do sklárny');
  s = hraj(s, { typ: 'zvolFormu', forma }, 'forma');
  s = hraj(s, { typ: 'potvrdFoukani', davky: referencniDavky() }, 'foukání');
  for (const u of [0, 120, 240]) s = hraj(s, { typ: 'brousit', uhel: u }, 'brus ' + u);
  return s;
}

let s = doSklarny();
rovno(s.vyprava.sklo, { form: 'kulata', doses: [30, 30, 30], facetAngles: [0, 120, 240], toneId: 'kulata-c6' }, 'GlassMade');
rovno(hhmm(s.vyprava.cas), '10:30', 'hotový kus = konec práce v dílně 10:30');
s = hraj(s, { typ: 'odnesNaNadrazi' }, 'odnést');
rovno(hhmm(s.vyprava.cas), '10:35', 'zpět na nádraží 10:35');
s = hraj(s, { typ: 'kupANastup', spoj: '7708', jizdenka: 'kratka', aktivace: m('10:40') }, 'nákup zpět');
const dvakrat = proved(rad, s, { typ: 'kupANastup', spoj: '7708', jizdenka: 'kratka', aktivace: m('10:40') });
ocekavej(dvakrat.chyba === 'uz-nastoupeno' && dvakrat.stav.vyprava.penize === 12, 'dvojí potvrzení nestrhne podruhé');
s = hraj(s, { typ: 'vystup' }, 'výstup Beroun');
rovno(hhmm(s.vyprava.cas), '10:55', 'návrat v 10:55');
rovno(s.vyprava.penize, 12, 'zůstatek 12 Kč');
s = hraj(s, { typ: 'dojdiKBrane' }, 'k bráně');
ocekavej(proved(rad, s, { typ: 'vyresHadanku', otoceni: START_OTOCENI }).chyba === 'nevyreseno', 'start 35° není řešení');
const r1 = proved(rad, s, { typ: 'vyresHadanku', otoceni: 0 });
ocekavej(r1.udalost === 'hodina' && pocetHodin(r1.stav) === 1, 'hodina 05 rozsvícena, 1 z 24');
s = r1.stav;

// obnova stavu: uložit, znovu načíst – pořád jeden výrobek a jedna hodina
const pametLS = () => { const d = new Map(); return { getItem: (k) => (d.has(k) ? d.get(k) : null), setItem: (k, v) => d.set(k, String(v)), removeItem: (k) => d.delete(k), d }; };
let ls = pametLS();
let u = bezpecneUloziste(ls);
ocekavej(uloz(u, s), 'uložení');
let n = nacti(rad, bezpecneUloziste(ls));
ocekavej(!n.varovani && pocetHodin(n.stav) === 1 && n.stav.profil.vitrina.length === 1, 'po obnově 1 výrobek a 1 hodina');
rovno(n.stav.vyprava.sklo, s.vyprava.sklo, 'po obnově stejný výrobek');
// opakované vyřešení ani nová výprava hodinu nepřidá
const opak = proved(rad, n.stav, { typ: 'vyresHadanku', otoceni: 0 });
ocekavej(opak.chyba === 'nelze' && pocetHodin(opak.stav) === 1, 'hádanka už nejde vyřešit podruhé ve stejné výpravě');
let s2 = hraj(n.stav, { typ: 'novaVyprava' }, 'nová výprava');
ocekavej(s2.vyprava.penize === 36 && s2.vyprava.cislo === 2 && pocetHodin(s2) === 1, 'nová výprava: čerstvý rozpočet, hodina zůstává');
s2 = hraj(s2, { typ: 'projdiBranou' }, 'v2 brána');
s2 = hraj(s2, { typ: 'dojdiNaNadrazi' }, 'v2 nádraží');
s2 = hraj(s2, { typ: 'zvolLinku', linka: 'S75' }, 'v2 S75');
s2 = hraj(s2, { typ: 'kupANastup', spoj: '7709', jizdenka: 'dlouha', aktivace: m('08:54') }, 'v2 dlouhá');
s2 = hraj(s2, { typ: 'vystup' }, 'v2 výstup');
s2 = hraj(s2, { typ: 'dojdiDoSklarny' }, 'v2 sklárna');
s2 = hraj(s2, { typ: 'zvolFormu', forma: 'kapka' }, 'v2 kapka');
s2 = hraj(s2, { typ: 'potvrdFoukani', davky: [26, 32, 30] }, 'v2 foukání');
for (const a of [355, 125, 235]) s2 = hraj(s2, { typ: 'brousit', uhel: a }, 'v2 brus ' + a);
rovno(s2.vyprava.sklo.facetAngles, [355, 125, 235], 'skutečné úhly zásahů');
s2 = hraj(s2, { typ: 'odnesNaNadrazi' }, 'v2 odnést');
s2 = hraj(s2, { typ: 'kupANastup', spoj: '7708', jizdenka: 'dlouha', aktivace: m('10:36') }, 'v2 zpět dlouhá');
ocekavej(s2.vyprava.penize === 0, 'dvě dlouhé = 0 Kč');
s2 = hraj(s2, { typ: 'vystup' }, 'v2 výstup');
s2 = hraj(s2, { typ: 'dojdiKBrane' }, 'v2 brána');
const r2 = proved(rad, s2, { typ: 'vyresHadanku', otoceni: reseni(s2.vyprava.sklo) });
ocekavej(r2.udalost === 'hodina-uz' && pocetHodin(r2.stav) === 1, 'opakování neudělí druhou hodinu');
ocekavej(r2.stav.profil.vitrina.length === 2, 'vitrína: jeden výrobek na výpravu');

// ---------- opakované platby a neplatné náhledy ----------
{
  let t = novyStav(rad);
  for (const a of ['seberStrep', 'natocStrep', 'projdiBranou', 'dojdiNaNadrazi']) t = hraj(t, { typ: a }, a);
  const bezLinky = proved(rad, t, { typ: 'kupANastup', spoj: '7709', jizdenka: 'kratka', aktivace: m('08:58') });
  ocekavej(bezLinky.chyba === 'nejdriv-linka' && bezLinky.stav.vyprava.penize === 36, 'bez volby linky nic');
  t = hraj(t, { typ: 'zvolLinku', linka: 'S75' }, 'S75');
  for (const [typ, akt] of [['kratka', '08:54'], ['kratka', '09:01'], ['dlouha', '09:01']]) {
    const r = proved(rad, t, { typ: 'kupANastup', spoj: '7709', jizdenka: typ, aktivace: m(akt) });
    ocekavej(r.chyba === 'neplatna' && r.stav.vyprava.penize === 36 && r.stav.vyprava.faze === 'nadrazi_tam', `neplatná ${typ} ${akt} nic nestrhne`);
  }
  const r = proved(rad, t, { typ: 'kupANastup', spoj: '7709', jizdenka: 'kratka', aktivace: m('08:58') });
  ocekavej(r.cena === 12 && r.stav.vyprava.penize === 24, 'platná krátká strhne 12');
  const r2x = proved(rad, r.stav, { typ: 'kupANastup', spoj: '7709', jizdenka: 'kratka', aktivace: m('08:58') });
  ocekavej(r2x.chyba && r2x.stav.vyprava.penize === 24, 'druhé potvrzení stejného úseku nic nestrhne');
  // atomické uložení: jeden zápis obsahuje jízdenku i fázi jízdy
  const lsA = pametLS(); let zapisu = 0; const orig = lsA.setItem; lsA.setItem = (k, v) => { if (k === KLIC) zapisu++; orig(k, v); };
  const uA = bezpecneUloziste(lsA); uloz(uA, r.stav);
  const ulozeny = JSON.parse(lsA.getItem(KLIC));
  ocekavej(zapisu === 1 && ulozeny.vyprava.faze === 'jizda_tam' && ulozeny.vyprava.jizdenky.tam.cena === 12 && ulozeny.vyprava.penize === 24, 'nákup + nástup = jeden zápis');
}

// ---------- zmeškaný vlak a náhradní spoj ----------
{
  let t = doSklarny('kulata');
  const pred = t;
  t = hraj(t, { typ: 'druhyPokus' }, 'druhý pokus');
  ocekavej(t.vyprava.posun === 20, 'posun +20 min');
  t = hraj(t, { typ: 'zvolFormu', forma: 'kapka' }, 'druhá forma');
  t = hraj(t, { typ: 'potvrdFoukani', davky: [30, 30, 30] }, 'druhé foukání');
  for (const a of [5, 115, 245]) t = hraj(t, { typ: 'brousit', uhel: a }, 'druhý brus ' + a);
  ocekavej(t.vyprava.sklo.form === 'kapka' && t.profil.vitrina.length === 1, 'druhý kus nahradil první');
  rovno(hhmm(t.vyprava.cas), '10:50', 'druhý kus hotový v 10:50');
  t = hraj(t, { typ: 'odnesNaNadrazi' }, 'odnést po druhém');
  rovno(hhmm(t.vyprava.cas), '10:55', 'po druhém pokusu na nádraží 10:55');
  const zmeskany = proved(rad, t, { typ: 'kupANastup', spoj: '7708', jizdenka: 'dlouha', aktivace: m('10:36') });
  ocekavej(zmeskany.chyba === 'odjel' && zmeskany.stav.vyprava.penize === 24, '10:43 je zmeškaný, nic nestrhne');
  ocekavej(!zmeskany.nabidniNavrat, 'první omyl ještě nenabízí návrat');
  const dalsi = proved(rad, zmeskany.stav, { typ: 'kupANastup', spoj: '7710', jizdenka: 'kratka', aktivace: m('12:22') });
  ocekavej(dalsi.chyba === 'neplatna' && dalsi.nabidniNavrat, 'další omyl nabídne návrat před rozhodnutí');
  const navrat = proved(rad, dalsi.stav, { typ: 'vratPredRozhodnuti' });
  ocekavej(navrat.stav.vyprava.posun === 0 && navrat.stav.vyprava.sklo.form === 'kulata' && navrat.stav.vyprava.pokus === 1, 'návrat před rozhodnutí');
  rovno(navrat.stav.profil.vitrina.map((x) => x.sklo.form), ['kulata'], 'vitrína po návratu');
  ocekavej(JSON.stringify(navrat.stav.vyprava.dilna) === JSON.stringify(pred.vyprava.dilna), 'dílna po návratu jako před rozhodnutím');
  let w = hraj(dalsi.stav, { typ: 'cekej', do: m('12:26') }, 'čekání jedním gestem');
  rovno(hhmm(w.vyprava.cas), '12:26', 'čas po čekání');
  w = hraj(w, { typ: 'kupANastup', spoj: '7710', jizdenka: 'kratka', aktivace: m('12:26') }, 'náhradní spoj');
  w = hraj(w, { typ: 'vystup' }, 'výstup po náhradním');
  rovno([hhmm(w.vyprava.cas), w.vyprava.penize], ['12:41', 12], 'náhradní návrat 12:41, 12 Kč');
  w = hraj(w, { typ: 'dojdiKBrane' }, 'k bráně');
  ocekavej(proved(rad, w, { typ: 'vyresHadanku', otoceni: reseni(w.vyprava.sklo) }).udalost === 'hodina', 'hodina i po náhradním spoji');
}

// ---------- sklo: foukání ----------
rovno(S.vyhodnotFoukani([30, 30, 30]).ok, true, '[30,30,30] vyhoví');
rovno(S.vyhodnotFoukani([30, 23, 30]).strany.map((x) => [x.index, x.problem]), [[1, 'malo']], '[30,23,30] odmítnuto, strana 1');
rovno(S.vyhodnotFoukani([26, 34, 30]).strany.map((x) => x.problem), ['nerovnomerne', 'nerovnomerne'], '[26,34,30] odmítnuto (rozptyl 8)');
rovno(S.vyhodnotFoukani([26, 32, 30]).ok, true, '[26,32,30] vyhoví (krajní)');
rovno(S.vyhodnotFoukani([34, 28, 30]).ok, true, '[34,28,30] vyhoví (krajní)');
rovno(S.vyhodnotFoukani([35, 30, 30]).strany[0].problem, 'moc', 'přefouknutá strana');
{
  let f = S.novyFoukani();
  for (let i = 0; i < 6; i++) f = S.kratkaDavka(f);
  rovno(f.davky, [45, 0, 0], 'strop 45');
  f = S.zpet(f);
  rovno(f.davky, [45, 0, 0], 'krok zpět ze stropu');
  f = S.zpet(S.zpet(f));
  rovno(f.davky, [30, 0, 0], 'krok zpět');
  f = S.zacniDrzet(f);
  for (let i = 0; i < 7; i++) f = S.krok(f);
  rovno(f.davky, [37, 0, 0], 'držení +1 za krok');
  f = S.kratkaDavka(f);
  rovno(f.davky, [37, 0, 0], 'krátká dávka se během držení nepřičte');
  f = S.otocit(f, 1);
  ocekavej(!f.drzi && f.poloha === 1, 'otočení ukončí foukání');
  f = S.krok(f);
  rovno(f.davky, [37, 0, 0], 'po otočení se nefouká');
  f = S.zpet(f);
  rovno(f.davky, [30, 0, 0], 'krok zpět vrátí celé držení');
  ocekavej(S.otocit(S.otocit(S.otocit(S.novyFoukani(), 1), 1), 1).poloha === 0, 'tři polohy po 120°');
  ocekavej(S.otocit(S.novyFoukani(), -1).poloha === 2, 'otočení zpět');
}
// nezávislost na FPS: stejný průběh vstupů → stejné dávky při 30/60/72/90 FPS
function simuluj(fps) {
  let f = S.novyFoukani();
  const sim = novaSimulace();
  // 0,0–0,5 s drží (15 kroků), 0,6 s krátká, 0,7 s otočí, 1,0–1,6 s drží (18), 1,8 s otočí, 2,0 s 3× krátká
  vstup(sim, 0, { druh: 'drz' }); vstup(sim, 0.5, { druh: 'pust' });
  vstup(sim, 0.6, { druh: 'kratka' }); vstup(sim, 0.7, { druh: 'otoc' });
  vstup(sim, 1.0, { druh: 'drz' }); vstup(sim, 1.6, { druh: 'pust' });
  vstup(sim, 1.8, { druh: 'otoc' });
  for (const t of [2.0, 2.1, 2.2]) vstup(sim, t, { druh: 'kratka' });
  const naVstup = (u) => { f = u.druh === 'drz' ? S.zacniDrzet(f) : u.druh === 'pust' ? S.pustit(f) : u.druh === 'kratka' ? S.kratkaDavka(f) : S.otocit(f, 1); };
  const naKrok = () => { f = S.krok(f); };
  const snimku = Math.round(3 * fps);
  for (let i = 0; i < snimku; i++) posun(sim, 1 / fps, naVstup, naKrok);
  return { davky: f.davky, kroky: sim.kroky };
}
const v30 = simuluj(30);
for (const fps of [60, 72, 90]) rovno(simuluj(fps), v30, `stejný výsledek při ${fps} FPS`);
rovno(v30.davky, [25, 18, 30], 'průběh simulace');
// nepravidelné snímky (Quest se zakoktá)
{
  let f = S.novyFoukani(); const sim = novaSimulace();
  vstup(sim, 0, { druh: 'drz' }); vstup(sim, 1, { druh: 'pust' });
  const dts = [0.011, 0.033, 0.0139, 0.05, 0.0111];
  let t = 0, i = 0;
  while (t < 1.5) { const dt = dts[i++ % dts.length]; t += dt; posun(sim, dt, (u) => { f = u.druh === 'drz' ? S.zacniDrzet(f) : S.pustit(f); }, () => { f = S.krok(f); }); }
  rovno(f.davky, [30, 0, 0], 'držení 1 s = 30 bodů i při nepravidelných snímcích');
}

// ---------- sklo: broušení ----------
{
  const b = S.novyBrus();
  ocekavej(S.brousit(b, 355).ok && S.brousit(b, 355).brus.uhly[0] === 355, 'přijmout 355°');
  ocekavej(S.brousit(b, 125).ok && S.brousit(b, 125).znacka === 1, 'přijmout 125°');
  ocekavej(S.brousit(b, 250).duvod === 'mimo', 'zamítnout 250°');
  const r = S.brousit(b, 0);
  ocekavej(S.brousit(r.brus, 3).duvod === 'uz', 'zamítnout opakovaný zásah');
  for (const [z, i] of [[0, 0], [120, 1], [240, 2]]) {
    for (const d of [-5, 5]) {
      const a = S.normalizuj(z + d);
      const x = S.brousit(S.novyBrus(), a);
      ocekavej(x.ok && x.znacka === i && x.brus.uhly[i] === a, `krajní ${a}° uznáno`);
    }
    for (const d of [-5.5, 5.5, -6, 6]) ocekavej(!S.brousit(S.novyBrus(), z + d).ok, `${z + d}° zamítnuto`);
  }
  ocekavej(S.brousit(S.novyBrus(), -5).ok && S.brousit(S.novyBrus(), 365).ok && S.brousit(S.novyBrus(), 720 + 118).ok, 'úhly mimo 0–360');
}

// ---------- hádanka: každý platný výrobek má řešení ----------
{
  let bezReseni = 0, nahodou = 0;
  const vals = [-5, -2.5, 0, 2.5, 5];
  for (const a of vals) for (const b of vals) for (const c of vals) for (const forma of ['kulata', 'kapka']) {
    const g = { form: forma, doses: [30, 30, 30], facetAngles: [S.normalizuj(a), 120 + b, 240 + c], toneId: S.FORMY[forma].ton };
    if (!vyreseno(g, reseni(g)) || !vyreseno(g, 0)) bezReseni++;
    if (vyreseno(g, START_OTOCENI)) nahodou++;
  }
  ocekavej(bezReseni === 0, 'všechny platné výrobky mají řešení');
  ocekavej(nahodou === 0, 'start 35° nikdy není vyřešený');
  const g = { form: 'kulata', doses: [30, 30, 30], facetAngles: [5, 125, 245], toneId: 'kulata-c6' };
  ocekavej(vyreseno(g, 15) && !vyreseno(g, 15.5) && vyreseno(g, -5) && !vyreseno(g, -5.5), 'tolerance ±10° na krajích');
  rovno(chyby(g, 0), [5, 5, 5], 'odchylky odlesků');
}

// ---------- obnova: výpadek úložiště, poškozený záznam ----------
{
  const rozbite = { getItem() { throw new Error('x'); }, setItem() { throw new Error('quota'); }, removeItem() {} };
  const ur = bezpecneUloziste(rozbite);
  const r = nacti(rad, ur);
  ocekavej(r.varovani === 'uloziste' && r.stav.vyprava.faze === 'brana', 'bez úložiště hra jede v paměti');
  ocekavej(uloz(ur, r.stav) === false && ur.cti(KLIC) !== null, 'zápis do paměti při výpadku');
  ocekavej(bezpecneUloziste(undefined).funkcni === false, 'žádný localStorage');

  const l2 = pametLS(); l2.setItem(KLIC, '{"verze":1, rozbite');
  const r2 = nacti(rad, bezpecneUloziste(l2));
  ocekavej(r2.varovani === 'poskozeno' && l2.getItem(KLIC_POSKOZENO) === '{"verze":1, rozbite', 'poškozený JSON odložen');
  ocekavej(platnyStav(rad, JSON.parse(l2.getItem(KLIC))), 'po poškození čistý stav uložen');

  const podvod = JSON.parse(JSON.stringify(s)); podvod.vyprava.penize = 36; // nesedí s koupenými jízdenkami
  const l3 = pametLS(); l3.setItem(KLIC, JSON.stringify(podvod));
  const r3 = nacti(rad, bezpecneUloziste(l3));
  ocekavej(r3.varovani === 'poskozeno' && pocetHodin(r3.stav) === 1, 'nekonzistentní záznam: nová výprava, hodina zachráněna');

  const spatneSklo = JSON.parse(JSON.stringify(s)); spatneSklo.vyprava.sklo.doses = [30, 23, 30];
  ocekavej(!platnyStav(rad, spatneSklo), 'neplatné sklo v záznamu odhaleno');
  const jinaVerze = JSON.parse(JSON.stringify(s)); jinaVerze.verze = 99;
  ocekavej(!platnyStav(rad, jinaVerze), 'jiná verze záznamu');
}

// ---------- vzpomínka v Hýskově je bonus ----------
{
  let t = novyStav(rad);
  for (const a of ['seberStrep', 'natocStrep', 'projdiBranou', 'dojdiNaNadrazi']) t = hraj(t, { typ: a }, a);
  t = hraj(t, { typ: 'zvolLinku', linka: 'S75' }, 'S75');
  t = hraj(t, { typ: 'kupANastup', spoj: '7709', jizdenka: 'kratka', aktivace: m('08:58') }, 'tam');
  const sBonusem = hraj(t, { typ: 'zachytVzpominku' }, 'vzpomínka');
  ocekavej(sBonusem.vyprava.vzpominka, 'vzpomínka uložená');
  t = hraj(t, { typ: 'vystup' }, 'bez vzpomínky');
  ocekavej(t.vyprava.faze === 'nizbor' && !t.vyprava.vzpominka, 'zmeškaný bonus neblokuje');
  ocekavej(proved(rad, t, { typ: 'zachytVzpominku' }).chyba === 'nelze', 'po výstupu už bonus nejde');
}

console.log(`${chyb ? '✗' : '✓'} berounsko: ${ok} kontrol v pořádku, ${chyb} chyb`);
process.exit(chyb ? 1 : 0);
