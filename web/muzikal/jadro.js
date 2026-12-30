// Jádro: stav postupu, metrika porozumění, připravenost na zkoušku a plán do termínu, sloučení stavů
// z více zařízení, odznaky, plakáty a souhrn pro rodiče. Bez DOM (testuje se v Node).

export const KLIC = 'muzikal-v1';
export const KOLO = 8;              // úloh v jednom kole tréninku
export const POROTA_ULOH = 6;       // úloh před porotou
export const POROTA_ZIVOTY = 2;     // smí udělat 1 chybu
export const ODEMKNI_POROTU = 60;   // % porozumění, od kdy jde před porotu
export const ZVLADNUTO = 85;        // % = „Mistr“, plakát
export const ROZCVICKA_ULOH = 10;

export const dnes = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const denMinus = (s, n) => { const d = new Date(s + 'T12:00:00'); d.setDate(d.getDate() - n); return dnes(d); };
export const dnyMezi = (a, b) => Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 864e5);

export function novyStav() {
  return { verze: 1, xp: 0, temata: {}, dny: {}, chyby: [], pasti: {}, odznaky: {}, plakaty: {}, historie: {}, generalky: [], zalozeno: dnes(), startPct: null, zmeneno: 0 };
}
export function nacti(uloziste) {
  try { const s = JSON.parse(uloziste.getItem(KLIC)); if (s && s.verze === 1) return { ...novyStav(), ...s }; } catch { /* prázdné nebo poškozené */ }
  return novyStav();
}
export function uloz(uloziste, st) { try { uloziste.setItem(KLIC, JSON.stringify(st)); } catch { /* plné nebo zakázané */ } }

export function tema(st, tid) {
  return (st.temata[tid] = st.temata[tid] || { lekce: null, dov: {}, porota: null, cas: 0, uloh: 0, spravne: 0, posledni: null });
}
export const den = (st, d = dnes()) => (st.dny[d] = st.dny[d] || { cas: 0, uloh: 0, spravne: 0, rozcvicka: 0 });

// ---------- metrika porozumění (stejná jako v Tomášově misi) ----------
export function aktualizujDovednost(d, vysledek, kdy = dnes()) {
  d.s = d.s || 0; d.n = (d.n || 0) + 1; d.ok = d.ok || 0;
  if (vysledek === 'ok') { d.s += (1 - d.s) * 0.34; d.ok++; } else if (vysledek === 'castecne') d.s += (1 - d.s) * 0.08; else d.s *= 0.6;
  d.s = Math.round(d.s * 1000) / 1000;
  d.last = kdy;
  return d;
}
export function skoreDovednosti(d, kdy = dnes()) {
  if (!d || !d.n) return 0;
  const pauza = d.last ? Math.max(0, dnyMezi(d.last, kdy) - 3) : 0;
  return d.s * Math.pow(0.97, pauza);
}
export function porozumeni(st, t, kdy = dnes()) {
  const ts = st.temata[t.id];
  if (!ts) return 0;
  const dov = t.dovednosti.map((d) => skoreDovednosti(ts.dov[d.id], kdy));
  return Math.round((ts.lekce ? 10 : 0) + dov.reduce((a, b) => a + b, 0) / dov.length * 90);
}
export function uroven(p) {
  if (p >= ZVLADNUTO) return { id: 'mistr', nazev: 'Mistr', barva: 'zlata' };
  if (p >= 60) return { id: 'umim', nazev: 'Umím', barva: 'zelena' };
  if (p >= 30) return { id: 'rozumim', nazev: 'Rozumím', barva: 'modra' };
  if (p > 0) return { id: 'zacinam', nazev: 'Začínám', barva: 'fialova' };
  return { id: 'nic', nazev: 'Nezačato', barva: 'seda' };
}

