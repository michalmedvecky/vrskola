// Kontrola aplikace Cesta na jeviště (příprava na talentovky): data, hudební teorie, generátory úloh,
// kontrola odpovědí, metrika připravenosti a plán, slučování postupu a serverové API synchronizace.
// Spuštění: node nastroje/muzikal-test.mjs
import { readFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import http from 'node:http';
import * as H from '../web/muzikal/hudba.js';
import * as U from '../web/muzikal/ulohy.js';
import * as J from '../web/muzikal/jadro.js';
import { zZapisu, osnova } from '../web/muzikal/osnova.js';
import { muzikal } from '../server/muzikal.mjs';
import * as UK from '../web/muzikal/ukazky.js';
import { existsSync } from 'node:fs';

const nacti = (n) => JSON.parse(readFileSync(new URL(`../web/muzikal/data/${n}.json`, import.meta.url), 'utf8'));
const k = nacti('kurz'), cil = nacti('cil');
const data = { nazvoslovi: nacti('nazvoslovi'), dejiny: nacti('dejiny') };
const pojmy = data.nazvoslovi.pojmy;
const mapa = Object.fromEntries(k.temata.map((t) => [t.id, t]));
const kurz = { ...k, tema: (id) => mapa[id] };
let chyb = 0;
const chyba = (...m) => { chyb++; console.log('✘', ...m); };
const ma = (podminka, ...m) => { if (!podminka) chyba(...m); };

// ---------- hudební teorie ----------
ma(H.midi(H.ton('c1')) === 60 && H.midi(H.ton('a1')) === 69 && H.midi(H.ton('fis1')) === 66 && H.midi(H.ton('G-1')) === 43, 'midi/ton');
ma(H.jmenoOkt(H.ton('c1')) === 'c¹' && H.jmenoOkt(H.ton('c-1')) === 'C', 'jmenoOkt', H.jmenoOkt(H.ton('c-1')));
for (const [id, pocet] of [['C-dur', 0], ['G-dur', 1], ['H-dur', 5], ['Fis-dur', 6], ['F-dur', -1], ['Es-dur', -3], ['Ces-dur', -7], ['a-moll', 0], ['fis-moll', 3], ['es-moll', -6]]) {
  const p = H.predznamenani(id), n = p.znak === '♭' ? -p.pocet : p.pocet;
  if (n !== pocet) chyba('předznamenání', id, JSON.stringify(p));
}
// stupnice: dur = 2 2 1 2 2 2 1 půltónů, harmonická moll má zvětšenou sekundu
const kroky = (s) => s.slice(1).map((t, i) => H.midi(t) - H.midi(s[i]));
for (const id of H.DUR) ma(kroky(H.stupnice(id, 'dur')).join() === '2,2,1,2,2,2,1', 'durová stupnice', id);
for (const id of H.MOLL) {
  ma(kroky(H.stupnice(id, 'aiolska')).join() === '2,1,2,2,1,2,2', 'aiolská', id);
  ma(kroky(H.stupnice(id, 'harmonicka')).join() === '2,1,2,2,1,3,1', 'harmonická', id);
  ma(kroky(H.stupnice(id, 'melodicka')).join() === '2,1,2,2,2,2,1', 'melodická', id);
}
ma(H.paralelni('C-dur') === 'a-moll' && H.paralelni('es-moll') === 'Ges-dur', 'paralelní', H.paralelni('es-moll'));
// intervaly a akordy
for (const [id, [st, pul]] of Object.entries(H.INTERVALY)) {
  const t = H.oInterval(H.ton('d1'), id, true);
  ma(H.midi(t) - H.midi(H.ton('d1')) === pul && H.krok(t) - H.krok(H.ton('d1')) === st, 'interval', id);
  ma(H.urciInterval(H.ton('d1'), t) === id, 'určení intervalu', id, H.urciInterval(H.ton('d1'), t));
}
const pul = (a) => a.slice(1).map((t) => H.midi(t) - H.midi(a[0])).join();
ma(pul(H.akord(H.ton('c1'), 'dur')) === '4,7' && pul(H.akord(H.ton('c1'), 'moll')) === '3,7' && pul(H.akord(H.ton('c1'), 'zv')) === '4,8' && pul(H.akord(H.ton('c1'), 'zm')) === '3,6', 'kvintakordy');
ma(pul(H.akord(H.ton('g1'), 'D7')) === '4,7,10', 'D7');
ma(pul(H.akord(H.ton('e1'), 'dur6')) === '3,8' && pul(H.akord(H.ton('g1'), 'dur64')) === '5,9', 'obraty');
for (const id of Object.keys(H.AKORDY)) ma(H.urciAkord(H.akord(H.ton('f1'), id)) === id, 'určení akordu', id);

// ---------- notový zápis ----------
const prvky = zZapisu('c1/4 fis1/2. [c1 e1 g1]/4 r/8 | G-1/1 ||');
ma(prvky.length === 7 && prvky[1].n[0].a === 1 && prvky[2].n.length === 3 && prvky[3].p && prvky[4].carka, 'zZapisu', JSON.stringify(prvky).slice(0, 200));
const o = osnova({ klic: 'g', predz: -3, takt: '3/4', prvky: zZapisu('es1/4 g1 b1 | es2/2.') });
ma(o.svg.startsWith('<svg') && o.sloupce.length >= 4, 'osnova');

// ---------- data kurzu ----------
const oddily = new Set(k.oddily.map((x) => x.id));
ma(k.temata.length === 17, 'čekám 17 témat', k.temata.length);
const ids = new Set();
for (const t of k.temata) {
  if (ids.has(t.id)) chyba('duplicitní téma', t.id); ids.add(t.id);
  ma(oddily.has(t.oddil), 'neznámý oddíl', t.id);
  ma(t.lekce?.length >= 2, 'téma bez lekce', t.id);
  ma(t.pozadavek, 'téma bez požadavku zkoušky', t.id);
  ma(cil.plakaty[t.id], 'chybí plakát', t.id);
  for (const l of t.lekce || []) {
    ma(l.nadpis && l.text, 'karta lekce bez textu', t.id);
    if (l.noty) try { osnova({ ...l.noty, prvky: zZapisu(l.noty.zapis) }); } catch (e) { chyba('noty v lekci', t.id, l.nadpis, e.message); }
    if (l.zvuk) try { zZapisu(l.zvuk.zapis); } catch (e) { chyba('zvuk v lekci', t.id, e.message); }
  }
  for (const d of t.dovednosti) if (d.typ !== 'teorie') for (const g of d.gen ? [d.gen] : d.geny) ma(U.GENERATORY[g], 'neznámý generátor', t.id, g);
}
const povinni = ['Smetana', 'Dvořák', 'Janáček', 'Bach', 'Mozart', 'Beethoven', 'Verdi', 'Gershwin', 'Bernstein', 'Webber', 'Svoboda'];
for (const p of povinni) ma(data.dejiny.skladatele.some((s) => s.jmeno.includes(p)), 'chybí skladatel ze zadání', p);
ma(pojmy.length >= 50, 'málo italských pojmů');
for (const x of pojmy) ma(x.t && x.v && x.druh, 'pojem bez dat', JSON.stringify(x));

// ---------- generátory a kontrola odpovědí ----------
let uloh = 0;
for (const t of k.temata) for (const dov of t.dovednosti) {
  let chybDov = 0;
  for (let i = 0; i < 150 && chybDov < 2; i++) {
    try {
      const u = U.vytvorUlohu(t, dov, data); uloh++;
      if (!u.zadani || !u.klic) throw new Error('bez zadání/klíče');
      if (/undefined|NaN|null/.test(u.zadani + (u.moznosti || []).join(''))) throw new Error('undefined v textu: ' + u.zadani);
      if (u.typ === 'volba') {
        if (u.moznosti.length < 2 || !(u.spravne >= 0 && u.spravne < u.moznosti.length)) throw new Error('špatné možnosti');
        if (new Set(u.moznosti).size !== u.moznosti.length) throw new Error('duplicitní možnosti: ' + u.moznosti.join(' | '));
      }
      if (u.typ === 'zapis' && !U.zkontrolujZapis(u, u.ocekavane).ok) throw new Error('zápis neprošel sám se sebou');
      if (u.typ === 'carky' && !U.zkontrolujCarky(u, new Set(u.ocekavane)).ok) throw new Error('čárky');
      if (u.typ === 'diktat') {
        if (!U.zkontrolujDiktat(u, u.melodie.map((x) => H.midi(x.ton))).ok) throw new Error('diktát neprošel sám se sebou');
        const spatne = u.melodie.map((x) => H.midi(x.ton)); spatne[1] += 1;
        if (U.zkontrolujDiktat(u, spatne).ok) throw new Error('diktát prošel se špatným tónem');
      }
      if (u.typ === 'tap') {
        let tt = 0; const c = [];
        for (const x of u.delky) { if (x > 0) c.push(tt * 60000 / u.tempo * 1.1 + (Math.random() - 0.5) * 60); tt += Math.abs(x); }
        if (!U.zkontrolujTap(u, c).ok) throw new Error('tap: přesné tleskání neprošlo');
        if (c.length >= 5) { const c2 = [...c]; c2[2] += 60000 / u.tempo * 0.5; if (U.zkontrolujTap(u, c2).ok) throw new Error('tap: posunutý úder prošel'); }
      }
      if (u.typ === 'zpev' && !(u.cil >= 40 && u.cil <= 90)) throw new Error('zpěv mimo rozsah');
    } catch (e) { chybDov++; chyba(t.id, dov.id, e.message.slice(0, 200)); }
  }
}
ma(Math.abs(U.odchylkaZpevu(69, 440)) === 0 && Math.abs(U.odchylkaZpevu(69, 220)) === 0 && U.odchylkaZpevu(69, 466.16) === 100, 'odchylka zpěvu');

// ---------- metrika, plán, slučování ----------
const st = J.novyStav();
st.zalozeno = '2026-12-08';
ma(J.pripravenost(st, kurz, '2026-12-08') === 0, 'nový stav není 0 %');
const t0 = k.temata[0];
for (let i = 0; i < 30; i++) for (const d of t0.dovednosti) J.zapisUlohu(st, { tid: t0.id, did: d.id, vysledek: 'ok' });
J.tema(st, t0.id).lekce = true;
const p = J.porozumeni(st, t0);
ma(p >= 95, 'po 30 správných má být porozumění ≥ 95', p);
const pl = J.plan(st, kurz, cil, '2026-12-08');
ma(pl.doZkousky === 29 && pl.cilDen === '2027-01-03' && pl.ted > 0 && pl.stav === 'pred', 'plán', JSON.stringify({ d: pl.doZkousky, c: pl.cilDen, s: pl.stav }));
ma(J.plan(st, kurz, cil, '2027-01-03').idealni('2027-01-03') === 85, 'ideální plán končí na 85 %');
const a = J.novyStav(), b = J.novyStav();
a.xp = 100; b.xp = 40; J.zapisUlohu(b, { tid: 'noty', did: t0.dovednosti[0].id, vysledek: 'ok' });
b.plakaty.noty = '2026-12-10';
const s = J.sluc(a, b);
ma(s.xp === 100 && s.plakaty.noty && s.temata.noty?.dov[t0.dovednosti[0].id], 'sluc', JSON.stringify(s).slice(0, 200));
{ const z1 = J.novyStav(), z2 = J.novyStav(); z1.zakulisi = { ulozene: { a: { id: 'a' } }, stories: { smetana: '2026-12-01' } }; z2.zakulisi = { ulozene: { b: { id: 'b' } }, stories: { smetana: '2026-12-08' } };
  const zz = J.sluc(z1, z2).zakulisi; ma(zz.ulozene.a && zz.ulozene.b && zz.stories.smetana === '2026-12-08', 'sluc zákulisí'); }
ma(JSON.stringify(J.sluc(s, s)) === JSON.stringify(J.sluc(s, s)), 'sluc deterministický');
// řada dní = melodie se záchrannou pomlkou
{
  const r = J.novyStav(), akt = { cas: 0, uloh: 12, spravne: 0, rozcvicka: 0 };
  const dny = ['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-05', '2026-12-06', '2026-12-07'];
  dny.forEach((d) => { r.dny[d] = { ...akt }; });
  let m = J.radaMelodie(r, '2026-12-08');
  ma(m.delka === 7 && m.noty === 6 && m.dny[3].typ === 'pomlka' && !m.dnesOK && m.chybiUloh === 12 && !m.zachranaVolna, 'řada s pomlkou', JSON.stringify(m));
  r.dny['2026-12-08'] = { ...akt, uloh: 3, rozcvicka: 1 };
  m = J.radaMelodie(r, '2026-12-08');
  ma(m.delka === 8 && m.dnesOK, 'dnešek po rozcvičce', JSON.stringify(m));
  r.dny['2026-11-29'] = { ...akt }; // 30. 11. chybí a pomlka už byla do týdne → řada začíná 1. 12.
  ma(J.radaMelodie(r, '2026-12-08').dny[0].den === '2026-12-01', 'druhá pomlka do týdne se nesmí');
  delete r.dny['2026-12-07']; delete r.dny['2026-12-08'];
  ma(J.radaMelodie(r, '2026-12-08').delka === 0, 'dva vynechané dny řadu přeruší');
  ma(zZapisu(cil.melodieRady.zapis).filter((p) => p.n).length === 36, 'melodie má 36 not');
}
const sh = J.souhrn(st, kurz, cil);
ma(J.souhrnText(sh).includes('Tomáš'), 'souhrn pro rodiče');

// ---------- hudební ukázky a portréty (Zákulisí) ----------
const uk = nacti('ukazky').ukazky, sklIds = new Set(data.dejiny.skladatele.map((x) => x.id));
ma(uk.length >= 10, 'málo ukázek');
ma(new Set(uk.map((x) => x.id)).size === uk.length, 'duplicitní id ukázky');
for (const u of uk) {
  ma(sklIds.has(u.skladatel), 'ukázka bez skladatele', u.id);
  ma(UK.akord('Fis').koren === 6 && UK.akord('B').koren === 10 && UK.akord('Es').koren === 3 && UK.akord('Hm').tony[1] === 3, 'akordy');
  const r = UK.rozpis(u), takty = u.zapis.split('|').length - (u.pred ? 1 : 0), akordy = u.doprovod.akordy.split(/\s+/).length;
  ma(Math.abs(r.delka - ((u.pred || 0) + takty * u.takt)) < 1e-6, 'ukázka nesedí do taktů', u.id, r.delka);
  ma(akordy === takty, 'počet akordů ≠ taktů', u.id);
  ma(r.noty.every((x) => x.m >= 24 && x.m <= 100 && x.d > 0), 'tón mimo rozsah', u.id);
  const sek = r.delka * 60 / u.tempo; ma(sek > 4 && sek < 25, 'délka ukázky', u.id, sek);
  ma(u.fakt && u.dilo, 'ukázka bez textu', u.id);
  if (u.nahravka) { ma(existsSync(new URL('../web/muzikal/' + u.nahravka, import.meta.url)), 'chybí nahrávka', u.nahravka); ma(readFileSync(new URL('../kustomization.yaml', import.meta.url), 'utf8').includes('web/muzikal/' + u.nahravka), 'nahrávka není v kustomization', u.nahravka); }
}
const portrety = JSON.parse(readFileSync(new URL('../web/muzikal/portrety/seznam.json', import.meta.url), 'utf8')).portrety;
for (const [id, p] of Object.entries(portrety)) {
  ma(sklIds.has(id), 'portrét neznámého skladatele', id);
  ma(existsSync(new URL('../web/muzikal/portrety/' + p.soubor, import.meta.url)), 'chybí soubor portrétu', p.soubor);
  ma(p.autor && p.zdroj && p.licence, 'portrét bez autora/zdroje', id);
}
const kust = readFileSync(new URL('../kustomization.yaml', import.meta.url), 'utf8');
for (const p of Object.values(portrety)) ma(kust.includes('web/muzikal/portrety/' + p.soubor), 'portrét není v kustomization', p.soubor);
const fotky = JSON.parse(readFileSync(new URL('../web/muzikal/fotky/seznam.json', import.meta.url), 'utf8')).fotky;
for (const [id, f] of Object.entries(fotky)) {
  ma(existsSync(new URL('../web/muzikal/fotky/' + f.soubor, import.meta.url)), 'chybí fotka', f.soubor);
  ma(f.autor && f.zdroj && f.licence && f.hesla, 'fotka bez autora/zdroje/hesel', id);
  ma(kust.includes('web/muzikal/fotky/' + f.soubor), 'fotka není v kustomization', f.soubor);
}
// MuzikálTV: každé video má platné YouTube id, téma, dovednost, výklad a 3 otázky se 4 možnostmi
const tvd = JSON.parse(readFileSync(new URL('../web/muzikal/data/tv.json', import.meta.url), 'utf8')).videa;
const tvIds = new Set(), ytIds = new Set();
for (const v of tvd) {
  ma(!tvIds.has(v.id), 'duplicitní video', v.id); tvIds.add(v.id);
  ma(/^[\w-]{11}$/.test(v.yt) && !ytIds.has(v.yt), 'špatné nebo duplicitní YouTube id', v.id); ytIds.add(v.yt);
  const t = k.temata.find((x) => x.id === v.tid);
  ma(t && t.oddil === 'svet' && t.dovednosti.some((d) => d.id === v.did), 'video bez platného tématu/dovednosti', v.id);
  ma(v.nazev && v.kanal && v.uvod && v.vsimni?.length >= 2 && v.zapamatuj?.length >= 2, 'video bez výkladu', v.id);
  ma(v.otazky?.length === 3 && v.otazky.every((o) => o.moznosti.length === 4 && new Set(o.moznosti).size === 4 && o.spravne === 0 && o.vysvetleni), 'video bez 3 otázek', v.id);
}
for (const tid of ['muzikaly', 'sceny', 'herci']) ma(tvd.filter((v) => v.tid === tid).length >= 5, 'málo videí k tématu', tid);
// Podcast: části existují, jsou v kustomization, délky sedí, Kahoot má 4 různé možnosti
const pod = JSON.parse(readFileSync(new URL('../web/muzikal/podcast/seznam.json', import.meta.url), 'utf8')).epizody;
ma(kust.includes('web/muzikal/podcast/seznam.json'), 'seznam podcastů není v kustomization');
for (const e of pod) {
  ma(e.casti.length && e.casti.length === e.delky?.length, 'podcast bez délek', e.id);
  for (const f of e.casti) { ma(existsSync(new URL('../web/muzikal/podcast/' + f, import.meta.url)), 'chybí část podcastu', f); ma(kust.includes('web/muzikal/podcast/' + f), 'část podcastu není v kustomization', f); }
  ma(e.kahoot?.length >= 8 && e.kahoot.every((o) => o.moznosti.length === 4 && new Set(o.moznosti).size === 4 && o.spravne === 0), 'podcast bez Kahootu', e.id);
}
for (const f of ['web/muzikal/tv.js', 'web/muzikal/podcast.js', 'web/muzikal/sw.js', 'web/muzikal/video.js', 'web/muzikal/podcast/videa.json', 'web/muzikal/data/tv.json']) ma(kust.includes(f), 'chybí v kustomization', f);
// „videa“ k podcastům: scény ve správném pořadí, časy repliky rostou, každá scéna má známý typ
const videa = JSON.parse(readFileSync(new URL('../web/muzikal/podcast/videa.json', import.meta.url), 'utf8'));
const TYPY = ['titulek', 'fakt', 'seznam', 'osa', 'noty', 'klavir', 'schody', 'kruh', 'hlasy', 'lidi', 'porovnani', 'kviz'];
for (const [id, v] of Object.entries(videa)) {
  const e = pod.find((x) => x.id === id);
  ma(e, 'video k neexistující epizodě', id); if (!e) continue;
  ma(Math.abs(v.delka - e.delky.reduce((a, b) => a + b, 0)) < 2, 'délka videa nesedí na zvuk', id);
  ma(v.repliky.every((r, i) => i === 0 || r[2] >= v.repliky[i - 1][2]), 'časy replik neklesají', id);
  ma(v.sceny.length >= 10 && v.sceny.every((s, i) => TYPY.includes(s.typ) && s.r < v.repliky.length && (i === 0 || s.r > v.sceny[i - 1].r)), 'scény videa', id);
}
ma(Object.keys(videa).length >= 10, 'videa k 10 dílům');
for (const t of k.temata.filter((x) => x.oddil === 'svet')) for (const d of t.dovednosti) ma(t.otazky.filter((o) => o.stitek === d.stitek).length >= 6, 'málo otázek k dovednosti', t.id + '/' + d.id);

// ---------- server API ----------
const dir = mkdtempSync(join(tmpdir(), 'muzikal-'));
const api = muzikal({ dataDir: dir, send: (res, kod, obj) => { res.writeHead(kod, { 'content-type': 'application/json' }); res.end(JSON.stringify(obj)); } });
const srv = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  try { if (!(await api.obsluz(req, res, url, url.pathname))) { res.writeHead(404); res.end(); } } catch (e) { res.writeHead(500); res.end(e.message); }
});
await new Promise((ok) => srv.listen(0, ok));
const base = `http://127.0.0.1:${srv.address().port}/api/muzikal`;
const f = async (m, cesta, telo) => { const r = await fetch(base + cesta, { method: m, headers: { 'content-type': 'application/json' }, body: telo ? JSON.stringify(telo) : undefined }); return { status: r.status, data: await r.json().catch(() => null) }; };
const n = await f('POST', '/novy', { stav: st });
ma(n.status === 200 && /^[A-Z2-8]{8}$/.test(n.data.kod) && n.data.verze === 1, 'novy', JSON.stringify(n));
const g = await f('GET', '/stav?kod=' + n.data.kod);
ma(g.status === 200 && g.data.stav.xp === st.xp, 'stav GET');
const put = await f('PUT', '/stav', { kod: n.data.kod, verze: 1, stav: { ...st, xp: 999 } });
ma(put.status === 200 && put.data.verze === 2, 'PUT', JSON.stringify(put));
const konflikt = await f('PUT', '/stav', { kod: n.data.kod, verze: 1, stav: st });
ma(konflikt.status === 409 && konflikt.data.stav.xp === 999, 'PUT se starou verzí → 409');
ma((await f('GET', '/stav?kod=AAAAAAAA')).status === 404, 'neznámý kód → 404');
ma((await f('GET', '/stav?kod=../../x')).status === 404, 'špatný kód → 404');
ma((await f('PUT', '/stav', { kod: n.data.kod, verze: 2, stav: { verze: 7 } })).status === 400, 'neplatný stav → 400');
srv.close(); rmSync(dir, { recursive: true, force: true });

// generálka a zkušební test: každá dvojice [téma, dovednost] v hra.js musí existovat
const hraJs = readFileSync(new URL('../web/muzikal/hra.js', import.meta.url), 'utf8');
for (const blok of [/const GENERALKA = \{[\s\S]*?\n\};/, /const ZKUSEBNI = \[[\s\S]*?\n\];/]) {
  const txt = hraJs.match(blok)?.[0] || ''; ma(txt, 'nenalezen plán testu', blok);
  for (const [, tid, did] of txt.matchAll(/\['(\w+)', '([\w-]+)'\]/g)) ma(mapa[tid]?.dovednosti.some((d) => d.id === did), 'neznámá úloha v testu', tid, did);
}

console.log(chyb ? `\n${chyb} chyb` : `✔ vše v pořádku (${uloh} úloh, ${k.temata.length} témat)`);
process.exit(chyb ? 1 : 0);
