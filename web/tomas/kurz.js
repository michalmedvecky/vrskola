// Kurz = data všech předmětů pohromadě + výroba úlohy pro danou dovednost. Bez DOM (testuje se v Node).
import { vytvor as vytvorMat, zamichej, vyber } from './mat.js';
import { parsujVetu, vyhovuje, vyberSlovoKUrceni, clenSlova, popisVety, vyberUrceni, DRUHY_PU } from './cj.js';

export function pripravKurz({ mat, cj, bonus, vety, cermat, finance, ukoly, vyzva }) {
  const predmety = { mat, cj, bonus };
  const mapa = {};
  for (const [id, l] of Object.entries(ukoly?.listy || {})) {
    l.id = id;
    for (const s of l.sekce) s.polozky = s.otazky.map((text, j) => ({ id: `${s.id}-${j + 1}`, text }));
  }
  for (const p of Object.values(predmety)) for (const t of p.temata) { t.predmet = p.predmet; mapa[t.id] = t; }
  return {
    predmety, pera: cj.pera, nazvyPer: Object.fromEntries(Object.entries(cj.pera).map(([k, v]) => [k, v.nazev])),
    vety: vety.vety.map(parsujVetu), cermat: cermat.ulohy,
    sady: { cermat: { ulohy: cermat.ulohy }, finance: finance || { ulohy: [] } },
    ukoly: ukoly || { ukoly: [] }, vyzva: vyzva || null,
    tema: (id) => mapa[id],
  };
}

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

// Věta jako HTML se zvýrazněným slovem (pro „urči“).
export function vetaHTML(veta, zvyrazni = -1, od = zvyrazni) {
  const slova = veta.slova.map((w, i) => (i === od ? '<mark>' : '') + esc(w.text) + (i === zvyrazni ? '</mark>' : '') + w.interp);
  return (veta.nevyj ? '' : '') + slova.join(' ');
}

// Otázka z teorie jako volba se zamíchanými možnostmi.
function teorie(o) {
  const poradi = zamichej(o.moznosti.map((m, i) => i));
  return { typ: 'volba', zadani: esc(o.text), moznosti: poradi.map((i) => esc(o.moznosti[i])), spravne: poradi.indexOf(o.spravne), kroky: o.vysvetleni ? [esc(o.vysvetleni)] : [], klic: o.text };
}

// Vybere položku tak, aby se neopakovalo to, co bylo nedávno (nedavne = Set klíčů).
function vyberNove(pole, klic, nedavne) {
  const nova = pole.filter((x) => !nedavne || !nedavne.has(klic(x)));
  return vyber(nova.length ? nova : pole);
}

// Úloha pro dovednost. ctx = { st, nedavne: Set }.
export function vytvorUlohu(kurz, t, dov, ctx = {}) {
  const nedavne = ctx.nedavne;
  let u;
  if (dov.gen) u = vytvorMat(dov.gen);
  else if (dov.geny) u = vytvorMat(vyber(dov.geny));
  else if (dov.zdroj) {
    const sada = kurz.sady[dov.zdroj], st = ctx.st, pevne = (st && st.pevne) || {};
    // Nejdřív neřešené, pak ty s chybou, nakonec vyřešené (u sady „vporadi“ v pořadí ze souboru).
    const skore = (x) => { const p = pevne[x.id]; return !p ? 0 : p.ok >= p.n ? 2 + p.ok : 1; };
    let pool = sada.ulohy.filter((x) => !nedavne || !nedavne.has(x.id));
    if (!pool.length) pool = sada.ulohy;
    const min = Math.min(...pool.map(skore));
    const kand = pool.filter((x) => skore(x) === min);
    const c = ctx.uloha ? sada.ulohy.find((x) => x.id === ctx.uloha) : sada.vporadi ? kand[0] : vyber(kand);
    u = { ...c, kroky: [...c.kroky], pevne: c.id, klic: c.id };
    if (c.kontext && sada.kontexty) u.kontextHTML = sada.kontexty[c.kontext];
    if (u.typ === 'volba') { const tt = teorie({ text: u.zadani, moznosti: u.moznosti, spravne: u.spravne }); u.moznosti = tt.moznosti; u.spravne = tt.spravne; }
  } else if (dov.typ === 'teorie') {
    u = teorie(vyberNove(t.otazky, (o) => o.text, nedavne));
  } else if (dov.typ === 'druhpu') {
    const kandidati = kurz.vety.map((v, i) => ({ v, i })).filter(({ v }) => vyhovuje(v, { musi: ['pudruh'] }));
    const { v, i } = vyberNove(kandidati, (x) => 'd' + x.i, nedavne);
    const z = vyberUrceni(v), kody = Object.keys(DRUHY_PU);
    const cast = v.slova.slice(z.od, z.k + 1).map((w) => w.text).join(' ');
    u = {
      typ: 'volba', zadani: `Jaké je to příslovečné určení?<div class='veta-velka'>${vetaHTML(v, z.k, z.od)}</div>`,
      moznosti: kody.map((c) => DRUHY_PU[c].nazev), spravne: kody.indexOf(z.druh), klic: 'd' + i,
      kroky: [`„${esc(cast)}“ je příslovečné určení <b>${DRUHY_PU[z.druh].nazev}</b> – ptáme se ${DRUHY_PU[z.druh].otazka}`].concat(v.pozn ? [v.pozn] : []),
    };
  } else if (dov.typ === 'rozbor' || dov.typ === 'urci') {
    const kandidati = kurz.vety.map((v, i) => ({ v, i })).filter(({ v }) => vyhovuje(v, dov.vety || {}));
    const { v, i } = vyberNove(kandidati, (x) => 'v' + x.i, nedavne);
    if (dov.typ === 'rozbor') {
      u = { typ: 'rozbor', veta: v, vetaIdx: i, pera: dov.pera, klic: 'v' + i, kroky: popisVety(v, dov.pera, kurz.nazvyPer).concat(v.pozn ? [v.pozn] : []) };
    } else {
      const k = vyberSlovoKUrceni(v, dov.moznosti), spravne = clenSlova(v.slova[k], dov.moznosti);
      u = {
        typ: 'volba', zadani: `Jaký větný člen je zvýrazněné slovo?<div class='veta-velka'>${vetaHTML(v, k)}</div>`,
        moznosti: dov.moznosti.map((p) => kurz.nazvyPer[p]), spravne: dov.moznosti.indexOf(spravne), klic: 'v' + i,
        urci: { ocek: spravne, moznosti: dov.moznosti },
        kroky: [`„${esc(v.slova[k].text)}“ je ${kurz.nazvyPer[spravne]}${spravne !== 'x' ? ` – ${kurz.pera[spravne].otazka}` : ''}.`, ...popisVety(v, dov.moznosti.filter((p) => p !== 'x'), kurz.nazvyPer)].concat(v.pozn ? [v.pozn] : []),
      };
    }
  } else throw new Error('neznámý typ dovednosti ' + JSON.stringify(dov));
  u.tid = t.id; u.did = dov.id;
  if (!u.klic) u.klic = u.gen + ':' + u.zadani;
  return u;
}

// Text úlohy bez HTML (do seznamu chyb pro rodiče).
export function cistyText(html) {
  return String(html).replace(/<span class="zl"><span>(\d+)<\/span><span>(\d+)<\/span><\/span>/g, '$1/$2').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/\s+/g, ' ').trim();
}
