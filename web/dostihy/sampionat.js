// Šampionát Zlatá podkova Posázaví: seriál čtyř dostihů se stálými soupeři a body (bez DOM, testuje se v Node).
// Každá další sezóna je těžší (soupeři silnější), takže na vyšší sezóny je potřeba kůň s talentem z chovu.
import { STROP_SOUPERU } from './dostihy.js';

export const novaSezona = (sezona = 1) => ({ sezona, kolo: 0, body: {}, mista: [] });

// Síla soupeřů v sezóně (náhoda kolísá v každém kole)
export function souperiKola(sp, sezona, r = Math.random) {
  return sp.souperi.map((s) => {
    const zaklad = Math.min(STROP_SOUPERU, s.zaklad + sp.rust * Math.min(sp.maxRust ?? 99, sezona - 1)) + (r() - 0.5) * 2 * sp.rozptyl;
    const v = () => Math.max(0, Math.min(STROP_SOUPERU, zaklad + (r() - 0.5) * 1.2));
    return { ...s, rychlost: v(), kondice: v(), skok: v() };
  });
}
export function ligaKola(sp, stavSp, r = Math.random) {
  const k = sp.kola[stavSp.kolo % sp.kola.length];
  return {
    id: sp.id, nazev: k.nazev, ikona: sp.ikona, delka: k.delka, prekazky: k.prekazky, presnost: sp.presnost, pomoc: 0, gumicka: false,
    souperi: sp.souperi.map(() => [0, 0]), pripraveni: souperiKola(sp, stavSp.sezona, r), kolo: stavSp.kolo,
  };
}
// Zapíše výsledek kola: poradi = [{ jmeno, hrac }] → body; vrátí { body, misto }
export function zapisKolo(sp, stavSp, poradi) {
  const klic = (k) => (k.hrac ? '★' : k.jmeno);
  poradi.forEach((k, i) => { stavSp.body[klic(k)] = (stavSp.body[klic(k)] || 0) + (sp.body[i] || 0); });
  const misto = poradi.findIndex((k) => k.hrac) + 1;
  stavSp.mista.push(misto);
  stavSp.kolo++;
  return { body: sp.body[misto - 1] || 0, misto };
}
// Tabulka: [{ jmeno, body, hrac }] seřazená (při rovnosti bodů vyhrává hráčka – domácí výhoda)
export function tabulka(sp, stavSp, jmenoHrace = 'ty') {
  const t = [{ jmeno: jmenoHrace, body: stavSp.body['★'] || 0, hrac: true }, ...sp.souperi.map((s) => ({ jmeno: s.jmeno, body: stavSp.body[s.jmeno] || 0, hrac: false }))];
  return t.sort((a, b) => b.body - a.body || (b.hrac ? 1 : 0) - (a.hrac ? 1 : 0));
}
export const konecSezony = (sp, stavSp) => stavSp.kolo >= sp.kola.length;
