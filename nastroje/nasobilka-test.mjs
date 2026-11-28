// Kontrola logiky Malé násobilky (web/nasobilka/trenink.js): příklady, stavy, losování, řada dní, přehled.
// Spuštění: node nastroje/nasobilka-test.mjs
import * as T from '../web/nasobilka/trenink.js';

let chyb = 0;
const ocekavej = (podm, zprava) => { if (!podm) { chyb++; console.error('✗', zprava); } };

// příklady
const vse = T.vsechnaFakta();
ocekavej(vse.length === 200 && new Set(vse).size === 200, 'má být 200 různých příkladů');
for (const k of vse) {
  const f = T.rozlozFakt(k);
  ocekavej(Number.isInteger(f.vysledek) && f.vysledek >= 1 && f.vysledek <= 100, `${k}: výsledek ${f.vysledek}`);
  const [a, b] = T.bunka(k);
  ocekavej(a >= 1 && a <= 10 && b >= 1 && b <= 10, `${k}: buňka ${a},${b}`);
}
const s = T.novyStav();
ocekavej(T.aktivniFakta(s.nast).length === 200, 'výchozí nastavení: všech 200');
ocekavej(T.aktivniFakta({ ...s.nast, deleni: false }).length === 100, 'jen násobení: 100');
ocekavej(T.aktivniFakta({ ...s.nast, rady: [7] }).length === 38, 'řada 7: 19 násobení + 19 dělení');

// stavy
const cil = 4000;
ocekavej(T.stavFaktu(undefined, cil) === 'novy', 'nový');
ocekavej(T.stavFaktu({ n: 3, h: [2000, 2500, 3000] }, cil) === 'zvladnuty', 'zvládnutý');
ocekavej(T.stavFaktu({ n: 3, h: [2000, 0, 3000] }, cil) === 'slaby', 'chyba → slabý');
ocekavej(T.stavFaktu({ n: 2, h: [2000, 3000] }, cil) === 'ucim', 'málo pokusů → učím se');
ocekavej(T.stavFaktu({ n: 3, h: [8000, 9000, 7000] }, cil) === 'slaby', 'pomalu → slabý');

// zápis a den
const dnes = T.den();
T.zapisOdpoved(s, '7x8', true, 2500);
T.zapisOdpoved(s, '7x8', false, 5000);
ocekavej(s.fakta['7x8'].n === 2 && s.fakta['7x8'].ok === 1 && s.dny[dnes].t.length === 1, 'zápis odpovědí');

// losování: chybný příklad se vrátí, nikdy dvakrát za sebou stejný
const v = T.vytvorVyber(s, (() => { let x = 1; return () => ((x = (x * 16807) % 2147483647) / 2147483647); })());
let pred = null, dvakrat = 0;
const vybrane = [];
for (let i = 0; i < 2000; i++) { const k = v.dalsi(); if (k === pred) dvakrat++; pred = k; vybrane.push(k); if (i === 10) v.chyba(k); }
ocekavej(dvakrat === 0, `stejný příklad dvakrát za sebou: ${dvakrat}×`);
ocekavej(vybrane[13] === vybrane[10] && vybrane[17] === vybrane[10], 'chybný příklad se vrátí za 2 a za 6');
ocekavej(new Set(vybrane).size > 150, 'losování projde většinu příkladů');

// řada dní
const r = T.novyStav();
for (const o of [-1, -2, -3, -5]) T.denniZaznam(r, T.posunDen(dnes, o)).ms = 6 * 60000;
ocekavej(T.rada(r, dnes).rada === 3 && !T.rada(r, dnes).dnesSplneno, 'řada 3, dnešek ještě ne');
T.denniZaznam(r, dnes).ms = 5 * 60000;
ocekavej(T.rada(r, dnes).rada === 4 && T.rada(r, dnes).dnesSplneno, 'řada 4 po splnění dneška');
ocekavej(T.posunDen('2026-03-01', -1) === '2026-02-28' && T.posunDen('2026-12-31', 1) === '2027-01-01', 'posun dne přes měsíc a rok');

// přehled a porovnání
const p = T.novyStav();
const d1 = T.posunDen(dnes, -2);
for (const ms of [5000, 6000, 7000]) T.zapisOdpoved(p, '3x3', true, ms, new Date(d1 + 'T12:00').getTime());
for (const ms of [3000, 4000, 5000]) T.zapisOdpoved(p, '3x3', true, ms);
const por = T.porovnani(p, dnes);
ocekavej(por && por.pred.med === 6 && por.dnes.med === 4, `porovnání dní: ${JSON.stringify(por)}`);

// špatné čtení
const c = (cifry) => cifry.map((m) => ({ poradi: Object.entries(m).map(([k, pp]) => ({ c: Number(k), p: pp })) }));
ocekavej(T.moznaSpatneCteni(c([{ 5: 0.6, 3: 0.3 }, { 6: 0.9 }]), 36), 'přečteno 56, mohlo být 36');
ocekavej(!T.moznaSpatneCteni(c([{ 5: 0.98 }, { 6: 0.99 }]), 36), 'jistě 56 ≠ 36');
ocekavej(!T.moznaSpatneCteni(c([{ 5: 0.98 }]), 36), 'jiný počet číslic');

console.log(chyb ? `✗ ${chyb} chyb` : '✓ Malá násobilka: logika v pořádku');
process.exit(chyb ? 1 : 0);
