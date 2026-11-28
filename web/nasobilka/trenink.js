// Malá násobilka: logika tréninku bez DOM (dá se testovat v Node, viz nastroje/nasobilka-test.mjs).
// Příklady (fakta): násobení „a×b“ a dělení „c:b“ pro a, b = 1…10. Každý příklad si pamatuje
// posledních pár časů a chyb; podle toho má stav (nový / slabý / učím se / zvládnutý) a váhu při losování.
// Den: aktivní čas, počet, správně, časy správných odpovědí (desetiny s) a počet zvládnutých na konci.

export const VERZE = 1;
export const MAX_CAS = 25000; // delší chvíle u jednoho příkladu se do aktivního času počítá jen do této délky (odběhnutí od tabletu)

export const VYCHOZI_NASTAVENI = {
  rady: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
  nasobeni: true,
  deleni: true,
  cilMinut: 5, // denní cíl, řada dní se počítá jen za splněný cíl
  maxMinut: 10, // pak trénink sám skončí (jde pokračovat)
  cilRychlost: 4, // s: rychlejší správná odpověď = „rychle“, zvládnutý příklad má medián pod touto hranicí
  vstup: 'tuzka', // 'tuzka' | 'klavesnice'
  cekani: 1000, // ms po zvednutí tužky, než se číslo přečte
  zvuk: true,
};

export function novyStav() {
  return { v: VERZE, nast: { ...VYCHOZI_NASTAVENI }, fakta: {}, dny: {}, rekord: { rada: 0, zaSebou: 0 } };
}
export function opravStav(s) {
  if (!s || typeof s !== 'object' || s.v !== VERZE) return novyStav();
  s.nast = { ...VYCHOZI_NASTAVENI, ...(s.nast || {}) };
  s.fakta ||= {};
  s.dny ||= {};
  s.rekord = { rada: 0, zaSebou: 0, ...(s.rekord || {}) };
  return s;
}

// ---------- datum ----------
const dvoj = (n) => String(n).padStart(2, '0');
export const den = (d = new Date()) => `${d.getFullYear()}-${dvoj(d.getMonth() + 1)}-${dvoj(d.getDate())}`;
export function posunDen(klic, o) {
  const [y, m, d] = klic.split('-').map(Number);
  return den(new Date(y, m - 1, d + o, 12));
}

// ---------- příklady ----------
// klíč: „7x8“ = 7 × 8, „56:8“ = 56 : 8
export function vsechnaFakta() {
  const f = [];
  for (let a = 1; a <= 10; a++) for (let b = 1; b <= 10; b++) f.push(`${a}x${b}`);
  for (let a = 1; a <= 10; a++) for (let b = 1; b <= 10; b++) f.push(`${a * b}:${b}`);
  return f;
}
export function rozlozFakt(k) {
  if (k.includes('x')) { const [a, b] = k.split('x').map(Number); return { op: 'x', a, b, vysledek: a * b, text: `${a} · ${b}` }; }
  const [c, b] = k.split(':').map(Number);
  return { op: ':', a: c, b, vysledek: c / b, text: `${c} : ${b}` };
}
// řádek a sloupec v tabulce 10×10: násobení a×b → [a, b]; dělení c:b → [c/b, b]
export function bunka(k) { const f = rozlozFakt(k); return f.op === 'x' ? [f.a, f.b] : [f.vysledek, f.b]; }

export function aktivniFakta(nast) {
  const r = new Set(nast.rady);
  return vsechnaFakta().filter((k) => {
    const f = rozlozFakt(k);
    if (f.op === 'x' && !nast.nasobeni) return false;
    if (f.op === ':' && !nast.deleni) return false;
    const [x, y] = bunka(k);
    return r.has(x) || r.has(y);
  });
}

