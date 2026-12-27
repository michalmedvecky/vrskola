// Světelná hádanka u brány – čistá logika. Výrobek stojí v paprsku, jeho tři plošky vrhají odlesky
// na historický 24hodinový ciferník. Hráč otáčí ciferníkem; cíle jsou na ciferníku, odlesky dané ploškami.
import { ZNACKY, odchylka, normalizuj } from './sklo.js';

export const HODINA = 5;                 // tohle stanoviště rozsvítí pozici 05
export const STUPNU_NA_HODINU = 15;      // 24h ciferník
export const POSUN_CILU = HODINA * STUPNU_NA_HODINU; // cíle leží kolem pozice 05
export const START_OTOCENI = 35;         // ciferník začíná pootočený o 35°
export const TOLERANCE = 10;
export const ODMENA_ID = 'brana-05';
export const HODIN_CELKEM = 24;

/** Úhly odlesků na zdi (nezávisí na otočení ciferníku). */
export function odlesky(sklo) {
  return sklo.facetAngles.map((a) => normalizuj(a + POSUN_CILU));
}

/** Úhly cílů na ciferníku pootočeném o `otoceni`. */
export function cile(otoceni) {
  return ZNACKY.map((z) => normalizuj(z + POSUN_CILU + otoceni));
}

/** Odchylky odlesk − cíl pro každou plošku. */
export function chyby(sklo, otoceni) {
  const o = odlesky(sklo), c = cile(otoceni);
  return o.map((x, i) => odchylka(x, c[i]));
}

export function vyreseno(sklo, otoceni) {
  return chyby(sklo, otoceni).every((d) => Math.abs(d) <= TOLERANCE + 1e-9);
}

/** Natočení, při kterém je hádanka jistě vyřešená (důkaz řešitelnosti každého platného výrobku). */
export function reseni(sklo) {
  const d = sklo.facetAngles.map((a, i) => odchylka(a, ZNACKY[i]));
  return (Math.max(...d) + Math.min(...d)) / 2;
}
