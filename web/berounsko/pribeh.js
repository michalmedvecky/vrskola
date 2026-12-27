// Herní stav kapitoly „Brána 05“ – čistý reducer. Každá akce vrátí nový stav (starý se nemění),
// případně chybu nebo událost pro prezentaci. Herní čas se posouvá jen událostmi, nikdy systémovým časem.
import { nahled, usek as usekJizdy, spoj as najdiSpoj } from './jizdne.js';
import { vyhodnotFoukani, brousit as brusKrok, novyBrus, hotovyBrus, vyrobek, FORMY, platnyVyrobek } from './sklo.js';
import { vyreseno, ODMENA_ID, HODINA } from './hadanka.js';

export const VERZE = 1;

export const FAZE = [
  'brana',          // před Plzeňskou bránou: střep, Ema, směr ke světlu
  'k_nadrazi',      // prošel obloukem, jde k nádraží
  'nadrazi_tam',    // nástupiště Beroun: tabule S7/S75, jízdenka, dveře
  'jizda_tam',      // ve voze Os 7709
  'nizbor',         // vystoupil v Nižboru, jde do Lánské ulice
  'sklarna',        // huť: forma, foukání, broušení
  'nadrazi_zpet',   // nástupiště Nižbor
  'jizda_zpet',     // ve voze do Berouna
  'beroun_zpet',    // vystoupil v Berouně, jde k bráně
  'finale',         // světelná hádanka v bráně
  'hotovo',         // hodina 05 svítí
];

const kopie = (x) => (typeof structuredClone === 'function' ? structuredClone(x) : JSON.parse(JSON.stringify(x)));

export function novaVyprava(rad, cislo = 1, uzMaStrep = false) {
  return {
    cislo,
    faze: 'brana',
    cas: rad.scenar.start,
    penize: rad.postava.rozpocet,
    strep: uzMaStrep, ema: uzMaStrep, smer: false,
    linka: null,             // zvolená linka na tabuli (S75 = správně)
    jizdenky: {},            // klíč úseku → {spoj, typ, aktivace, od, do, cena}
    jizda: null,             // {usek, spoj}
    vzpominka: false,        // bonus v Hýskově
    dilna: { forma: null, davky: null, brus: null },
    sklo: null,              // GlassMade
    posun: 0,                // dobrovolný druhý pokus: +20 herních minut
    pokus: 1,
    omyly: 0,
    zaloha: null,            // stav výpravy před dobrovolným rozhodnutím
  };
}

export function novyStav(rad) {
  return { verze: VERZE, profil: { id: 'mistni', odmeny: {}, vitrina: [] }, vyprava: novaVyprava(rad) };
}

/** Kolik hodin z 24 už svítí. */
export const pocetHodin = (stav) => Object.keys(stav.profil.odmeny).length;

const chyba = (stav, kod, extra = {}) => ({ stav, chyba: kod, ...extra });

function sOmylem(stav, kod, extra) {
  const s = kopie(stav);
  s.vyprava.omyly += 1;
  return { stav: s, chyba: kod, omyl: true, nabidniNavrat: s.vyprava.omyly >= 2 && !!s.vyprava.zaloha, ...extra };
}

/**
 * Provede akci. Vrací {stav, chyba?, udalost?, ulozit?}. `ulozit` = milník, po kterém se má stav uložit
 * (jedním zápisem, takže např. nákup jízdenky a nástup do vlaku jsou jedno atomické uložení).
 */