const median = (a) => { if (!a.length) return null; const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
export { median };

// stav příkladu: 'novy' | 'slaby' | 'ucim' | 'zvladnuty'
export function stavFaktu(z, cilMs) {
  if (!z || !z.n) return 'novy';
  const posledni = z.h.slice(-3); // historie: čas v ms, nebo 0 = chyba
  if (posledni.some((t) => t === 0)) return 'slaby';
  const casy = posledni.filter((t) => t > 0);
  const m = median(casy);
  if (casy.length >= 3 && m <= cilMs) return 'zvladnuty';
  if (m > cilMs * 1.6) return 'slaby';
  return 'ucim';
}
export function medianFaktu(z) { return z ? median(z.h.slice(-3).filter((t) => t > 0)) : null; }

export function zapisOdpoved(stav, klic, ok, ms, kdy = Date.now()) {
  const z = (stav.fakta[klic] ||= { n: 0, ok: 0, h: [], posl: 0 });
  z.n++; if (ok) z.ok++;
  z.h.push(ok ? Math.max(1, Math.round(ms)) : 0);
  if (z.h.length > 6) z.h.splice(0, z.h.length - 6);
  z.posl = kdy;
  const d = denniZaznam(stav, den(new Date(kdy)));
  d.n++;
  if (ok) { d.ok++; if (d.t.length < 600) d.t.push(Math.round(ms / 100)); }
  stav.rekord.zaSebou = ok ? (stav.rekord.zaSebou || 0) + 1 : 0;
  stav.rekord.zaSebouMax = Math.max(stav.rekord.zaSebouMax || 0, stav.rekord.zaSebou);
  return z;
}
export function denniZaznam(stav, klic = den()) { return (stav.dny[klic] ||= { ms: 0, n: 0, ok: 0, t: [], zv: 0 }); }
export function pridejCas(stav, ms, klic = den()) { denniZaznam(stav, klic).ms += ms; }

export function pocetZvladnutych(stav) {
  const cil = stav.nast.cilRychlost * 1000;
  return aktivniFakta(stav.nast).filter((k) => stavFaktu(stav.fakta[k], cil) === 'zvladnuty').length;
}
export function ulozSnapshot(stav, klic = den()) { denniZaznam(stav, klic).zv = pocetZvladnutych(stav); }

// ---------- losování dalšího příkladu ----------
// Chybný příklad se vrátí po 2 a po 6 dalších (fronta), jinak náhodně podle váhy.
export function vytvorVyber(stav, nahoda = Math.random) {
  const fronta = []; // { klic, za }
  const posledni = [];
  return {
    fronta,
    chyba(klic) { fronta.push({ klic, za: 3 }, { klic, za: 7 }); },
    dalsi() {
      for (const f of fronta) f.za--;
      const i = fronta.findIndex((f) => f.za <= 0 && !posledni.slice(-1).includes(f.klic));
      let k;
      if (i >= 0) { k = fronta[i].klic; fronta.splice(i, 1); }
      else k = losuj(stav, posledni, nahoda);
      posledni.push(k); if (posledni.length > 4) posledni.shift();
      return k;
    },
  };
}
export function vaha(stav, klic, ted = Date.now()) {
  const cil = stav.nast.cilRychlost * 1000;
  const z = stav.fakta[klic];
  const s = stavFaktu(z, cil);
  const [x, y] = bunka(klic);
  const lehky = x === 1 || y === 1 || x === 10 || y === 10;
  let w = { novy: 2, slaby: 7, ucim: 4, zvladnuty: 1 }[s];
  if (s === 'zvladnuty' && z?.posl) w += Math.min(3, (ted - z.posl) / 86400000 / 2); // dlouho neviděný se zase přidá
  if (lehky && s !== 'slaby') w *= 0.4;
  return w;
}
export function losuj(stav, vynech = [], nahoda = Math.random) {
  const vse = aktivniFakta(stav.nast);
  let kandidati = vse.filter((k) => !vynech.includes(k));
  if (!kandidati.length) kandidati = vse;
  // moc rozpracovaných najednou → nové příklady přibývají pomaleji
  const cil = stav.nast.cilRychlost * 1000;
  const rozprac = vse.filter((k) => ['slaby', 'ucim'].includes(stavFaktu(stav.fakta[k], cil))).length;
  const vahy = kandidati.map((k) => {
    let w = vaha(stav, k);
    if (rozprac > 16 && !stav.fakta[k]?.n) w *= 0.25;
    return w;
  });
  let r = nahoda() * vahy.reduce((a, b) => a + b, 0);
  for (let i = 0; i < kandidati.length; i++) { r -= vahy[i]; if (r <= 0) return kandidati[i]; }
  return kandidati[kandidati.length - 1];
}

// ---------- řada dní ----------
export const splneno = (stav, klic) => (stav.dny[klic]?.ms || 0) >= stav.nast.cilMinut * 60000;
// { rada, dnesSplneno } – dnešek se do řady počítá až po splnění, nesplněný dnešek řadu ještě nepřeruší
export function rada(stav, dnes = den()) {
  const dnesSplneno = splneno(stav, dnes);
  let n = 0, d = dnesSplneno ? dnes : posunDen(dnes, -1);
  while (splneno(stav, d)) { n++; d = posunDen(d, -1); }
  return { rada: n, dnesSplneno };
}

// ---------- přehled po dnech ----------
// [{ den, med (s), presnost (0..1), n, min, zv }] jen pro dny s tréninkem, seřazeno
export function prehledDnu(stav) {
  return Object.entries(stav.dny)
    .filter(([, d]) => d.n > 0)
    .sort(([a], [b]) => (a < b ? -1 : 1))
    .map(([k, d]) => ({ den: k, med: d.t.length ? median(d.t) / 10 : null, presnost: d.ok / d.n, n: d.n, min: d.ms / 60000, zv: d.zv }));
}
// porovnání s předchozím tréninkovým dnem
export function porovnani(stav, dnes = den()) {
  const p = prehledDnu(stav);
  const i = p.findIndex((x) => x.den === dnes);
  if (i < 0) return null;
  const pred = p.slice(0, i).reverse().find((x) => x.med != null);
  return { dnes: p[i], pred: pred || null };
}

// ---------- kontrola napsané odpovědi ----------
// čtení: pole číslic, každá { poradi: [{c, p}] }. Vrátí, zda je rozumné nabídnout „přečetlo se špatně“:
// správný výsledek má stejný počet číslic a každá jeho číslice má u čtení aspoň malou pravděpodobnost.
export function moznaSpatneCteni(cteni, vysledek) {
  const s = String(vysledek);
  if (!cteni || cteni.length !== s.length) return false;
  return cteni.every((c, i) => (c.poradi.find((x) => String(x.c) === s[i])?.p || 0) >= 0.03);
}
