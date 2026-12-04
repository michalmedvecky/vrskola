// Kontrola Tomášovy mise: data, generátory, věty, výroba úloh, metrika a souhrn pro rodiče.
// Spuštění: node nastroje/tomas-test.mjs
import { readFileSync } from 'node:fs';
import { GENERATORY, vytvor, zkontroluj, fmt, parsujCislo } from '../web/tomas/mat.js';
import { parsujVetu, vyhovuje, zkontrolujRozbor, ocekavanePero } from '../web/tomas/cj.js';
import { pripravKurz, vytvorUlohu } from '../web/tomas/kurz.js';
import * as J from '../web/tomas/jadro.js';

const nacti = (n) => JSON.parse(readFileSync(new URL(`../web/tomas/data/${n}.json`, import.meta.url), 'utf8'));
const data = { mat: nacti('mat'), cj: nacti('cj'), bonus: nacti('bonus'), vety: nacti('vety'), cermat: nacti('cermat'), finance: nacti('finance'), ukoly: nacti('ukoly'), vyzva: nacti('vyzva') };
let chyb = 0;
const chyba = (...m) => { chyb++; console.log('✘', ...m); };
const desMista = (x) => { for (let d = 0; d < 8; d++) if (Math.abs(x * 10 ** d - Math.round(x * 10 ** d)) < 1e-6) return d; return 8; };

// parsování čísel
for (const [s, v] of [['1,5', 1.5], ['12 000', 12000], ['3/4', 0.75], ['−2', -2], ['abc', NaN], ['', NaN]]) if (!Object.is(parsujCislo(s), v) && !(Number.isNaN(v) && Number.isNaN(parsujCislo(s)))) chyba('parsujCislo', s);
if (fmt(50000) !== '50 000' || fmt(2.5) !== '2,5') chyba('fmt');

// generátory
const pouzite = new Set();
for (const p of [data.mat, data.bonus]) for (const t of p.temata) for (const d of t.dovednosti) { if (d.gen) pouzite.add(d.gen); (d.geny || []).forEach((g) => pouzite.add(g)); }
for (const g of Object.keys(GENERATORY)) {
  if (!pouzite.has(g)) chyba('generátor se nikde nepoužívá', g);
  for (let i = 0; i < 400; i++) {
    const u = vytvor(g);
    if (!u.zadani || !u.kroky?.length) { chyba(g, 'chybí zadání/kroky'); break; }
    if (/undefined|NaN|Infinity/.test(u.zadani + u.kroky.join(''))) { chyba(g, 'undefined/NaN v textu', u.zadani); break; }
    const odp = u.typ === 'volba' ? u.spravne : u.typ === 'pomer' ? u.odpoved.map(String) : fmt(u.odpoved);
    if (!zkontroluj(u, odp).ok) { chyba(g, 'správná odpověď neprošla', u.zadani, u.odpoved); break; }
    if (u.typ === 'cislo' && (desMista(u.odpoved) > 3 || u.odpoved <= 0)) { chyba(g, 'ošklivý výsledek', u.zadani, u.odpoved); break; }
    if (u.typ === 'pomer' && !u.odpoved.every(Number.isInteger)) { chyba(g, 'poměr není celočíselný', u.odpoved); break; }
    if (u.typ === 'volba' && !(u.spravne >= 0 && u.spravne < u.moznosti.length)) { chyba(g, 'volba mimo'); break; }
    for (const p of u.pasti || []) if (zkontroluj({ ...u, pasti: [] }, p.h).ok) { chyba(g, 'past = správná odpověď'); break; }
  }
}
if (!pouzite.size) chyba('žádné generátory');