// ---------- připravenost a plán do zkoušky ----------
// Připravenost = vážený průměr porozumění všech oblastí (váha z kurz.json).
export function pripravenost(st, kurz, kdy = dnes()) {
  let s = 0, v = 0;
  for (const t of kurz.temata) { s += porozumeni(st, t, kdy) * (t.vaha || 1); v += t.vaha || 1; }
  return v ? Math.round(s / v) : 0;
}
export function pripravenostOddilu(st, kurz, oddil, kdy = dnes()) {
  const t = kurz.temata.filter((x) => x.oddil === oddil);
  let s = 0, v = 0;
  for (const x of t) { s += porozumeni(st, x, kdy) * (x.vaha || 1); v += x.vaha || 1; }
  return v ? Math.round(s / v) : 0;
}
// Zapíše dnešní připravenost do historie (pro graf) a při prvním spuštění výchozí bod.
export function zapisHistorii(st, kurz, kdy = dnes()) {
  const p = pripravenost(st, kurz, kdy);
  if (st.startPct === null || st.startPct === undefined) st.startPct = p;
  st.historie[kdy] = p;
  return p;
}
// Plán: ideální přímka od startu k cíli (cíl o pár dní dřív než zkouška, ať zbude čas na opakování).
export function plan(st, kurz, cil, kdy = dnes()) {
  const start = st.zalozeno < cil.start ? st.zalozeno : cil.start;
  const startPct = st.startPct ?? 0;
  const cilDen = denMinus(cil.zkouska, cil.rezervaDnu || 0);
  const celkem = Math.max(1, dnyMezi(start, cilDen));
  const idealni = (d) => Math.round(startPct + (cil.cilPripravenosti - startPct) * Math.max(0, Math.min(1, dnyMezi(start, d) / celkem)));
  const ted = pripravenost(st, kurz, kdy);
  const doZkousky = dnyMezi(kdy, cil.zkouska), doCile = Math.max(0, dnyMezi(kdy, cilDen));
  const chybi = Math.max(0, cil.cilPripravenosti - ted);
  const denne = chybi ? Math.round(chybi / Math.max(1, doCile) * 10) / 10 : 0;
  const rozdil = ted - idealni(kdy);
  const minut = Object.values(st.dny).reduce((a, d) => a + d.cas, 0) / 60000;
  // tempo zlepšování: kolik % připravenosti přinesla minuta tréninku → kolik minut denně je potřeba
  const zisk = ted - startPct;
  const minutDenne = minut >= 20 && zisk >= 3 ? Math.min(120, Math.max(10, Math.round(denne / (zisk / minut) / 5) * 5)) : 25;
  const uplynulo = Math.max(0, Math.min(1, dnyMezi(start, kdy) / Math.max(1, dnyMezi(start, cil.zkouska))));
  return { start, startPct, cilDen, zkouska: cil.zkouska, cil: cil.cilPripravenosti, ted, idealniTed: idealni(kdy), idealni, doZkousky, doCile, chybi, denne, rozdil,
    stav: ted >= cil.cilPripravenosti ? 'hotovo' : rozdil >= 3 ? 'pred' : rozdil <= -3 ? 'za' : 'vplanu', minutDenne, uplynulo, minut: Math.round(minut) };
}

// ---------- výběr úloh ----------
export function vahyDovednosti(st, t) {
  const ts = tema(st, t.id);
  const s = t.dovednosti.map((d) => (ts.dov[d.id] ? ts.dov[d.id].s : 0));
  let prvni = s.findIndex((x) => x < 0.5);
  if (prvni < 0) prvni = s.length;
  return s.map((x, i) => (1.08 - x) * (i <= prvni + 1 ? 1 : 0.15));
}
export function vyberDovednost(st, t, nahoda = Math.random, minula = null, povolene = null) {
  const v = vahyDovednosti(st, t);
  if (povolene) v.forEach((_, i) => { if (!povolene(t.dovednosti[i])) v[i] = 0; });
  if (minula != null && v.length > 1) v[minula] *= 0.3;
  const soucet = v.reduce((a, b) => a + b, 0);
  if (!soucet) return 0;
  let r = nahoda() * soucet;
  for (let i = 0; i < v.length; i++) { r -= v[i]; if (r <= 0) return i; }
  return v.length - 1;
}
export function planPoroty(st, t, n = POROTA_ULOH, povolene = null) {
  const ts = tema(st, t.id);
  const idx = t.dovednosti.map((d, i) => i).filter((i) => !povolene || povolene(t.dovednosti[i])).sort((a, b) => (ts.dov[t.dovednosti[a].id]?.s || 0) - (ts.dov[t.dovednosti[b].id]?.s || 0));
  const p = [];
  while (p.length < n && idx.length) p.push(...idx);
  return p.slice(0, n).sort(() => Math.random() - 0.5);
}

