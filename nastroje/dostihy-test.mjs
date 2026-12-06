#!/usr/bin/env node
// Kontrola hry Dukáty a dostihy: úlohy (všechny operace a obtížnosti), data obchodu, dostihů a mapy, rychlá simulace závodu.
//   node nastroje/dostihy-test.mjs        (-v vypíše ukázky úloh)
import { readFileSync } from 'node:fs';
import { vytvorUlohu, zkontrolujData, OPERACE, prenosy, krokyDeleni } from '../web/dostihy/ulohy.js';
import { Zavod, souperiLigy, parametry } from '../web/dostihy/dostihy.js';
import { stupne, dalsiVec, VYCHOZI_KUN } from '../web/dostihy/kun.js';

const cti = (s) => JSON.parse(readFileSync(new URL(`../web/dostihy/data/${s}`, import.meta.url)));
const ukoly = cti('ukoly.json'), obchod = cti('obchod.json'), dostihy = cti('dostihy.json');
const v = process.argv.includes('-v');
let chyb = 0;
const chyba = (t) => { chyb++; console.log('✗', t); };
const cifer = (n) => String(n).length;

for (const c of zkontrolujData(ukoly)) chyba(`ukoly.json: ${c}`);

// úlohy: rozsahy cifer, správné výsledky, nejvýš 9 cifer
for (const op of OPERACE) {
  for (let o = 1; o <= 5; o++) {
    const def = ukoly.operace[op].urovne[o - 1];
    const ukazky = [];
    for (let i = 0; i < 400; i++) {
      const u = vytvorUlohu(ukoly, op, o);
      if (op === ':') {
        if (u.podil * u.delitel + u.zbytek !== u.delenec) chyba(`${u.popis}: špatný podíl`);
        if (u.zbytek >= u.delitel) chyba(`${u.popis}: zbytek ≥ dělitel`);
        if (!def.zbytek && u.zbytek) chyba(`${u.popis}: má být beze zbytku`);
        if (cifer(u.delenec) < def.delenec[0] || cifer(u.delenec) > def.delenec[1]) chyba(`${u.popis}: dělenec má ${cifer(u.delenec)} cifer`);
        if (cifer(u.delitel) < def.delitel[0] || cifer(u.delitel) > def.delitel[1]) chyba(`${u.popis}: dělitel má ${cifer(u.delitel)} cifer`);
        // kroky dávají dohromady podíl i zbytek
        const k = krokyDeleni(u.delenec, u.delitel);
        if (Number(k.map((x) => x.cislice).join('')) !== u.podil || k[k.length - 1].zbytek !== u.zbytek) chyba(`${u.popis}: kroky nesedí`);
        if (k.some((x) => x.cislice > 9 || x.zbytek >= u.delitel)) chyba(`${u.popis}: krok s cifrou > 9`);
      } else {
        const ocek = op === '+' ? u.a + u.b : op === '-' ? u.a - u.b : u.a * u.b;
        if (u.vysledek !== ocek) chyba(`${u.popis}: špatný výsledek`);
        if (cifer(u.vysledek) > 9) chyba(`${u.popis}: výsledek má víc než 9 cifer`);
        if (op === '-' && u.vysledek <= 0) chyba(`${u.popis}: záporný nebo nulový rozdíl`);
        if (cifer(u.a) < def.a[0] || cifer(u.a) > def.a[1]) chyba(`${u.popis}: a má ${cifer(u.a)} cifer (čekám ${def.a})`);
        if (op !== '×' && (cifer(u.b) < def.b[0] || cifer(u.b) > def.b[1])) chyba(`${u.popis}: b má ${cifer(u.b)} cifer`);
        // přenosy: číslice výsledku = (číslice a ± číslice b ± přenos) mod 10
        if (op !== '×' || u.b < 10) {
          const p = prenosy(op, u.a, u.b);
          for (let k = 0; k < cifer(u.vysledek); k++) {
            const da = Math.floor(u.a / 10 ** k) % 10, db = Math.floor(u.b / 10 ** k) % 10, dv = Math.floor(u.vysledek / 10 ** k) % 10;
            const ok = op === '+' ? (da + db + p[k]) % 10 === dv : op === '-' ? ((da - db - p[k]) % 10 + 10) % 10 === dv : k < cifer(u.a) ? (da * u.b + p[k]) % 10 === dv : p[k] % 10 === dv;
            if (!ok) { chyba(`${u.popis}: přenos ve sloupci ${k}`); break; }
          }
        }
      }
      if (i < 3) ukazky.push(u.popis);
    }
    if (v) console.log(`${op} obtížnost ${o}: ${ukazky.join('   ')}`);
  }
}

