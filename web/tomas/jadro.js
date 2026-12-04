// Jádro: stav postupu (localStorage), metrika porozumění, výběr úloh, odznaky a souhrn pro rodiče. Bez DOM.

export const KLIC = 'tomas-v1';
export const KOLO = 8;            // úloh v jednom kole tréninku
export const KONTROLA_ULOH = 6;   // úloh v kontrole (souboj s kometou)
export const KONTROLA_ZIVOTY = 2; // smí udělat 1 chybu
export const ODEMKNI_KONTROLU = 60; // % porozumění, od kdy jde na kontrolu
export const ZVLADNUTO = 85;      // % = „mistr“
export const VET_DENNE = 5;

export const dnes = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const denMinus = (s, n) => { const d = new Date(s + 'T12:00:00'); d.setDate(d.getDate() - n); return dnes(d); };
const dnyMezi = (a, b) => Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 864e5);

export function novyStav() {
  return { verze: 1, xp: 0, temata: {}, dny: {}, chyby: [], pasti: {}, zameny: {}, odznaky: {}, vety: {}, vetyDne: null, pevne: {}, ukoly: {}, listy: {}, vyzva: null, karty: {}, album: null, zalozeno: dnes() };
}
export function nacti(uloziste) {
  try { const s = JSON.parse(uloziste.getItem(KLIC)); if (s && s.verze === 1) return { ...novyStav(), ...s }; } catch (e) { /* prázdné nebo poškozené */ }
  return novyStav();
}
export function uloz(uloziste, st) { try { uloziste.setItem(KLIC, JSON.stringify(st)); } catch (e) { /* plné nebo zakázané */ } }

export function tema(st, tid) {
  return (st.temata[tid] = st.temata[tid] || { lekce: null, dov: {}, kontrola: null, cas: 0, uloh: 0, spravne: 0, posledni: null });
}
const den = (st, d = dnes()) => (st.dny[d] = st.dny[d] || { cas: 0, uloh: 0, spravne: 0, vety: 0 });

// ---------- metrika porozumění ----------
// Každá dovednost má skóre s ∈ [0, 1]. Napoprvé správně bez nápovědy ho zvedne hodně, s nápovědou nebo
// napodruhé málo, chyba ho sníží. Po 3 dnech bez procvičení pomalu klesá (připomínka zopakovat).
export function aktualizujDovednost(d, vysledek, kdy = dnes()) {
  d.s = d.s || 0; d.n = (d.n || 0) + 1; d.ok = d.ok || 0;
  if (vysledek === 'ok') { d.s += (1 - d.s) * 0.34; d.ok++; }
  else if (vysledek === 'castecne') d.s += (1 - d.s) * 0.08;
  else d.s *= 0.6;
  d.s = Math.round(d.s * 1000) / 1000;
  d.last = kdy;
  return d;
}
export function skoreDovednosti(d, kdy = dnes()) {
  if (!d || !d.n) return 0;
  const pauza = d.last ? Math.max(0, dnyMezi(d.last, kdy) - 3) : 0;
  return d.s * Math.pow(0.97, pauza);
}
// Porozumění tématu v % (0–100). Brief tvoří 10 %, zbytek průměr dovedností.
export function porozumeni(st, t, kdy = dnes()) {
  const ts = st.temata[t.id];
  if (!ts) return 0;
  const dov = t.dovednosti.map((d) => skoreDovednosti(ts.dov[d.id], kdy));
  const prumer = dov.reduce((a, b) => a + b, 0) / dov.length;
  return Math.round((ts.lekce ? 10 : 0) + prumer * 90);
}
export function uroven(p) {
  if (p >= ZVLADNUTO) return { id: 'mistr', nazev: 'Mistr', barva: 'zlata' };
  if (p >= 60) return { id: 'umim', nazev: 'Umím', barva: 'zelena' };
  if (p >= 30) return { id: 'rozumim', nazev: 'Rozumím', barva: 'modra' };
  if (p > 0) return { id: 'zacinam', nazev: 'Začínám', barva: 'fialova' };
  return { id: 'nic', nazev: 'Neprozkoumáno', barva: 'seda' };
}
export function stavTematu(st, t) {
  const ts = st.temata[t.id];
  if (!ts) return 'nezacato';
  if (ts.kontrola && ts.kontrola.splneno) return 'zvladnuto';
  if (Object.keys(ts.dov).length) return 'procvicuje';
  if (ts.lekce) return 'brief';
  return 'nezacato';
}
export const STAV_TEXT = { nezacato: 'nezačato', brief: 'brief přečten', procvicuje: 'procvičuje', zvladnuto: 'kontrola splněna' };