export function proved(rad, stav, akce) {
  const v = stav.vyprava;
  const s = kopie(stav);
  const w = s.vyprava;
  switch (akce.typ) {
    case 'seberStrep':
      if (v.faze !== 'brana' || v.strep) return chyba(stav, 'nelze');
      w.strep = true; w.ema = true;
      return { stav: s, udalost: 'ema', ulozit: true };

    case 'natocStrep':
      if (v.faze !== 'brana' || !v.strep) return chyba(stav, 'nelze');
      if (v.smer) return { stav };
      w.smer = true;
      return { stav: s, udalost: 'smer', ulozit: true };

    case 'projdiBranou':
      if (v.faze !== 'brana' || !v.smer) return chyba(stav, 'nelze');
      w.faze = 'k_nadrazi';
      return { stav: s, ulozit: true };

    case 'dojdiNaNadrazi':
      if (v.faze !== 'k_nadrazi') return chyba(stav, 'nelze');
      w.faze = 'nadrazi_tam';
      w.cas = Math.max(v.cas, rad.scenar.prichodNadrazi);
      return { stav: s, ulozit: true };

    case 'zvolLinku': {
      if (v.faze !== 'nadrazi_tam') return chyba(stav, 'nelze');
      if (akce.linka !== 'S75') return sOmylem(stav, 'spatna-linka', { linka: akce.linka });
      w.linka = 'S75';
      return { stav: s, ulozit: true };
    }

    case 'cekej':
      if (!['nadrazi_tam', 'nadrazi_zpet'].includes(v.faze)) return chyba(stav, 'nelze');
      w.cas = Math.max(v.cas, akce.do | 0);
      return { stav: s, ulozit: true };

    case 'kupANastup': {
      // Jedna akce = nákup + nástup = jedno uložení. Dvojí potvrzení nic nestrhne podruhé.
      const klic = v.faze === 'nadrazi_tam' ? 'tam' : v.faze === 'nadrazi_zpet' ? 'zpet' : null;
      if (!klic) return chyba(stav, v.jizda ? 'uz-nastoupeno' : 'nelze');
      if (klic === 'tam' && v.linka !== 'S75') return chyba(stav, 'nejdriv-linka');
      const u = rad.useky[klic];
      if (!u.spoje.includes(akce.spoj)) return sOmylem(stav, 'spatny-spoj');
      const jizda = usekJizdy(rad, akce.spoj, u.od, u.do);
      if (jizda.odjezd < v.cas) return sOmylem(stav, 'odjel', { odjezd: jizda.odjezd });
      const uz = v.jizdenky[klic];
      if (uz && uz.spoj === akce.spoj) {
        w.jizda = { usek: klic, spoj: akce.spoj };
        w.faze = klic === 'tam' ? 'jizda_tam' : 'jizda_zpet';
        w.cas = jizda.odjezd;
        return { stav: s, udalost: 'nastup', ulozit: true };
      }
      const n = nahled(rad, { spoj: akce.spoj, od: u.od, do: u.do, typ: akce.jizdenka, aktivace: akce.aktivace, ted: v.cas });
      if (!n.ok) return sOmylem(stav, 'neplatna', { duvody: n.duvody });
      if (v.penize < n.cena) return chyba(stav, 'penize');
      w.penize = v.penize - n.cena;
      w.jizdenky[klic] = { spoj: akce.spoj, typ: akce.jizdenka, aktivace: akce.aktivace, od: n.platnost.od, do: n.platnost.do, cena: n.cena };
      w.jizda = { usek: klic, spoj: akce.spoj };
      w.faze = klic === 'tam' ? 'jizda_tam' : 'jizda_zpet';
      w.cas = jizda.odjezd;
      w.omyly = 0;
      return { stav: s, udalost: 'nastup', ulozit: true, cena: n.cena };
    }

    case 'zachytVzpominku':
      if (v.faze !== 'jizda_tam' || v.vzpominka) return chyba(stav, 'nelze');
      w.vzpominka = true;
      return { stav: s, udalost: 'vzpominka', ulozit: true };

    case 'vystup': {
      if (!v.jizda) return chyba(stav, 'nelze');
      const u = rad.useky[v.jizda.usek];
      const jizda = usekJizdy(rad, v.jizda.spoj, u.od, u.do);
      w.cas = jizda.prijezd;
      w.faze = v.jizda.usek === 'tam' ? 'nizbor' : 'beroun_zpet';
      w.jizda = null;
      return { stav: s, ulozit: true };
    }

    case 'dojdiDoSklarny':
      if (v.faze !== 'nizbor') return chyba(stav, 'nelze');
      w.faze = 'sklarna';
      w.cas = Math.max(v.cas, rad.scenar.prichodSklarna);
      return { stav: s, ulozit: true };

    case 'zvolFormu':
      if (v.faze !== 'sklarna' || !FORMY[akce.forma]) return chyba(stav, 'nelze');
      if (v.dilna.davky) return chyba(stav, 'uz-foukano');
      w.dilna = { forma: akce.forma, davky: null, brus: null };
      return { stav: s, ulozit: true };

    case 'potvrdFoukani': {
      if (v.faze !== 'sklarna' || !v.dilna.forma || v.dilna.davky) return chyba(stav, 'nelze');
      const d = akce.davky;
      if (!Array.isArray(d) || d.length !== 3 || !d.every(Number.isFinite)) return chyba(stav, 'nelze');
      const h = vyhodnotFoukani(d);
      if (!h.ok) return { stav, chyba: 'tvar', strany: h.strany };
      w.dilna.davky = d.slice();
      w.dilna.brus = novyBrus();
      return { stav: s, udalost: 'vychladnuti', ulozit: true };
    }

    case 'brousit': {
      if (v.faze !== 'sklarna' || !v.dilna.brus || hotovyBrus(v.dilna.brus)) return chyba(stav, 'nelze');
      const r = brusKrok(v.dilna.brus, akce.uhel);
      if (!r.ok) return { stav, chyba: 'brus-' + r.duvod, znacka: r.znacka };
      w.dilna.brus = r.brus;
      if (hotovyBrus(r.brus)) {
        w.sklo = vyrobek(v.dilna.forma, v.dilna.davky, r.brus);
        // práce v dílně trvá do konce směny (u druhého pokusu o 20 min déle) – hodiny v HUD to ukážou hned
        w.cas = Math.max(v.cas, rad.scenar.konecPrace + v.posun);
        // Vitrína profilu: jeden výrobek na výpravu (druhý pokus ho nahradí).
        s.profil.vitrina = s.profil.vitrina.filter((x) => x.vyprava !== v.cislo);
        s.profil.vitrina.push({ vyprava: v.cislo, sklo: w.sklo });
        return { stav: s, udalost: 'hotovo-sklo', znacka: r.znacka, ulozit: true };
      }
      return { stav: s, udalost: 'ploska', znacka: r.znacka, ulozit: true };
    }

    case 'druhyPokus':
      // Dobrovolný druhý pokus: posun o 20 herních minut je vidět předem (UI ukazuje nový čas a co se zmešká).
      if (v.faze !== 'sklarna' || !v.sklo || v.pokus !== 1) return chyba(stav, 'nelze');
      w.zaloha = kopie({ ...v, zaloha: null });
      w.posun = v.posun + rad.scenar.druhyPokusPosun;
      w.pokus = 2;
      w.dilna = { forma: null, davky: null, brus: null };
      return { stav: s, ulozit: true };

    case 'odnesNaNadrazi': {
      if (v.faze !== 'sklarna' || !v.sklo) return chyba(stav, 'nelze');
      // rozpracovaný druhý kus zůstane v dílně, odnáší se poslední hotový
      w.faze = 'nadrazi_zpet';
      w.cas = Math.max(v.cas, rad.scenar.konecPrace + v.posun + rad.scenar.cestaNaNadrazi);
      w.dilna = { forma: null, davky: null, brus: null };
      return { stav: s, ulozit: true };
    }

    case 'vratPredRozhodnuti':
      if (!v.zaloha) return chyba(stav, 'nelze');
      s.vyprava = kopie(v.zaloha);
      s.vyprava.omyly = 0;
      s.vyprava.zaloha = null;
      // vitrína musí odpovídat obnovené výpravě
      s.profil.vitrina = s.profil.vitrina.filter((x) => x.vyprava !== v.cislo);
      if (s.vyprava.sklo) s.profil.vitrina.push({ vyprava: v.cislo, sklo: s.vyprava.sklo });
      return { stav: s, udalost: 'navrat', ulozit: true };

    case 'dojdiKBrane':
      if (v.faze !== 'beroun_zpet') return chyba(stav, 'nelze');
      w.faze = 'finale';
      w.cas = v.cas + rad.scenar.cestaKBrane;
      return { stav: s, ulozit: true };

    case 'vyresHadanku': {
      if (v.faze !== 'finale' || !platnyVyrobek(v.sklo)) return chyba(stav, 'nelze');
      if (!vyreseno(v.sklo, akce.otoceni)) return chyba(stav, 'nevyreseno');
      const nova = !s.profil.odmeny[ODMENA_ID];
      if (nova) s.profil.odmeny[ODMENA_ID] = { hodina: HODINA, vyprava: v.cislo };
      w.faze = 'hotovo';
      return { stav: s, udalost: nova ? 'hodina' : 'hodina-uz', ulozit: true };
    }

    case 'novaVyprava':
      if (v.faze !== 'hotovo') return chyba(stav, 'nelze');
      s.vyprava = novaVyprava(rad, v.cislo + 1, true);
      s.vyprava.smer = true; // směr už zná; jde rovnou obloukem k nádraží
      return { stav: s, ulozit: true };

    default:
      return chyba(stav, 'neznama-akce');
  }
}

