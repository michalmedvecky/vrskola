// Čeština: věty se značkami větných členů, úlohy na rozbor a jejich kontrola. Bez DOM.
//
// Zápis věty: „Malý[pk] pes[po] štěká[pr].“, „{my} Jedeme[pr] na hory[pu].“ (nevyjádřený podmět).
// Slovo bez značky musí zůstat nebarvené, kromě předložek a spojek (ty jsou neutrální – barva se na nich nehodnotí).

export const NEUTRALNI = new Set(['a', 'i', 'nebo', 'ale', 'ani', 'kvůli', 'díky', 'během', 'podle', 'v', 've', 'na', 'do', 'z', 'ze', 's', 'se', 'k', 'ke', 'o', 'u', 'po', 'za', 'před', 'pod', 'nad', 'mezi', 'pro', 'přes', 'bez', 'od', 'ode', 'kolem', 'vedle', 'při']);

// Pero → které značky pokrývá.
export const PERA = { po: ['po'], pr: ['pr'], pt: ['pt'], pa: ['pk', 'pn'], pk: ['pk'], pn: ['pn'], pu: ['pu', 'pum', 'puc', 'puz', 'pus', 'pup', 'puu'] };

// Druhy příslovečného určení: značka → název a otázky. Věty se značkou druhu jsou ověřené pro rozbor s perem PU.
export const DRUHY_PU = {
  pum: { nazev: 'místa', otazka: 'Kde? Kam? Odkud? Kudy?' },
  puc: { nazev: 'času', otazka: 'Kdy? Jak dlouho? Odkdy? Dokdy?' },
  puz: { nazev: 'způsobu', otazka: 'Jak? Jakým způsobem?' },
  pus: { nazev: 'míry', otazka: 'Jak moc? Do jaké míry? Kolik?' },
  pup: { nazev: 'příčiny', otazka: 'Proč? Z jaké příčiny?' },
  puu: { nazev: 'účelu', otazka: 'Za jakým účelem? Proč (s jakým cílem)?' },
};

export function parsujVetu(zapis) {
  const v = typeof zapis === 'string' ? { v: zapis } : zapis;
  let s = v.v.trim(), nevyj = null;
  const m = s.match(/^\{([^}]+)\}\s*/);
  if (m) { nevyj = m[1]; s = s.slice(m[0].length); }
  const slova = s.split(/\s+/).map((t) => {
    const mm = t.match(/^(.*?)(?:\[(\w+)\])?([.,!?;:]*)$/);
    const text = mm[1], znacka = mm[2] || null;
    return { text, znacka, interp: mm[3] || '', neutralni: !znacka && NEUTRALNI.has(text.toLowerCase()) };
  });
  const znacky = new Set(slova.map((w) => w.znacka).filter(Boolean));
  const prPocet = slova.filter((w) => w.znacka === 'pr').length;
  return { zapis: v.v, slova, nevyj, pozn: v.pozn || '', znacky, prPocet };
}

// Splňuje věta filtr dovednosti? { musi: [..] (aspoň jedna), bez: [..] }. Zvláštní: nevyj, pr2, pa.
export function vyhovuje(veta, f = {}) {
  const ma = (z) => (z === 'nevyj' ? !!veta.nevyj : z === 'pr2' ? veta.prPocet >= 2 : z === 'pa' ? veta.znacky.has('pk') || veta.znacky.has('pn')
    : z === 'pudruh' ? [...veta.znacky].some((x) => DRUHY_PU[x]) && !veta.znacky.has('pu') : veta.znacky.has(z));
  if (f.musi && f.musi.length && !f.musi.some(ma)) return false;
  if (f.bez && f.bez.some(ma)) return false;
  return true;
}

// Které pero „patří“ slovu při dané sadě per (null = má zůstat nebarvené).
export function ocekavanePero(slovo, pera) {
  if (!slovo.znacka) return null;
  for (const p of pera) if (PERA[p].includes(slovo.znacka)) return p;
  return null;
}

// Kontrola rozboru. barvy: pole per (nebo null) pro každé slovo; nevyj: zda zaškrtl „podmět nevyjádřený“.
// Vrací { ok, chyby: [{ i, ocek, dal }], nevyjChyba, zamena: [[ocek, dal]…] } – zamena pro statistiku záměn.
export function zkontrolujRozbor(veta, pera, barvy, nevyj) {
  const chyby = [];
  veta.slova.forEach((w, i) => {
    if (w.neutralni) return;
    const ocek = ocekavanePero(w, pera), dal = barvy[i] || null;
    if (ocek !== dal) chyby.push({ i, ocek, dal });
  });
  let nevyjChyba = false;
  if (pera.includes('po')) nevyjChyba = !!veta.nevyj !== !!nevyj;
  const zamena = chyby.map((c) => [c.ocek || 'x', c.dal || 'x']);
  if (nevyjChyba) zamena.push(veta.nevyj ? ['po', 'x'] : ['x', 'po']);
  return { ok: !chyby.length && !nevyjChyba, chyby, nevyjChyba, zamena };
}

// Úloha „urči“: jedno zvýrazněné slovo, vybírá se větný člen. Možnosti: po, pr, pt, pa, x (jiný).
export function clenSlova(slovo, moznosti) {
  for (const p of moznosti) if (p !== 'x' && PERA[p] && PERA[p].includes(slovo.znacka)) return p;
  return 'x';
}
export function vyberSlovoKUrceni(veta, moznosti, nahoda = Math.random) {
  const kandidati = veta.slova.map((w, i) => ({ w, i })).filter(({ w }) => !w.neutralni && (w.znacka || moznosti.includes('x')));
  // Častěji ptát na značená slova než na příslovečná určení.
  const vahy = kandidati.map(({ w }) => (clenSlova(w, moznosti) === 'x' ? 0.5 : 1));
  let r = nahoda() * vahy.reduce((a, b) => a + b, 0);
  for (let k = 0; k < kandidati.length; k++) { r -= vahy[k]; if (r <= 0) return kandidati[k].i; }
  return kandidati.length ? kandidati[kandidati.length - 1].i : -1;
}

// Úloha „druh PU“: index slova se značkou druhu a rozsah zvýraznění (s předložkami před ním).
export function vyberUrceni(veta, nahoda = Math.random) {
  const kand = veta.slova.map((w, i) => i).filter((i) => DRUHY_PU[veta.slova[i].znacka]);
  if (!kand.length) return null;
  const k = kand[Math.floor(nahoda() * kand.length)];
  let od = k;
  while (od > 0 && veta.slova[od - 1].neutralni && !veta.slova[od - 1].interp) od--;
  return { k, od, druh: veta.slova[k].znacka };
}

// Vysvětlení k větě pro tabuli po chybě: který člen je které slovo.
export function popisVety(veta, pera, nazvy) {
  const skupiny = {};
  veta.slova.forEach((w) => { const p = ocekavanePero(w, pera); if (p) (skupiny[p] = skupiny[p] || []).push(w.text); });
  const casti = pera.map((p) => {
    if (p === 'po' && veta.nevyj && !skupiny.po) return `${nazvy.po}: nevyjádřený (${veta.nevyj})`;
    return skupiny[p] ? `${nazvy[p]}: ${skupiny[p].join(', ')}` : `${nazvy[p]}: ve větě není`;
  });
  return casti;
}
