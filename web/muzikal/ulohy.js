// Generátory úloh (bez DOM). Každá úloha je objekt s polem typ:
//   volba   – tlačítka s možnostmi (moznosti: [HTML], spravne: index)
//   zapis   – psaní not do osnovy (klic, predz, rezim 'akord' | 'rada', dane: [tón], ocekavane: [tón])
//   tap     – tleskání rytmu (delky v dobách, záporné = pomlka; prehrat = nejdřív zazní, notyHTML = z listu)
//   diktat  – melodie se naťuká na klaviatuře (melodie: [{ ton, d }])
//   carky   – doplnění taktových čar (prvky bez čar, ocekavane: indexy prvků, za kterými je čára)
//   zpev    – zazpívat tón do mikrofonu (cil: MIDI, prehrat)
// Společné: zadani (HTML), notyHTML (SVG osnovy), zvuk ({ melodie | rytmus }), kroky (vysvětlení), klic (proti opakování).
import {
  jmeno, jmenoOkt, velke, midi, krok, zKroku, ton, oInterval, urciInterval, INTERVALY, ZAKLADNI_INTERVALY, nazevIntervalu,
  stupnice, predznamenani, popisPredznamenani, toninaZPredz, paralelni, nazevToniny, DUR, MOLL, DRUHY, tonika, rodToniny,
  AKORDY, akord, korenAkordu, d7VTonine, NAZVY_HODNOT, TAKTY, OKTAVY, stejny, rozumnyTon,
  zamichej, nahodny, nahodneCislo, PISMENA,
} from './hudba.js';
import { osnova, hodnotaSVG, zZapisu, naMelodii } from './osnova.js';


// čeština: 1 doba, 2–4 doby, 5 dob
export const pl = (n, a, b, c) => { const x = Math.abs(n); return x === 1 ? a : x >= 2 && x <= 4 && Number.isInteger(x) ? b : c; };
const AKUZ = { 'čistá': 'čistou', 'malá': 'malou', 'velká': 'velkou', 'zvětšená': 'zvětšenou', 'zmenšená': 'zmenšenou', prima: 'primu', sekunda: 'sekundu', tercie: 'tercii', kvarta: 'kvartu', kvinta: 'kvintu', sexta: 'sextu', septima: 'septimu', 'oktáva': 'oktávu', 'harmonická': 'harmonickou', 'melodická': 'melodickou', 'přirozená': 'přirozenou', '(aiolská)': '(aiolskou)' };
const akuz = (s) => s.split(' ').map((w) => AKUZ[w] || w).join(' ');
const OKT_PORADI = [-3, -2, -1, 0, 1, 2, 3, 4, 5];
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
// Možnosti: správná + rozdílné špatné, zamíchané. Vrací { moznosti, spravne }.
function volby(spravna, spatne, n = 4) {
  const vse = [spravna];
  for (const x of zamichej(spatne)) { if (vse.length >= n) break; if (!vse.includes(x)) vse.push(x); }
  const poradi = zamichej(vse.map((_, i) => i));
  return { moznosti: poradi.map((i) => vse[i]), spravne: poradi.indexOf(0) };
}
const volba = (zadani, spravna, spatne, kroky = [], extra = {}) => ({ typ: 'volba', zadani, ...volby(spravna, spatne, extra.n || 4), kroky, ...extra });
const predzCislo = (id) => { const p = predznamenani(id); return p.znak === '♭' ? -p.pocet : p.pocet; };
const DLOUHE = { dur: 'dur', aiolska: 'moll přirozená (aiolská)', harmonicka: 'moll harmonická', melodicka: 'moll melodická' };

// tóniny podle obtížnosti (počet předznamenání ≤ max)
const toninyDo = (max, rod = null) => [...DUR.map((t) => t + '-dur'), ...MOLL.map((t) => t + '-moll')].filter((id) => predznamenani(id).pocet <= max && (!rod || rodToniny(id) === rod));

// ---------- noty ----------
const ROZSAH = { g: [4, 21], f: [-5, 9] }; // kroky: malé g – c³ (požadavek konzervatoře), E – e¹
function nahodnyTon(klic, posuvky) {
  const [a, b] = ROZSAH[klic];
  const k = Math.random() < 0.75 ? nahodneCislo(a + 2, b - 2) : nahodneCislo(a, b);
  const t = zKroku(k);
  if (posuvky) t.a = nahodny([1, -1, 1, -1, 0]);
  return t;
}
function notaUrci(d) {
  const klic = d.klic === 'oba' ? nahodny(['g', 'f']) : d.klic;
  const t = nahodnyTon(klic, d.posuvky);
  const spatne = [-2, -1, 1, 2, 7, -7].map((o) => ({ ...zKroku(krok(t) + o), a: t.a })).map(jmenoOkt);
  if (d.posuvky) spatne.push(jmenoOkt({ ...t, a: -t.a }), jmenoOkt({ ...t, a: 0 }));
  const kl = klic === 'g' ? 'houslovém' : 'basovém';
  return volba(`Jak se jmenuje nota v ${kl} klíči? <span class="mensi">(i s oktávou)</span>`, jmenoOkt(t), spatne, [
    `Je to <b>${jmenoOkt(t)}</b> (${OKTAVY[t.o]} oktáva).`, klic === 'g' ? 'Houslový klíč: linky zdola e¹ g¹ h¹ d² f², mezery f¹ a¹ c² e².' : 'Basový klíč: linky zdola G H d f a, mezery A c e g.',
  ], { notyHTML: osnova({ klic, prvky: [{ n: [t], h: 4, odraz: false }], minSirka: 140 }).svg, klic: 'nu' + klic + jmenoOkt(t), notyVelke: true });
}
function notaZapis(d) {
  const klic = d.klic === 'oba' ? nahodny(['g', 'f']) : d.klic;
  const t = nahodnyTon(klic, d.posuvky);
  return { typ: 'zapis', zadani: `Napiš do ${klic === 'g' ? 'houslového' : 'basového'} klíče notu <b>${jmenoOkt(t)}</b>.`, klicOsnovy: klic, rezim: 'rada', dane: [], ocekavane: [t], hodnota: 4,
    kroky: [`${jmenoOkt(t)} leží ${popisPolohy(t, klic)}.`], klic: 'nz' + klic + jmenoOkt(t) };
}
function popisPolohy(t, klic) {
  const k0 = klic === 'g' ? 9 : -3, r = krok(t) - k0;
  if (r >= 0 && r <= 8) return r % 2 === 0 ? `na ${r / 2 + 1}. lince` : `v ${(r + 1) / 2}. mezeře`;
  if (r < 0) return r % 2 === 0 ? `na ${-r / 2}. pomocné lince pod osnovou` : `pod ${(-r - 1) / 2 ? (-r - 1) / 2 + '. pomocnou linkou' : 'osnovou'}`;
  const n = r - 8;
  return n % 2 === 0 ? `na ${n / 2}. pomocné lince nad osnovou` : `nad ${(n - 1) / 2 ? (n - 1) / 2 + '. pomocnou linkou' : 'osnovou'}`;
}
function hodnoty() {
  const typ = nahodneCislo(0, 4), H = [1, 2, 4, 8, 16];
  if (typ === 0 || typ === 1) {
    const h = nahodny(H), pom = typ === 1;
    return volba(`Jak se jmenuje ${pom ? 'tato pomlka' : 'tato nota'}?`, `${NAZVY_HODNOT[h]} ${pom ? 'pomlka' : 'nota'}`, H.filter((x) => x !== h).map((x) => `${NAZVY_HODNOT[x]} ${pom ? 'pomlka' : 'nota'}`),
      [pom ? 'Celá pomlka visí pod 4. linkou, půlová sedí na 3. lince, čtvrťová je klikatá, osminová má 1 háček, šestnáctinová 2.' : 'Celá: prázdná bez nožičky. Půlová: prázdná s nožičkou. Čtvrťová: plná. Osminová: 1 praporek. Šestnáctinová: 2.'],
      { notyHTML: hodnotaSVG(h, pom), klic: 'hn' + h + pom });
  }
  if (typ === 2) {
    const h = nahodny([2, 4, 8]), pom = Math.random() < 0.5, moz = H.map((x) => hodnotaSVG(x, pom));
    const v = volby(moz[H.indexOf(h)], moz.filter((_, i) => H[i] !== h));
    return { typ: 'volba', zadani: `Která je <b>${NAZVY_HODNOT[h]}</b> ${pom ? 'pomlka' : 'nota'}?`, ...v, svgMoznosti: true, kroky: [`${velke(NAZVY_HODNOT[h])} ${pom ? 'pomlka' : 'nota'} trvá ${4 / h === 1 ? '1 dobu' : 4 / h >= 2 ? 4 / h + ' doby' : 4 / h + ' doby'} (ve 4/4).`], klic: 'hv' + h + pom };
  }
  if (typ === 3) {
    const [a, b] = nahodny([[2, 8], [1, 4], [2, 4], [4, 8], [4, 16], [1, 8], [2, 16]]);
    const n = b / a;
    return volba(`Kolik ${b === 8 ? 'osminových' : b === 4 ? 'čtvrťových' : 'šestnáctinových'} not trvá stejně jako jedna ${NAZVY_HODNOT[a]}?`, String(n), [n / 2, n * 2, n + 1, n - 1, 3, 6].filter((x) => x > 0 && x !== n).map(String),
      [`${velke(NAZVY_HODNOT[a])} = ${n} × ${NAZVY_HODNOT[b]}.`], { klic: 'hp' + a + b });
  }
  const [h, t] = nahodny([[2, true], [4, true], [8, true], [1, false], [2, false]]);
  const doby = (4 / h) * (t ? 1.5 : 1), f = (x) => String(x).replace('.', ',');
  return volba(`Kolik čtvrťových dob trvá ${NAZVY_HODNOT[h]} nota${t ? ' s tečkou' : ''}?`, f(doby), [doby * 2, doby / 1.5, doby + 1, doby / 2, 3, 1.5, 2].filter((x) => x !== doby).map(f),
    [`Tečka prodlužuje notu o polovinu její hodnoty. ${velke(NAZVY_HODNOT[h])} = ${4 / h}, s tečkou ${f(doby)}.`], { notyHTML: hodnotaSVG(h, false, t), klic: 'ht' + h + t });
}

