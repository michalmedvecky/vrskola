// Matematika: generátory úloh (poměr, měřítko, procenta, úměrnost) a kontrola odpovědí. Bez DOM, testuje se v Node.
//
// Úloha:
//   { typ: 'cislo', zadani: HTML, odpoved: číslo, jednotka?: 'Kč', pred?: '1 :', kroky: [HTML], pasti?: [{ h: číslo, msg }] }
//   { typ: 'pomer', zadani, odpoved: [a, b(, c)], kroky, pasti?: [{ h: [a, b], msg }] }  – chce se základní tvar
//   { typ: 'volba', zadani, moznosti: [HTML], spravne: index, kroky }
// „pasti“ jsou typické chybné odpovědi: když je Tomáš zadá, dostane konkrétní radu a rodiče uvidí, na co se chytá.

// ---------- pomocníci ----------
export const nah = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
export const vyber = (pole) => pole[Math.floor(Math.random() * pole.length)];
export const zamichej = (pole) => { const p = [...pole]; for (let i = p.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; } return p; };
export const nsd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
const nsdV = (pole) => pole.reduce((a, b) => nsd(a, b));
export const zaokr = (x, d = 9) => Math.round(x * 10 ** d) / 10 ** d;
const jeCele = (x) => Math.abs(x - Math.round(x)) < 1e-9;
const desMista = (x) => { for (let d = 0; d < 8; d++) if (jeCele(x * 10 ** d)) return d; return 8; };
const opakuj = (fn, max = 500) => { for (let i = 0; i < max; i++) { const x = fn(); if (x) return x; } throw new Error('generátor nenašel úlohu'); };

// Číslo česky: desetinná čárka, mezery mezi tisíci od 10 000 (jako v učebnicích).
export function fmt(x) {
  x = zaokr(x, 6);
  const zap = x < 0; x = Math.abs(x);
  let [cele, des] = String(x).split('.');
  if (cele.includes('e')) { cele = x.toFixed(0); des = undefined; }
  if (cele.length > 4) cele = cele.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return (zap ? '−' : '') + cele + (des ? ',' + des : '');
}
const zl = (c, j) => `<span class="zl"><span>${c}</span><span>${j}</span></span>`;
const P = (...c) => c.map(fmt).join(' : ');
const b = (s) => `<b>${s}</b>`;
// Tvar podle počtu: sk(3, 'rohlík', 'rohlíky', 'rohlíků') → 'rohlíky'.
const sk = (n, jeden, malo, hodne) => (n === 1 ? jeden : n >= 2 && n <= 4 ? malo : hodne);

// Odpověď z textu: „1,5“, „1.5“, „12 000“, „3/4“, „−2“. Neplatné → NaN.
export function parsujCislo(s) {
  if (s == null) return NaN;
  s = String(s).trim().replace(/[\s ]/g, '').replace(/[−–]/g, '-').replace(',', '.');
  if (!s) return NaN;
  const m = s.match(/^(-?\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)$/);
  if (m) return Number(m[2]) ? Number(m[1]) / Number(m[2]) : NaN;
  if (!/^-?(\d+\.?\d*|\.\d+)$/.test(s)) return NaN;
  return Number(s);
}

const stejne = (a, c) => Math.abs(a - c) <= 1e-6 * Math.max(1, Math.abs(c));
const ekviv = (x, y) => x.length === y.length && x.every((v, i) => stejne(v * y[0], y[i] * x[0])) && x.every((v) => v > 0);

// Vyhodnocení. odpoved: číslo/text (cislo), pole čísel/textů (pomer), index (volba).
// Vrací { ok, upozorneni?, past? } – upozornění = správně, ale ještě ne v požadovaném tvaru (nepočítá se jako chyba).
export function zkontroluj(u, odp) {
  if (u.typ === 'volba') return { ok: Number(odp) === u.spravne, past: !u.pasti ? null : (u.pasti.find((p) => p.h === Number(odp)) || null) };
  if (u.typ === 'cislo') {
    const x = typeof odp === 'number' ? odp : parsujCislo(odp);
    if (Number.isNaN(x)) return { ok: false, neplatne: true };
    if (stejne(x, u.odpoved) || (u.tolerance && Math.abs(x - u.odpoved) <= u.tolerance + 1e-9)) return { ok: true };
    return { ok: false, past: (u.pasti || []).find((p) => stejne(x, p.h)) || null };
  }
  if (u.typ === 'pomer') {
    const x = odp.map((v) => (typeof v === 'number' ? v : parsujCislo(v)));
    if (x.some((v) => Number.isNaN(v))) return { ok: false, neplatne: true };
    if (x.length === u.odpoved.length && x.every((v, i) => stejne(v, u.odpoved[i]))) return { ok: true };
    if (ekviv(x, u.odpoved)) {
      if (x.every(jeCele)) return { ok: false, upozorneni: 'Správný poměr, ale ještě ho zkrať na základní tvar (žádné společné dělitele).' };
      return { ok: false, upozorneni: 'Správně, jen to převeď na celá čísla v základním tvaru.' };
    }
    return { ok: false, past: (u.pasti || []).find((p) => ekviv(x, p.h)) || null };
  }
  return { ok: false };
}

// Zkrácení poměru (i desetinných čísel) na celá čísla v základním tvaru.
export function zakladni(pole) {
  const d = Math.max(...pole.map(desMista));
  const cela = pole.map((v) => Math.round(v * 10 ** d));
  const n = nsdV(cela);
  return cela.map((v) => v / n);
}
const nesoudelne = (max) => opakuj(() => { const a = nah(1, max), c = nah(1, max); return a !== c && nsd(a, c) === 1 ? [a, c] : null; });

// ---------- generátory ----------
const G = {};
const JMENA = [['Aleš', 'Bára'], ['Ondra', 'Klára'], ['Matěj', 'Ema'], ['Vojta', 'Lucka'], ['Kuba', 'Nela'], ['Filip', 'Tereza']];
const TRI = [['Adam', 'Bětka', 'Cyril'], ['Dan', 'Eliška', 'Franta'], ['Hugo', 'Ivana', 'Jirka']];

// --- Poměr a krácení ---
G['pomer-krat'] = () => {
  const [a, c] = nesoudelne(9), k = nah(2, 12);
  return {
    typ: 'pomer', zadani: `Zkrať poměr ${b(P(a * k, c * k))} na základní tvar.`, odpoved: [a, c],
    kroky: [`Hledáme největší číslo, kterým jdou vydělit obě čísla: NSD(${a * k}, ${c * k}) = ${k}.`, `${a * k} : ${k} = ${a}, ${c * k} : ${k} = ${c}`, `Základní tvar: ${b(P(a, c))}`],
  };
};

const JEDNOTKY = [['cm', 'm', 100], ['g', 'kg', 1000], ['min', 'h', 60], ['ml', 'l', 1000], ['mm', 'cm', 10], ['m', 'km', 1000], ['dm', 'm', 10]];
G['pomer-jednotky'] = () => opakuj(() => {
  const [m, v, f] = vyber(JEDNOTKY), [a, c] = nesoudelne(9), k = nah(1, 60) * (f === 60 ? 5 : 10);
  const x = a * k, yMale = c * k, y = yMale / f;
  if (desMista(y) > 1 || y < 0.1 || x > 5000 || x === yMale) return null;
  const obr = Math.random() < 0.5;
  const zad = obr ? `${fmt(y)} ${v} : ${fmt(x)} ${m}` : `${fmt(x)} ${m} : ${fmt(y)} ${v}`;
  const odp = obr ? [c, a] : [a, c];
  const naivni = zakladni(obr ? [y, x] : [x, y]);
  const pasti = ekviv(naivni, odp) ? [] : [{ h: naivni, msg: `Nejdřív převeď obě veličiny na stejnou jednotku (1 ${v} = ${f} ${m}).` }];
  return {
    typ: 'pomer', zadani: `Vyjádři poměr ${b(zad)} v základním tvaru.`, odpoved: odp, pasti,
    kroky: [`Stejné jednotky: ${fmt(y)} ${v} = ${fmt(yMale)} ${m}.`, `Poměr ${obr ? P(yMale, x) : P(x, yMale)}, NSD = ${k}.`, `Základní tvar: ${b(P(...odp))}`],
  };
});

G['pomer-desetinne'] = () => {
  if (Math.random() < 0.5) {
    return opakuj(() => {
      const [a, c] = nesoudelne(9), k = nah(1, 9) * vyber([1, 2, 3]);
      const x = a * k / 10, y = c * k / 10;
      if (jeCele(x) && jeCele(y)) return null;
      return {
        typ: 'pomer', zadani: `Zkrať poměr ${b(P(x, y))} na základní tvar (celá čísla).`, odpoved: [a, c],
        kroky: [`Obě čísla vynásobíme 10, ať zmizí desetinná čárka: ${P(x * 10, y * 10)}.`, `Pak zkrátíme číslem ${k}: ${b(P(a, c))}.`],
      };
    });
  }
  return opakuj(() => {
    const j1 = nah(2, 6), j2 = nah(2, 6), c1 = nah(1, j1 - 1), c2 = nah(1, j2 - 1);
    if (nsd(c1, j1) !== 1 || nsd(c2, j2) !== 1 || j1 === j2 && c1 === c2) return null;
    const odp = zakladni([c1 * j2, c2 * j1]);
    if (odp.some((v) => v > 20)) return null;
    const n = j1 * j2 / nsd(j1, j2);
    return {
      typ: 'pomer', zadani: `Zkrať poměr ${zl(c1, j1)} : ${zl(c2, j2)} na základní tvar (celá čísla).`, odpoved: odp,
      kroky: [`Oba zlomky vynásobíme společným jmenovatelem ${n}: ${zl(c1, j1)}·${n} = ${c1 * n / j1}, ${zl(c2, j2)}·${n} = ${c2 * n / j2}.`, `Poměr ${P(c1 * n / j1, c2 * n / j2)} zkrátíme: ${b(P(...odp))}.`],
    };
  });
};

G['pomer-trida'] = () => opakuj(() => {
  const [a, c] = nesoudelne(5), k = nah(2, 6), ch = a * k, d = c * k, vse = ch + d;
  const moz = [['chlapců', ch], ['dívek', d], ['všech žáků', vse]];
  const [i, j] = vyber([[0, 1], [1, 0], [0, 2], [1, 2], [2, 0]]);
  const odp = zakladni([moz[i][1], moz[j][1]]);
  return {
    typ: 'pomer', zadani: `Ve třídě je ${ch} ${sk(ch, 'chlapec', 'chlapci', 'chlapců')} a ${d} ${sk(d, 'dívka', 'dívky', 'dívek')}. Urči poměr ${b(moz[i][0])} : ${b(moz[j][0])} v základním tvaru.`, odpoved: odp,
    pasti: [{ h: [odp[1], odp[0]], msg: 'Máš to obráceně. Pořadí v poměru je stejné jako pořadí ve větě.' }],
    kroky: [(i === 2 || j === 2) ? `Všech žáků je ${ch} + ${d} = ${vse}.` : 'Píšeme čísla ve stejném pořadí, jak jsou v otázce.', `${P(moz[i][1], moz[j][1])} → zkrátíme → ${b(P(...odp))}`],
  };
});