// ---------- zápis výsledků ----------
export function zapisUlohu(st, { tid, did, vysledek, chyba = null, past = null }) {
  const ts = tema(st, tid), d = den(st);
  aktualizujDovednost(ts.dov[did] = ts.dov[did] || {}, vysledek);
  ts.uloh++; d.uloh++; ts.posledni = dnes();
  if (vysledek === 'ok') { ts.spravne++; d.spravne++; }
  if (chyba) { st.chyby.unshift({ kdy: dnes(), t: Date.now(), tid, did, ...chyba }); st.chyby.length = Math.min(st.chyby.length, 60); }
  if (past) { const k = `${tid}|${past}`; st.pasti[k] = (st.pasti[k] || 0) + 1; }
  return ts.dov[did];
}
export function pridejCas(st, tid, ms) { if (!ms || ms < 0) return; den(st).cas += ms; if (tid) tema(st, tid).cas += ms; }
export function pridejXP(st, n) { st.xp = (st.xp || 0) + n; }

export const HODNOSTI = [[0, 'Komparz'], [200, 'Sborista'], [600, 'Menší role'], [1200, 'Vedlejší role'], [2000, 'Alternace hlavní role'], [3500, 'Hlavní role'], [5500, 'Hvězda muzikálu']];
export function hodnost(xp) {
  let i = 0;
  while (i + 1 < HODNOSTI.length && xp >= HODNOSTI[i + 1][0]) i++;
  const dalsi = HODNOSTI[i + 1];
  return { nazev: HODNOSTI[i][1], od: HODNOSTI[i][0], do: dalsi ? dalsi[0] : null, dalsi: dalsi ? dalsi[1] : null };
}
export const denAktivni = (d) => !!d && (d.uloh >= 12 || d.rozcvicka >= 1);
// Řada dní = Tomášova melodie: každý aktivní den přidá notu. Jeden vynechaný den za týden zachrání pomlka
// (jen mezi dvěma aktivními dny). Dnešek se počítá, až je splněný; do té doby řada trvá ze včerejška.
export const ZACHRANA_DNU = 7;
export function radaMelodie(st, kdy = dnes()) {
  const dnesOK = denAktivni(st.dny[kdy]);
  const dny = []; let posledniPomlka = -Infinity;
  let d = dnesOK ? kdy : denMinus(kdy, 1);
  for (let i = 0; i < 400; i++, d = denMinus(d, 1)) {
    if (denAktivni(st.dny[d])) dny.push({ den: d, typ: 'nota' });
    else if (dny.length && i - posledniPomlka >= ZACHRANA_DNU && denAktivni(st.dny[denMinus(d, 1)])) { dny.push({ den: d, typ: 'pomlka' }); posledniPomlka = i; }
    else break;
  }
  dny.reverse();
  const iPomlky = dny.map((x, i) => (x.typ === 'pomlka' ? i : -1)).filter((i) => i >= 0).pop();
  const odPomlky = iPomlky == null ? Infinity : dny.length - 1 - iPomlky + (dnesOK ? 0 : 1);
  const dnes_ = st.dny[kdy] || { uloh: 0, rozcvicka: 0 };
  return { dny, delka: dny.length, noty: dny.filter((x) => x.typ === 'nota').length, dnesOK, chybiUloh: dnesOK ? 0 : Math.max(0, 12 - dnes_.uloh),
    zachranaVolna: odPomlky >= ZACHRANA_DNU, zachranaZa: odPomlky >= ZACHRANA_DNU ? 0 : ZACHRANA_DNU - odPomlky };
}
export function rada(st, kdy = dnes()) { return radaMelodie(st, kdy).delka; }