// ---------- stupnice ----------
function predznamenaniGen() {
  const max = Math.random() < 0.6 ? 4 : 7, id = nahodny(toninyDo(max)), p = predznamenani(id), n = predzCislo(id), rod = rodToniny(id);
  const typ = nahodneCislo(0, 3);
  const vysv = [`${nazevToniny(id)}: ${popisPredznamenani(p)}${p.pocet ? ` (${p.tony.join(', ')})` : ''}.`, p.znak === '♯' ? 'Křížky: fis, cis, gis, dis, ais, eis, his. V dur je poslední křížek VII. stupeň.' : p.znak === '♭' ? 'Béčka: b, es, as, des, ges, ces, fes. V dur je předposlední béčko název tóniny.' : '', rod === 'moll' ? `Paralelní dur: ${nazevToniny(paralelni(id))} – stejné předznamenání.` : ''].filter(Boolean);
  if (typ === 0) return volba(`Kolik předznamenání má <b>${nazevToniny(id)}</b>?`, popisPredznamenani(p), ['♯', '♭'].flatMap((z) => [1, 2, 3, 4, 5, 6, 7].map((c) => popisPredznamenani({ pocet: c, znak: z }))).concat(['bez předznamenání']).filter((x) => Math.abs(parseInt(x) - p.pocet) <= 2 || x.startsWith('bez')), vysv, { klic: 'pp' + id });
  if (typ === 1) {
    const sp = toninyDo(7, rod).filter((x) => x !== id).sort((a, b) => Math.abs(predzCislo(a) - n) - Math.abs(predzCislo(b) - n)).slice(0, 5);
    return volba(`Která <b>${rod === 'dur' ? 'durová' : 'mollová'}</b> tónina má toto předznamenání?`, nazevToniny(id), sp.map(nazevToniny), vysv, { notyHTML: osnova({ klic: Math.random() < 0.7 ? 'g' : 'f', predz: n, minSirka: 170 }).svg, klic: 'pt' + id });
  }
  if (typ === 2) {
    const par = paralelni(id), sp = toninyDo(7, rod === 'dur' ? 'moll' : 'dur').filter((x) => x !== par && Math.abs(predzCislo(x) - n) <= 2);
    return volba(`Která tónina je paralelní k <b>${nazevToniny(id)}</b>?`, nazevToniny(par), sp.map(nazevToniny), [...vysv, 'Paralelní moll leží o malou tercii níž než dur (C dur → a moll).'], { klic: 'pr' + id });
  }
  const r = Math.random() < 0.5 ? 'dur' : 'moll', cil = toninaZPredz(n, r);
  const sp = toninyDo(7, r).filter((x) => x !== cil && Math.abs(predzCislo(x) - n) <= 2);
  return volba(`Která ${r === 'dur' ? 'durová' : 'mollová'} tónina má <b>${popisPredznamenani(p)}</b>?`, nazevToniny(cil), sp.map(nazevToniny), vysv.slice(0, 2), { klic: 'pq' + n + r });
}
const RIM = ['I.', 'II.', 'III.', 'IV.', 'V.', 'VI.', 'VII.', 'VIII.'];
function tonyStupnice() {
  const id = nahodny(toninyDo(Math.random() < 0.6 ? 4 : 6)), s = stupnice(id), p = predznamenani(id);
  const typ = nahodneCislo(0, 2), radek = `${nazevToniny(id)}: ${s.map(jmeno).join(' – ')}`;
  if (typ === 0) {
    const i = nahodneCislo(1, 6), t = s[i];
    return volba(`Který tón je <b>${RIM[i]} stupeň</b> v ${nazevToniny(id)}?`, jmeno(t), [jmeno({ ...t, a: t.a + 1 }), jmeno({ ...t, a: t.a - 1 }), jmeno(s[i - 1]), jmeno(s[i + 1])].filter((x) => x !== jmeno(t)), [radek], { klic: 'ts' + id + i });
  }
  if (typ === 1 && p.pocet) {
    const ok = nahodny(p.tony), spatne = (p.znak === '♯' ? ['fis', 'cis', 'gis', 'dis', 'ais', 'eis', 'his'] : ['b', 'es', 'as', 'des', 'ges', 'ces', 'fes']).filter((x) => !p.tony.includes(x));
    const pak = s.slice(0, 7).map(jmeno).filter((x) => x.length === 1 && !x.match(/b/));
    if (spatne.length) return volba(`Který tón patří do stupnice <b>${nazevToniny(id)}</b>?`, ok, [...spatne, ...pak.map((x) => x + (p.znak === '♯' ? 'is' : 'es'))].filter((x) => !p.tony.includes(x)), [radek], { klic: 'tp' + id });
  }
  const navic = ['c', 'd', 'e', 'f', 'g', 'a', 'h'].map((l, i) => { const t = s.slice(0, 7).find((x) => x.l === i); return jmeno({ l: i, a: t.a + (Math.random() < 0.5 ? 1 : -1) }); }).filter(rozumne);
  const vybrany = nahodny(navic);
  return volba(`Který tón <b>nepatří</b> do stupnice ${nazevToniny(id)}?`, vybrany, s.slice(0, 7).map(jmeno), [radek], { klic: 'tn' + id });
}
const rozumne = (j) => !/isis|eses|heses|asas/.test(j);
function stupniceZapis() {
  const druh = nahodny(['dur', 'dur', 'aiolska', 'harmonicka', 'melodicka']);
  const rod = druh === 'dur' ? 'dur' : 'moll', id = nahodny(toninyDo(Math.random() < 0.6 ? 3 : 5, rod));
  const s = stupnice(id, druh);
  const klic = midi(s[0]) < 57 ? 'f' : 'g';
  const nazev = nazevToniny(id) + (rod === 'moll' ? ' ' + DLOUHE[druh].replace('moll ', '') : '');
  return { typ: 'zapis', zadani: `Zapiš stupnici <b>${akuz(nazev)}</b> nahoru (8 tónů). Posuvky piš přímo k notám, bez předznamenání.`, klicOsnovy: klic, rezim: 'rada', dane: [s[0]], ocekavane: s, hodnota: 4,
    kroky: [`${nazev}: ${s.map(jmenoOkt).join(' ')}`, druh === 'dur' ? 'Půltóny mezi III.–IV. a VII.–VIII.' : druh === 'aiolska' ? 'Přirozená moll: půltóny mezi II.–III. a V.–VI.' : druh === 'harmonicka' ? 'Harmonická moll: přirozená + zvýšený VII. stupeň.' : 'Melodická moll nahoru: přirozená + zvýšený VI. a VII. stupeň.'], klic: 'sz' + id + druh };
}
function stupniceUrci() {
  const druh = nahodny(['dur', 'dur', 'aiolska', 'harmonicka', 'melodicka']), rod = druh === 'dur' ? 'dur' : 'moll';
  const id = nahodny(toninyDo(5, rod)), s = stupnice(id, druh), klic = midi(s[0]) < 57 ? 'f' : 'g';
  const nazev = (x, d) => nazevToniny(x) + (d === 'dur' ? '' : ' ' + DLOUHE[d].replace('moll ', ''));
  const spatne = [];
  if (rod === 'moll') for (const d of ['aiolska', 'harmonicka', 'melodicka']) if (d !== druh) spatne.push(nazev(id, d));
  spatne.push(nazev(paralelni(id), rod === 'dur' ? 'aiolska' : 'dur'));
  const sous = toninyDo(6, rod).filter((x) => x !== id && Math.abs(predzCislo(x) - predzCislo(id)) === 1);
  for (const x of sous) spatne.push(nazev(x, druh));
  return volba('Která stupnice je zapsaná?', nazev(id, druh), spatne, [`${nazev(id, druh)}: ${s.map(jmeno).join(' ')}`, 'Začni tónikou (první tón), pak spočítej posuvky a podívej se na VI. a VII. stupeň.'],
    { notyHTML: osnova({ klic, prvky: s.map((t) => ({ n: [t], h: 4 })), minSirka: 300 }).svg, klic: 'su' + id + druh });
}
function stupniceSluch() {
  const pokrocile = Math.random() < 0.45;
  const druh = pokrocile ? nahodny(['dur', 'aiolska', 'harmonicka', 'melodicka']) : nahodny(['dur', 'aiolska']);
  const base = nahodneCislo(55, 64), iv = DRUHY[druh].iv;
  const noty = [...iv.map((x) => ({ m: base + x, d: 0.5 })), { m: null, d: 0.5 }, { m: [base, base + iv[2], base + 7], d: 2 }];
  if (pokrocile) {
    const nazvy = { dur: 'durová', aiolska: 'mollová přirozená', harmonicka: 'mollová harmonická', melodicka: 'mollová melodická' };
    return volba('Jaká stupnice zazněla?', nazvy[druh], Object.entries(nazvy).filter(([k]) => k !== druh).map(([, v]) => v),
      ['Dur: velká tercie (veselá). Moll: malá tercie. Harmonická: skok mezi VI. a VII. (zvýšená sedmička). Melodická: nahoru jako dur od V. stupně (zvýšená VI. a VII.).'],
      { zvuk: { melodie: noty, tempo: 132 }, klic: 'ss' + druh + base });
  }
  return volba('Zní stupnice durová, nebo mollová?', druh === 'dur' ? 'durová' : 'mollová', [druh === 'dur' ? 'mollová' : 'durová'], ['Poslouchej III. stupeň: v dur velká tercie od tóniky (jasně), v moll malá (smutně).'],
    { n: 2, zvuk: { melodie: noty, tempo: 132 }, klic: 'sd' + druh + base });
}