G['pomer-postupny'] = () => opakuj(() => {
  const [p, q] = nesoudelne(6), [r, s] = nesoudelne(6);
  if (q === r) return null;
  const odp = zakladni([p * r, q * r, q * s]);
  if (odp.some((v) => v > 60)) return null;
  return {
    typ: 'pomer', zadani: `Platí a : b = ${P(p, q)} a b : c = ${P(r, s)}. Urči postupný poměr ${b('a : b : c')} v základním tvaru.`, odpoved: odp,
    kroky: [`Číslo b musí být v obou poměrech stejné. V prvním je ${q}, ve druhém ${r}.`, `Rozšíříme: a : b = ${P(p * r, q * r)} (×${r}), b : c = ${P(q * r, q * s)} (×${q}).`, `a : b : c = ${P(p * r, q * r, q * s)} = ${b(P(...odp))}`],
  };
});

// --- Rozdělení v poměru ---
const VECI = [
  { co: 'Kč', zad: (n, j, p) => `${j[0]} a ${j[1]} si rozdělí ${n} Kč v poměru ${p}.`, j: 'Kč' },
  { co: 'bonbonů', zad: (n, j, p) => `${j[0]} a ${j[1]} si rozdělí ${n} bonbonů v poměru ${p}.`, j: 'bonbonů' },
  { co: 'karet', zad: (n, j, p) => `${j[0]} a ${j[1]} si rozdělí ${n} sběratelských karet v poměru ${p}.`, j: 'karet' },
];
G['rozdel-dva'] = () => {
  const [a, c] = nesoudelne(9), k = nah(2, 25) * vyber([1, 5, 10]), n = (a + c) * k, j = vyber(JMENA), kdo = nah(0, 1), v = vyber(VECI);
  const odp = kdo ? c * k : a * k, druhy = kdo ? a * k : c * k;
  return {
    typ: 'cislo', zadani: `${v.zad(fmt(n), j, P(a, c))} Kolik dostane ${b(j[kdo])}?`, odpoved: odp, jednotka: v.j,
    pasti: [{ h: druhy, msg: `To je podíl toho druhého. ${j[kdo]} má v poměru ${kdo ? c : a} dílů.` }, { h: n / (kdo ? c : a), msg: 'Celek se dělí součtem dílů, ne jedním číslem z poměru.' }],
    kroky: [`Dílů je celkem ${a} + ${c} = ${a + c}.`, `Jeden díl: ${fmt(n)} : ${a + c} = ${fmt(k)}.`, `${j[kdo]} má ${kdo ? c : a} dílů: ${kdo ? c : a} · ${fmt(k)} = ${b(fmt(odp))}.`],
  };
};

G['rozdel-tri'] = () => opakuj(() => {
  const d = [nah(1, 7), nah(1, 7), nah(1, 7)];
  if (nsdV(d) !== 1 || new Set(d).size < 2) return null;
  const s = d[0] + d[1] + d[2], k = nah(2, 20) * vyber([1, 10]), n = s * k, j = vyber(TRI), kdo = nah(0, 2);
  return {
    typ: 'cislo', zadani: `Odměnu ${fmt(n)} Kč si ${j.join(', ').replace(/, (\S+)$/, ' a $1')} rozdělí v poměru ${P(...d)}. Kolik korun dostane ${b(j[kdo])}?`,
    odpoved: d[kdo] * k, jednotka: 'Kč', pasti: [{ h: n / 3, msg: 'Nedělí se rovným dílem, ale podle poměru.' }],
    kroky: [`Dílů je ${d.join(' + ')} = ${s}.`, `Jeden díl: ${fmt(n)} : ${s} = ${fmt(k)} Kč.`, `${j[kdo]}: ${d[kdo]} · ${fmt(k)} = ${b(fmt(d[kdo] * k))} Kč.`],
  };
});

G['rozdel-cast'] = () => {
  const [a, c] = nesoudelne(8), k = nah(2, 15), j = vyber(JMENA), ptam = vyber(['celek', 'druhy']);
  const odp = ptam === 'celek' ? (a + c) * k : c * k;
  return {
    typ: 'cislo', zadani: `${j[0]} a ${j[1]} si rozdělili kuličky v poměru ${P(a, c)}. ${j[0]} dostal ${a * k} kuliček. ${ptam === 'celek' ? 'Kolik kuliček bylo <b>celkem</b>?' : `Kolik kuliček dostala <b>${j[1]}</b>?`}`,
    odpoved: odp, jednotka: 'kuliček',
    pasti: [{ h: ptam === 'celek' ? a * k + c : a * k + c - a, msg: 'Čísla z poměru jsou díly, ne kuličky. Nejdřív zjisti, kolik kuliček je jeden díl.' }],
    kroky: [`${j[0]} má ${a} ${a === 1 ? 'díl' : a < 5 ? 'díly' : 'dílů'} = ${a * k} kuliček, takže 1 díl = ${a * k} : ${a} = ${k}.`, ptam === 'celek' ? `Celkem je ${a + c} dílů: ${a + c} · ${k} = ${b(odp)}.` : `${j[1]} má ${c} dílů: ${c} · ${k} = ${b(odp)}.`],
  };
};

G['rozdel-rozdil'] = () => {
  const [a, c] = nesoudelne(9), [m, v] = a < c ? [a, c] : [c, a], k = nah(2, 12) * vyber([1, 5]);
  return {
    typ: 'cislo', zadani: `Dvě třídy sbíraly papír v poměru ${P(m, v)}. Druhá třída nasbírala o ${fmt((v - m) * k)} kg víc než první. Kolik kg nasbíraly <b>obě třídy dohromady</b>?`,
    odpoved: (m + v) * k, jednotka: 'kg',
    kroky: [`Rozdíl je ${v} − ${m} = ${v - m} ${v - m === 1 ? 'díl' : v - m < 5 ? 'díly' : 'dílů'} = ${fmt((v - m) * k)} kg.`, `1 díl = ${fmt((v - m) * k)} : ${v - m} = ${fmt(k)} kg.`, `Dohromady ${m + v} dílů: ${m + v} · ${fmt(k)} = ${b(fmt((m + v) * k))} kg.`],
  };
};

// --- Zvětšení a zmenšení ---
const zmenaPomer = (vetsi) => opakuj(() => { const [p, q] = nesoudelne(9); return (vetsi ? p > q : p < q) && Math.max(p, q) <= 3 * Math.min(p, q) ? [p, q] : null; });
G['zmena-pomer'] = () => {
  const vetsi = Math.random() < 0.5, [p, q] = zmenaPomer(vetsi), n = q * nah(2, 20), odp = n * p / q;
  const pasti = jeCele(n * q / p) || desMista(n * q / p) <= 2 ? [{ h: zaokr(n * q / p, 6), msg: `Obráceně. ${vetsi ? 'Zvětšení' : 'Zmenšení'} v poměru ${P(p, q)} znamená násobit zlomkem ${zl(p, q)}.` }] : [];
  return {
    typ: 'cislo', zadani: `${vetsi ? 'Zvětši' : 'Zmenši'} číslo ${b(fmt(n))} v poměru ${b(P(p, q))}.`, odpoved: odp, pasti,
    kroky: [`V poměru ${P(p, q)} znamená: nové : staré = ${p} : ${q}, tedy násobíme ${zl(p, q)}.`, `${fmt(n)} : ${q} = ${fmt(n / q)}, ${fmt(n / q)} · ${p} = ${b(fmt(odp))}`, vetsi ? 'Kontrola: vyšlo víc než původně, sedí to se zvětšením.' : 'Kontrola: vyšlo méně než původně, sedí to se zmenšením.'],
  };
};

const ZMENY_SLOVNI = [
  () => { const [p, q] = zmenaPomer(true), x = q * nah(2, 8); return { t: `Fotografie je široká ${x} cm. Zvětšíme ji v poměru ${P(p, q)}. Jak široká bude?`, n: x, p, q, j: 'cm' }; },
  () => { const [p, q] = zmenaPomer(false), x = q * nah(3, 30) * 10; return { t: `Mikina stála ${fmt(x)} Kč. Cena se snížila v poměru ${P(p, q)}. Kolik stojí teď?`, n: x, p, q, j: 'Kč' }; },
  () => { const os = vyber([[4, 6], [4, 10], [6, 9], [3, 5], [8, 6], [6, 4], [4, 7]]), g = nah(1, 6) * 60; const [p, q] = zakladni([os[1], os[0]]); return { t: `Recept na palačinky pro ${os[0]} ${sk(os[0], 'osobu', 'osoby', 'osob')} potřebuje ${g} g mouky. Kolik gramů mouky je potřeba pro ${os[1]} ${sk(os[1], 'osobu', 'osoby', 'osob')}?`, n: g, p, q, j: 'g', poz: `Počet osob se mění v poměru ${os[1]} : ${os[0]} = ${P(p, q)}.` }; },
  () => { const [p, q] = zmenaPomer(false), x = q * nah(2, 12) * 5; return { t: `Loni dal basketbalista za sezónu ${x} bodů. Letos se jeho počet bodů zmenšil v poměru ${P(p, q)}. Kolik bodů dal letos?`, n: x, p, q, j: 'bodů' }; },
];
G['zmena-slovni'] = () => {
  const z = vyber(ZMENY_SLOVNI)(), odp = z.n * z.p / z.q;
  if (!jeCele(odp * 10)) return G['zmena-slovni']();
  return {
    typ: 'cislo', zadani: z.t, odpoved: odp, jednotka: z.j,
    pasti: [{ h: zaokr(z.n * z.q / z.p, 6), msg: 'Obráceně: nové : staré = první : druhé číslo poměru.' }],
    kroky: [z.poz || `Změna v poměru ${P(z.p, z.q)}: násobíme ${zl(z.p, z.q)}.`, `${fmt(z.n)} · ${zl(z.p, z.q)} = ${fmt(z.n)} : ${z.q} · ${z.p} = ${b(fmt(odp))} ${z.j}`],
  };
};