// ---------- výběr úloh ----------
// Dovednosti se otevírají postupně: dokud neumí první (s < 0.5), ty o dvě a víc dál chodí jen zřídka.
export function vahyDovednosti(st, t) {
  const ts = tema(st, t.id);
  const s = t.dovednosti.map((d) => (ts.dov[d.id] ? ts.dov[d.id].s : 0));
  let prvniNeumi = s.findIndex((x) => x < 0.5);
  if (prvniNeumi < 0) prvniNeumi = s.length;
  return s.map((x, i) => (1.08 - x) * (i <= prvniNeumi + 1 ? 1 : 0.15));
}
export function vyberDovednost(st, t, nahoda = Math.random, minula = null) {
  const v = vahyDovednosti(st, t);
  if (minula != null && v.length > 1) v[minula] *= 0.3;
  let r = nahoda() * v.reduce((a, b) => a + b, 0);
  for (let i = 0; i < v.length; i++) { r -= v[i]; if (r <= 0) return i; }
  return v.length - 1;
}
// Pořadí dovedností pro kontrolu: každá jednou, dokud nevyjde 6 úloh, slabší dřív.
export function planKontroly(st, t, n = KONTROLA_ULOH) {
  const ts = tema(st, t.id);
  const idx = t.dovednosti.map((d, i) => i).sort((a, b) => (ts.dov[t.dovednosti[a].id]?.s || 0) - (ts.dov[t.dovednosti[b].id]?.s || 0));
  const plan = [];
  while (plan.length < n) plan.push(...idx);
  return plan.slice(0, n).sort(() => Math.random() - 0.5);
}

// ---------- zápis výsledků ----------
export function zapisUlohu(st, { tid, did, vysledek, cas = 0, chyba = null, past = null, zamena = null }) {
  const ts = tema(st, tid), d = den(st);
  aktualizujDovednost(ts.dov[did] = ts.dov[did] || {}, vysledek);
  ts.uloh++; d.uloh++; ts.posledni = dnes();
  if (vysledek === 'ok') { ts.spravne++; d.spravne++; }
  if (chyba) { st.chyby.unshift({ kdy: dnes(), tid, did, ...chyba }); st.chyby.length = Math.min(st.chyby.length, 60); }
  if (past) { const k = `${tid}|${past}`; st.pasti[k] = (st.pasti[k] || 0) + 1; }
  if (zamena) for (const [o, dal] of zamena) { const k = `${o}>${dal}`; st.zameny[k] = (st.zameny[k] || 0) + 1; }
  return ts.dov[did];
}
export function pridejCas(st, tid, ms) {
  if (!ms || ms < 0) return;
  den(st).cas += ms;
  if (tid) tema(st, tid).cas += ms;
}
export function pridejXP(st, n) { st.xp = (st.xp || 0) + n; }

export const HODNOSTI = [[0, 'Kadet'], [200, 'Pilot'], [600, 'Navigátor'], [1200, 'Kapitán'], [2000, 'Velitel'], [3500, 'Admirál'], [5500, 'Legenda vesmíru']];
export function hodnost(xp) {
  let i = 0;
  while (i + 1 < HODNOSTI.length && xp >= HODNOSTI[i + 1][0]) i++;
  const dalsi = HODNOSTI[i + 1];
  return { nazev: HODNOSTI[i][1], od: HODNOSTI[i][0], do: dalsi ? dalsi[0] : null, dalsi: dalsi ? dalsi[1] : null };
}

// Den se počítá do řady, když udělal aspoň 10 úloh nebo splnil Věty dne.
export const denAktivni = (d) => !!d && (d.uloh >= 10 || d.vety >= VET_DENNE);
export function rada(st, kdy = dnes()) {
  let n = 0, d = denAktivni(st.dny[kdy]) ? kdy : denMinus(kdy, 1);
  while (denAktivni(st.dny[d])) { n++; d = denMinus(d, 1); }
  return n;
}