// obchod: unikátní id, rostoucí ceny, závislost na zdraví
const ids = new Set();
for (const vl of obchod.vlastnosti) {
  const bezne = vl.veci.filter((x) => !x.talent), hvezdne = vl.veci.filter((x) => x.talent);
  if (bezne.length !== 8) chyba(`obchod ${vl.id}: má mít 8 běžných věcí (MAX_STUPEN)`);
  if (hvezdne.length && (hvezdne.length !== 2 || vl.veci.indexOf(hvezdne[0]) !== 8 || hvezdne[0].talent !== 1 || hvezdne[1].talent !== 2)) chyba(`obchod ${vl.id}: hvězdné věci mají být 9. (talent 1) a 10. (talent 2)`);
  vl.veci.forEach((x, i) => { if (ids.has(x.id)) chyba(`obchod: duplicitní id ${x.id}`); ids.add(x.id); if (i && x.cena < vl.veci[i - 1].cena) chyba(`obchod ${x.id}: cena neroste`); });
}
const kun = { ...VYCHOZI_KUN, koupeno: [] };
const sila = obchod.vlastnosti.find((x) => x.id === 'rychlost');
kun.koupeno.push('oves', 'mrkve');
if (!dalsiVec(kun, obchod, sila).chybiZdravi) chyba('obchod: 3. věc síly má chtít zdraví');
kun.koupeno.push('veterinar');
if (dalsiVec(kun, obchod, sila).chybiZdravi) chyba('obchod: se zdravím 1 má jít koupit 3. věc síly');
if (stupne(kun, obchod).rychlost !== 2) chyba('obchod: stupně se špatně počítají');
// hvězdné stupně jen s talentem
{
  const k = { ...VYCHOZI_KUN, koupeno: obchod.vlastnosti.flatMap((x) => x.veci.filter((y) => !y.talent).map((y) => y.id)), talent: {} };
  if (!dalsiVec(k, obchod, sila).hotovo) chyba('obchod: bez talentu nemá jít koupit 9. stupeň');
  k.talent = { rychlost: 1 };
  const d = dalsiVec(k, obchod, sila);
  if (!d.vec || d.vec.talent !== 1) chyba('obchod: s talentem 1 má jít koupit 9. stupeň síly');
  k.koupeno.push(d.vec.id);
  if (!dalsiVec(k, obchod, sila).hotovo) chyba('obchod: s talentem 1 nemá jít koupit 10. stupeň');
  if (stupne(k, obchod).rychlost !== 9) chyba('obchod: 9. stupeň se nepočítá');
}
const celkem = obchod.vlastnosti.reduce((s, x) => s + x.veci.filter((y) => !y.talent).reduce((a, b) => a + b.cena, 0), 0);
const hvezd = obchod.vlastnosti.reduce((s, x) => s + x.veci.filter((y) => y.talent).reduce((a, b) => a + b.cena, 0), 0);
console.log(`Obchod: ${ids.size} věcí, běžné dohromady za ${celkem} dukátů, hvězdné (talent) za ${hvezd}.`);

// chov: talent se dědí podle pravidel, hříbě je platný kůň
{
  const { narodHribe, partneriDne, moznyTalent, zakladTalentu, ZAVODNI } = await import('../web/dostihy/chov.js');
  const chov = JSON.parse(readFileSync(new URL('../web/dostihy/data/chov.json', import.meta.url)));
  const ids2 = new Set();
  for (const p of chov.partneri) {
    if (ids2.has(p.id)) chyba(`chov: duplicitní id ${p.id}`); ids2.add(p.id);
    for (const id of Object.keys(p.talent)) if (!ZAVODNI.includes(id) || p.talent[id] > 2) chyba(`chov ${p.id}: špatný talent ${id}`);
  }
  for (const pohlavi of ['klisna', 'hrebec']) for (let den = 0; den < 30; den++) {
    const dnes = partneriDne(chov, { pohlavi }, den);
    if (dnes.length !== chov.naDen || dnes.some((p) => p.pohlavi === pohlavi)) chyba(`chov: den ${den} špatní partneři`);
    if (!dnes.some((p) => p.cena <= 25)) chyba(`chov: den ${den} chybí levný partner`);
  }
  const herka = { ...VYCHOZI_KUN, koupeno: [] };
  const max = { rychlost: 8, kondice: 8, skok: 8, krasa: 8 };
  const top = chov.partneri.find((p) => p.id === 'zlatohrivak');
  if (zakladTalentu(herka, top, 'rychlost', max) !== 1) chyba('chov: Herka na maximu + nejlepší partner má dát talent 1');
  if (zakladTalentu({ talent: { rychlost: 1 } }, top, 'rychlost', max) !== 2) chyba('chov: 2. generace má dát talent 2');
  if (Math.abs(moznyTalent(herka, top, 'skok', max).reduce((a, b) => a + b, 0) - 1) > 1e-9) chyba('chov: pravděpodobnosti talentu nedávají 1');
  let vzacnych = 0, talentu = 0;
  for (let i = 0; i < 3000; i++) {
    const h = narodHribe(herka, top, max, obchod);
    if (!h.hribe || h.koupeno.length !== 7 || !h.id) { chyba('chov: hříbě je neplatné'); break; }
    if (h.vzacna) vzacnych++;
    talentu += h.talent.rychlost;
  }
  if (vzacnych < 800 || vzacnych > 1300) chyba(`chov: od zlatého partnera má být vzácná barva asi ve třetině případů (${vzacnych}/3000)`);
  if (v) console.log(`Chov: Herka na maximu × Zlatohřivák → vzácná barva ${Math.round(vzacnych / 30)} %, průměrný talent síly ${(talentu / 3000).toFixed(2)}`);
}