G['zmena-jaky'] = () => {
  const vetsi = Math.random() < 0.5, [p, q] = zmenaPomer(vetsi), k = nah(2, 12) * vyber([1, 5, 10]), stare = q * k, nove = p * k;
  return {
    typ: 'pomer', zadani: `Cena lístku se změnila z ${fmt(stare)} Kč na ${fmt(nove)} Kč. V jakém poměru se cena ${vetsi ? 'zvětšila' : 'zmenšila'}? (základní tvar)`,
    odpoved: [p, q], pasti: [{ h: [q, p], msg: 'Pořadí: nová hodnota : původní hodnota.' }],
    kroky: [`Poměr změny = nová : původní = ${P(nove, stare)}.`, `Zkrátíme číslem ${k}: ${b(P(p, q))}.`],
  };
};

G['zmena-puvodni'] = () => {
  const vetsi = Math.random() < 0.5, [p, q] = zmenaPomer(vetsi), k = nah(2, 12), puv = q * k, nove = p * k;
  return {
    typ: 'cislo', zadani: `Úsečku jsme ${vetsi ? 'zvětšili' : 'zmenšili'} v poměru ${P(p, q)} a teď měří ${nove} cm. Kolik měřila <b>původně</b>?`, odpoved: puv, jednotka: 'cm',
    pasti: [{ h: zaokr(nove * p / q, 6), msg: 'Tím bys ji změnil podruhé. Potřebuješ jít zpátky: vydělit zlomkem, tedy násobit obráceným.' }],
    kroky: [`Platí nová = původní · ${zl(p, q)}.`, `Původní = ${nove} · ${zl(q, p)} = ${nove} : ${p} · ${q} = ${b(puv)} cm.`],
  };
};

G['zmena-dvakrat'] = () => opakuj(() => {
  const [p1, q1] = zmenaPomer(true), [p2, q2] = zmenaPomer(false), n = q1 * q2 * nah(1, 5) * vyber([1, 2, 10]);
  const mezi = n * p1 / q1, odp = mezi * p2 / q2;
  if (!jeCele(odp) || !jeCele(mezi)) return null;
  return {
    typ: 'cislo', zadani: `Číslo ${fmt(n)} nejprve zvětšíme v poměru ${P(p1, q1)} a výsledek pak zmenšíme v poměru ${P(p2, q2)}. Co vyjde?`, odpoved: odp,
    kroky: [`Zvětšení: ${fmt(n)} · ${zl(p1, q1)} = ${fmt(mezi)}`, `Zmenšení: ${fmt(mezi)} · ${zl(p2, q2)} = ${b(fmt(odp))}`],
  };
});

G['zmena-volba'] = () => {
  const typ = nah(0, 2);
  if (typ === 0) {
    const vetsi = Math.random() < 0.5, [p, q] = zmenaPomer(vetsi);
    return { typ: 'volba', zadani: `Změna v poměru ${b(P(p, q))} je…`, moznosti: ['zvětšení', 'zmenšení', 'nedá se poznat'], spravne: vetsi ? 0 : 1,
      kroky: [`První číslo (nové) je ${vetsi ? 'větší' : 'menší'} než druhé (původní), takže jde o ${vetsi ? 'zvětšení' : 'zmenšení'}.`] };
  }
  if (typ === 1) {
    const [p, q] = vyber([[3, 2], [5, 4], [4, 5], [3, 4], [5, 2], [2, 5]]);
    const spr = fmt(p / q), moz = zamichej([spr, fmt(zaokr(q / p, 2)), `+${p - q > 0 ? p - q : q - p}`, fmt(p + q)]);
    return { typ: 'volba', zadani: `Změna v poměru ${b(P(p, q))}: novou hodnotu dostaneme, když starou vynásobíme číslem…`, moznosti: moz.map((m) => (m.startsWith('+') ? `přičteme ${m.slice(1)}` : m)), spravne: moz.indexOf(spr),
      kroky: [`${P(p, q)} = ${zl(p, q)} = ${spr}`] };
  }
  const [p, q] = zmenaPomer(true);
  return { typ: 'volba', zadani: `Čtverec zvětšíme v poměru ${P(p, q)} (každou stranu). Obvod se zvětší…`, moznosti: [`také v poměru ${P(p, q)}`, `v poměru ${P(p * p, q * q)}`, `v poměru ${P(4 * p, q)}`], spravne: 0,
    kroky: ['Obvod je součet stran, takže se mění stejně jako strany. (Obsah by se zvětšil v poměru druhých mocnin!)'] };
};

// --- Úměra a úměrnost ---
G['umera-x'] = () => {
  const [a, c] = nesoudelne(9), k = nah(2, 9), m = nah(2, 6), pos = nah(0, 3);
  const cisla = [a * m, c * m, a * k, c * k];
  const zad = cisla.map((v, i) => (i === pos ? '<i>x</i>' : fmt(v)));
  return {
    typ: 'cislo', zadani: `Vypočítej <i>x</i>: ${b(`${zad[0]} : ${zad[1]} = ${zad[2]} : ${zad[3]}`)}`, odpoved: cisla[pos],
    kroky: ['V úměře se součin vnějších členů rovná součinu vnitřních: první · čtvrtý = druhý · třetí.', pos === 0 || pos === 3 ? `x = ${fmt(cisla[1])} · ${fmt(cisla[2])} : ${fmt(cisla[3 - pos])} = ${b(fmt(cisla[pos]))}` : `x = ${fmt(cisla[0])} · ${fmt(cisla[3])} : ${fmt(cisla[3 - pos])} = ${b(fmt(cisla[pos]))}`],
  };
};

const PRIMA = [
  (a, c, k) => ({ t: `${a} ${sk(a, 'rohlík stojí', 'rohlíky stojí', 'rohlíků stojí')} ${fmt(a * k)} Kč. Kolik korun zaplatíme za ${c} ${sk(c, 'rohlík', 'rohlíky', 'rohlíků')}?`, j: 'Kč' }),
  (a, c, k) => ({ t: `Auto ujede na ${a} ${sk(a, 'litr', 'litry', 'litrů')} benzínu ${fmt(a * k * 10)} km. Kolik km ujede na ${c} ${sk(c, 'litr', 'litry', 'litrů')}?`, j: 'km', m: 10 }),
  (a, c, k) => ({ t: `Tiskárna vytiskne ${fmt(a * k)} stran za ${a} ${sk(a, 'minutu', 'minuty', 'minut')}. Kolik stran vytiskne za ${c} ${sk(c, 'minutu', 'minuty', 'minut')}?`, j: 'stran' }),
  (a, c, k) => ({ t: `Za ${a} ${sk(a, 'hodinu', 'hodiny', 'hodin')} brigády dostal Kuba ${fmt(a * k * 10)} Kč. Kolik dostane za ${c} ${sk(c, 'hodinu', 'hodiny', 'hodin')}?`, j: 'Kč', m: 10 }),
];
G['umera-prima'] = () => {
  const a = nah(2, 9), c = opakuj(() => { const x = nah(2, 15); return x !== a ? x : null; }), k = nah(2, 12), z = vyber(PRIMA)(a, c, k), m = z.m || 1;
  return {
    typ: 'cislo', zadani: z.t, odpoved: c * k * m, jednotka: z.j,
    pasti: [{ h: zaokr(a * k * m * a / c, 6), msg: 'Tady jde o přímou úměrnost: dvakrát víc → dvakrát víc. Ty jsi počítal nepřímou.' }],
    kroky: ['Přímá úměrnost: kolikrát víc jednoho, tolikrát víc druhého.', `Na 1 kus/jednotku: ${fmt(a * k * m)} : ${a} = ${fmt(k * m)}.`, `Na ${c}: ${c} · ${fmt(k * m)} = ${b(fmt(c * k * m))} ${z.j}.`],
  };
};

const mn = (n, malo, hodne) => (n >= 5 ? hodne : malo);
const NEPRIMA = [
  (a, c, d) => ({ t: `${a} ${mn(a, 'bagry by vykopaly', 'bagrů by vykopalo')} jámu za ${d} dní. Za kolik dní ji ${mn(c, 'vykopou', 'vykope')} ${c} ${mn(c, 'bagry', 'bagrů')}? (všechny pracují stejně rychle)`, j: 'dní' }),
  (a, c, d) => ({ t: `${a} ${mn(a, 'malíři vymalují', 'malířů vymaluje')} školu za ${d} dní. Za kolik dní by ji ${mn(c, 'vymalovali', 'vymalovalo')} ${c} ${mn(c, 'malíři', 'malířů')}?`, j: 'dní' }),
  (a, c, d) => ({ t: `Zásoba krmiva vystačí ${a} koním na ${d} dní. Na kolik dní vystačí ${c} koním?`, j: 'dní' }),
];
G['umera-neprima'] = () => opakuj(() => {
  const a = nah(2, 12), c = nah(2, 12), d = nah(2, 20);
  if (a === c || !jeCele(a * d / c)) return null;
  const z = vyber(NEPRIMA)(a, c, d);
  return {
    typ: 'cislo', zadani: z.t, odpoved: a * d / c, jednotka: z.j,
    pasti: jeCele(d * c / a * 10) ? [{ h: zaokr(d * c / a, 6), msg: 'Víc pracovníků to stihne za kratší dobu – je to nepřímá úměrnost.' }] : [],
    kroky: ['Nepřímá úměrnost: kolikrát víc pracovníků (koní), tolikrát méně dní.', `Celá práce = ${a} · ${d} = ${a * d} „pracovník-dní“.`, `${a * d} : ${c} = ${b(fmt(a * d / c))} dní.`],
  };
});

const SCENARE = [
  ['Počet kupovaných sešitů a celková cena.', 0], ['Rychlost auta a doba jízdy na stejnou trasu.', 1], ['Počet dělníků a doba stavby (stejná práce).', 1],
  ['Délka strany čtverce a jeho obvod.', 0], ['Věk člověka a jeho výška.', 2], ['Počet stran knihy a doba čtení (stejné tempo).', 0],
  ['Počet kohoutků plnících bazén a doba plnění.', 1], ['Počet hostů na oslavě a počet kousků dortu na jednoho (stejný dort).', 1],
  ['Množství benzínu a ujetá vzdálenost.', 0], ['Číslo bot a známka z matematiky.', 2], ['Počet sekaček a čas posekání louky.', 1],
  ['Hmotnost jablek a cena za ně.', 0], ['Teplota venku a počet žáků ve třídě.', 2],
];
G['umera-volba'] = () => {
  const [t, s] = vyber(SCENARE);
  return { typ: 'volba', zadani: `Jaký je to vztah? ${b(t)}`, moznosti: ['přímá úměrnost', 'nepřímá úměrnost', 'není to úměrnost'], spravne: s,
    kroky: [['Když jedno vzroste 2×, druhé taky 2× – přímá úměrnost.', 'Když jedno vzroste 2×, druhé klesne 2× – nepřímá úměrnost.', 'Mezi veličinami není pevné pravidlo „kolikrát“ – není to úměrnost.'][s]] };
};