// ---------- intervaly ----------
function bazovyTon(klic = 'g') {
  for (;;) {
    const t = zKroku(klic === 'g' ? nahodneCislo(7, 13) : nahodneCislo(-4, 2), nahodny([0, 0, 0, 1, -1]));
    if (rozumnyTon(t)) return t;
  }
}
function intervalUrci() {
  for (;;) {
    const id = nahodny(ZAKLADNI_INTERVALY.filter((x) => x !== 'c1')), d = bazovyTon(), h = oInterval(d, id);
    if (!rozumnyTon(h)) continue;
    const spolu = Math.random() < 0.5;
    const blizke = Object.keys(INTERVALY).filter((x) => x !== id && ZAKLADNI_INTERVALY.includes(x) && Math.abs(INTERVALY[x][0] - INTERVALY[id][0]) <= 1);
    return volba('Urči interval.', nazevIntervalu(id), blizke.map(nazevIntervalu), [`${jmenoOkt(d)} – ${jmenoOkt(h)}: ${INTERVALY[id][0] + 1} ${pl(INTERVALY[id][0] + 1, 'stupeň', 'stupně', 'stupňů')} a ${INTERVALY[id][1]} ${pl(INTERVALY[id][1], 'půltón', 'půltóny', 'půltónů')} → <b>${nazevIntervalu(id)}</b>.`],
      { notyHTML: osnova({ klic: 'g', prvky: spolu ? [{ n: [d, h], h: 1 }] : [{ n: [d], h: 2 }, { n: [h], h: 2 }], minSirka: 160 }).svg, klic: 'iu' + id + jmeno(d) });
  }
}
function intervalZapis() {
  for (;;) {
    const id = nahodny(ZAKLADNI_INTERVALY.filter((x) => x !== 'c1')), d = bazovyTon(), h = oInterval(d, id);
    if (!rozumnyTon(h)) continue;
    return { typ: 'zapis', zadani: `Postav <b>${akuz(nazevIntervalu(id))}</b> od tónu ${jmenoOkt(d)} nahoru.`, klicOsnovy: 'g', rezim: 'akord', dane: [d], ocekavane: [d, h], hodnota: 1,
      kroky: [`Od ${jmeno(d)} napočítej ${INTERVALY[id][0] + 1} ${pl(INTERVALY[id][0] + 1, 'písmeno', 'písmena', 'písmen')}: ${PISMENA.concat(PISMENA).slice(d.l, d.l + INTERVALY[id][0] + 1).join(', ')}. Pak uprav posuvku na ${INTERVALY[id][1]} ${pl(INTERVALY[id][1], 'půltón', 'půltóny', 'půltónů')} → <b>${jmenoOkt(h)}</b>.`],
      past: (moje) => pastInterval(d, moje, id), klic: 'iz' + id + jmeno(d) };
  }
}
function pastInterval(d, tony, id) {
  const h = tony.find((t) => !stejny(t, d));
  if (!h) return null;
  const [kroky] = INTERVALY[id];
  if (krok(h) - krok(d) !== kroky) return 'Spočítej stupně (písmena) – oba krajní tóny se počítají.';
  return 'Počet stupňů sedí, ale ne počet půltónů – uprav křížek nebo béčko.';
}
function intervalSluch(d) {
  const sada = d.jen || ZAKLADNI_INTERVALY.filter((x) => x !== 'c1');
  const id = nahodny(sada), base = nahodneCislo(53, 65), pul = INTERVALY[id][1];
  const spolu = Math.random() < 0.35;
  const melodie = spolu ? [{ m: [base, base + pul], d: 2.5 }] : [{ m: base, d: 1 }, { m: base + pul, d: 1.5 }, { m: null, d: 0.5 }, { m: [base, base + pul], d: 2 }];
  const blizke = sada.filter((x) => x !== id).sort((a, b) => Math.abs(INTERVALY[a][1] - pul) - Math.abs(INTERVALY[b][1] - pul)).slice(0, 5);
  return volba('Jaký interval zazněl?', nazevIntervalu(id), blizke.map(nazevIntervalu), [`Zazněla <b>${nazevIntervalu(id)}</b> (${pul} ${pl(pul, 'půltón', 'půltóny', 'půltónů')}).`, 'Čisté (č4, č5, č8) zní prázdně, velké jasně, malé tmavě, sekundy a septimy drsně.'],
    { zvuk: { melodie, tempo: 70 }, klic: 'is' + id });
}