/** Kontrola tvaru načteného stavu (ochrana před poškozeným záznamem). */
export function platnyStav(rad, s) {
  if (!s || typeof s !== 'object' || s.verze !== VERZE) return false;
  const p = s.profil, v = s.vyprava;
  if (!p || typeof p.odmeny !== 'object' || p.odmeny === null || !Array.isArray(p.vitrina)) return false;
  if (!v || !FAZE.includes(v.faze) || !Number.isInteger(v.cas) || !Number.isFinite(v.penize)) return false;
  if (v.penize < 0 || v.penize > rad.postava.rozpocet) return false;
  if (typeof v.jizdenky !== 'object' || v.jizdenky === null) return false;
  const utraceno = Object.values(v.jizdenky).reduce((a, j) => a + (j && j.cena || 0), 0);
  if (utraceno + v.penize !== rad.postava.rozpocet) return false;
  if (v.sklo && !platnyVyrobek(v.sklo)) return false;
  if (['finale', 'hotovo', 'nadrazi_zpet', 'jizda_zpet', 'beroun_zpet'].includes(v.faze) && !v.sklo) return false;
  if (v.jizda && !najdiSpoj(rad, v.jizda.spoj)) return false;
  if ((v.faze === 'jizda_tam' || v.faze === 'jizda_zpet') && !v.jizda) return false;
  if (!v.dilna || typeof v.dilna !== 'object') return false;
  return true;
}