// --- Měřítko mapy ---
const MERITKA = [1000, 2000, 5000, 10000, 20000, 25000, 50000, 100000, 200000, 250000, 500000, 1000000];
const naJednotku = (cm) => (cm >= 100000 ? [cm / 100000, 'km'] : cm >= 100 ? [cm / 100, 'm'] : [cm, 'cm']);
G['meritko-skutecnost'] = () => opakuj(() => {
  const M = vyber(MERITKA), d = nah(5, 150) / 10, cm = zaokr(d * M, 6), [v, j] = naJednotku(cm);
  if (desMista(v) > 2) return null;
  const pasti = [10, 100, 1000, 0.1, 0.01, 0.001].map((f) => ({ h: zaokr(v * f, 6), msg: 'Číslo je správně, ale jednotky ne. Pamatuj: 1 m = 100 cm, 1 km = 100 000 cm.' }));
  return {
    typ: 'cislo', zadani: `Na mapě s měřítkem ${b('1 : ' + fmt(M))} jsou dvě rozhledny vzdálené ${fmt(d)} cm. Jaká je skutečná vzdálenost v <b>${j}</b>?`,
    odpoved: v, jednotka: j, pasti,
    kroky: [`1 cm na mapě = ${fmt(M)} cm ve skutečnosti.`, `${fmt(d)} · ${fmt(M)} = ${fmt(cm)} cm`, `${fmt(cm)} cm = ${b(fmt(v))} ${j}${j === 'km' ? ' (dělíme 100 000)' : j === 'm' ? ' (dělíme 100)' : ''}`],
  };
});

G['meritko-mapa'] = () => opakuj(() => {
  const M = vyber(MERITKA), d = nah(5, 200) / 10, cm = d * M, [v, j] = naJednotku(cm);
  if (desMista(v) > 2 || desMista(d) > 1) return null;
  return {
    typ: 'cislo', zadani: `Cesta k chatě je ve skutečnosti dlouhá ${fmt(v)} ${j}. Kolik <b>centimetrů</b> bude měřit na mapě s měřítkem ${b('1 : ' + fmt(M))}?`,
    odpoved: d, jednotka: 'cm', pasti: [10, 100, 1000, 0.1, 0.01].map((f) => ({ h: zaokr(d * f, 6), msg: 'Pozor na převod jednotek: nejdřív převeď skutečnou délku na centimetry.' })),
    kroky: [`${fmt(v)} ${j} = ${fmt(cm)} cm`, `Na mapě je všechno ${fmt(M)}× menší: ${fmt(cm)} : ${fmt(M)} = ${b(fmt(d))} cm`],
  };
});

G['meritko-urci'] = () => opakuj(() => {
  const M = vyber(MERITKA), d = nah(2, 20) / (Math.random() < 0.3 ? 2 : 1), cm = d * M, [v, j] = naJednotku(cm);
  if (desMista(v) > 2 || desMista(d) > 1) return null;
  return {
    typ: 'cislo', pred: '1 :', zadani: `Na mapě je úsek ${fmt(d)} cm, ve skutečnosti je to ${fmt(v)} ${j}. Jaké je měřítko mapy?`, odpoved: M,
    pasti: [10, 100, 1000, 0.1, 0.01, 0.001].map((f) => ({ h: zaokr(M * f, 6), msg: 'Obě délky musí být ve stejných jednotkách (v centimetrech).' })),
    kroky: [`${fmt(v)} ${j} = ${fmt(cm)} cm`, `${fmt(d)} cm : ${fmt(cm)} cm = 1 : ${fmt(cm)} : ${fmt(d)} = ${b('1 : ' + fmt(M))}`],
  };
});

const PREVODY = [['km', 'cm', 100000], ['km', 'm', 1000], ['m', 'cm', 100], ['cm', 'mm', 10], ['m', 'mm', 1000], ['km', 'dm', 10000]];
G['meritko-prevod'] = () => {
  const [v, m, f] = vyber(PREVODY), x = nah(1, 99) / vyber([1, 10]), dolu = Math.random() < 0.6;
  return dolu
    ? { typ: 'cislo', zadani: `Převeď: ${b(`${fmt(x)} ${v}`)} = ? ${m}`, odpoved: zaokr(x * f, 6), jednotka: m, kroky: [`1 ${v} = ${fmt(f)} ${m}, takže násobíme ${fmt(f)}: ${b(fmt(x * f))} ${m}`] }
    : { typ: 'cislo', zadani: `Převeď: ${b(`${fmt(x * f)} ${m}`)} = ? ${v}`, odpoved: x, jednotka: v, kroky: [`1 ${v} = ${fmt(f)} ${m}, takže dělíme ${fmt(f)}: ${b(fmt(x))} ${v}`] };
};

G['meritko-dve-mapy'] = () => opakuj(() => {
  const M1 = vyber([10000, 20000, 25000, 50000]), M2 = vyber([10000, 20000, 25000, 50000, 100000]), d1 = nah(2, 20);
  if (M1 === M2) return null;
  const d2 = d1 * M1 / M2;
  if (desMista(d2) > 1) return null;
  return {
    typ: 'cislo', zadani: `Na turistické mapě 1 : ${fmt(M1)} měří trasa ${d1} cm. Kolik cm bude měřit na mapě 1 : ${fmt(M2)}?`, odpoved: d2, jednotka: 'cm',
    pasti: [{ h: zaokr(d1 * M2 / M1, 6), msg: `Mapa 1 : ${fmt(M2)} je ${M2 > M1 ? 'podrobnější méně – všechno je na ní menší' : 'podrobnější – všechno je na ní větší'}.` }],
    kroky: [`Skutečnost: ${d1} · ${fmt(M1)} = ${fmt(d1 * M1)} cm.`, `Na druhé mapě: ${fmt(d1 * M1)} : ${fmt(M2)} = ${b(fmt(d2))} cm.`],
  };
});

G['meritko-plocha'] = () => opakuj(() => {
  const M = vyber([50, 100, 200, 500, 1000]), a = nah(2, 12), c = nah(2, 10), S = a * c * M * M / 10000;
  if (desMista(S) > 2) return null;
  return {
    typ: 'cislo', zadani: `Na plánu s měřítkem 1 : ${fmt(M)} má obdélníková zahrada rozměry ${a} cm × ${c} cm. Jaká je skutečná výměra zahrady v <b>m²</b>?`, odpoved: S, jednotka: 'm²',
    pasti: [{ h: zaokr(a * c * M / 10000, 6), msg: 'Plocha se nezvětší jen ' + fmt(M) + '×, ale ' + fmt(M) + '·' + fmt(M) + '×. Nejlepší je převést nejdřív strany.' }],
    kroky: [`Skutečné strany: ${a} cm · ${fmt(M)} = ${fmt(a * M / 100)} m, ${c} cm · ${fmt(M)} = ${fmt(c * M / 100)} m.`, `Obsah: ${fmt(a * M / 100)} · ${fmt(c * M / 100)} = ${b(fmt(S))} m²`],
  };
});

G['meritko-cas'] = () => opakuj(() => {
  const M = vyber([25000, 50000, 100000]), rych = vyber([3, 4, 5, 6]), d = nah(4, 30), km = d * M / 100000, min = km / rych * 60;
  if (!jeCele(min) || !jeCele(km * 10)) return null;
  return {
    typ: 'cislo', zadani: `Výlet na mapě 1 : ${fmt(M)} měří ${d} cm. Turisté jdou rychlostí ${rych} km/h. Kolik <b>minut</b> jim cesta potrvá?`, odpoved: min, jednotka: 'min',
    pasti: [{ h: zaokr(km / rych, 6), msg: 'To jsou hodiny. Převeď na minuty (· 60).' }],
    kroky: [`Skutečná délka: ${d} · ${fmt(M)} cm = ${fmt(km)} km.`, `Čas: ${fmt(km)} : ${rych} = ${fmt(km / rych)} h = ${b(fmt(min))} min`],
  };
});