// ---------- akordy ----------
function akordNaTonu(id, klic = 'g') {
  for (let i = 0; i < 50; i++) {
    const bas = bazovyTon(klic), t = akord(bas, id);
    if (t.every(rozumnyTon) && (klic !== 'g' || krok(t[t.length - 1]) <= 20)) return { bas, tony: t };
  }
  return { bas: ton('c1'), tony: akord(ton('c1'), id) };
}
const OBR = { dur: 'základní tvar', moll: 'základní tvar', dur6: '1. obrat', moll6: '1. obrat', dur64: '2. obrat', moll64: '2. obrat', D7: 'základní tvar', D65: '1. obrat', D43: '2. obrat', D2: '3. obrat', zv: '', zm: '' };
function popisAkordu(id, bas) {
  const k = korenAkordu(bas, id), rod = id.startsWith('moll') ? 'moll' : 'dur';
  if (id === 'zv' || id === 'zm') return `${AKORDY[id].nazev} od ${jmeno(bas)}`;
  if (id.startsWith('D')) return `${AKORDY[id].nazev}, kořen ${jmeno(k)} (dominanta tóniny ${velke(jmeno(oInterval({ ...k, o: 1 }, 'c4')))} dur)`;
  return `${AKORDY[id].nazev} – ${rod === 'dur' ? velke(jmeno(k)) : jmeno(k)} ${rod} v ${OBR[id] === 'základní tvar' ? 'základním tvaru' : OBR[id] === '1. obrat' ? '1. obratu' : '2. obratu'}`;
}
function akordUrci(d) {
  const id = nahodny(d.akordy), { bas, tony } = akordNaTonu(id);
  const spatne = d.akordy.filter((x) => x !== id).map((x) => AKORDY[x].nazev);
  return volba('Co je to za akord?', AKORDY[id].nazev, spatne, [`${tony.map(jmenoOkt).join(' – ')}: ${popisAkordu(id, bas)}.`, id.startsWith('D') ? 'Najdi sekundu: její horní tón je kořen. Kořen dole = D⁷, kořen nahoře = D⁶₅…' : 'Samé tercie = základní tvar. Kvarta dole = kvartsextakord, kvarta nahoře = sextakord.'],
    { notyHTML: osnova({ klic: 'g', prvky: [{ n: tony, h: 1 }], minSirka: 140 }).svg, klic: 'au' + id + jmeno(bas) });
}
function akordZapis(d) {
  const id = nahodny(d.akordy), { bas, tony } = akordNaTonu(id);
  return { typ: 'zapis', zadani: `Postav <b>${AKORDY[id].nazev}</b> od tónu ${jmenoOkt(bas)} (${jmeno(bas)} je nejnižší tón).`, klicOsnovy: 'g', rezim: 'akord', dane: [bas], ocekavane: tony, hodnota: 1,
    kroky: [`Od basu: ${AKORDY[id].iv.map((x) => nazevIntervalu(x)).join(', ')} → <b>${tony.map(jmenoOkt).join(' – ')}</b>.`, popisAkordu(id, bas) + '.'], klic: 'az' + id + jmeno(bas) };
}
function akordSluch(d) {
  const id = nahodny(d.akordy), base = nahodneCislo(52, 62), t0 = { l: 0, a: 0, o: 1 };
  const pul = akord(t0, id).map((t) => midi(t) - 60);
  const m = pul.map((x) => base + x);
  const melodie = [{ m, d: 2 }, { m: null, d: 0.5 }, ...m.map((x) => ({ m: x, d: 0.5 })), { m, d: 2 }];
  const nazvy = { dur: 'durový', moll: 'mollový', zv: 'zvětšený', zm: 'zmenšený', D7: 'dominantní septakord' };
  return volba('Jaký akord zazněl?', nazvy[id], d.akordy.filter((x) => x !== id).map((x) => nazvy[x]),
    ['Dur zní jasně, moll smutně, zvětšený napjatě „pohádkově“, zmenšený úzkostně. D⁷ má navíc kousavou septimu – zní jako otázka.'], { n: d.akordy.length, zvuk: { melodie, tempo: 80 }, klic: 'as' + id });
}
function d7Tonina() {
  const id = nahodny(toninyDo(Math.random() < 0.6 ? 3 : 5)), t = d7VTonine(id);
  if (Math.random() < 0.5) {
    const spr = t.map(jmeno).join(' – ');
    const sp = [t.map((x, i) => jmeno(i === 3 ? { ...x, a: x.a + 1 } : x)).join(' – '), t.map((x, i) => jmeno(i === 1 ? { ...x, a: x.a - 1 } : x)).join(' – '),
      akord(stupnice(id)[3], 'D7').map(jmeno).join(' – '), akord(stupnice(id)[0], 'D7').map(jmeno).join(' – ')];
    return volba(`Které tóny tvoří <b>D⁷ v ${nazevToniny(id)}</b>?`, spr, sp, [`V. stupeň ${nazevToniny(id)} je ${jmeno(t[0])}. D⁷: ${spr}.`, rodToniny(id) === 'moll' ? 'V moll bereme tóny z harmonické moll (zvýšený VII. stupeň).' : ''].filter(Boolean), { klic: 'dt' + id });
  }
  return { typ: 'zapis', zadani: `Zapiš <b>D⁷ v ${nazevToniny(id)}</b> v základním tvaru. Bas (V. stupeň) je zapsaný.`, klicOsnovy: 'g', rezim: 'akord', dane: [t[0]], ocekavane: t, hodnota: 1,
    kroky: [`V. stupeň ${nazevToniny(id)} = ${jmeno(t[0])}. Dur kvintakord + malá septima: <b>${t.map(jmenoOkt).join(' – ')}</b>.`], klic: 'dz' + id };
}