// ---------- Věty dne ----------
// Pět vět denně, nejdřív ty, které ještě nedělal, pak ty, kde chyboval.
export function vetyDne(st, pocetVet, kdy = dnes(), nahoda = Math.random) {
  if (st.vetyDne && st.vetyDne.datum === kdy) return st.vetyDne;
  const skore = (i) => { const v = st.vety[i]; return v ? (v.ok ? 2 + v.ok : 1) + nahoda() * 0.5 : nahoda() * 0.5; };
  const idx = [...Array(pocetVet).keys()].sort((a, b) => skore(a) - skore(b)).slice(0, VET_DENNE);
  st.vetyDne = { datum: kdy, idx, hotovo: 0, chyb: 0 };
  return st.vetyDne;
}
export function zapisVetu(st, i, ok) {
  const v = (st.vety[i] = st.vety[i] || { n: 0, ok: 0 });
  v.n++; if (ok) v.ok++;
}

// ---------- odznaky ----------
export const ODZNAKY = {
  brief: { ikona: '📖', nazev: 'Čtenář briefů', popis: 'Přečetl první brief.' },
  cisto: { ikona: '✨', nazev: 'Čisté kolo', popis: 'Kolo tréninku bez jediné chyby.' },
  kometa: { ikona: '☄️', nazev: 'Lovec komet', popis: 'Porazil první kometu Popletu.' },
  vety: { ikona: '✏️', nazev: 'Rozborář', popis: 'Splnil Věty dne.' },
  rada3: { ikona: '🔥', nazev: 'Tři dny v řadě', popis: 'Trénoval tři dny za sebou.' },
  rada7: { ikona: '🚀', nazev: 'Týden v řadě', popis: 'Trénoval sedm dní za sebou.' },
  sto: { ikona: '💯', nazev: 'Stovka', popis: 'Vyřešil 100 úloh.' },
  pomer: { ikona: '⚖️', nazev: 'Pán poměrů', popis: 'Poměr, rozdělení a zvětšení na úrovni Mistr.' },
  skladba: { ikona: '🧩', nazev: 'Mistr skladby', popis: 'Podmět, přísudek, předmět i přívlastek na úrovni Mistr.' },
  bonus: { ikona: '🌌', nazev: 'Průzkumník galaxie', popis: 'Prošel první bonusovou kapitolu.' },
  generalka: { ikona: '🎯', nazev: 'Připraven na přijímačky', popis: 'Splnil kontrolu v úlohách z přijímaček.' },
};
// Vrací nově získané odznaky.
export function zkontrolujOdznaky(st, kurz, udalost = {}) {
  const nove = [];
  const dej = (id) => { if (!st.odznaky[id]) { st.odznaky[id] = dnes(); nove.push(id); } };
  const t = (id) => kurz.tema(id);
  const mistr = (ids) => ids.every((id) => t(id) && porozumeni(st, t(id)) >= ZVLADNUTO);
  if (Object.values(st.temata).some((x) => x.lekce)) dej('brief');
  if (udalost.cisteKolo) dej('cisto');
  if (Object.values(st.temata).some((x) => x.kontrola && x.kontrola.splneno)) dej('kometa');
  if (Object.values(st.dny).some((d) => d.vety >= VET_DENNE)) dej('vety');
  const r = rada(st);
  if (r >= 3) dej('rada3');
  if (r >= 7) dej('rada7');
  if (Object.values(st.temata).reduce((a, x) => a + x.uloh, 0) >= 100) dej('sto');
  if (mistr(['pomer', 'rozdel', 'zvetseni'])) dej('pomer');
  if (mistr(['podmet', 'prisudek', 'predmet', 'privlastek'])) dej('skladba');
  if (kurz.predmety.bonus && kurz.predmety.bonus.temata.some((x) => st.temata[x.id]?.uloh >= 5)) dej('bonus');
  if (st.temata.prijimacky?.kontrola?.splneno) dej('generalka');
  return nove;
}