// pevné úlohy CERMAT
for (const u of data.cermat.ulohy) {
  const odp = u.typ === 'volba' ? u.spravne : String(u.odpoved);
  if (!zkontroluj(u, odp).ok) chyba('cermat', u.id, 'odpověď neprošla');
  for (const p of u.pasti || []) if (zkontroluj({ ...u, pasti: [] }, p.h).ok) chyba('cermat', u.id, 'past = odpověď');
  if (!u.kroky?.length) chyba('cermat', u.id, 'bez kroků');
}
for (const u of data.finance.ulohy) {
  const odp = u.typ === 'volba' ? u.spravne : String(u.odpoved);
  if (!zkontroluj(u, odp).ok) chyba('finance', u.id, 'odpověď neprošla');
  for (const p of u.pasti || []) if (zkontroluj({ ...u, pasti: [] }, p.h).ok) chyba('finance', u.id, 'past = odpověď', p.h);
  if (!data.finance.kontexty[u.kontext]) chyba('finance', u.id, 'chybí kontext');
}
if (new Set(data.cermat.ulohy.map((u) => u.id)).size !== data.cermat.ulohy.length) chyba('cermat: duplicitní id');

// věty
const ZNACKY = new Set(['po', 'pr', 'pt', 'pk', 'pn', 'pu', 'pum', 'puc', 'puz', 'pus', 'pup', 'puu']);
const vety = data.vety.vety.map(parsujVetu);
vety.forEach((v) => {
  for (const w of v.slova) {
    if (w.znacka && !ZNACKY.has(w.znacka)) chyba('neznámá značka', w.znacka, v.zapis);
    if (!w.text) chyba('prázdné slovo', v.zapis);
    if (/[[\]{}]/.test(w.text)) chyba('rozbitý zápis', v.zapis);
  }
  // Věty s druhem PU se používají i s perem PU: každé slovo kromě předložek a spojek musí mít značku a obecné [pu] tam nesmí být.
  if ([...v.znacky].some((z) => z.length === 3 && z.startsWith('pu'))) for (const w of v.slova) if (!w.znacka && !w.neutralni) chyba('věta s druhem PU má slovo bez značky', w.text, v.zapis);
  if (!v.znacky.has('pr')) chyba('věta bez přísudku', v.zapis);
  if (!v.znacky.has('po') && !v.nevyj) chyba('věta bez podmětu', v.zapis);
  if (v.znacky.has('po') && v.nevyj) chyba('podmět i nevyjádřený', v.zapis);
  // správné obarvení musí projít kontrolou
  for (const pera of [['po', 'pr', 'pt', 'pa'], ['pk', 'pn'], ['po']]) {
    const barvy = v.slova.map((w) => ocekavanePero(w, pera));
    if (!zkontrolujRozbor(v, pera, barvy, !!v.nevyj).ok) chyba('správný rozbor neprošel', v.zapis);
  }
  if (zkontrolujRozbor(v, ['po', 'pr'], v.slova.map(() => null), false).ok) chyba('prázdný rozbor prošel', v.zapis);
});
if (new Set(data.vety.vety.map((v) => (typeof v === 'string' ? v : v.v))).size !== vety.length) chyba('duplicitní věty');