// ---------- rytmus a takt ----------
// délky v šestnáctinách: celá 16, půlová 8, čtvrťová 4, osminová 2
const NA_PRVEK = { 16: { h: 1 }, 12: { h: 2, t: true }, 8: { h: 2 }, 6: { h: 4, t: true }, 4: { h: 4 }, 3: { h: 8, t: true }, 2: { h: 8 }, 1: { h: 16 } };
function takt(t, uroven = 1) {
  const cap = TAKTY[t], osminovy = t.endsWith('/8'), out = [];
  let pos = 0;
  while (pos < cap) {
    const zbyva = cap - pos, mozne = [];
    if (osminovy) {
      if (pos % 6 === 0 && zbyva >= 6) mozne.push([6], [6], [4, 2], [2, 2, 2], [2, 4]);
      else mozne.push([2]);
      if (uroven > 1 && pos % 6 === 0) mozne.push([-2, 2, 2], [6]);
    } else {
      if (pos % 4 === 0) {
        mozne.push([4], [4], [2, 2]);
        if (zbyva >= 8 && pos % 8 === 0) mozne.push([8]);
        if (zbyva >= 12 && pos === 0) mozne.push([12]);
        if (zbyva >= 16 && pos === 0 && uroven > 1) mozne.push([16]);
        if (uroven > 1) { mozne.push([-4]); if (zbyva >= 8) mozne.push([6, 2]); mozne.push([2, 1, 1], [1, 1, 2]); }
      } else mozne.push([2]);
    }
    const v = nahodny(mozne.filter((m) => m.reduce((a, b) => a + Math.abs(b), 0) <= zbyva));
    out.push(...v); pos += v.reduce((a, b) => a + Math.abs(b), 0);
  }
  return out;
}
const naPrvky = (delky, vyska = ton('h1')) => delky.map((d) => (d < 0 ? { p: NA_PRVEK[-d].h, t: NA_PRVEK[-d].t } : { n: [vyska], ...NA_PRVEK[d] }));
const vDobach = (d, t = '4/4') => d / (t.endsWith('/8') ? 2 : 4);
function dobySoucet() {
  const delky = zamichej([4, 8, 2, 2, 6, 2, 12, 16]).slice(0, nahodneCislo(2, 4)).filter((x) => x);
  const soucet = delky.reduce((a, b) => a + b, 0) / 4, f = (x) => String(x).replace('.', ',');
  return volba('Kolik čtvrťových dob trvají tyto noty dohromady?', f(soucet), [soucet + 1, soucet - 1, soucet + 0.5, soucet - 0.5, soucet * 2].filter((x) => x > 0 && x !== soucet).map(f),
    [delky.map((d) => f(d / 4)).join(' + ') + ' = ' + f(soucet)], { notyHTML: osnova({ klic: 'g', prvky: naPrvky(delky, ton('g1')), minSirka: 200 }).svg, klic: 'ds' + delky.join() });
}
function taktUrci() {
  const t = nahodny(['2/4', '3/4', '4/4', '3/8', '6/8']);
  let takty;
  for (let i = 0; i < 40; i++) {
    takty = [takt(t), takt(t)];
    const ok = takty.every((m) => {
      if (t === '6/8') return m.includes(6);
      if (t === '3/4') { let p = 0; for (const d of m) { if ((p === 4 && Math.abs(d) >= 4) || (p === 0 && d >= 8)) return true; p += Math.abs(d); } return false; }
      return true;
    });
    if (ok) break;
  }
  const vyska = () => zKroku(nahodneCislo(9, 16));
  const prvky = [];
  takty.forEach((m, i) => { m.forEach((d) => prvky.push(d < 0 ? { p: NA_PRVEK[-d].h, t: NA_PRVEK[-d].t } : { n: [vyska()], ...NA_PRVEK[d] })); prvky.push({ carka: true, dvojita: i === takty.length - 1 }); });
  const doba = t.endsWith('/8') ? 'osminové' : 'čtvrťové';
  return volba('Jaký je to takt?', t, ['2/4', '3/4', '4/4', '3/8', '6/8'].filter((x) => x !== t),
    [`V každém taktu jsou ${t.split('/')[0]} ${doba} doby → <b>${t}</b>.`, t === '6/8' ? '6/8 se cítí ve dvou skupinách po třech osminách (čtvrťová s tečkou = jedna skupina).' : ''].filter(Boolean), { n: 5, notyHTML: osnova({ klic: 'g', prvky, minSirka: 300 }).svg, klic: 'tu' + t + takty.flat().join() });
}
function taktCarky() {
  const t = nahodny(['2/4', '3/4', '4/4', '3/4', '6/8', '3/8']), n = t === '2/4' || t === '3/8' ? 4 : 3;
  const takty = Array.from({ length: n }, () => takt(t, 1 + (Math.random() < 0.4 ? 1 : 0)));
  const prvky = [], ocekavane = [], vys = () => zKroku(nahodneCislo(9, 16));
  takty.forEach((m, i) => { m.forEach((d) => prvky.push(d < 0 ? { p: NA_PRVEK[-d].h, t: NA_PRVEK[-d].t } : { n: [vys()], ...NA_PRVEK[d] })); if (i < takty.length - 1) ocekavane.push(prvky.length - 1); });
  return { typ: 'carky', zadani: `Doplň taktové čáry. Takt je <b>${t}</b>. Ťukni do mezery mezi notami, kam patří čára.`, takt: t, prvky, ocekavane,
    kroky: [`V taktu ${t} jsou ${t.split('/')[0]} ${t.endsWith('/8') ? 'osminové' : 'čtvrťové'} doby. Sčítej od začátku a čáru dej, když součet dojde na plný takt.`, 'Po taktech: ' + takty.map((m) => m.map((d) => String(vDobach(Math.abs(d), t)).replace('.', ',')).join('+')).join(' | ')], klic: 'tc' + takty.flat().join() };
}
function taktDoplnit() {
  const t = nahodny(['2/4', '3/4', '4/4', '6/8', '3/4']);
  for (;;) {
    const m = takt(t), posl = m[m.length - 1];
    if (posl < 0 || !NA_PRVEK[posl] || m.length < 2) continue;
    const pomlka = Math.random() < 0.35;
    const prvky = naPrvky(m.slice(0, -1), ton('g1'));
    prvky.push({ mezera: 0 }, { carka: true, dvojita: true });
    const moz = [16, 12, 8, 6, 4, 3, 2].filter((x) => NA_PRVEK[x]).map((x) => ({ x, svg: hodnotaSVG(NA_PRVEK[x].h, pomlka, NA_PRVEK[x].t) }));
    const spr = moz.find((q) => q.x === posl);
    const v = volby(spr.svg, moz.filter((q) => q.x !== posl && Math.abs(q.x - posl) <= 8).map((q) => q.svg));
    return { typ: 'volba', zadani: `Čím doplníš takt ${t}, aby byl plný?`, ...v, svgMoznosti: true, notyHTML: osnova({ klic: 'g', takt: t, prvky, minSirka: 260 }).svg,
      kroky: [`V taktu chybí ${String(vDobach(posl, t)).replace('.', ',')} ${t.endsWith('/8') ? 'osminové' : 'čtvrťové'} ${pl(vDobach(posl, t), 'doba', 'doby', 'doby')} → ${NAZVY_HODNOT[NA_PRVEK[posl].h]} ${pomlka ? 'pomlka' : 'nota'}${NA_PRVEK[posl].t ? ' s tečkou' : ''}.`], klic: 'td' + m.join() };
  }
}