// ---------- Velká výzva (odměna od rodičů) ----------
// Splněno, když jsou všechna témata vybraných předmětů najednou nad prahem. Pak se zapíše datum a už se neodebere.
export function stavVyzvy(st, kurz, kdy = dnes()) {
  const v = kurz.vyzva;
  if (!v) return null;
  const temata = v.predmety.flatMap((p) => kurz.predmety[p].temata).map((t) => ({ id: t.id, nazev: t.nazev, ikona: t.ikona, p: porozumeni(st, t, kdy) }));
  const nad = temata.filter((t) => t.p >= v.prah).length;
  const chybi = temata.filter((t) => t.p < v.prah).sort((a, b) => b.p - a.p);
  const prumer = Math.round(temata.reduce((a, t) => a + Math.min(t.p, v.prah), 0) / temata.length / v.prah * 100);
  return { ...v, temata, nad, celkem: temata.length, chybi, prumer, splneno: st.vyzva?.splneno || null, hotovoTed: nad === temata.length };
}
// Vrací true, když byla výzva právě teď splněna (poprvé).
export function zkontrolujVyzvu(st, kurz) {
  const s = stavVyzvy(st, kurz);
  if (!s || st.vyzva?.splneno || !s.hotovoTed) return false;
  st.vyzva = { splneno: dnes() };
  return true;
}

// ---------- Album vesmírných karet ----------
// Karta planety: porozumění aspoň `prah` a poražená kometa. Získaná karta zůstává, ale „bledne“, když planeta spadne pod prah.
// Album (skutečná odměna) = všechny karty planet z `predmety` získané a zároveň lesklé.
export function stavAlba(st, kurz, kdy = dnes()) {
  const a = kurz.vyzva?.album;
  if (!a) return null;
  const karty = [];
  for (const [pid, p] of Object.entries(kurz.predmety)) for (const t of p.temata) {
    const k = a.karty[t.id];
    if (!k) continue;
    const pr = porozumeni(st, t, kdy), kometa = !!st.temata[t.id]?.kontrola?.splneno;
    karty.push({ ...k, id: t.id, tema: t.id, nazevTematu: t.nazev, predmet: pid, hlavni: a.predmety.includes(pid), p: pr, kometa, muze: pr >= a.prah && kometa, ziskana: st.karty?.[t.id] || null, lesk: pr >= a.prah });
  }
  const komety = Object.values(st.temata).filter((x) => x.kontrola?.splneno).length, r = rada(st, kdy);
  for (const s of a.specialni || []) {
    const ted = s.podminka === 'rada' ? r : komety;
    karty.push({ ...s, specialni: true, hlavni: false, postup: Math.min(ted, s.kolik), muze: ted >= s.kolik, ziskana: st.karty?.[s.id] || null, lesk: true });
  }
  const hl = karty.filter((k) => k.hlavni);
  // Cíle: všechny hlavní karty získané a jejich planety najednou aspoň na prah cíle.
  const cile = (a.cile || []).map((c) => { const nad = hl.filter((k) => k.ziskana && k.p >= c.prah).length; return { ...c, nad, hotovoTed: nad === hl.length }; });
  const cil = cile.find((c) => c.id === st.album?.cil) || null;
  return { ...a, karty, cile, cil, hlavni: { celkem: hl.length, ziskano: hl.filter((k) => k.ziskana).length, lesk: hl.filter((k) => k.ziskana && k.lesk).length }, ziskano: karty.filter((k) => k.ziskana).length, celkem: karty.length, splneno: st.album?.splneno || null };
}
// Rozdá nové karty; vrací { nove: [karty], album: true když byl zvolený cíl právě splněn, volba: true když je splněn první cíl a Tomáš si ještě nevybral }.
export function zkontrolujKarty(st, kurz) {
  const s = stavAlba(st, kurz);
  if (!s) return { nove: [], album: false };
  st.karty = st.karty || {};
  const nove = s.karty.filter((k) => !k.ziskana && k.muze);
  for (const k of nove) { st.karty[k.id] = dnes(); k.ziskana = st.karty[k.id]; }
  let album = false, volba = false;
  const s2 = stavAlba(st, kurz);
  if (!s2.splneno) {
    if (s2.cil && s2.cil.hotovoTed) { st.album = { ...st.album, splneno: dnes() }; album = true; }
    else if (!s2.cil && s2.cile.some((c) => c.hotovoTed) && st.album?.odlozeno !== dnes()) volba = true;
  }
  return { nove, album, volba };
}
// Tomáš si vybere cíl alba (jde měnit, dokud není splněný).
export function zvolCil(st, id) {
  if (st.album?.splneno) return false;
  st.album = { ...(st.album || {}), cil: id };
  return true;
}