// ---------- odznaky a plakáty ----------
export const ODZNAKY = {
  lekce: { ikona: '📖', nazev: 'Čtená zkouška', popis: 'Přečetl první lekci.' },
  cisto: { ikona: '✨', nazev: 'Čisté kolo', popis: 'Kolo tréninku bez jediné chyby.' },
  porota: { ikona: '🎖️', nazev: 'Před porotou', popis: 'Poprvé uspěl před porotou.' },
  rozcvicka: { ikona: '👂', nazev: 'Ranní ucho', popis: 'Splnil rozcvičku sluchu.' },
  rada3: { ikona: '🎵', nazev: 'První motiv', popis: 'Tři dny v řadě – melodie má první tři noty.' },
  rada7: { ikona: '🎶', nazev: 'Týden v řadě', popis: 'Sedm dní za sebou – melodie má skoro dva takty.' },
  rada14: { ikona: '🎹', nazev: 'Dva týdny v řadě', popis: 'Čtrnáct dní za sebou – půlka melodie.' },
  rada21: { ikona: '🎻', nazev: 'Tři týdny v řadě', popis: 'Jednadvacet dní za sebou.' },
  rada36: { ikona: '🎼', nazev: 'Celá melodie', popis: 'Šestatřicet dní v řadě – melodie je složená až do konce.' },
  sto: { ikona: '💯', nazev: 'Stovka', popis: 'Vyřešil 100 úloh.' },
  generalka: { ikona: '🎬', nazev: 'Generálka', popis: 'Absolvoval první generálku zkoušky.' },
  generalka80: { ikona: '🏆', nazev: 'Připraven na komisi', popis: 'Generálka na 80 % a víc.' },
  test: { ikona: '📝', nazev: 'Písemka v kapse', popis: 'Celý písemný test na úrovni Mistr.' },
};
export function zkontrolujOdznaky(st, kurz, udalost = {}) {
  const nove = [], dej = (id) => { if (!st.odznaky[id]) { st.odznaky[id] = dnes(); nove.push(id); } };
  if (Object.values(st.temata).some((x) => x.lekce)) dej('lekce');
  if (udalost.cisteKolo) dej('cisto');
  if (Object.values(st.temata).some((x) => x.porota?.splneno)) dej('porota');
  if (Object.values(st.dny).some((d) => d.rozcvicka)) dej('rozcvicka');
  const r = rada(st);
  if (r >= 3) dej('rada3');
  if (r >= 7) dej('rada7');
  if (r >= 14) dej('rada14');
  if (r >= 21) dej('rada21');
  if (r >= 36) dej('rada36');
  if (Object.values(st.temata).reduce((a, x) => a + x.uloh, 0) >= 100) dej('sto');
  const gen = st.generalky.filter((g) => g.druh !== 'zkusebni');
  if (gen.length) dej('generalka');
  if (gen.some((g) => g.skore >= 80)) dej('generalka80');
  if (kurz.temata.filter((t) => t.oddil === 'test').every((t) => porozumeni(st, t) >= ZVLADNUTO)) dej('test');
  return nove;
}
// Plakát oblasti: porozumění ≥ 85 % a porota splněna. Zůstane, ale bledne, když porozumění spadne.
export function stavPlakatu(st, kurz, cil, kdy = dnes()) {
  return kurz.temata.map((t) => {
    const p = porozumeni(st, t, kdy), porota = !!st.temata[t.id]?.porota?.splneno;
    return { ...(cil.plakaty[t.id] || { nazev: t.nazev, emoji: t.ikona }), id: t.id, tema: t.nazev, oddil: t.oddil, p, porota, muze: p >= ZVLADNUTO && porota, ziskan: st.plakaty?.[t.id] || null, lesk: p >= ZVLADNUTO };
  });
}
export function zkontrolujPlakaty(st, kurz, cil) {
  const nove = stavPlakatu(st, kurz, cil).filter((p) => !p.ziskan && p.muze);
  for (const p of nove) st.plakaty[p.id] = dnes();
  return nove;
}

// ---------- doporučení dne ----------
export const PORADI = {
  test: ['noty', 'stupnice', 'intervaly', 'takt', 'kvintakordy', 'septakord', 'diktat'],
  nauka: ['ton', 'nazvoslovi', 'rytmus', 'sluch', 'hlasy'],
  dejiny: ['skladatele', 'kultura'],
  svet: ['muzikaly', 'sceny', 'herci'],
};
export function doporuceneTema(st, kurz, oddil, kdy = dnes()) {
  for (const id of PORADI[oddil]) { const t = kurz.tema(id); if (t && porozumeni(st, t, kdy) < 70) return t; }
  return PORADI[oddil].map((id) => kurz.tema(id)).filter(Boolean).sort((a, b) => porozumeni(st, a, kdy) - porozumeni(st, b, kdy))[0];
}
export function dnesniProgram(st, kurz, kdy = dnes()) {
  const p = [];
  if (!st.dny[kdy]?.rozcvicka) p.push({ typ: 'rozcvicka' });
  p.push({ typ: 'tema', tema: doporuceneTema(st, kurz, 'test', kdy) });
  const den = dnyMezi('2026-01-01', kdy);
  p.push({ typ: 'tema', tema: doporuceneTema(st, kurz, den % 3 === 2 ? (den % 6 === 5 ? 'svet' : 'dejiny') : 'nauka', kdy) });
  const posledni = st.generalky[0];
  if (pripravenost(st, kurz, kdy) >= 45 && (!posledni || dnyMezi(posledni.kdy, kdy) >= 4)) p.push({ typ: 'generalka' });
  return p;
}