// ---------- melodie a diktát ----------
const DIKTAT_TONINY = ['C-dur', 'G-dur', 'F-dur', 'D-dur', 'a-moll'];
function melodie(n, id) {
  const s = stupnice(id, rodToniny(id) === 'moll' ? 'harmonicka' : 'dur', 1);
  const rozsah = [...stupnice(id, null, 0).slice(4, 7), ...s, stupnice(id, null, 2)[1]]; // V–VII pod tónikou, oktáva, 9.
  const iTon = 3; // tónika v poli rozsah
  const out = [iTon];
  for (let i = 1; i < n; i++) {
    const p = out[i - 1];
    let k;
    if (i === n - 1) k = Math.abs(p - iTon) <= 2 ? iTon : (Math.abs(p - (iTon + 7)) <= 2 ? iTon + 7 : iTon);
    else {
      const kroky = Math.random() < 0.65 ? [-1, 1] : [-2, 2, -3, 3, 4, -4];
      k = p + nahodny(kroky);
      if (k < 0 || k >= rozsah.length) k = p - Math.sign(k - p);
    }
    out.push(k);
  }
  return out.map((i) => rozsah[i]);
}
function diktat(d) {
  const id = nahodny(d.delka > 4 ? DIKTAT_TONINY : DIKTAT_TONINY.slice(0, 3));
  const n = d.delka > 4 ? nahodny([6, 7, 8]) : 4;
  const tony = melodie(n, id);
  const takt = n <= 4 ? '4/4' : '4/4';
  const delky = tony.map((_, i) => (n === 7 && i === n - 1 ? 2 : n === 6 && (i === 2 || i === 5) ? 2 : 1));
  return { typ: 'diktat', zadani: `Poslouchej a naťukej melodii na klaviatuře. Tónina <b>${nazevToniny(id)}</b>, první tón je ${jmenoOkt(tony[0])}.`, tonina: id, predz: predzCislo(id), takt, tempo: 84,
    melodie: tony.map((t, i) => ({ ton: t, d: delky[i] })), zvuk: { melodie: tony.map((t, i) => ({ m: midi(t), d: delky[i] })), tempo: 84 },
    kroky: [`Melodie: ${tony.map(jmenoOkt).join(' – ')}`], klic: 'dk' + tony.map(jmenoOkt).join() };
}
function melodieSmer() {
  const base = nahodneCislo(57, 66), vzory = { 'stoupá': [0, 2, 4], 'klesá': [0, -2, -4], 'nahoru a dolů': [0, 4, 0], 'dolů a nahoru': [0, -3, 0], 'stojí na jednom tónu': [0, 0, 0] };
  const [nazev, v] = nahodny(Object.entries(vzory));
  const var2 = v.map((x, i) => (i ? x + nahodny([-1, 0, 1]) * (x !== 0 ? 1 : 0) : 0));
  return volba('Kam jde melodie?', nazev, Object.keys(vzory).filter((x) => x !== nazev), ['Sleduj, jestli je každý další tón vyšší, nebo nižší než předchozí.'],
    { n: 5, zvuk: { melodie: var2.map((x) => ({ m: base + x, d: 1 })), tempo: 80 }, klic: 'ms' + nazev });
}
function rytmusRadek(t = '2/4', uroven = 1) { return [...takt(t, uroven), ...takt(t, uroven)]; }
function rytmusHTML(delky, t, extra = {}) {
  const prvky = [], cap = TAKTY[t]; let p = 0;
  delky.forEach((d, i) => { prvky.push(d < 0 ? { p: NA_PRVEK[-d].h, t: NA_PRVEK[-d].t } : { n: [ton('h1')], ...NA_PRVEK[d] }); p += Math.abs(d); if (p % cap === 0) prvky.push({ carka: true, dvojita: i === delky.length - 1 }); });
  return osnova({ jednaLinka: true, takt: t, prvky, minSirka: 280, ...extra }).svg;
}
const naDoby = (delky, t) => delky.map((d) => Math.sign(d) * vDobach(Math.abs(d), t));
function melodieRytmus() {
  const t = nahodny(['2/4', '3/4', '4/4']);
  const spr = rytmusRadek(t, 1 + (Math.random() < 0.3));
  const jine = [];
  for (let i = 0; i < 20 && jine.length < 2; i++) { const r = rytmusRadek(t, 1 + (Math.random() < 0.3)); if (r.join() !== spr.join() && !jine.some((x) => x.join() === r.join())) jine.push(r); }
  const base = nahodneCislo(57, 64), id = 'C-dur', sk = [0, 2, 4, 5, 7, 4, 2, 0, 2, 4, 5, 7, 9, 7, 5, 4];
  let j = 0;
  const mel = naDoby(spr, t).map((d) => (d < 0 ? { m: null, d: -d } : { m: base + sk[(j++) % sk.length], d }));
  const v = volby(rytmusHTML(spr, t), jine.map((r) => rytmusHTML(r, t)), 3);
  return { typ: 'volba', zadani: 'Který rytmus má melodie, kterou slyšíš?', ...v, svgMoznosti: true, siroke: true, zvuk: { melodie: mel, tempo: 76, odpocet: TAKTY[t] / 4 }, kroky: ['Počítej doby nahlas a sleduj, kde jsou dlouhé a kde krátké tóny.'], klic: 'mr' + spr.join(), tonina: id };
}
function rytmusPoznej() {
  const t = nahodny(['2/4', '3/4', '4/4']);
  const spr = rytmusRadek(t, 1 + (Math.random() < 0.5)), jine = [];
  for (let i = 0; i < 20 && jine.length < 2; i++) { const r = rytmusRadek(t, 2); if (r.join() !== spr.join() && !jine.some((x) => x.join() === r.join())) jine.push(r); }
  const v = volby(rytmusHTML(spr, t), jine.map((r) => rytmusHTML(r, t)), 3);
  return { typ: 'volba', zadani: 'Který rytmus zazněl?', ...v, svgMoznosti: true, siroke: true, zvuk: { rytmus: naDoby(spr, t), tempo: 80, odpocet: TAKTY[t] / 4 }, kroky: ['Nejdřív zazní cvaknutí jednoho taktu, pak tleskání.'], klic: 'rp' + spr.join() };
}
function tapOpakuj() {
  const t = nahodny(['2/4', '3/4', '4/4', '2/4']);
  const delky = rytmusRadek(t, 1 + (Math.random() < 0.4));
  return { typ: 'tap', zadani: `Poslouchej <b>dvoutaktí</b> (${t}) a zopakuj ho tleskáním. Po přehrání zazní odpočet, pak tleskej.`, takt: t, delky: naDoby(delky, t), tempo: 80, prehrat: true, notyPoTom: rytmusHTML(delky, t),
    kroky: ['Zkus si rytmus v duchu přeříkat slabikami: ta (čtvrťová), ti-ti (osminy), tá-a (půlová).'], klic: 'to' + delky.join() };
}
function tapList() {
  const t = nahodny(['2/4', '3/4', '4/4']);
  const delky = rytmusRadek(t, 1 + (Math.random() < 0.5));
  return { typ: 'tap', zadani: `Zatleskej rytmus z listu. Nejdřív zazní ${TAKTY[t] / 4} cvaknutí odpočtu.`, takt: t, delky: naDoby(delky, t), tempo: 72, prehrat: false, notyHTML: rytmusHTML(delky, t),
    kroky: ['Počítej doby a tleskej jen na noty, na pomlky ne.'], klic: 'tl' + delky.join() };
}

// ---------- sluch ----------
function vyssiTon() {
  const a = nahodneCislo(52, 72), roz = nahodny([1, 2, 2, 3, 4, 5, 7, 0]), b = a + (Math.random() < 0.5 ? roz : -roz);
  const spr = roz === 0 ? 'stejně vysoké' : b > a ? 'druhý' : 'první';
  return volba('Který tón byl vyšší?', spr, ['první', 'druhý', 'stejně vysoké'].filter((x) => x !== spr), [`Rozdíl ${roz} ${pl(roz, 'půltón', 'půltóny', 'půltónů')}.`], { n: 3, zvuk: { melodie: [{ m: a, d: 1.2 }, { m: null, d: 0.4 }, { m: b, d: 1.5 }], tempo: 70 }, klic: 'vt' + a + b });
}
function pocetTonu() {
  const n = nahodny([2, 3, 4]), base = nahodneCislo(50, 60);
  const tvary = { 2: [[0, 7], [0, 4], [0, 12], [0, 9]], 3: [[0, 4, 7], [0, 3, 7], [0, 7, 16], [0, 5, 9]], 4: [[0, 4, 7, 12], [0, 4, 7, 10], [0, 3, 7, 12], [0, 7, 12, 16]] };
  const m = nahodny(tvary[n]).map((x) => base + x);
  return volba('Kolik tónů zní v souzvuku?', String(n), ['1', '2', '3', '4', '5'].filter((x) => x !== String(n)), [`Zněly ${n} ${pl(n, 'tón', 'tóny', 'tónů')}: odspodu ${m.map((x) => x - base).join(', ')} půltónů nad nejnižším.`, 'Najdi nejnižší a nejvyšší tón, pak „vyzpívej“ ty mezi.'],
    { n: 4, zvuk: { melodie: [{ m, d: 3 }], tempo: 60 }, klic: 'pt' + m.join() });
}
function tonorod() {
  const dur = Math.random() < 0.5, base = nahodneCislo(57, 65), t = dur ? [0, 2, 4, 5, 7, 9, 11, 12] : [0, 2, 3, 5, 7, 8, 11, 12];
  const vzor = nahodny([[0, 2, 4, 2, 0], [0, 1, 2, 3, 4, 2, 0], [4, 3, 2, 1, 0], [0, 2, 4, 7, 4, 2, 0], [0, 4, 2, 3, 1, 0]]);
  const mel = vzor.map((i, j) => ({ m: base + t[i], d: j === vzor.length - 1 ? 2 : 1 }));
  return volba('Je melodie v dur, nebo v moll?', dur ? 'dur' : 'moll', [dur ? 'moll' : 'dur'], ['Tercie nad prvním tónem: velká = dur (jasně), malá = moll (smutně).'], { n: 2, zvuk: { melodie: mel, tempo: 96 }, klic: 'tr' + dur + vzor.join() });
}
function zpev(d) {
  if (d.co === 'souzvuk') {
    const base = nahodneCislo(50, 58), tvary = [[0, 4, 7], [0, 3, 7], [0, 7], [0, 4], [0, 5, 9]];
    const m = nahodny(tvary).map((x) => base + x), co = m.length === 3 ? nahodny(['horní', 'dolní', 'prostřední']) : nahodny(['horní', 'dolní']);
    const cil = co === 'horní' ? m[m.length - 1] : co === 'dolní' ? m[0] : m[1];
    return { typ: 'zpev', zadani: `Poslouchej souzvuk a zazpívej jeho <b>${co}</b> tón. Klidně o oktávu níž nebo výš – do své polohy.`, cil, zvuk: { melodie: [{ m, d: 2.5 }], tempo: 60 }, kontrola: { melodie: [{ m: cil, d: 2 }], tempo: 60 }, kroky: [`${velke(co)} tón souzvuku.`], klic: 'zs' + m.join() + co };
  }
  const cil = nahodneCislo(48, 74);
  return { typ: 'zpev', zadani: 'Poslouchej tón a zazpívej ho (třeba na „ná“). Když je moc vysoko nebo nízko, zazpívej ho o oktávu jinde.', cil, zvuk: { melodie: [{ m: cil, d: 2 }], tempo: 60 }, kontrola: { melodie: [{ m: cil, d: 2 }], tempo: 60 }, kroky: ['Nejdřív si tón tiše zabroukej, pak ho zazpívej nahlas a drž ho.'], klic: 'zt' + cil };
}

