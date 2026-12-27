// Verzované lokální uložení. Celý stav je jeden JSON pod jedním klíčem → každý zápis je atomický
// (nákup jízdenky + nástup do vlaku se uloží jedním setItem). Výpadek úložiště ani poškozený záznam hru nezastaví.
import { novyStav, platnyStav, VERZE } from './pribeh.js';

export const KLIC = 'berounsko-25h-v' + VERZE;
export const KLIC_POSKOZENO = KLIC + '-poskozeny';

/** Úložiště, které nikdy nevyhodí výjimku; když localStorage nejde, drží stav jen v paměti. */
export function bezpecneUloziste(ls) {
  const pamet = new Map();
  let funkcni = true;
  try { if (!ls) throw new Error('bez localStorage'); const k = KLIC + '-test'; ls.setItem(k, '1'); ls.removeItem(k); } catch { funkcni = false; }
  return {
    get funkcni() { return funkcni; },
    cti(k) {
      if (funkcni) { try { return ls.getItem(k); } catch { funkcni = false; } }
      return pamet.has(k) ? pamet.get(k) : null;
    },
    zapis(k, v) {
      pamet.set(k, v);
      if (!funkcni) return false;
      try { ls.setItem(k, v); return true; } catch { funkcni = false; return false; }
    },
  };
}

/**
 * Načte stav. Neplatný nebo poškozený záznam se odloží pod KLIC_POSKOZENO a začne se znovu;
 * profil (rozsvícené hodiny) se zachrání, pokud se z něj dá něco přečíst.
 * @returns {{stav:object, varovani:string|null}}
 */
export function nacti(rad, u) {
  const raw = u.cti(KLIC);
  if (raw == null) return { stav: novyStav(rad), varovani: u.funkcni ? null : 'uloziste' };
  let s = null;
  try { s = JSON.parse(raw); } catch { /* poškozený JSON */ }
  if (platnyStav(rad, s)) return { stav: s, varovani: u.funkcni ? null : 'uloziste' };
  u.zapis(KLIC_POSKOZENO, raw);
  const novy = novyStav(rad);
  const odmeny = s && s.profil && s.profil.odmeny;
  if (odmeny && typeof odmeny === 'object') {
    for (const [k, x] of Object.entries(odmeny)) if (x && Number.isInteger(x.hodina)) novy.profil.odmeny[k] = { hodina: x.hodina, vyprava: x.vyprava | 0 };
  }
  u.zapis(KLIC, JSON.stringify(novy));
  return { stav: novy, varovani: 'poskozeno' };
}

/** Uloží celý stav jedním zápisem. Vrací false, když se do trvalého úložiště zapsat nepodařilo. */
export function uloz(u, stav) {
  return u.zapis(KLIC, JSON.stringify(stav));
}