// ---------- sloučení stavů ze dvou zařízení ----------
// Každé zařízení má celý stav; počty jen přibývají, takže se bere „víc“ (dovednost s více pokusy, větší čísla, sjednocení).
export function sluc(a, b) {
  if (!a) return b; if (!b) return a;
  const out = { ...novyStav(), ...a, ...b };
  out.xp = Math.max(a.xp || 0, b.xp || 0);
  out.zalozeno = [a.zalozeno, b.zalozeno].filter(Boolean).sort()[0];
  out.startPct = a.zalozeno === out.zalozeno ? (a.startPct ?? b.startPct) : (b.startPct ?? a.startPct);
  out.temata = {};
  for (const id of new Set([...Object.keys(a.temata || {}), ...Object.keys(b.temata || {})])) {
    const x = a.temata?.[id], y = b.temata?.[id];
    if (!x || !y) { out.temata[id] = JSON.parse(JSON.stringify(x || y)); continue; }
    const t = { lekce: [x.lekce, y.lekce].filter(Boolean).sort()[0] || null, dov: {}, cas: Math.max(x.cas, y.cas), uloh: Math.max(x.uloh, y.uloh), spravne: Math.max(x.spravne, y.spravne), posledni: [x.posledni, y.posledni].filter(Boolean).sort().pop() || null };
    t.porota = x.porota?.splneno && y.porota?.splneno ? (x.porota.splneno < y.porota.splneno ? x.porota : y.porota) : x.porota?.splneno ? x.porota : y.porota?.splneno ? y.porota : (x.porota || y.porota || null);
    for (const d of new Set([...Object.keys(x.dov || {}), ...Object.keys(y.dov || {})])) {
      const p = x.dov?.[d], q = y.dov?.[d];
      t.dov[d] = !p ? q : !q ? p : (p.n > q.n || (p.n === q.n && (p.last || '') >= (q.last || ''))) ? p : q;
    }
    out.temata[id] = t;
  }
  out.dny = {};
  for (const d of new Set([...Object.keys(a.dny || {}), ...Object.keys(b.dny || {})])) {
    const x = a.dny?.[d] || {}, y = b.dny?.[d] || {};
    out.dny[d] = { cas: Math.max(x.cas || 0, y.cas || 0), uloh: Math.max(x.uloh || 0, y.uloh || 0), spravne: Math.max(x.spravne || 0, y.spravne || 0), rozcvicka: Math.max(x.rozcvicka || 0, y.rozcvicka || 0) };
  }
  const chyby = new Map();
  for (const c of [...(a.chyby || []), ...(b.chyby || [])]) chyby.set(`${c.t || c.kdy}|${c.zadani}`, c);
  out.chyby = [...chyby.values()].sort((p, q) => (q.t || 0) - (p.t || 0)).slice(0, 60);
  out.pasti = { ...a.pasti };
  for (const [k, v] of Object.entries(b.pasti || {})) out.pasti[k] = Math.max(out.pasti[k] || 0, v);
  const prvni = (p, q) => { const o = { ...p }; for (const [k, v] of Object.entries(q || {})) o[k] = o[k] && o[k] < v ? o[k] : v; return o; };
  out.odznaky = prvni(a.odznaky, b.odznaky);
  out.plakaty = prvni(a.plakaty, b.plakaty);
  out.historie = { ...a.historie };
  for (const [k, v] of Object.entries(b.historie || {})) out.historie[k] = Math.max(out.historie[k] || 0, v);
  const g = new Map();
  for (const x of [...(a.generalky || []), ...(b.generalky || [])]) g.set(x.t, x);
  out.generalky = [...g.values()].sort((p, q) => q.t - p.t).slice(0, 30);
  out.tv = { v: { ...a.tv?.v }, odber: { ...a.tv?.odber, ...b.tv?.odber }, like: { ...a.tv?.like, ...b.tv?.like } };
  out.tv.podcast = { ...a.tv?.podcast };
  for (const [k, v] of Object.entries(b.tv?.podcast || {})) { const p = out.tv.podcast[k] || {}; out.tv.podcast[k] = { ...p, ...v, poslech: Math.max(p.poslech || 0, v.poslech || 0), kahoot: Math.max(p.kahoot || 0, v.kahoot || 0), kahootSpravne: Math.max(p.kahootSpravne || 0, v.kahootSpravne || 0) }; }
  for (const [k, v] of Object.entries(b.tv?.v || {})) { const p = out.tv.v[k] || {}; out.tv.v[k] = { hrano: [p.hrano, v.hrano].filter(Boolean).sort()[0], hotovo: [p.hotovo, v.hotovo].filter(Boolean).sort()[0], ok: Math.max(p.ok || 0, v.ok || 0) }; }
  out.zakulisi = { ulozene: { ...a.zakulisi?.ulozene, ...b.zakulisi?.ulozene }, stories: { ...a.zakulisi?.stories } };
  for (const [k, v] of Object.entries(b.zakulisi?.stories || {})) if (!out.zakulisi.stories[k] || out.zakulisi.stories[k] < v) out.zakulisi.stories[k] = v;
  out.zmeneno = Math.max(a.zmeneno || 0, b.zmeneno || 0);
  delete out.sync;
  return out;
}