// ---------- úkoly od učitelů ----------
export function ukoly(st, kurz, kdy = dnes()) {
  return (kurz.ukoly.ukoly || []).filter((u) => (!u.od || u.od <= kdy) && (!u.do || u.do >= kdy)).map((u) => {
    let hotovo = false, postup = '';
    if (u.rucne) hotovo = !!st.ukoly?.[u.id];
    else if (u.sada) {
      const ul = kurz.sady[u.sada].ulohy, n = ul.filter((x) => st.pevne?.[x.id]?.n).length;
      hotovo = n >= ul.length; postup = `${n}/${ul.length}`;
    } else if (u.list) {
      const s = stavListu(st, kurz.ukoly.listy[u.list]);
      hotovo = s.hotovo; postup = s.postup;
    } else if (u.tema) {
      // Počítají se jen generované úlohy tréninku, ne pevné sady (ty má vlastní úkol).
      const t = kurz.tema(u.tema), dov = st.temata[u.tema]?.dov || {};
      const n = t.dovednosti.filter((d) => !d.zdroj && (!u.dovednosti || u.dovednosti.includes(d.id))).reduce((a, d) => a + (dov[d.id]?.n || 0), 0);
      hotovo = n >= u.uloh; postup = `${Math.min(n, u.uloh)}/${u.uloh}`;
    }
    return { ...u, hotovo, postup, kdy: st.ukoly?.[u.id] || null };
  });
}

// Pracovní list: kolik je vyplněno v každé sekci a jestli je splněno minimum.
export const vyplneno = (text) => String(text || '').trim().length >= 3;
export function stavListu(st, list) {
  const odp = st.listy?.[list.id]?.odpovedi || {};
  const sekce = list.sekce.map((s) => ({ id: s.id, nadpis: s.nadpis, min: s.min || 0, celkem: s.polozky.length, vyplneno: s.polozky.filter((q) => vyplneno(odp[q.id])).length }));
  const povinne = sekce.filter((s) => s.min);
  return { sekce, hotovo: povinne.every((s) => s.vyplneno >= s.min), postup: povinne.map((s) => `${Math.min(s.vyplneno, s.min)}/${s.min}`).join(' · '), upraveno: st.listy?.[list.id]?.upraveno || null };
}

// ---------- doporučení ----------
export const PORADI = { mat: ['pomer', 'rozdel', 'zvetseni', 'meritko', 'procenta', 'finance', 'umernost', 'prijimacky'], cj: ['skladba', 'podmet', 'prisudek', 'predmet', 'privlastek', 'urceni', 'rozbor'] };
export function doporuceneTema(st, kurz, predmet) {
  for (const id of PORADI[predmet]) { const t = kurz.tema(id); if (t && porozumeni(st, t) < 80) return t; }
  // Vše umí: nejslabší (nebo nejdéle neprocvičované).
  return PORADI[predmet].map((id) => kurz.tema(id)).filter(Boolean).sort((a, b) => porozumeni(st, a) - porozumeni(st, b))[0];
}

const ZAMENY_TEXT = {
  po: 'podmět', pr: 'přísudek', pt: 'předmět', pa: 'přívlastek', pk: 'přívlastek shodný', pn: 'přívlastek neshodný', x: 'nebarvené / jiný člen',
};
export function popisZameny(k) {
  const [o, d] = k.split('>');
  if (d === 'x') return `${ZAMENY_TEXT[o]} přehlédne (nechá nebarvený)`;
  if (o === 'x') return `označí jako ${ZAMENY_TEXT[d]} slovo, které jím není`;
  return `${ZAMENY_TEXT[o]} splete s: ${ZAMENY_TEXT[d]}`;
}