// šampionát: body, tabulka, konec sezóny
{
  const { novaSezona, ligaKola, zapisKolo, tabulka, konecSezony } = await import('../web/dostihy/sampionat.js');
  const sp = JSON.parse(readFileSync(new URL('../web/dostihy/data/dostihy.json', import.meta.url))).sampionat;
  const s = novaSezona(1);
  for (let i = 0; i < sp.kola.length; i++) {
    const liga = ligaKola(sp, s);
    if (liga.pripraveni.length !== sp.souperi.length || liga.gumicka !== false) chyba('šampionát: špatná liga kola');
    const z = new Zavod({ ...liga, souperi: liga.pripraveni }, { jmeno: 'ty', rychlost: 8, kondice: 8, skok: 8 });
    for (let t = 0; t < 300 && !z.konec; t += 1 / 30) z.krok(1 / 30, { sprint: true, skok: Math.random() < 0.05 });
    if (!z.konec) chyba('šampionát: dostih neskončil');
    zapisKolo(sp, s, z.poradi.map((k) => ({ jmeno: k.jmeno, hrac: k.hrac })));
  }
  const t = tabulka(sp, s);
  const soucet = t.reduce((a, x) => a + x.body, 0), cekano = sp.body.reduce((a, b) => a + b, 0) * sp.kola.length;
  if (soucet !== cekano) chyba(`šampionát: součet bodů ${soucet} ≠ ${cekano}`);
  if (!konecSezony(sp, s)) chyba('šampionát: po 4 kolech má být konec sezóny');
}

// mapa: všechny vesnice jsou dosažitelné z Kounic
const mapa = cti('mapa-posazavi.json');
const sous = new Map(mapa.mesta.map((m) => [m.id, []]));
for (const [a, b] of mapa.cesty) { if (!sous.has(a) || !sous.has(b)) chyba(`mapa: cesta ${a}–${b} vede neznámo kam`); else { sous.get(a).push(b); sous.get(b).push(a); } }
const videno = new Set([mapa.start]), fronta = [mapa.start];
while (fronta.length) for (const x of sous.get(fronta.shift())) if (!videno.has(x)) { videno.add(x); fronta.push(x); }
for (const m of mapa.mesta) if (!videno.has(m.id)) chyba(`mapa: ${m.nazev} není spojená s Kounicemi`);
console.log(`Mapa: ${mapa.mesta.length - 1} vesnic s truhlou.`);

// dostihy: závod doběhne, pořadí obsahuje všechny
for (const liga of dostihy.ligy) {
  for (let i = 0; i < 30; i++) {
    const z = new Zavod({ ...liga, souperi: souperiLigy(liga) }, { jmeno: 'test', rychlost: 3, kondice: 3, skok: 3 });
    for (let t = 0; t < 300 && !z.konec; t += 1 / 30) z.krok(1 / 30, { sprint: true, skok: Math.random() < 0.05 });
    if (!z.konec || z.poradi.length !== liga.souperi.length + 1) { chyba(`${liga.nazev}: závod nedoběhl`); break; }
  }
}
if (parametry({ rychlost: 8, kondice: 8, skok: 8 }).okno <= parametry({}).okno) chyba('lepší kůň musí mít delší okno pro skok');

