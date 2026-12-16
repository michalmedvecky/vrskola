// Stav ostrova (localStorage `kocky-v1`) a zlúčenie dvoch stavov z rôznych zariadení.
//
// Kocky v batohu sa neukladajú priamo: počítajú sa ako „všetky získané“ mínus „položené v dome“.
// Získané sa vedú zvlášť pre každé zariadenie (zisk[zariadenie][materiál]), takže pri zlúčení stačí maximum
// pre každé zariadenie a nič sa nestratí ani nezdvojí. Dom (aj kto čo nosí z výbavy) vyhráva novšia zmena, výkony z hory sa vedú po zariadeniach ako zisk, úroveň každej stanice tiež (pri rovnakom čase vyššia), kolá a „videl“ maximum.

export const ZACIATOK = { trava: 10, dosky: 12, tehla: 6, sklo: 4, drevo: 4 };
export const STANICE_ID = ['stavba', 'bana', 'pismenka', 'cesta'];

export const zariadenie = (() => {
  try {
    let id = localStorage.getItem('kocky-zariadenie');
    if (!id) { id = 'z' + Math.random().toString(36).slice(2, 10); localStorage.setItem('kocky-zariadenie', id); }
    return id;
  } catch { return 'z-docasne'; }
})();

export function novyStav() {
  return { verzia: 2, uroven: Object.fromEntries(STANICE_ID.map((s) => [s, 1])), urovenCas: {}, kola: {}, videl: {},
    dom: {}, domZmena: 0, pozemok: POZEMOK, zisk: { zaciatok: { ...ZACIATOK } },
    vykon: {}, dni: {}, oblek: {}, oblekZmena: 0, cas: {}, limit: { minut: 0, pin: '', pridane: {}, zmena: 0 } };
}
// Veľkosť pozemku dediny (96×96). Starší ostrov mal 10×10: dom sa posunie do stredu nového pozemku.
export const POZEMOK = 96;
function posunDom(dom, o) {
  return Object.fromEntries(Object.entries(dom || {}).map(([k, m]) => { const [x, y, z] = k.split(',').map(Number); return [`${x + o},${y},${z + o}`, m]; }));
}
const naPozemok = (s) => (s.pozemok === POZEMOK ? s : { ...s, dom: posunDom(s.dom, (POZEMOK - (s.pozemok || 10)) / 2), pozemok: POZEMOK });

// Starý stav (verzia 1 mal priamo `kocky`) → verzia 2.
export function migruj(s) {
  if (!s || typeof s !== 'object') return novyStav();
  if (s.verzia === 2) return naPozemok({ ...novyStav(), pozemok: undefined, ...s });
  if (s.verzia === 1) {
    // všetko, čo kedy mal (v batohu + v dome), mínus štartovacie kocky, ktoré sa vedú spoločne
    const zisk = { ...(s.kocky || {}) };
    for (const m of Object.values(s.dom || {})) zisk[m] = (zisk[m] || 0) + 1;
    for (const [m, n] of Object.entries(ZACIATOK)) zisk[m] = Math.max(0, (zisk[m] || 0) - n);
    return naPozemok({ ...novyStav(), uroven: { ...novyStav().uroven, ...s.uroven }, kola: s.kola || {}, videl: s.videl || {},
      dom: s.dom || {}, pozemok: 10, domZmena: Date.now(), zisk: { zaciatok: { ...ZACIATOK }, [zariadenie]: zisk } });
  }
  return novyStav();
}

export function batoh(s) {
  const b = {};
  for (const z of Object.values(s.zisk || {})) for (const [m, n] of Object.entries(z)) b[m] = (b[m] || 0) + n;
  for (const m of Object.values(s.dom || {})) b[m] = (b[m] || 0) - 1;
  for (const m of Object.keys(b)) if (b[m] < 0) b[m] = 0;
  return b;
}
export function nastavUroven(s, id, u) { s.uroven[id] = u; (s.urovenCas ||= {})[id] = Date.now(); }
export function pridaj(s, m, n = 1) {
  const z = (s.zisk[zariadenie] ||= {});
  z[m] = (z[m] || 0) + n;
}

const zorad = (o) => Object.fromEntries(Object.keys(o).sort().map((k) => [k, o[k]]));
const maxMapa = (a = {}, b = {}) => zorad(Object.fromEntries([...new Set([...Object.keys(a), ...Object.keys(b)])].map((k) => [k, Math.max(Number(a[k]) || 0, Number(b[k]) || 0)])));

export function sluc(a, b) {
  a = migruj(a); b = migruj(b);
  const novsiDom = (b.domZmena || 0) > (a.domZmena || 0) ? b : a;
  const uroven = {}, urovenCas = {};
  for (const id of [...new Set([...Object.keys(a.uroven), ...Object.keys(b.uroven)])].sort()) {
    const ta = a.urovenCas?.[id] || 0, tb = b.urovenCas?.[id] || 0;
    uroven[id] = ta === tb ? Math.max(a.uroven[id] || 1, b.uroven[id] || 1) : (tb > ta ? b.uroven[id] : a.uroven[id]) || 1;
    if (Math.max(ta, tb)) urovenCas[id] = Math.max(ta, tb);
  }
  const zisk = {}, vykon = {};
  for (const d of [...new Set([...Object.keys(a.zisk), ...Object.keys(b.zisk)])].sort()) zisk[d] = maxMapa(a.zisk[d], b.zisk[d]);
  for (const d of [...new Set([...Object.keys(a.vykon || {}), ...Object.keys(b.vykon || {})])].sort()) vykon[d] = maxMapa(a.vykon?.[d], b.vykon?.[d]);
  const novsiOblek = (b.oblekZmena || 0) > (a.oblekZmena || 0) ? b : a;
  // čas hrania: po zariadeniach a dňoch maximum; nastavenie limitu (aj PIN) vyhráva novšia zmena
  const cas = {};
  for (const d of [...new Set([...Object.keys(a.cas || {}), ...Object.keys(b.cas || {})])].sort()) cas[d] = maxMapa(a.cas?.[d], b.cas?.[d]);
  const novsiLimit = (b.limit?.zmena || 0) > (a.limit?.zmena || 0) ? b : a;
  return {
    verzia: 2,
    uroven, urovenCas,
    kola: maxMapa(a.kola, b.kola), videl: maxMapa(a.videl, b.videl),
    dom: zorad({ ...novsiDom.dom }), domZmena: novsiDom.domZmena || 0, pozemok: POZEMOK,
    zisk,
    vykon, dni: maxMapa(a.dni, b.dni),
    oblek: zorad({ ...(novsiOblek.oblek || {}) }), oblekZmena: novsiOblek.oblekZmena || 0,
    cas, limit: { ...novyStav().limit, ...(novsiLimit.limit || {}), pridane: zorad({ ...(novsiLimit.limit?.pridane || {}) }) },
  };
}