// Souhrn pro rodiče: strukturovaná data (obrazovka i text ke zkopírování).
export function souhrn(st, kurz, kdy = dnes()) {
  const dny14 = [...Array(14).keys()].reverse().map((i) => { const d = denMinus(kdy, i); return { den: d, ...(st.dny[d] || { cas: 0, uloh: 0, spravne: 0, vety: 0 }) }; });
  const vse = Object.values(st.dny);
  const celkem = { cas: vse.reduce((a, d) => a + d.cas, 0), uloh: vse.reduce((a, d) => a + d.uloh, 0), spravne: vse.reduce((a, d) => a + d.spravne, 0), dnu: vse.filter((d) => d.uloh || d.cas > 60000).length };
  const predmety = Object.values(kurz.predmety).map((p) => ({
    id: p.predmet, nazev: p.nazev,
    temata: p.temata.map((t) => {
      const ts = st.temata[t.id] || { uloh: 0, spravne: 0, cas: 0, dov: {} };
      return {
        id: t.id, nazev: t.nazev, ikona: t.ikona, porozumeni: porozumeni(st, t, kdy), stav: stavTematu(st, t), uloh: ts.uloh, uspesnost: ts.uloh ? Math.round(100 * ts.spravne / ts.uloh) : null,
        cas: ts.cas, posledni: ts.posledni,
        dovednosti: t.dovednosti.map((d) => ({ nazev: d.nazev, s: Math.round(100 * skoreDovednosti(ts.dov[d.id], kdy)), n: ts.dov[d.id]?.n || 0, ok: ts.dov[d.id]?.ok || 0 })),
      };
    }),
  }));
  const slabe = [];
  for (const p of predmety) for (const t of p.temata) for (const d of t.dovednosti) if (d.n >= 3 && d.s < 50) slabe.push({ tema: t.nazev, dovednost: d.nazev, s: d.s, n: d.n, uspesnost: Math.round(100 * d.ok / d.n) });
  slabe.sort((a, b) => a.s - b.s);
  const pasti = Object.entries(st.pasti).map(([k, n]) => { const [tid, msg] = [k.slice(0, k.indexOf('|')), k.slice(k.indexOf('|') + 1)]; return { tema: kurz.tema(tid)?.nazev || tid, msg, n }; }).sort((a, b) => b.n - a.n).slice(0, 6);
  const zameny = Object.entries(st.zameny).filter(([k]) => k.split('>')[0] !== k.split('>')[1]).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([k, n]) => ({ text: popisZameny(k), n }));
  return { kdy, celkem, dny14, predmety, slabe: slabe.slice(0, 6), pasti, zameny, chyby: st.chyby.slice(0, 10), rada: rada(st, kdy), ukoly: ukoly(st, kurz, kdy), vyzva: stavVyzvy(st, kurz, kdy), album: stavAlba(st, kurz, kdy), doporuceni: doporuceni(st, kurz, predmety, slabe, kdy) };
}