// společný dostih: počítačoví soupeři musí běžet na obou tabletech stejně, i když každá holčička jede jinak
{
  const { KROK } = await import('../web/dostihy/dostihy.js');
  const liga = { ...dostihy.ligy[0], souperi: souperiLigy(dostihy.ligy[0]), gumicka: false };
  const A = { jmeno: 'A', rychlost: 8, kondice: 8, skok: 8 }, B = { jmeno: 'B', rychlost: 3, kondice: 4, skok: 2 };
  const za = new Zavod(liga, A, { seed: 7, kamaradky: [{ ...B, kanon: 1 }], kanon: 0 });
  const zb = new Zavod(liga, B, { seed: 7, kamaradky: [{ ...A, kanon: 0 }], kanon: 1 });
  for (let i = 0; i < 60 * 200 && !(za.konec && zb.konec); i++) {
    za.krok(KROK, { sprint: i % 300 < 120, skok: i % 41 === 0 }); zb.krok(KROK, { sprint: i % 200 < 60, skok: i % 29 === 0 });
    if (i % 8 === 0) { zb.pridejVzorek(zb.kone[1], za.vzorek()); za.pridejVzorek(za.kone[1], zb.vzorek()); }
  }
  const cile = (z) => z.kone.filter((k) => !k.hrac && !k.vzdaleny).map((k) => k.cil).join();
  if (!za.konec || !zb.konec) chyba('společný dostih nedoběhl');
  else if (cile(za) !== cile(zb)) chyba('společný dostih: soupeři na tabletech běží různě');
  else if (za.poradi.map((k) => k.jmeno).join() !== zb.poradi.map((k) => k.jmeno).join()) chyba('společný dostih: pořadí se na tabletech liší');
  else if (v) console.log(`  společný dostih: ${za.poradi.map((k) => k.jmeno).join(', ')}`);
}

// statek: data a efekty budov
{
  const { novyStatek, boxuNavic, odpocinekMene, rustHribat, hodnotaStatku } = await import('../web/dostihy/statek.js');
  const st = JSON.parse(readFileSync(new URL('../web/dostihy/data/statek.json', import.meta.url)));
  const ids = [...st.zvirata, ...st.ozdoby].map((x) => x.id);
  if (new Set(ids).size !== ids.length) chyba('statek: opakuje se id zvířátka nebo ozdoby');
  for (const b of st.budovy) if (b.urovne[0].cena !== 0) chyba(`statek: ${b.nazev} musí mít první úroveň zdarma`);
  const plny = { budovy: Object.fromEntries(st.budovy.map((b) => [b.id, b.urovne.length - 1])), zvirata: st.zvirata.map((z) => z.id), ozdoby: st.ozdoby.map((o) => o.id) };
  if (boxuNavic(plny) !== 3 || odpocinekMene(plny) !== 1 || rustHribat(plny, 10) !== 7) chyba('statek: efekty budov nesedí');
  if (hodnotaStatku(novyStatek(), st) !== 0) chyba('statek: prázdný statek má mít hodnotu 0');
  console.log(`Statek: ${st.budovy.length} stavby, ${st.zvirata.length} zvířátek, ${st.ozdoby.length} ozdob, všechno za ${hodnotaStatku(plny, st)} dukátů.`);
}

// rozpoznávání psaných číslic: model se načte a jednoduché tvary přečte správně
{
  const { nastavModel, predikuj } = await import('../web/dostihy/cislice.js');
  const j = JSON.parse(readFileSync(new URL('../web/dostihy/cislice-model.json', import.meta.url)));
  nastavModel(j);
  const tvar = (fn) => { const o = new Float32Array(784); for (let y = 0; y < 28; y++) for (let x = 0; x < 28; x++) if (fn(x, y)) o[y * 28 + x] = 1; return o; };
  const vzory = {
    1: tvar((x, y) => y >= 4 && y <= 23 && x >= 13 && x <= 15),
    0: tvar((x, y) => { const d = Math.hypot((x - 13.5) / 6.5, (y - 13.5) / 9.5); return d > 0.75 && d < 1.05; }),
    7: tvar((x, y) => (y >= 4 && y <= 6 && x >= 7 && x <= 21) || (y > 6 && y <= 23 && Math.abs(x - (21 - (y - 6) * 0.55)) <= 1.3)),
  };
  for (const [c, o] of Object.entries(vzory)) {
    const { p } = predikuj(o);
    const nej = p.indexOf(Math.max(...p));
    if (String(nej) !== c) chyba(`rozpoznávání: ${c} přečteno jako ${nej}`);
    else if (v) console.log(`  číslice ${c}: ${(p[nej] * 100).toFixed(0)} %`);
  }
}

console.log(chyb ? `\n${chyb} chyb` : 'Vše v pořádku ✓');
process.exit(chyb ? 1 : 0);