// --- Procenta ---
const PROC = [5, 10, 12, 15, 20, 25, 30, 40, 50, 60, 75, 80, 120, 150];
G['proc-z'] = () => opakuj(() => {
  const p = vyber(PROC), z = nah(2, 60) * vyber([10, 20, 5]), v = p * z / 100;
  if (!jeCele(v)) return null;
  return { typ: 'cislo', zadani: `Kolik je ${b(p + ' %')} z ${b(fmt(z))}?`, odpoved: v, pasti: [{ h: zaokr(z / p, 6), msg: 'Procento z čísla: vynásob, nedělit. 1 % = setina celku.' }],
    kroky: [`1 % z ${fmt(z)} je ${fmt(z / 100)}.`, `${p} % je ${p} · ${fmt(z / 100)} = ${b(fmt(v))}`] };
});
G['proc-kolik'] = () => opakuj(() => {
  const p = vyber([...PROC.filter((x) => x <= 100), 35, 45, 64, 8]), z = nah(2, 40) * vyber([5, 10, 20, 25]), c = p * z / 100;
  if (!jeCele(c)) return null;
  const kont = vyber([[`Ve škole je ${fmt(z)} žáků, ${fmt(c)} z nich chodí na obědy.`, 'Kolik procent žáků chodí na obědy?'], [`Test měl ${fmt(z)} bodů, Tomáš získal ${fmt(c)} bodů.`, 'Kolik procent bodů získal?'], [`Z ${fmt(z)} semínek vyklíčilo ${fmt(c)}.`, 'Kolik procent semínek vyklíčilo?']]);
  return { typ: 'cislo', zadani: `${kont[0]} ${b(kont[1])}`, odpoved: p, jednotka: '%', pasti: [{ h: zaokr(z / c * 100, 6), msg: 'Obráceně: část děl celkem, ne celek částí.' }],
    kroky: [`Část : celek = ${fmt(c)} : ${fmt(z)} = ${fmt(p / 100)}`, `${fmt(p / 100)} = ${b(p + ' %')}`] };
});
G['proc-zaklad'] = () => opakuj(() => {
  const p = vyber(PROC.filter((x) => x < 100)), z = nah(2, 60) * 10, c = p * z / 100;
  if (!jeCele(c)) return null;
  return { typ: 'cislo', zadani: `${b(p + ' %')} z neznámého čísla je ${b(fmt(c))}. Jaké je to číslo (celek)?`, odpoved: z, pasti: [{ h: zaokr(p * c / 100, 6), msg: `To je ${p} % z ${fmt(c)}. Ty ale znáš část a hledáš celek.` }],
    kroky: [`${p} % … ${fmt(c)}`, `1 % … ${fmt(c)} : ${p} = ${fmt(c / p)}`, `100 % … ${fmt(c / p)} · 100 = ${b(fmt(z))}`] };
});
G['proc-zmena'] = () => opakuj(() => {
  const p = vyber([5, 10, 15, 20, 25, 30, 40, 50]), z = nah(2, 50) * vyber([10, 20, 100]), nahoru = Math.random() < 0.45;
  const v = z * (100 + (nahoru ? p : -p)) / 100;
  if (!jeCele(v)) return null;
  return { typ: 'cislo', zadani: `Hra stála ${fmt(z)} Kč. ${nahoru ? `Zdražila o ${p} %.` : `Ve výprodeji ji zlevnili o ${p} %.`} ${b('Kolik stojí teď?')}`, odpoved: v, jednotka: 'Kč',
    pasti: [{ h: z * p / 100, msg: `To je jen ${nahoru ? 'zdražení' : 'sleva'}. Ještě ${nahoru ? 'přičti k' : 'odečti od'} původní ceně.` }, { h: z * (100 + (nahoru ? -p : p)) / 100, msg: nahoru ? 'Cena šla nahoru, ne dolů.' : 'Zlevnění znamená méně peněz.' }],
    kroky: [`${p} % z ${fmt(z)} = ${fmt(z * p / 100)} Kč`, `${fmt(z)} ${nahoru ? '+' : '−'} ${fmt(z * p / 100)} = ${b(fmt(v))} Kč`, `Rychleji: ${fmt(z)} · ${fmt((100 + (nahoru ? p : -p)) / 100)} = ${fmt(v)}`] };
});
G['proc-okolik'] = () => opakuj(() => {
  const p = vyber([10, 20, 25, 40, 50, 60, 75]), z = nah(2, 40) * vyber([20, 100]), nahoru = Math.random() < 0.5, v = z * (100 + (nahoru ? p : -p)) / 100;
  if (!jeCele(v) || v <= 0) return null;
  const spatne = Math.abs(v - z) / v * 100;
  return { typ: 'cislo', zadani: `Cena kola se změnila z ${fmt(z)} Kč na ${fmt(v)} Kč. ${b(`O kolik procent ${nahoru ? 'zdražilo' : 'zlevnilo'}?`)}`, odpoved: p, jednotka: '%',
    pasti: desMista(spatne) <= 2 ? [{ h: zaokr(spatne, 6), msg: 'Procenta změny se počítají vždycky z PŮVODNÍ ceny.' }] : [],
    kroky: [`Změna: ${fmt(Math.abs(v - z))} Kč.`, `Z původní ceny: ${fmt(Math.abs(v - z))} : ${fmt(z)} = ${fmt(p / 100)} = ${b(p + ' %')}`] };
});
G['proc-postupna'] = () => opakuj(() => {
  const p = vyber([10, 20, 25, 50]), q = vyber([10, 20, 25, 50]), z = nah(1, 20) * 100;
  const v = z * (100 + p) / 100 * (100 - q) / 100;
  if (!jeCele(v)) return null;
  return { typ: 'cislo', zadani: `Bunda stála ${fmt(z)} Kč. Nejdřív ji zdražili o ${p} %, potom zlevnili o ${q} %. ${b('Kolik stojí teď?')}`, odpoved: v, jednotka: 'Kč',
    pasti: [{ h: z * (100 + p - q) / 100, msg: 'Procenta se nedají jen sečíst. Druhá změna se počítá z NOVÉ ceny.' }],
    kroky: [`Po zdražení: ${fmt(z)} · ${fmt(1 + p / 100)} = ${fmt(z * (100 + p) / 100)} Kč`, `Po zlevnění: ${fmt(z * (100 + p) / 100)} · ${fmt(1 - q / 100)} = ${b(fmt(v))} Kč`] };
});
G['proc-zpetne'] = () => opakuj(() => {
  const ip = Math.random() < 0.5, p = vyber([10, 20, 25, 40, 50]), z = ip ? nah(80, 300) * 100 : nah(2, 40) * 100, nahoru = Math.random() < 0.4, v = z * (100 + (nahoru ? p : -p)) / 100;
  if (!jeCele(v)) return null;
  const naiv = v * (100 + (nahoru ? -p : p)) / 100;
  return { typ: 'cislo', zadani: `Po ${nahoru ? 'zdražení' : 'slevě'} o ${p} % stojí ${ip ? 'iPhone Duo' : 'tablet'} ${fmt(v)} Kč. ${b('Kolik stál původně?')}`, odpoved: z, jednotka: 'Kč',
    pasti: [{ h: naiv, msg: `Tohle je častá past! ${p} % se počítá z původní ceny, ne z té nové. Nová cena je ${100 + (nahoru ? p : -p)} % původní.` }],
    kroky: [`Nová cena = ${100 + (nahoru ? p : -p)} % původní.`, `1 % = ${fmt(v)} : ${100 + (nahoru ? p : -p)} = ${fmt(z / 100)} Kč`, `100 % = ${b(fmt(z))} Kč`] };
});


