// Jízdní řád a jízdné – čistá logika bez three.js a bez DOM (testuje ji nastroje/berounsko-test.mjs).
// Všechny časy jsou celé minuty od půlnoci výukového dne (čtvrtek 17. 12. 2026, Europe/Prague).

/** @param {number} m minuty od půlnoci → "HH:MM" */
export function hhmm(m) {
  const h = Math.floor(m / 60), min = ((m % 60) + 60) % 60;
  return String(h).padStart(2, '0') + ':' + String(min).padStart(2, '0');
}

/** Příjezd a odjezd zastavení: číslo = obojí, dvojice = [příjezd, odjezd]. */
export function prijezdOdjezd(z) {
  return Array.isArray(z.cas) ? { prijezd: z.cas[0], odjezd: z.cas[1] } : { prijezd: z.cas, odjezd: z.cas };
}

export function spoj(rad, cislo) {
  const s = rad.spoje.find((x) => x.cislo === cislo);
  if (!s) throw new Error('Neznámý spoj ' + cislo);
  return s;
}

/**
 * Úsek jízdy spojem mezi dvěma stanicemi.
 * @returns {{spoj:string, od:string, do:string, odjezd:number, prijezd:number, pasma:number[], zastavky:{stanice:string,prijezd:number,odjezd:number}[]}}
 */
export function usek(rad, cislo, od, kam) {
  const s = spoj(rad, cislo);
  const i = s.zastaveni.findIndex((z) => z.stanice === od);
  const j = s.zastaveni.findIndex((z) => z.stanice === kam);
  if (i < 0 || j < 0 || j <= i) throw new Error(`Spoj ${cislo} nejede z ${od} do ${kam}`);
  const zastavky = s.zastaveni.slice(i, j + 1).map((z) => ({ stanice: z.stanice, ...prijezdOdjezd(z) }));
  const pasma = [...new Set(zastavky.map((z) => rad.stanice[z.stanice].pasmo))];
  return { spoj: cislo, od, do: kam, odjezd: zastavky[0].odjezd, prijezd: zastavky[zastavky.length - 1].prijezd, pasma, zastavky };
}

export function typJizdenky(rad, id) {
  const t = rad.jizdenky.find((x) => x.id === id);
  if (!t) throw new Error('Neznámá jízdenka ' + id);
  return t;
}

/** Platnost elektronické jízdenky: začíná minutu po aktivaci (ochranná minuta), trvá `minut`. */
export function platnost(rad, typId, aktivace) {
  const t = typJizdenky(rad, typId);
  const od = aktivace + rad.ochrannaMinuta;
  return { aktivace, od, do: od + t.minut };
}

/**
 * Náhled: pokryje jízdenka celý úsek? Nic nemění, nic nestrhává.
 * @returns {{ok:boolean, duvody:string[], platnost:{aktivace:number,od:number,do:number}, cena:number, usek:object}}
 */
export function nahled(rad, { spoj: cislo, od, do: kam, typ, aktivace, ted }) {
  const u = usek(rad, cislo, od, kam);
  const t = typJizdenky(rad, typ);
  const p = platnost(rad, typ, aktivace);
  const duvody = [];
  if (ted != null && aktivace < ted) duvody.push('minulost');      // aktivovat zpětně nejde
  if (u.pasma.some((x) => x == null)) duvody.push('mimo-pid');
  else if (u.pasma.length > t.pasem) duvody.push('pasma');
  if (p.od > u.odjezd) duvody.push('pozde');                        // při nástupu ještě neplatí
  if (p.do < u.prijezd) duvody.push('kratka');                      // skončí před příjezdem
  return { ok: duvody.length === 0, duvody, platnost: p, cena: t.cena, usek: u };
}

export const VYSVETLENI = {
  minulost: 'Tenhle čas už uplynul.',
  'mimo-pid': 'Tahle trasa není v tomhle výukovém tarifu.',
  pasma: 'Jízdenka nepokrývá všechna pásma cesty.',
  pozde: 'Jízdenka začne platit až po odjezdu vlaku.',
  kratka: 'Jízdenka přestane platit dřív, než vlak dojede.',
};

/** Spoje do úseku, které ještě nejsou pryč (odjezd ≥ teď). */
export function spojeProUsek(rad, klic, ted) {
  const u = rad.useky[klic];
  return u.spoje.map((c) => {
    const x = usek(rad, c, u.od, u.do);
    return { ...x, odjel: x.odjezd < ted, nahradni: !!spoj(rad, c).nahradni };
  });
}

/** Nabízené časy aktivace pro spoj (verzovaná data, ne systémový čas). */
export function nabidkaAktivace(rad, cislo) {
  return rad.aktivace[cislo] || [];
}