// ---------- tón a soustava ----------
function oktavaUrci() {
  const klic = nahodny(['g', 'f']), k = klic === 'g' ? nahodneCislo(5, 23) : nahodneCislo(-9, 9), t = zKroku(k);
  return volba(`Ve které oktávě leží tato nota (${klic === 'g' ? 'houslový' : 'basový'} klíč)?`, OKTAVY[t.o], OKT_PORADI.filter((o) => o !== t.o && Math.abs(o - t.o) <= 2).map((o) => OKTAVY[o]),
    [`Nota je <b>${jmenoOkt(t)}</b> – ${OKTAVY[t.o]} oktáva.`, 'c¹ je pod houslovou osnovou na 1. pomocné lince (v basové nad ní). Oktáva začíná vždy tónem c.'], { notyHTML: osnova({ klic, prvky: [{ n: [t], h: 4 }], minSirka: 140 }).svg, klic: 'ok' + klic + k });
}
const ENH = [['cis', 'des'], ['dis', 'es'], ['fis', 'ges'], ['gis', 'as'], ['ais', 'b'], ['e', 'fes'], ['f', 'eis'], ['h', 'ces'], ['c', 'his']];
function enharmonie() {
  if (Math.random() < 0.6) {
    const [a, b] = nahodny(ENH), [x, y] = Math.random() < 0.5 ? [a, b] : [b, a];
    return volba(`Který tón zní stejně jako <b>${x}</b> (enharmonická záměna)?`, y, ENH.flat().filter((z) => z !== x && z !== y), [`${x} = ${y}: stejná klávesa, jiné jméno.`], { klic: 'en' + x });
  }
  const dvojice = [['e', 'f', 1], ['h', 'c', 1], ['c', 'd', 2], ['f', 'g', 2], ['a', 'h', 2], ['d', 'e', 2], ['cis', 'd', 1], ['f', 'fis', 1]];
  const [a, b, n] = nahodny(dvojice);
  return volba(`Je mezi tóny ${a} a ${b} (nahoru) půltón, nebo celý tón?`, n === 1 ? 'půltón' : 'celý tón', [n === 1 ? 'celý tón' : 'půltón', 'tercie'], ['Mezi e–f a h–c je půltón (není mezi nimi černá klávesa), mezi ostatními kmenovými tóny celý tón.'], { n: 3, klic: 'ep' + a + b });
}

// ---------- slovník ----------
function slovnik(d, data) {
  const pool = data.nazvoslovi.pojmy.filter((p) => d.druhy.includes(p.druh)), p = nahodny(pool);
  const ostatni = data.nazvoslovi.pojmy.filter((x) => x !== p && (x.druh === p.druh || Math.random() < 0.2));
  const typ = p.zkr && Math.random() < 0.4 ? 2 : nahodneCislo(0, 1);
  if (typ === 2) return volba(`Co znamená označení <b class="ital">${esc(p.zkr)}</b>?`, p.v, ostatni.map((x) => x.v), [`${esc(p.zkr)} = ${p.t} – ${p.v}.`], { klic: 'sz' + p.t });
  if (typ === 0) return volba(`Co znamená <b class="ital">${p.t}</b>?`, p.v, ostatni.map((x) => x.v), [`${p.t} = ${p.v}.`], { klic: 'sv' + p.t });
  return volba(`Jak se italsky řekne „<b>${p.v}</b>“?`, p.t, ostatni.map((x) => x.t), [`${p.v} = ${p.t}.`], { klic: 'st' + p.t });
}
function poradiTemp(d, data) {
  const temp = data.nazvoslovi.pojmy.filter((p) => p.poradi);
  const vyber = zamichej(temp).slice(0, 4).sort((a, b) => a.poradi - b.poradi);
  if (Math.random() < 0.5) {
    const nej = Math.random() < 0.5 ? 'nejpomalejší' : 'nejrychlejší', spr = nej === 'nejpomalejší' ? vyber[0] : vyber[3];
    return volba(`Které tempo je <b>${nej}</b>?`, spr.t, vyber.filter((x) => x !== spr).map((x) => x.t), ['Od nejpomalejšího: ' + temp.map((x) => x.t).join(' – ')], { klic: 'pn' + vyber.map((x) => x.t).join() });
  }
  const spr = vyber.map((x) => x.t).join(' → ');
  const sp = [];
  for (let i = 0; i < 12 && sp.length < 3; i++) { const z = zamichej(vyber).map((x) => x.t).join(' → '); if (z !== spr && !sp.includes(z)) sp.push(z); }
  return volba('Seřaď tempa <b>od nejpomalejšího</b>:', spr, sp, ['Od nejpomalejšího: ' + temp.map((x) => x.t).join(' – ')], { klic: 'po' + spr });
}
const HLASY = [['soprán', 'c¹ – c³', 'nejvyšší ženský'], ['mezzosoprán', 'a – a²', 'střední ženský'], ['alt', 'f – f²', 'nejnižší ženský'], ['tenor', 'c – c²', 'nejvyšší mužský'], ['baryton', 'A – a¹', 'střední mužský'], ['bas', 'E – e¹', 'nejnižší mužský']];
function hlasRozsah() {
  const [h, r, p] = nahodny(HLASY), typ = nahodneCislo(0, 2);
  const vsech = 'Od nejvyššího: soprán – mezzosoprán – alt – tenor – baryton – bas.';
  if (typ === 0) return volba(`Který hlas má přibližný rozsah <b>${r}</b>?`, h, HLASY.map((x) => x[0]).filter((x) => x !== h), [`${h}: ${r}.`, vsech], { klic: 'hr' + h });
  if (typ === 1) return volba(`Který hlas je <b>${p}</b>?`, h, HLASY.map((x) => x[0]).filter((x) => x !== h), [vsech], { klic: 'hp' + h });
  const vyber = zamichej(HLASY).slice(0, 3), nej = Math.random() < 0.5;
  const spr = [...vyber].sort((a, b) => HLASY.indexOf(a) - HLASY.indexOf(b))[nej ? 0 : 2];
  return volba(`Který z těchto hlasů zpívá ${nej ? 'nejvýš' : 'nejníž'}?`, spr[0], vyber.filter((x) => x !== spr).map((x) => x[0]), [vsech], { n: 3, klic: 'hn' + vyber.map((x) => x[0]).join() });
}

// ---------- skladatelé ----------
const vyberSkladatele = (data) => { const s = data.dejiny.skladatele; return Math.random() < 0.8 ? nahodny(s.filter((x) => x.povinny)) : nahodny(s); };
function skladatelDilo(d, data) {
  const s = vyberSkladatele(data), dilo = nahodny(s.dila);
  return volba(`Kdo složil dílo <b>${esc(dilo)}</b>?`, s.jmeno, data.dejiny.skladatele.filter((x) => x !== s).map((x) => x.jmeno), [`${esc(dilo)} – ${s.jmeno} (${s.roky}, ${s.epocha}).`], { klic: 'kd' + dilo });
}
function skladatelAutor(d, data) {
  const s = vyberSkladatele(data), dilo = nahodny(s.dila);
  const jina = data.dejiny.skladatele.filter((x) => x !== s).flatMap((x) => x.dila);
  return volba(`Které dílo složil <b>${s.jmeno}</b>?`, esc(dilo), jina.map(esc), [`${s.jmeno}: ${s.dila.slice(0, 4).map(esc).join(', ')}…`], { klic: 'ka' + s.id + dilo });
}
function skladatelEpocha(d, data) {
  const s = vyberSkladatele(data);
  if (Math.random() < 0.6) return volba(`Do které epochy patří <b>${s.jmeno}</b> (${s.roky})?`, s.epocha, data.dejiny.epochy.filter((x) => x !== s.epocha), [`${s.jmeno}: ${s.epocha}.`, 'Baroko asi 1600–1750, klasicismus 1750–1820, romantismus 1820–1900, pak 20. století.'], { klic: 'ke' + s.id });
  return volba(`Odkud pocházel (nebo kde tvořil) <b>${s.jmeno}</b>?`, s.zeme, [...new Set(data.dejiny.skladatele.map((x) => x.zeme))].filter((x) => x !== s.zeme), [`${s.jmeno}: ${s.zeme}.`], { klic: 'kz' + s.id });
}
function skladatelFakta(d, data) {
  const s = vyberSkladatele(data), f = nahodny(s.fakta);
  return volba(`O kom to platí: <i>„${esc(f)}“</i>?`, s.jmeno, data.dejiny.skladatele.filter((x) => x !== s).map((x) => x.jmeno), [`${s.jmeno} – ${esc(f)}.`], { klic: 'kf' + f });
}