function doporuceni(st, kurz, predmety, slabe, kdy) {
  const r = [];
  const tm = (id) => predmety.flatMap((p) => p.temata).find((t) => t.id === id);
  const dny7 = [...Array(7).keys()].filter((i) => denAktivni(st.dny[denMinus(kdy, i)])).length;
  if (!Object.keys(st.temata).length) return ['Zatím nezačal. Doporučujeme začít briefem „Poměr a krácení“ a „Věta a skladební dvojice“ – každý zabere asi 5 minut.'];
  const neh = ukoly(st, kurz, kdy).filter((u) => !u.hotovo);
  if (neh.length) r.push(`Úkoly od učitelky zatím nesplněné: ${neh.map((u) => u.text.replace(/<[^>]+>/g, '')).join('; ')}.`);
  if (dny7 < 3) r.push(`Za posledních 7 dní trénoval ${dny7}× – ideální je krátce (10–15 minut) každý den.`);
  for (const id of ['pomer', 'rozdel', 'zvetseni', 'meritko']) {
    const t = tm(id);
    if (t && t.stav === 'nezacato') { r.push(`Ještě neotevřel téma „${t.nazev}“, které ve škole probírali – stojí za to začít briefem.`); break; }
  }
  const pomer = ['pomer', 'rozdel', 'zvetseni'].map(tm).filter(Boolean);
  const pomerPrumer = Math.round(pomer.reduce((a, t) => a + t.porozumeni, 0) / pomer.length);
  if (pomerPrumer >= ZVLADNUTO) r.push(`Poměr má zvládnutý (${pomerPrumer} %), na opravu testu z poměru je připravený.`);
  else if (pomerPrumer > 0) r.push(`Poměr (zvětšení, zmenšení, rozdělení) je na ${pomerPrumer} %. Před opravou testu doporučujeme dotáhnout aspoň na 85 %.`);
  if (slabe.length) r.push(`Nejvíc chybuje v: ${slabe.slice(0, 3).map((s) => `${s.dovednost} (${s.tema})`).join(', ')}. Pomůže projít s ním postup u jedné úlohy nahlas.`);
  const vetyDnu = [...Array(7).keys()].filter((i) => (st.dny[denMinus(kdy, i)]?.vety || 0) >= VET_DENNE).length;
  if (vetyDnu < 4) r.push(`Věty dne (5 vět rozboru) splnil za poslední týden ${vetyDnu}×. Pan učitel doporučuje pár vět denně.`);
  const cermat = tm('prijimacky');
  if (cermat && pomerPrumer >= 60 && cermat.stav === 'nezacato') r.push('Je čas zkusit úlohy jako z přijímaček – a k tomu klidně jeden starší test z prijimacky.cermat.cz na papír.');
  const stare = predmety.flatMap((p) => p.temata).filter((t) => t.posledni && dnyMezi(t.posledni, kdy) >= 5 && t.porozumeni < ZVLADNUTO);
  if (stare.length) r.push(`Dlouho neopakoval: ${stare.map((t) => t.nazev).join(', ')}.`);
  if (!r.length) r.push('Jde mu to skvěle. Stačí udržovat krátký denní trénink a pochválit ho.');
  return r;
}

export function minuty(ms) { const m = Math.round(ms / 60000); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60} min`; }

export function souhrnText(s, jmeno = 'Tomáš') {
  const radky = [`Souhrn doučování – ${jmeno} (${s.kdy})`, '', `Celkem: ${minuty(s.celkem.cas)} aktivně, ${s.celkem.dnu} dní, ${s.celkem.uloh} úloh, úspěšnost ${s.celkem.uloh ? Math.round(100 * s.celkem.spravne / s.celkem.uloh) : 0} %. Řada dní: ${s.rada}.`, ''];
  for (const p of s.predmety) {
    radky.push(p.nazev.toUpperCase());
    for (const t of p.temata) radky.push(`- ${t.nazev}: ${t.porozumeni} % (${STAV_TEXT[t.stav]}${t.uloh ? `, ${t.uloh} úloh, ${t.uspesnost} % správně, ${minuty(t.cas)}` : ''})`);
    radky.push('');
  }
  if (s.slabe.length) { radky.push('Kde chybuje:'); for (const x of s.slabe) radky.push(`- ${x.dovednost} (${x.tema}): ${x.uspesnost} % správně z ${x.n}`); radky.push(''); }
  if (s.pasti.length) { radky.push('Typické chyby:'); for (const x of s.pasti) radky.push(`- ${x.msg} (${x.n}×)`); radky.push(''); }
  if (s.zameny.length) { radky.push('Větná skladba – záměny:'); for (const x of s.zameny) radky.push(`- ${x.text} (${x.n}×)`); radky.push(''); }
  if (s.ukoly.length) { radky.push('Úkoly od učitelky:'); for (const u of s.ukoly) radky.push(`- [${u.hotovo ? 'x' : ' '}] ${u.text.replace(/<[^>]+>/g, '')}${u.postup ? ` (${u.postup})` : ''}`); radky.push(''); }
  if (s.vyzva) { radky.push(`${s.vyzva.nazev} (${s.vyzva.odmena}): ${s.vyzva.splneno ? `SPLNĚNO ${s.vyzva.splneno}` : `${s.vyzva.nad}/${s.vyzva.celkem} témat nad ${s.vyzva.prah} %`}`); radky.push(''); }
  radky.push('Doporučení:'); for (const x of s.doporuceni) radky.push(`- ${x}`);
  return radky.join('\n');
}