// --- Finanční gramotnost: slevy, inflace, půjčky ---
const ZBOZI = [['bunda', 'bundu'], ['sluchátka', 'sluchátka'], ['kolo', 'kolo'], ['mobil', 'mobil'], ['lyže', 'lyže'], ['herní konzole', 'herní konzoli'], ['tenisky', 'tenisky']];
const pct = (x) => fmt(x) + ' %';
G['fin-postupna'] = () => opakuj(() => {
  const P = nah(10, 60) * 100, p = vyber([10, 15, 20, 25, 30, 40]), q = vyber([5, 10, 15, 20]), [, akuz] = vyber(ZBOZI);
  const mezi = P * (100 - p) / 100, v = mezi * (100 - q) / 100;
  if (desMista(v) > 2) return null;
  return { typ: 'cislo', zadani: `Eliška chce koupit ${akuz} za ${fmt(P)} Kč. Obchod dává vánoční slevu ${p} % a se zákaznickou kartou dalších ${q} % <b>z již zlevněné ceny</b>. ${b('Kolik zaplatí?')}`, odpoved: v, jednotka: 'Kč',
    pasti: [{ h: P * (100 - p - q) / 100, msg: `Slevy se tu nesčítají! Druhá sleva ${q} % se počítá z už zlevněné ceny, ne z původní.` }, { h: P * (100 - p) / 100, msg: 'To je cena jen po první slevě. Ještě zákaznická sleva.' }],
    kroky: [`Po vánoční slevě: ${fmt(P)} · ${fmt((100 - p) / 100)} = ${fmt(mezi)} Kč`, `Po zákaznické slevě: ${fmt(mezi)} · ${fmt((100 - q) / 100)} = ${b(fmt(v))} Kč`] };
});
G['fin-zdrazeni-sleva'] = () => opakuj(() => {
  const P = nah(10, 50) * 100, p = vyber([10, 15, 20, 25]), q = vyber([20, 25, 30, 40]);
  const mezi = P * (100 + p) / 100, v = mezi * (100 - q) / 100;
  if (desMista(v) > 2 || desMista(mezi) > 2) return null;
  return { typ: 'cislo', zadani: `${vyber(['Sluchátka stála', 'Bunda stála', 'Kolo stálo', 'Mobil stál', 'Herní konzole stála'])} v říjnu ${fmt(P)} Kč. V listopadu obchod cenu zvýšil o ${p} % a v prosinci dal slevu ${q} % z aktuální ceny. ${b('Kolik to stojí v prosinci?')}`,
    odpoved: v, jednotka: 'Kč',
    pasti: [{ h: P * (100 + p - q) / 100, msg: 'Procenta se nedají jen odečíst. Sleva se počítá ze ZDRAŽENÉ ceny.' }, { h: P * (100 - q) / 100, msg: 'Zapomněl jsi na listopadové zdražení.' }],
    kroky: [`Po zdražení: ${fmt(P)} · ${fmt((100 + p) / 100)} = ${fmt(mezi)} Kč`, `Po slevě: ${fmt(mezi)} · ${fmt((100 - q) / 100)} = ${b(fmt(v))} Kč`] };
});
G['fin-celkova'] = () => {
  const p = vyber([10, 20, 25, 30, 40, 50]), q = vyber([10, 20, 25, 50]), c = 100 - (100 - p) * (100 - q) / 100;
  return { typ: 'cislo', zadani: `Obchod láká: „Sleva ${p} % a se zákaznickou kartou dalších ${q} % ze zlevněné ceny.“ ${b('O kolik procent je to celkem levnější než původní cena?')}`, odpoved: c, jednotka: '%',
    pasti: [{ h: p + q, msg: `${p} % + ${q} % není celková sleva – druhá sleva se počítá z menší částky. Zkus to na ceně 100 Kč.` }],
    kroky: ['Zkus to na ceně 100 Kč.', `Po první slevě: ${fmt(100 - p)} Kč. Po druhé: ${fmt(100 - p)} · ${fmt((100 - q) / 100)} = ${fmt(100 - c)} Kč.`, `Celkem levnější o 100 − ${fmt(100 - c)} = ${b(pct(c))}.`] };
};
G['fin-porovnej'] = () => opakuj(() => {
  const P1 = nah(20, 40) * 100, P2 = nah(20, 40) * 100, p = vyber([20, 25, 30, 35]), q = vyber([10, 15, 20, 25]), V = vyber([100, 200, 300, 500]);
  const a = P1 * (100 - p) / 100, c = P2 * (100 - q) / 100 - V;
  if (desMista(a) > 2 || desMista(c) > 2 || Math.abs(a - c) < 1 || c <= 0) return null;
  const ptam = Math.random() < 0.5 ? 'rozdil' : 'levnejsi';
  return { typ: 'cislo', zadani: `Sluchátka: <b>obchod A</b> – cena ${fmt(P1)} Kč, sleva ${p} %. <b>Obchod B</b> – cena ${fmt(P2)} Kč, sleva ${q} % a navíc poukaz na ${V} Kč (odečte se po slevě). ${b(ptam === 'rozdil' ? 'O kolik korun je výhodnější nabídka levnější?' : 'Kolik zaplatíš ve výhodnějším obchodě?')}`,
    odpoved: ptam === 'rozdil' ? zaokr(Math.abs(a - c), 6) : Math.min(a, c), jednotka: 'Kč',
    pasti: ptam === 'rozdil' ? [] : [{ h: Math.max(a, c), msg: 'To je ten dražší obchod.' }],
    kroky: [`A: ${fmt(P1)} · ${fmt((100 - p) / 100)} = ${fmt(a)} Kč`, `B: ${fmt(P2)} · ${fmt((100 - q) / 100)} − ${V} = ${fmt(c)} Kč`, ptam === 'rozdil' ? `Rozdíl: ${b(fmt(Math.abs(a - c)))} Kč (výhodnější je ${a < c ? 'A' : 'B'}).` : `Výhodnější je ${a < c ? 'A' : 'B'}: ${b(fmt(Math.min(a, c)))} Kč.`] };
});
G['fin-inflace'] = () => {
  if (Math.random() < 0.3) {
    const w = vyber([2, 3, 5, 7, 10]), p = vyber([2, 3, 5, 7, 10]);
    return { typ: 'volba', zadani: `Mamince vzrostl plat o ${w} %, ceny (inflace) vzrostly o ${p} %. Může si za plat koupit…`, moznosti: ['víc než loni', 'méně než loni', 'zhruba stejně'], spravne: w > p ? 0 : w < p ? 1 : 2,
      kroky: [w === p ? 'Plat i ceny vzrostly stejně – koupí si zhruba stejně.' : `Plat roste ${w > p ? 'rychleji' : 'pomaleji'} než ceny, takže si koupí ${w > p ? 'víc' : 'méně'}. Rozhoduje „reálná mzda“.`] };
  }
  return opakuj(() => {
    const X = nah(1, 50) * 100, p = vyber([2, 3, 4, 5, 8, 10, 15]), n = vyber([1, 1, 2]), v = X * ((100 + p) / 100) ** n;
    if (desMista(zaokr(v, 6)) > 2) return null;
    return { typ: 'cislo', zadani: `Nákup potravin stojí ${fmt(X)} Kč. Inflace je ${p} % ročně. ${b(`Kolik bude stejný nákup stát za ${n === 1 ? 'rok' : '2 roky'}?`)}`, odpoved: zaokr(v, 6), jednotka: 'Kč',
      pasti: n === 2 ? [{ h: X * (100 + 2 * p) / 100, msg: 'Inflace se „nabaluje“: druhý rok se zdražuje už ze zdražené ceny.' }] : [{ h: X * p / 100, msg: 'To je jen o kolik se zdraží. Kolik bude nákup stát celkem?' }],
      kroky: n === 1 ? [`${fmt(X)} · ${fmt((100 + p) / 100)} = ${b(fmt(v))} Kč`] : [`Po 1. roce: ${fmt(X)} · ${fmt((100 + p) / 100)} = ${fmt(X * (100 + p) / 100)} Kč`, `Po 2. roce: ${fmt(X * (100 + p) / 100)} · ${fmt((100 + p) / 100)} = ${b(fmt(v))} Kč`] };
  });
};
G['fin-pujcka'] = () => opakuj(() => {
  const J = nah(5, 50) * 1000, r = vyber([5, 8, 10, 12, 15, 20]), m = vyber([12, 12, 6, 24]), u = J * r / 100 * m / 12;
  if (desMista(u) > 2) return null;
  const doba = m === 12 ? '1 rok' : m === 24 ? '2 roky' : 'půl roku';
  return { typ: 'cislo', zadani: `Pan Novák si půjčí ${fmt(J)} Kč s úrokem ${r} % ročně (jednoduché úročení, úrok se platí jen z půjčené částky). ${b(`Kolik celkem vrátí po ${doba.replace('1 rok', '1 roce').replace('2 roky', '2 letech').replace('půl roku', 'půl roce')}?`)}`,
    odpoved: J + u, jednotka: 'Kč', pasti: [{ h: u, msg: 'To je jen úrok. Vrátit musí i půjčenou částku.' }, ...(m !== 12 ? [{ h: J * (100 + r) / 100, msg: `Úrok ${r} % je za celý rok, ale půjčka trvá ${doba}.` }] : [])],
    kroky: [`Úrok za rok: ${r} % z ${fmt(J)} = ${fmt(J * r / 100)} Kč.`, m === 12 ? 'Půjčka trvá přesně rok.' : `Za ${doba}: ${fmt(J * r / 100)} · ${fmt(m / 12)} = ${fmt(u)} Kč.`, `Vrátí ${fmt(J)} + ${fmt(u)} = ${b(fmt(J + u))} Kč.`] };
});
G['fin-splatky'] = () => opakuj(() => {
  const ip = Math.random() < 0.5, C = nah(5, 30) * 1000, n = vyber([10, 12, 20, 24]), x = vyber([10, 15, 20, 25, 30, 40]), cel = C * (100 + x) / 100, s = cel / n;
  if (!jeCele(s)) return null;
  const ptam = Math.random() < 0.5 ? 'kc' : 'proc';
  return { typ: 'cislo', zadani: `${ip ? 'iPhone Duo' : 'Televize'} stojí ${fmt(C)} Kč. Obchod nabízí „výhodné splátky“: ${n} měsíčních splátek po ${fmt(s)} Kč. ${b(ptam === 'kc' ? 'O kolik korun víc zaplatíš na splátky (přeplatek)?' : 'O kolik procent víc zaplatíš na splátky?')}`,
    odpoved: ptam === 'kc' ? cel - C : x, jednotka: ptam === 'kc' ? 'Kč' : '%', pasti: ptam === 'kc' ? [{ h: cel, msg: 'To je celková částka. Přeplatek je jen to, co zaplatíš navíc.' }] : [{ h: zaokr((cel - C) / cel * 100, 6), msg: `Procenta přeplatku se počítají z ceny ${ip ? 'telefonu' : 'televize'}, ne z celkové částky.` }],
    kroky: [`Celkem zaplatíš ${n} · ${fmt(s)} = ${fmt(cel)} Kč.`, `Přeplatek: ${fmt(cel)} − ${fmt(C)} = ${fmt(cel - C)} Kč.`, ptam === 'kc' ? `Přeplatek je ${b(fmt(cel - C))} Kč.` : `${fmt(cel - C)} : ${fmt(C)} = ${fmt(x / 100)} = ${b(x + ' %')}`] };
});

// Rozhodovačka: tvrzení ANO / NE (jako na Umíme to).
const ROZHODNI = [
  () => { const p = vyber([10, 20, 25, 50, 15, 30]), z = nah(2, 30) * 20, v = z * p / 100, ok = Math.random() < 0.5, uk = ok ? v : vyber([v * 2, v / 2, v + 10, z - v].filter((x) => x !== v && x > 0)); return [`${p} % z ${fmt(z)} je ${fmt(uk)}.`, ok, `${p} % z ${fmt(z)} = ${fmt(z)} · ${fmt(p / 100)} = ${fmt(v)}.`]; },
  () => { const p = vyber([10, 20, 25, 50]); return [`Když cenu zvýšíme o ${p} % a pak snížíme o ${p} %, bude stejná jako na začátku.`, false, `Ze 100 Kč: 100 → ${100 + p} → ${fmt((100 + p) * (100 - p) / 100)} Kč. Druhá změna se počítá z jiného základu.`]; },
  () => { const p = vyber([20, 30, 40]), q = vyber([10, 20]); return [`Sleva ${p} % a pak dalších ${q} % ze zlevněné ceny je celkem sleva ${p + q} %.`, false, `Ze 100 Kč zbude ${fmt((100 - p) * (100 - q) / 100)} Kč, sleva je ${fmt(100 - (100 - p) * (100 - q) / 100)} %.`]; },
  () => [vyber(['Zvýšení o 100 % znamená dvojnásobek.', 'Když cena klesne o 50 % a pak stoupne o 100 %, je zase původní.', 'Snížení ceny o 100 % znamená, že je zadarmo.']), true, 'Stačí to zkusit na čísle 100.'],
  () => { const a = nah(2, 20) * 50, p = vyber([10, 20, 25, 50]), c = a * (100 + p) / 100, spatne = zaokr((c - a) / c * 100, 2); const ok = Math.random() < 0.5 || !jeCele(spatne); return [`Zdražení z ${fmt(a)} Kč na ${fmt(c)} Kč je zdražení o ${ok ? p : fmt(spatne)} %.`, ok, `Rozdíl ${fmt(c - a)} Kč se dělí PŮVODNÍ cenou: ${fmt(c - a)} : ${fmt(a)} = ${p} %.`]; },
  () => { const p = vyber([10, 20, 25, 40]), c = nah(2, 20) * 100, v = c / (100 - p) * 100; if (!jeCele(v)) return null; const ok = Math.random() < 0.5; return [`Po slevě ${p} % stojí hra ${fmt(c)} Kč, takže původně stála ${fmt(ok ? v : c * (100 + p) / 100)} Kč.`, ok || v === c * (100 + p) / 100, `Cena po slevě je ${100 - p} % původní: ${fmt(c)} : ${fmt((100 - p) / 100)} = ${fmt(v)} Kč.`]; },
  () => { const w = vyber([3, 5, 8]), p = w + vyber([1, 2, 3]); return [`Plat vzrostl o ${w} %, inflace byla ${p} %. Za plat si teď koupíme víc.`, false, 'Ceny rostly rychleji než plat, takže si koupíme méně.']; },
  () => { const J = nah(1, 10) * 10000, r = vyber([10, 20]), ok = Math.random() < 0.5, spatne = vyber([J * r / 100, J * (100 + 2 * r) / 100, J + r * 100]); return [`Půjčka ${fmt(J)} Kč s úrokem ${r} % ročně: po roce vrátím celkem ${fmt(ok ? J * (100 + r) / 100 : spatne)} Kč.`, ok, `${fmt(J)} + ${r} % z ${fmt(J)} = ${fmt(J * (100 + r) / 100)} Kč.`]; },
];
G['proc-rozhodni'] = () => {
  const [t, ok, vys] = opakuj(() => vyber(ROZHODNI)());
  return { typ: 'volba', zadani: `<span class="mala">Rozhodovačka – platí to?</span><br>${t}`, moznosti: ['ANO, platí', 'NE, neplatí'], spravne: ok ? 0 : 1, kroky: [vys] };
};