// kurz a výroba úloh pro všechny dovednosti
const kurz = pripravKurz(data);
const st = J.novyStav();
for (const p of Object.values(kurz.predmety)) {
  for (const t of p.temata) {
    if (!t.lekce?.length) chyba(t.id, 'bez lekce');
    for (const k of t.lekce) {
      for (const m of (k.text.match(/\[\[(.+?)\]\]/g) || [])) { const v = parsujVetu(m.slice(2, -2)); if (!v.slova.length) chyba(t.id, 'věta v lekci', m); }
      if (k.otazka && !(k.otazka.spravne < k.otazka.moznosti.length)) chyba(t.id, 'otázka v lekci mimo rozsah');
      if (/"/.test(k.text)) chyba(t.id, 'rovné uvozovky v textu lekce', k.nadpis);
    }
    for (const o of t.otazky || []) if (!(o.spravne >= 0 && o.spravne < o.moznosti.length)) chyba(t.id, 'otázka mimo rozsah', o.text);
    for (const o of [...(t.otazky || []), ...t.lekce.map((k) => k.otazka).filter(Boolean)]) if (new Set(o.moznosti).size !== o.moznosti.length) chyba(t.id, 'stejné možnosti', o.text);
    if (t.test && !/^\d{4}-\d{2}-\d{2}$/.test(t.test)) chyba(t.id, 'špatné datum testu', t.test);
    for (const d of t.dovednosti) {
      if ((d.typ === 'rozbor' || d.typ === 'urci')) {
        const n = vety.filter((v) => vyhovuje(v, d.vety || {})).length;
        if (n < 6) chyba(t.id, d.id, `málo vět (${n})`);
      }
      if (d.typ === 'teorie' && (t.otazky || []).length < 3) chyba(t.id, d.id, 'málo otázek');
      const ned = new Set();
      for (let i = 0; i < 40; i++) {
        const u = vytvorUlohu(kurz, t, d, { st, nedavne: ned });
        ned.add(u.klic);
        if (u.typ === 'volba' && !(u.spravne >= 0 && u.spravne < u.moznosti.length)) { chyba(t.id, d.id, 'volba mimo rozsah'); break; }
        if (u.typ === 'rozbor' && !u.veta.slova.some((w) => ocekavanePero(w, u.pera)) && !(u.pera.includes('po') && u.veta.nevyj)) { chyba(t.id, d.id, 'rozbor bez cíle', u.veta.zapis); break; }
        if (u.urci && u.moznosti[u.spravne] == null) { chyba(t.id, d.id, 'urči bez správné'); break; }
      }
    }
  }
}
for (const pr of Object.values(J.PORADI)) for (const id of pr) if (!kurz.tema(id)) chyba('PORADI: neznámé téma', id);

// metrika: správné odpovědi zvedají porozumění, chyby ho snižují
const t = kurz.tema('pomer');
J.tema(st, 'pomer').lekce = { kdy: J.dnes() };
const p0 = J.porozumeni(st, t);
for (let i = 0; i < 30; i++) for (const d of t.dovednosti) J.zapisUlohu(st, { tid: 'pomer', did: d.id, vysledek: 'ok' });
const p1 = J.porozumeni(st, t);
if (!(p1 > p0 && p1 >= J.ZVLADNUTO)) chyba('porozumění neroste', p0, p1);
J.zapisUlohu(st, { tid: 'pomer', did: 'krat', vysledek: 'chyba', chyba: { zadani: 'x', odp: '1', spravne: '2' }, past: 'Pozor', zamena: [['pt', 'po']] });
if (!(J.porozumeni(st, t) < p1)) chyba('chyba nesnižuje porozumění');
if (J.skoreDovednosti({ s: 1, n: 5, last: '2026-01-01' }, '2026-01-20') >= 1) chyba('neklesá po pauze');
st.dny[J.dnes()].uloh = 12;
if (J.rada(st) < 1) chyba('řada dní');
const nove = J.zkontrolujOdznaky(st, kurz);
if (!nove.includes('brief')) chyba('odznak brief');
const s = J.souhrn(st, kurz);
const txt = J.souhrnText(s);
if (!txt.includes('Poměr a krácení') || !s.doporuceni.length || !s.pasti.length || !s.zameny.length) chyba('souhrn pro rodiče');
// úkoly a výzva
const uk = J.ukoly(st, kurz, '2026-12-02');
if (uk.length !== data.ukoly.ukoly.filter((u) => u.od <= '2026-12-02' && u.do >= '2026-12-02').length) chyba('úkoly – aktivní');
for (const u of data.ukoly.ukoly) { if (u.sada && !kurz.sady[u.sada]) chyba('úkol: neznámá sada', u.id); if (u.tema && !kurz.tema(u.tema)) chyba('úkol: neznámé téma', u.id); }
if (J.ukoly(st, kurz, '2027-02-01').length) chyba('úkoly – po termínu');
for (const u of data.ukoly.ukoly) if (u.list && !kurz.ukoly.listy?.[u.list]) chyba('úkol: neznámý pracovní list', u.id);
for (const u of data.ukoly.ukoly) for (const d of u.dovednosti || []) if (!kurz.tema(u.tema).dovednosti.some((x) => x.id === d)) chyba('úkol: neznámá dovednost', u.id, d);
// album karet
{
  for (const p of Object.values(kurz.predmety)) for (const t of p.temata) if (!data.vyzva.album.karty[t.id]) chyba('album: planeta bez karty', t.id);
  const s3 = J.novyStav();
  let a = J.stavAlba(s3, kurz);
  if (a.ziskano || a.hlavni.celkem !== kurz.predmety.mat.temata.length + kurz.predmety.cj.temata.length) chyba('album – počty');
  for (const pid of ['mat', 'cj']) for (const t of kurz.predmety[pid].temata) { J.tema(s3, t.id).lekce = { kdy: J.dnes() }; J.tema(s3, t.id).kontrola = { splneno: true }; for (let i = 0; i < 15; i++) for (const d of t.dovednosti) J.zapisUlohu(s3, { tid: t.id, did: d.id, vysledek: 'ok' }); }
  const r = J.zkontrolujKarty(s3, kurz);
  if (r.nove.length < 15 || r.album || !r.volba) chyba('album – bez volby cíle se nesplní, ale nabídne volbu', r.nove.length);
  J.zvolCil(s3, 'switch');
  if (J.zkontrolujKarty(s3, kurz).album !== (J.stavAlba(s3, kurz).cile.find((c) => c.id === 'switch').hotovoTed)) chyba('album – switch');
  if (!s3.album.splneno) { J.zvolCil(s3, 'pokemon'); if (!J.zkontrolujKarty(s3, kurz).album) chyba('album – pokémon cíl nesplněn'); }
  if (J.zkontrolujKarty(s3, kurz).nove.length) chyba('album – karty dvakrát');
  if (!J.stavAlba(s3, kurz).karty.find((k) => k.id === 'kometobijec').ziskana) chyba('album – kometobijec');
}
{
  const L = kurz.ukoly.listy.pujcky, s2 = J.novyStav();
  if (J.stavListu(s2, L).hotovo) chyba('list – prázdný je hotový');
  s2.listy.pujcky = { odpovedi: {}, upraveno: '2026-12-02' };
  L.sekce[0].polozky.slice(0, 7).forEach((q) => { s2.listy.pujcky.odpovedi[q.id] = 'odpověď'; });
  if (J.stavListu(s2, L).hotovo) chyba('list – bez pravidel je hotový');
  L.sekce[2].polozky.forEach((q) => { s2.listy.pujcky.odpovedi[q.id] = 'pravidlo'; });
  s2.listy.pujcky.odpovedi['videa-1'] = '  ';
  if (J.stavListu(s2, L).hotovo) chyba('list – prázdná odpověď se počítá');
  s2.listy.pujcky.odpovedi['videa-8'] = 'ok ano';
  if (!J.stavListu(s2, L).hotovo) chyba('list – 7 + 5 není hotovo');
  if (!J.ukoly(s2, kurz, '2026-12-03').find((u) => u.list === 'pujcky')?.hotovo) chyba('list – úkol nesplněn');
}
const vz = J.stavVyzvy(st, kurz);
if (!vz || vz.celkem !== data.mat.temata.length + data.cj.temata.length || vz.splneno) chyba('výzva – stav');
const st2 = J.novyStav();
for (const p of data.vyzva.predmety) for (const tt of kurz.predmety[p].temata) { J.tema(st2, tt.id).lekce = { kdy: J.dnes() }; for (let i = 0; i < 12; i++) for (const d of tt.dovednosti) J.zapisUlohu(st2, { tid: tt.id, did: d.id, vysledek: 'ok' }); }
if (!J.zkontrolujVyzvu(st2, kurz) || J.zkontrolujVyzvu(st2, kurz) || !st2.vyzva.splneno) chyba('výzva – splnění');
if (!J.souhrnText(J.souhrn(st2, kurz)).includes('SPLNĚNO')) chyba('výzva v souhrnu');
const vd = J.vetyDne(st, vety.length);
if (vd.idx.length !== J.VET_DENNE || new Set(vd.idx).size !== J.VET_DENNE) chyba('věty dne');

console.log(chyb ? `\n${chyb} chyb` : `OK – ${Object.keys(GENERATORY).length} generátorů, ${data.cermat.ulohy.length} úloh CERMAT, ${vety.length} vět, ${Object.values(kurz.predmety).reduce((a, p) => a + p.temata.length, 0)} témat`);
process.exit(chyb ? 1 : 0);