// ---------- teorie ----------
function teorie(d, data, tema) {
  const pool = (tema.otazky || []).filter((o) => (d.stitek ? o.stitek === d.stitek : !o.stitek)), o = nahodny(pool);
  return volba(esc(o.text), esc(o.moznosti[o.spravne]), o.moznosti.filter((_, i) => i !== o.spravne).map(esc), o.vysvetleni ? [esc(o.vysvetleni)] : [], { n: o.moznosti.length, klic: 'q' + o.text });
}

export const GENERATORY = {
  notaUrci, notaZapis, hodnoty, predznamenani: predznamenaniGen, tonyStupnice, stupniceZapis, stupniceUrci, stupniceSluch,
  intervalUrci, intervalZapis, intervalSluch, akordUrci, akordZapis, akordSluch, d7Tonina, dobySoucet, taktUrci, taktCarky,
  taktDoplnit, melodieSmer, diktat, melodieRytmus, oktavaUrci, enharmonie, slovnik, poradiTemp, tapOpakuj, tapList, rytmusPoznej,
  vyssiTon, pocetTonu, tonorod, zpev, hlasRozsah, skladatelDilo, skladatelAutor, skladatelEpocha, skladatelFakta,
};

// Úloha pro dovednost. data = { nazvoslovi, dejiny }, nedavne = Set klíčů, které se nemají opakovat.
export function vytvorUlohu(tema, dov, data, nedavne = null) {
  let u;
  for (let i = 0; i < 8; i++) {
    if (dov.typ === 'teorie') u = teorie(dov, data, tema);
    else {
      const g = dov.gen || nahodny(dov.geny);
      if (!GENERATORY[g]) throw new Error('neznámý generátor ' + g);
      u = GENERATORY[g](dov, data, tema);
    }
    if (!nedavne || !nedavne.has(u.klic)) break;
  }
  u.tid = tema.id; u.did = dov.id;
  return u;
}

// ---------- kontrola odpovědí ----------
const klicTonu = (t) => `${t.l}:${t.a}:${t.o}`;
// zapis: tony = noty, které dítě napsalo (i s danými). Vrací { ok, zprava }.
export function zkontrolujZapis(u, tony) {
  const ocek = u.ocekavane;
  if (u.rezim === 'rada') {
    if (tony.length !== ocek.length) return { ok: false, zprava: `Má tam být ${ocek.length} ${ocek.length === 1 ? 'nota' : ocek.length < 5 ? 'noty' : 'not'}, máš ${tony.length}.` };
    const spatne = ocek.map((t, i) => (stejny(t, tony[i]) ? -1 : i)).filter((i) => i >= 0);
    if (!spatne.length) return { ok: true };
    const jenOktava = spatne.every((i) => tony[i].l === ocek[i].l && tony[i].a === ocek[i].a);
    if (jenOktava) return { ok: false, spatne, zprava: 'Jména tónů sedí, ale některá nota je ve špatné oktávě.' };
    const posuvka = spatne.every((i) => tony[i].l === ocek[i].l && tony[i].o === ocek[i].o);
    return { ok: false, spatne, zprava: posuvka ? 'Noty jsou na správném místě, ale nesedí křížek nebo béčko.' : `Chyba u ${spatne.length === 1 ? 'jedné noty' : spatne.length + ' not'}.` };
  }
  const a = new Set(tony.map(klicTonu)), b = new Set(ocek.map(klicTonu));
  const ok = a.size === b.size && [...a].every((x) => b.has(x));
  if (ok) return { ok: true };
  const past = u.past ? u.past(tony) : null;
  const jmena = (arr) => arr.map((t) => `${t.l}:${t.a}`).sort().join();
  if (jmena(tony) === jmena(ocek)) return { ok: false, zprava: 'Tóny sedí, ale některý je ve špatné oktávě.' };
  if (tony.length !== ocek.length) return { ok: false, zprava: past || `Akord má mít ${ocek.length} ${ocek.length < 5 ? 'tóny' : 'tónů'}, máš ${tony.length}.` };
  return { ok: false, zprava: past || 'Některý tón nesedí – zkontroluj intervaly od basu.' };
}
// carky: indexy prvků, za kterými dítě udělalo čáru.
export function zkontrolujCarky(u, carky) {
  const a = [...carky].sort((x, y) => x - y).join(), b = [...u.ocekavane].sort((x, y) => x - y).join();
  return a === b ? { ok: true } : { ok: false, zprava: carky.size < u.ocekavane.length ? 'Některá čára chybí.' : carky.size > u.ocekavane.length ? 'Máš tam čáru navíc.' : 'Čáry nejsou na správných místech.' };
}
// diktat: MIDI naťukané dítětem.
export function zkontrolujDiktat(u, midiTony) {
  const ocek = u.melodie.map((x) => midi(x.ton));
  if (midiTony.length !== ocek.length) return { ok: false, zprava: `Melodie má ${ocek.length} tónů.` };
  const spatne = ocek.map((m, i) => (m === midiTony[i] ? -1 : i)).filter((i) => i >= 0);
  if (!spatne.length) return { ok: true };
  const oktava = spatne.every((i) => (midiTony[i] - ocek[i]) % 12 === 0);
  return { ok: false, spatne, zprava: oktava ? 'Tóny sedí, ale některý je o oktávu jinde.' : `Nesedí ${spatne.length === 1 ? '1 tón' : spatne.length + ' tóny'} (${spatne.map((i) => i + 1 + '.').join(', ')}).` };
}
// tap: časy úderů v ms od začátku. Porovná rozestupy s očekávanými (tempo se může mírně lišit).
export function zkontrolujTap(u, casy) {
  const ocek = []; let t = 0;
  for (const d of u.delky) { if (d > 0) ocek.push(t); t += Math.abs(d); }
  if (casy.length !== ocek.length) return { ok: false, zprava: `Bylo potřeba ${ocek.length} tlesknutí, napočítal jsem ${casy.length}.`, ocek, casy };
  if (ocek.length < 2) return { ok: true, ocek, casy };
  // přímka t = a + b·doba metodou nejmenších čtverců
  const n = ocek.length, sx = ocek.reduce((x, y) => x + y, 0), sy = casy.reduce((x, y) => x + y, 0);
  const sxx = ocek.reduce((x, y) => x + y * y, 0), sxy = ocek.reduce((x, y, i) => x + y * casy[i], 0);
  const b = (n * sxy - sx * sy) / (n * sxx - sx * sx), a = (sy - b * sx) / n;
  const doba = 60000 / u.tempo;
  const odch = ocek.map((x, i) => casy[i] - (a + b * x));
  const tol = Math.max(110, b * 0.22);
  const spatne = odch.map((o, i) => (Math.abs(o) > tol ? i : -1)).filter((i) => i >= 0);
  const tempoOk = b > doba * 0.6 && b < doba * 1.6;
  if (!tempoOk) return { ok: false, zprava: b < doba * 0.6 ? 'Rytmus sedí, ale tleskáš moc rychle.' : 'Tleskáš moc pomalu.', ocek, casy, b, a };
  if (spatne.length) return { ok: false, spatne, zprava: `Rozestupy nesedí u ${spatne.length === 1 ? 'jednoho tlesknutí' : spatne.length + ' tlesknutí'}.`, ocek, casy, b, a };
  return { ok: true, ocek, casy, b, a };
}
// zpev: naměřená frekvence (Hz) → odchylka v centech od nejbližší oktávy cílového tónu.
export function odchylkaZpevu(cilMidi, hz) {
  const m = 69 + 12 * Math.log2(hz / 440);
  let r = ((m - cilMidi) % 12 + 12) % 12;
  if (r > 6) r -= 12;
  return Math.round(r * 100);
}
export { volby, takt as nahodnyTakt, rytmusHTML, naDoby };