// --- Matematický obchod: finanční matematika v praxi ---
G['fin-obchod'] = () => opakuj(() => {
  const ZB = [['sešit', 'sešity', 'sešitů', 18, 45], ['propisku', 'propisky', 'propisek', 12, 39], ['čokoládu', 'čokolády', 'čokolád', 25, 59], ['tričko', 'trička', 'triček', 199, 449], ['balení ponožek', 'balení ponožek', 'balení ponožek', 49, 129], ['knihu', 'knihy', 'knih', 199, 399]];
  const [a, c] = zamichej(ZB).slice(0, 2);
  const na = nah(2, 4), nc = nah(1, 3), pa = nah(a[3], a[4]), pc = nah(c[3], c[4]), s = vyber([10, 20, 25, 50]);
  const cA = na * pa, cC = nc * pc * (100 - s) / 100, cel = cA + cC;
  if (desMista(cC) > 2) return null;
  const plati = [200, 500, 1000, 2000].find((x) => x >= cel + 1);
  if (!plati) return null;
  const vrati = zaokr(plati - cel, 2);
  return { typ: 'cislo', zadani: `<span class="mala">Matematický obchod</span><br>Kupuješ ${na} ${sk(na, a[0], a[1], a[2])} po ${fmt(pa)} Kč a ${nc} ${sk(nc, c[0], c[1], c[2])} ${nc === 1 ? 'za' : 'po'} ${fmt(pc)} Kč. Na ${c[1]} je sleva ${s} %. Platíš bankovkou ${fmt(plati)} Kč. ${b('Kolik ti vrátí?')}`,
    odpoved: vrati, jednotka: 'Kč',
    pasti: [{ h: zaokr(plati - na * pa - nc * pc, 2), msg: `Zapomněl jsi na slevu ${s} %.` }, { h: zaokr(cel, 2), msg: 'To je cena nákupu. Kolik ti vrátí z bankovky?' }],
    kroky: [`${na} · ${fmt(pa)} = ${fmt(cA)} Kč`, `${nc} · ${fmt(pc)} · ${fmt((100 - s) / 100)} = ${fmt(cC)} Kč`, `Celkem ${fmt(cel)} Kč, vrátí ${fmt(plati)} − ${fmt(cel)} = ${b(fmt(vrati))} Kč`] };
});
G['fin-baleni'] = () => opakuj(() => {
  const ZB = [['müsli', 'g', 'kg', 1000], ['jogurt', 'g', 'kg', 1000], ['džus', 'ml', 'l', 1000], ['prací prášek', 'g', 'kg', 1000]];
  const [n, j, J, k] = vyber(ZB);
  const m1 = vyber([250, 400, 500]), m2 = vyber([750, 1000, 1500]), c1 = nah(20, 90), c2 = Math.round(c1 * m2 / m1 * (0.75 + Math.random() * 0.5));
  const u1 = c1 / m1 * k, u2 = c2 / m2 * k;
  if (Math.abs(u1 - u2) < 2 || desMista(u1) > 2 || desMista(u2) > 2) return null;
  if (Math.random() < 0.5) {
    return { typ: 'volba', zadani: `<span class="mala">Matematický obchod</span><br>${n[0].toUpperCase() + n.slice(1)}: malé balení ${m1} ${j} za ${fmt(c1)} Kč, velké ${m2} ${j} za ${fmt(c2)} Kč. ${b('Které je výhodnější?')}`,
      moznosti: ['malé balení', 'velké balení', 'obě stejně'], spravne: u1 < u2 ? 0 : 1,
      kroky: [`Porovnej cenu za 1 ${J}: malé ${fmt(c1)} : ${m1} · ${k} = ${fmt(u1)} Kč, velké ${fmt(c2)} : ${m2} · ${k} = ${fmt(u2)} Kč.`, 'Větší balení nemusí být vždycky levnější!'] };
  }
  return { typ: 'cislo', zadani: `<span class="mala">Matematický obchod</span><br>${n[0].toUpperCase() + n.slice(1)} v balení ${m2} ${j} stojí ${fmt(c2)} Kč. ${b(`Kolik stojí 1 ${J}?`)}`, odpoved: u2, jednotka: 'Kč',
    pasti: [], kroky: [`1 ${J} = ${k} ${j}.`, `${fmt(c2)} : ${m2} · ${k} = ${b(fmt(u2))} Kč`] };
});
G['fin-akce'] = () => opakuj(() => {
  const c = nah(15, 80), p = vyber([20, 25, 30, 40]), n = vyber([3, 6, 9]);
  const akce = (n / 3) * 2 * c, sleva = n * c * (100 - p) / 100;
  if (desMista(sleva) > 2 || Math.abs(akce - sleva) < 0.01) return null;
  if (Math.random() < 0.5) return { typ: 'cislo', zadani: `<span class="mala">Matematický obchod</span><br>Akce <b>3 za cenu 2</b>. Jeden kus stojí ${fmt(c)} Kč. ${b(`Kolik zaplatíš za ${n} ${sk(n, 'kus', 'kusy', 'kusů')}?`)}`, odpoved: akce, jednotka: 'Kč',
    pasti: [{ h: n * c, msg: 'Každý třetí kus je zdarma.' }], kroky: [`${n} kusů = ${n / 3}× trojice, platíš ${n / 3 * 2} kusy.`, `${n / 3 * 2} · ${fmt(c)} = ${b(fmt(akce))} Kč`] };
  return { typ: 'volba', zadani: `<span class="mala">Matematický obchod</span><br>Chceš ${n} kusů po ${fmt(c)} Kč. Obchod A: <b>3 za cenu 2</b>. Obchod B: <b>sleva ${p} %</b> na všechno. ${b('Kde zaplatíš méně?')}`,
    moznosti: ['v obchodě A', 'v obchodě B'], spravne: akce < sleva ? 0 : 1,
    kroky: [`A: platíš ${n / 3 * 2} kusy = ${fmt(akce)} Kč (to je sleva asi 33 %).`, `B: ${n} · ${fmt(c)} · ${fmt((100 - p) / 100)} = ${fmt(sleva)} Kč.`] };
});
G['fin-rpsn'] = () => {
  if (Math.random() < 0.5) {
    const uA = vyber([5, 6, 7, 8]), rA = uA + vyber([8, 10, 12]), uB = uA + vyber([2, 3]), rB = uB + vyber([1, 2]);
    const A = Math.random() < 0.5;
    const nab = A ? [[uA, rA], [uB, rB]] : [[uB, rB], [uA, rA]];
    return { typ: 'volba', zadani: `Půjčka <b>A</b>: úrok ${nab[0][0]} %, RPSN ${nab[0][1]} %. Půjčka <b>B</b>: úrok ${nab[1][0]} %, RPSN ${nab[1][1]} %. Jinak jsou stejné. ${b('Která je levnější?')}`,
      moznosti: ['A', 'B', 'nedá se říct'], spravne: nab[0][1] < nab[1][1] ? 0 : 1,
      kroky: ['Rozhoduje <b>RPSN</b>: obsahuje úrok i všechny poplatky.', `Levnější je ta s RPSN ${Math.min(rA, rB)} %, i když má vyšší úrok.`] };
  }
  return opakuj(() => {
    const J = nah(1, 10) * 10000, n = vyber([12, 24, 36]), s = Math.round(J * (1 + vyber([8, 10, 12, 15, 20]) / 100 * n / 12) / n / 10) * 10, cel = s * n, pop = vyber([0, 500, 990, 1500]);
    if (cel <= J) return null;
    return { typ: 'cislo', zadani: `Půjčíš si ${fmt(J)} Kč. Splácíš ${n} měsíců po ${fmt(s)} Kč${pop ? ` a zaplatíš poplatek za sjednání ${fmt(pop)} Kč` : ''}. ${b('Kolik tě půjčka stojí navíc (kolik zaplatíš víc, než sis půjčil)?')}`, odpoved: cel + pop - J, jednotka: 'Kč',
      pasti: [{ h: cel + pop, msg: 'To je všechno, co zaplatíš. Kolik je to NAVÍC oproti půjčce?' }, ...(pop ? [{ h: cel - J, msg: 'Nezapomeň na poplatek za sjednání.' }] : [])],
      kroky: [`Splátky: ${n} · ${fmt(s)} = ${fmt(cel)} Kč${pop ? `, s poplatkem ${fmt(cel + pop)} Kč` : ''}.`, `Navíc: ${fmt(cel + pop)} − ${fmt(J)} = ${b(fmt(cel + pop - J))} Kč. Tohle všechno (úroky i poplatky) zahrnuje RPSN.`] };
  });
};

// --- Výchova ke zdraví: kolik stojí cigarety a alkohol ---
G['zdravi-cena'] = () => opakuj(() => {
  const typ = vyber(['cig', 'cig', 'pivo', 'vape']);
  if (typ === 'cig') {
    const c = vyber([150, 160, 170, 180]), den = vyber([1, 1, 0.5]), dni = 365, rok = c * den * dni;
    const ptam = vyber(['rok', 'iphone', 'deset']);
    const krab = den === 1 ? 'krabičku denně' : 'půl krabičky denně';
    if (ptam === 'iphone') {
      const ip = vyber([24000, 25000, 28000]), d = Math.ceil(ip / (c * den));
      return { typ: 'cislo', zadani: `Kuřák vykouří ${krab}, krabička stojí ${c} Kč. iPhone Duo stojí ${fmt(ip)} Kč. ${b('Za kolik dní by kuřák „prokouřil“ iPhone Duo?')} <span class="mala">(zaokrouhli nahoru na celé dny)</span>`, odpoved: d, jednotka: 'dní',
        pasti: [], kroky: [`Denně ${fmt(c * den)} Kč.`, `${fmt(ip)} : ${fmt(c * den)} = ${fmt(zaokr(ip / (c * den), 2))} → ${b(d)} dní`] };
    }
    const roky = ptam === 'deset' ? 10 : 1;
    return { typ: 'cislo', zadani: `Kuřák vykouří ${krab}, krabička stojí ${c} Kč. ${b(roky === 1 ? 'Kolik utratí za rok (365 dní)?' : 'Kolik utratí za 10 let (počítej 365 dní v roce)?')}`, odpoved: rok * roky, jednotka: 'Kč',
      pasti: [{ h: c * den * 30 * 12 * roky, msg: 'Rok má 365 dní, ne 12 · 30.' }], kroky: [`Denně ${fmt(c * den)} Kč.`, `Za rok ${fmt(c * den)} · 365 = ${fmt(rok)} Kč.`, ...(roky > 1 ? [`Za 10 let ${b(fmt(rok * 10))} Kč – a to ceny ještě rostou.`] : [`= ${b(fmt(rok))} Kč`])] };
  }
  if (typ === 'pivo') {
    const c = vyber([45, 50, 55, 60]), n = vyber([2, 3, 4, 5]), rok = c * n * 52;
    return { typ: 'cislo', zadani: `Pan Novák vypije v hospodě ${n} ${sk(n, 'pivo', 'piva', 'piv')} týdně po ${c} Kč. ${b('Kolik utratí za rok (52 týdnů)?')}`, odpoved: rok, jednotka: 'Kč',
      pasti: [{ h: c * n * 12, msg: 'Počítej týdny, ne měsíce: 52 týdnů.' }], kroky: [`Týdně ${n} · ${c} = ${fmt(c * n)} Kč.`, `Za rok ${fmt(c * n)} · 52 = ${b(fmt(rok))} Kč`] };
  }
  const c = vyber([250, 300, 350]), dny = vyber([3, 5, 6]);
  const ks = 30 / dny;
  if (!jeCele(ks)) return null;
  return { typ: 'cislo', zadani: `Jednorázový vape za ${c} Kč vydrží ${dny} ${sk(dny, 'den', 'dny', 'dní')}. ${b('Kolik stojí vapování za 30 dní?')}`, odpoved: c * ks, jednotka: 'Kč',
    pasti: [], kroky: [`Za 30 dní spotřebuje 30 : ${dny} = ${ks} kusů.`, `${ks} · ${c} = ${b(fmt(c * ks))} Kč`] };
});

