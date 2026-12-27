// Sklářská minihra – čistá logika (foukání do formy, broušení plošek). Bez three.js, bez DOM.
// Simulace foukání běží v pevném kroku 30 Hz (viz simulace.js); tady je jen to, co se stane v jednom kroku.

export const KROK_HZ = 30;
export const STROP = 45;            // víc dávky jedna strana nesnese
export const KRATKA_DAVKA = 10;     // samostatný krátký foukanec
export const DAVKA_MIN = 26, DAVKA_MAX = 34, ROZPTYL_MAX = 6;
export const POLOHY = 3;            // píšťala má tři herní polohy po 120°
export const ZNACKY = [0, 120, 240];
export const TOLERANCE_BRUSU = 5;
export const FORMY = {
  kulata: { id: 'kulata', nazev: 'Kulatá forma', ton: 'kulata-c6' },
  kapka: { id: 'kapka', nazev: 'Kapkovitá forma', ton: 'kapka-e6' },
};

// ---------- foukání ----------

/** Nový pokus foukání: dávky [0,0,0], píšťala v poloze 0. */
export function novyFoukani() {
  return { davky: [0, 0, 0], poloha: 0, drzi: false, historie: [] };
}

const zaloha = (f) => ({ davky: f.davky.slice(), poloha: f.poloha });

/** Začátek držení (stisk). Před každou akcí se ukládá krok zpět. */
export function zacniDrzet(f) {
  if (f.drzi) return f;
  return { ...f, drzi: true, historie: [...f.historie, zaloha(f)] };
}

/** Konec držení: puštění, ale i ztráta vstupu (blur, pointercancel, odpojený ovladač). */
export function pustit(f) {
  return f.drzi ? { ...f, drzi: false } : f;
}

/** Jeden krok simulace 30 Hz: drží-li hráč, aktivní strana dostane 1 bod (strop 45). */
export function krok(f) {
  if (!f.drzi) return f;
  const d = f.davky.slice();
  d[f.poloha] = Math.min(STROP, d[f.poloha] + 1);
  return { ...f, davky: d };
}

/** Samostatná krátká dávka: přesně +10 aktivní straně (strop 45). Během držení se nepřičítá. */
export function kratkaDavka(f) {
  if (f.drzi) return f;
  const d = f.davky.slice();
  d[f.poloha] = Math.min(STROP, d[f.poloha] + KRATKA_DAVKA);
  return { ...f, davky: d, historie: [...f.historie, zaloha(f)] };
}

/** Pootočení píšťaly o 120° (smer ±1). Otočení ukončí foukání. */
export function otocit(f, smer) {
  const g = pustit(f);
  return { ...g, poloha: (g.poloha + (smer > 0 ? 1 : POLOHY - 1)) % POLOHY };
}

/** Krok zpět: vrátí stav před poslední dávkou nebo držením. */
export function zpet(f) {
  if (!f.historie.length) return pustit(f);
  const h = f.historie[f.historie.length - 1];
  return { davky: h.davky.slice(), poloha: h.poloha, drzi: false, historie: f.historie.slice(0, -1) };
}

/**
 * Vyhodnocení tvaru. Vyhoví, když jsou všechny dávky 26–34 včetně a max − min ≤ 6.
 * @returns {{ok:boolean, strany:{index:number, problem:'malo'|'moc'|'nerovnomerne'}[]}}
 */
export function vyhodnotFoukani(davky) {
  /** @type {{index:number, problem:'malo'|'moc'|'nerovnomerne'}[]} */
  const strany = [];
  davky.forEach((d, i) => {
    if (d < DAVKA_MIN) strany.push({ index: i, problem: 'malo' });
    else if (d > DAVKA_MAX) strany.push({ index: i, problem: 'moc' });
  });
  const max = Math.max(...davky), min = Math.min(...davky);
  if (!strany.length && max - min > ROZPTYL_MAX) {
    strany.push({ index: davky.indexOf(max), problem: 'nerovnomerne' });
    strany.push({ index: davky.indexOf(min), problem: 'nerovnomerne' });
  }
  return { ok: strany.length === 0, strany };
}

export const POPIS_PROBLEMU = {
  malo: 'Tahle strana je splasklá, nedotkla se formy.',
  moc: 'Tahle strana je přefouknutá, sklo by prasklo.',
  nerovnomerne: 'Strany jsou moc nerovnoměrné, výrobek je křivý.',
};

// ---------- broušení ----------

/** Úhel do intervalu <0, 360). */
export function normalizuj(a) {
  const x = a % 360;
  return x < 0 ? x + 360 : x;
}

/** Kruhová odchylka a − b v intervalu (−180, 180>. */
export function odchylka(a, b) {
  let d = normalizuj(a - b);
  if (d > 180) d -= 360;
  return d;
}

export function novyBrus() {
  return { uhly: [null, null, null] };
}

/**
 * Pokus o zbroušení plošky při natočení `uhel`. Uzná se, když je některá značka do 5° (kruhově)
 * a ještě nebyla broušená. Ukládá se skutečný úhel zásahu.
 * @returns {{ok:boolean, brus:{uhly:(number|null)[]}, znacka?:number, duvod?:'mimo'|'uz'|'hotovo'}}
 */
export function brousit(b, uhel) {
  if (b.uhly.every((x) => x != null)) return { ok: false, brus: b, duvod: 'hotovo' };
  const a = normalizuj(uhel);
  let nejblizsi = -1, nejmensi = Infinity;
  ZNACKY.forEach((z, i) => {
    const d = Math.abs(odchylka(a, z));
    if (d < nejmensi) { nejmensi = d; nejblizsi = i; }
  });
  if (nejmensi > TOLERANCE_BRUSU + 1e-9) return { ok: false, brus: b, duvod: 'mimo' };
  if (b.uhly[nejblizsi] != null) return { ok: false, brus: b, duvod: 'uz', znacka: nejblizsi };
  const uhly = b.uhly.slice();
  uhly[nejblizsi] = Math.round(a * 1000) / 1000;
  return { ok: true, brus: { uhly }, znacka: nejblizsi };
}

export const hotovyBrus = (b) => b.uhly.every((x) => x != null);

/** Ověří, že předmět odpovídá pravidlům (pro načtení uloženého stavu i finále). */
export function platnyVyrobek(g) {
  if (!g || typeof g !== 'object') return false;
  if (!FORMY[g.form]) return false;
  if (!Array.isArray(g.doses) || g.doses.length !== 3 || !g.doses.every(Number.isFinite)) return false;
  if (!vyhodnotFoukani(g.doses).ok) return false;
  if (!Array.isArray(g.facetAngles) || g.facetAngles.length !== 3) return false;
  if (!g.facetAngles.every((a, i) => Number.isFinite(a) && Math.abs(odchylka(a, ZNACKY[i])) <= TOLERANCE_BRUSU + 1e-9)) return false;
  return g.toneId === FORMY[g.form].ton;
}

/** Hotový výrobek GlassMade {form, doses, facetAngles, toneId}. */
export function vyrobek(forma, davky, brus) {
  return { form: forma, doses: davky.slice(), facetAngles: brus.uhly.slice(), toneId: FORMY[forma].ton };
}