// ---------- souhrn pro rodiče ----------
export const minuty = (ms) => { const m = Math.round(ms / 60000); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60} min`; };
export function souhrn(st, kurz, cil, kdy = dnes()) {
  const dny14 = [...Array(14).keys()].reverse().map((i) => { const d = denMinus(kdy, i); return { den: d, ...(st.dny[d] || { cas: 0, uloh: 0, spravne: 0 }) }; });
  const vse = Object.values(st.dny);
  const celkem = { cas: vse.reduce((a, d) => a + d.cas, 0), uloh: vse.reduce((a, d) => a + d.uloh, 0), spravne: vse.reduce((a, d) => a + d.spravne, 0), dnu: vse.filter((d) => d.uloh || d.cas > 60000).length };
  const oddily = kurz.oddily.map((o) => ({ ...o, p: pripravenostOddilu(st, kurz, o.id, kdy), temata: kurz.temata.filter((t) => t.oddil === o.id).map((t) => {
    const ts = st.temata[t.id] || { uloh: 0, spravne: 0, cas: 0, dov: {} };
    return { id: t.id, nazev: t.nazev, ikona: t.ikona, p: porozumeni(st, t, kdy), porota: !!ts.porota?.splneno, uloh: ts.uloh, uspesnost: ts.uloh ? Math.round(100 * ts.spravne / ts.uloh) : null, cas: ts.cas, posledni: ts.posledni,
      dovednosti: t.dovednosti.map((d) => ({ nazev: d.nazev, s: Math.round(100 * skoreDovednosti(ts.dov[d.id], kdy)), n: ts.dov[d.id]?.n || 0, ok: ts.dov[d.id]?.ok || 0 })) };
  }) }));
  const slabe = [];
  for (const o of oddily) for (const t of o.temata) for (const d of t.dovednosti) if (d.n >= 3 && d.s < 50) slabe.push({ tema: t.nazev, dovednost: d.nazev, s: d.s, n: d.n, uspesnost: Math.round(100 * d.ok / d.n) });
  slabe.sort((a, b) => a.s - b.s);
  const pasti = Object.entries(st.pasti).map(([k, n]) => ({ tema: kurz.tema(k.slice(0, k.indexOf('|')))?.nazev || '', msg: k.slice(k.indexOf('|') + 1), n })).sort((a, b) => b.n - a.n).slice(0, 6);
  const pl = plan(st, kurz, cil, kdy);
  return { kdy, celkem, dny14, oddily, slabe: slabe.slice(0, 8), pasti, chyby: st.chyby.slice(0, 10), rada: rada(st, kdy), plan: pl, generalky: st.generalky.slice(0, 5), doporuceni: doporuceni(st, kurz, oddily, slabe, pl, kdy) };
}
function doporuceni(st, kurz, oddily, slabe, pl, kdy) {
  const r = [];
  if (!Object.keys(st.temata).length) return ['Zatím nezačal. Doporučujeme začít lekcí „Noty a pomlky“ a denní rozcvičkou sluchu – každá zabere asi 5 minut.'];
  const dny7 = [...Array(7).keys()].filter((i) => denAktivni(st.dny[denMinus(kdy, i)])).length;
  if (dny7 < 4) r.push(`Za posledních 7 dní trénoval ${dny7}×. Do zkoušky zbývá ${pl.doZkousky} dní – ideální je trénovat denně asi ${pl.minutDenne} minut.`);
  if (pl.stav === 'za') r.push(`Je ${-pl.rozdil} % za plánem (má ${pl.ted} %, plán na dnešek ${pl.idealniTed} %). Pomůže přidat jedno kolo denně.`);
  if (pl.stav === 'pred') r.push(`Je ${pl.rozdil} % před plánem – skvělé, stačí udržet tempo.`);
  const nez = oddily.flatMap((o) => o.temata).filter((t) => !st.temata[t.id]?.lekce);
  if (nez.length) r.push(`Ještě neotevřel: ${nez.slice(0, 4).map((t) => t.nazev).join(', ')}${nez.length > 4 ? '…' : ''}.`);
  if (slabe.length) r.push(`Nejvíc chybuje v: ${slabe.slice(0, 3).map((s) => `${s.dovednost} (${s.tema})`).join(', ')}.`);
  const ucho = [...Array(7).keys()].filter((i) => st.dny[denMinus(kdy, i)]?.rozcvicka).length;
  if (ucho < 4) r.push(`Rozcvičku sluchu udělal za týden ${ucho}×. Sluch se zlepšuje hlavně pravidelností – stačí 5 minut denně.`);
  const zpev = st.temata.sluch?.dov?.zpivej;
  if (!zpev?.n) r.push('Zpívání do mikrofonu ještě nezkoušel – je dobré ho u toho jednou poslechnout a povzbudit.');
  if (pripravenost(st, kurz, kdy) >= 45 && !st.generalky.length) r.push('Je čas na první generálku – zkouška nanečisto jako u přijímaček (asi 25 minut).');
  if (!r.length) r.push('Jde mu to skvěle. Stačí udržovat krátký denní trénink a pochválit ho.');
  return r;
}
export function souhrnText(s, jmeno = 'Tomáš') {
  const radky = [`Příprava na talentovky (muzikál) – ${jmeno} (${s.kdy})`, '',
    `Připravenost: ${s.plan.ted} % (start ${s.plan.startPct} %, cíl ${s.plan.cil} %, plán na dnešek ${s.plan.idealniTed} %). Do zkoušky ${s.plan.doZkousky} dní.`,
    `Celkem: ${minuty(s.celkem.cas)} aktivně, ${s.celkem.dnu} dní, ${s.celkem.uloh} úloh, úspěšnost ${s.celkem.uloh ? Math.round(100 * s.celkem.spravne / s.celkem.uloh) : 0} %. Řada dní: ${s.rada}.`, ''];
  for (const o of s.oddily) {
    radky.push(`${o.nazev.toUpperCase()} – ${o.p} %`);
    for (const t of o.temata) radky.push(`- ${t.nazev}: ${t.p} %${t.porota ? ' (porota ✓)' : ''}${t.uloh ? `, ${t.uloh} úloh, ${t.uspesnost} % správně, ${minuty(t.cas)}` : ''}`);
    radky.push('');
  }
  if (s.generalky.length) { radky.push('Generálky:'); for (const g of s.generalky) radky.push(`- ${g.kdy}: ${g.skore} %`); radky.push(''); }
  if (s.slabe.length) { radky.push('Kde chybuje:'); for (const x of s.slabe) radky.push(`- ${x.dovednost} (${x.tema}): ${x.uspesnost} % z ${x.n}`); radky.push(''); }
  radky.push('Doporučení:'); for (const x of s.doporuceni) radky.push(`- ${x}`);
  return radky.join('\n');
}