// --- Chemie: názvosloví alkanů a alkenů ---
const PREDPONY = ['meth', 'eth', 'prop', 'but', 'pent', 'hex', 'hept', 'okt', 'non', 'dek'];
const DOLNI = '₀₁₂₃₄₅₆₇₈₉';
const dolni = (n) => String(n).split('').map((c) => DOLNI[c]).join('');
const nazevUhl = (n, en) => PREDPONY[n - 1] + (en ? 'en' : 'an');
const sumarni = (n, en) => `C${n > 1 ? dolni(n) : ''}H${dolni(en ? 2 * n : 2 * n + 2)}`;
// Strukturní vzorec jako text v mřížce. dvojna = index vazby (0 = mezi 1. a 2. uhlíkem) nebo -1.
export function strukturni(n, dvojna = -1) {
  const hy = [];
  for (let i = 0; i < n; i++) {
    let v = 0;
    if (i > 0) v += i - 1 === dvojna ? 2 : 1;
    if (i < n - 1) v += i === dvojna ? 2 : 1;
    hy.push(4 - v);
  }
  const W = 4, sl = (i) => 3 + W * i; // sloupec uhlíku
  const sirka = sl(n - 1) + 4;
  const radky = Array.from({ length: 5 }, () => Array(sirka).fill(' '));
  for (let i = 0; i < n; i++) {
    const c = sl(i), h = hy[i];
    radky[2][c] = 'C';
    if (i < n - 1) for (let k = 1; k < W; k++) radky[2][c + k] = i === dvojna ? '═' : '─';
    // rozmístění vodíků: nahoru, dolů, a u konců do strany
    const strany = [];
    if (h >= 1) strany.push('nahoru');
    if (h >= 2) strany.push('dolu');
    if (h >= 3) strany.push(i === 0 ? 'vlevo' : 'vpravo');
    if (h >= 4) strany.push('vpravo');
    for (const s of strany) {
      if (s === 'nahoru') { radky[0][c] = 'H'; radky[1][c] = '│'; }
      if (s === 'dolu') { radky[4][c] = 'H'; radky[3][c] = '│'; }
      if (s === 'vlevo') { radky[2][c - 2] = '─'; radky[2][c - 3] = 'H'; radky[2][c - 1] = '─'; }
      if (s === 'vpravo') { radky[2][c + 1] = '─'; radky[2][c + 2] = '─'; radky[2][c + 3] = 'H'; }
    }
  }
  return radky.map((r) => r.join('').replace(/\s+$/, '')).join('\n');
}
const vzorecHTML = (n, d) => `<pre class="vzorec">${strukturni(n, d)}</pre>`;
const nahodnaDvojna = (n) => (n === 2 ? 0 : vyber([0, 0, 1].filter((x) => x < n - 1)));
const ucit = (n, en) => `${nazevUhl(n, en)}: ${n} ${sk(n, 'uhlík', 'uhlíky', 'uhlíků')} (${PREDPONY[n - 1]}-), ${en ? 'jedna dvojná vazba → -en' : 'jen jednoduché vazby → -an'}`;

G['uhl-nazev'] = () => {
  const en = Math.random() < 0.5, n = en ? nah(2, 8) : nah(1, 10), d = en ? nahodnaDvojna(n) : -1;
  const spravne = nazevUhl(n, en);
  const jine = new Set([n > 1 || !en ? nazevUhl(n, !en) : null, n > 1 ? nazevUhl(n - 1, en) : null, n < 10 ? nazevUhl(n + 1, en) : null, n > 2 ? nazevUhl(n - 1, !en) : null].filter((x) => x && x !== spravne && x !== 'methen'));
  const moz = zamichej([spravne, ...zamichej([...jine]).slice(0, 3)]);
  return { typ: 'volba', zadani: `Jak se jmenuje tento uhlovodík?${vzorecHTML(n, d)}`, moznosti: moz, spravne: moz.indexOf(spravne),
    kroky: [`Spočítej uhlíky: ${n} → předpona <b>${PREDPONY[n - 1]}-</b>.`, en ? 'Je tam dvojná vazba (═) → koncovka <b>-en</b>.' : 'Všechny vazby jsou jednoduché → koncovka <b>-an</b>.', `= <b>${spravne}</b>`] };
};
G['uhl-vzorec'] = () => {
  const en = Math.random() < 0.5, n = en ? nah(2, 6) : nah(1, 6), d = en ? nahodnaDvojna(n) : -1;
  const kand = [[n, d]];
  if (n > 1) kand.push([n, en ? -1 : nahodnaDvojna(n)]);
  kand.push([n + 1, d], [n > 2 ? n - 1 : n + 2, en ? Math.min(d, (n > 2 ? n - 1 : n + 2) - 2) : -1]);
  const unik = kand.filter((x, i) => kand.findIndex((y) => y[0] === x[0] && (y[1] >= 0) === (x[1] >= 0)) === i).slice(0, 3);
  const poradi = zamichej(unik.map((x, i) => i));
  return { typ: 'volba', zadani: `Který vzorec je <b>${nazevUhl(n, en)}</b>?`, moznosti: poradi.map((i) => vzorecHTML(...unik[i])), spravne: poradi.indexOf(0),
    kroky: [`${PREDPONY[n - 1]}- = ${n} ${sk(n, 'uhlík', 'uhlíky', 'uhlíků')}.`, en ? '-en = jedna dvojná vazba C═C.' : '-an = všechny vazby jednoduché.', 'Každý uhlík má 4 čárky (vazby), zbytek doplní vodíky.'] };
};
G['uhl-sumarni'] = () => {
  const en = Math.random() < 0.5, n = en ? nah(2, 8) : nah(1, 10), tvar = Math.random();
  if (tvar < 0.35) {
    return { typ: 'cislo', zadani: `Kolik atomů vodíku má molekula <b>${nazevUhl(n, en)}u</b>?`, odpoved: en ? 2 * n : 2 * n + 2, jednotka: 'H',
      pasti: en ? [{ h: 2 * n + 2, msg: 'To by byl alkan. Alken má o 2 vodíky méně: CₙH₂ₙ.' }] : [{ h: 2 * n, msg: 'To by byl alken. Alkan má ještě +2 na koncích: CₙH₂ₙ₊₂.' }],
      kroky: [ucit(n, en), en ? `Alken: H = 2 · ${n} = <b>${2 * n}</b>` : `Alkan: H = 2 · ${n} + 2 = <b>${2 * n + 2}</b>`] };
  }
  const spravne = sumarni(n, en);
  if (tvar < 0.7) {
    const jine = [...new Set([n > 1 || en ? sumarni(n, !en) : null, `C${n > 1 ? dolni(n) : ''}H${dolni(2 * n + (en ? 1 : 1))}`, n < 10 ? sumarni(n + 1, en) : sumarni(n - 1, en), `C${dolni(2 * n)}H${dolni(n)}`].filter((x) => x && x !== spravne))].slice(0, 3);
    const moz = zamichej([spravne, ...jine]);
    return { typ: 'volba', zadani: `Sumární vzorec <b>${nazevUhl(n, en)}u</b> je…`, moznosti: moz, spravne: moz.indexOf(spravne),
      kroky: [ucit(n, en), en ? `Alken CₙH₂ₙ → ${spravne}` : `Alkan CₙH₂ₙ₊₂ → ${spravne}`] };
  }
  const nazev = nazevUhl(n, en), jine = [...new Set([n > 1 || en ? nazevUhl(n, !en) : null, n < 10 ? nazevUhl(n + 1, en) : null, n > 1 ? nazevUhl(n - 1, en) : null].filter((x) => x && x !== nazev && x !== 'methen'))];
  const moz = zamichej([nazev, ...jine]);
  return { typ: 'volba', zadani: `Který uhlovodík má sumární vzorec <b>${spravne}</b>?`, moznosti: moz, spravne: moz.indexOf(nazev),
    kroky: [`${n} ${sk(n, 'uhlík', 'uhlíky', 'uhlíků')} → ${PREDPONY[n - 1]}-.`, en ? `H = 2 · ${n} → CₙH₂ₙ → alken (-en).` : `H = 2 · ${n} + 2 → CₙH₂ₙ₊₂ → alkan (-an).`, `= <b>${nazev}</b>`] };
};
G['uhl-predpona'] = () => {
  const n = nah(1, 10);
  if (Math.random() < 0.5) {
    const moz = zamichej([n, ...zamichej([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].filter((x) => x !== n)).slice(0, 3)]);
    return { typ: 'volba', zadani: `Kolik uhlíků znamená předpona <b>${PREDPONY[n - 1]}-</b>?`, moznosti: moz.map(String), spravne: moz.indexOf(n),
      kroky: ['Malý Eevee Prý Bojuje, Pikachu Hází Hromy, Onix Nosí Diamanty.', 'meth 1, eth 2, prop 3, but 4, pent 5, hex 6, hept 7, okt 8, non 9, dek 10', `${PREDPONY[n - 1]}- = <b>${n}</b>`] };
  }
  const moz = zamichej([n, ...zamichej([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].filter((x) => x !== n && Math.abs(x - n) <= 3)).slice(0, 3)]);
  return { typ: 'volba', zadani: `Jakou předponu má uhlovodík s <b>${n}</b> ${sk(n, 'uhlíkem', 'uhlíky', 'uhlíky')}?`, moznosti: moz.map((x) => PREDPONY[x - 1] + '-'), spravne: moz.indexOf(n),
    kroky: ['Malý Eevee Prý Bojuje, Pikachu Hází Hromy, Onix Nosí Diamanty.', `${n} = <b>${PREDPONY[n - 1]}-</b>`] };
};

export const GENERATORY = G;
export function vytvor(gen) {
  const g = G[gen];
  if (!g) throw new Error('neznámý generátor ' + gen);
  const u = g();
  u.gen = gen;
  if (u.pasti) u.pasti = u.pasti.filter((p) => !zkontroluj({ ...u, pasti: [] }, p.h).ok && !zkontroluj({ ...u, pasti: [] }, p.h).upozorneni);
  return u;
}
