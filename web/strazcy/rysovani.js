// Rýsování kolmic a rovnoběžek trojúhelníkem s ryskou (plocha 800 × 500, SVG).
//   rysuj   – opravdové rýsování: trojúhelník se posouvá prstem, otáčí úchytem nebo dvěma prsty, pak se rýsuje podél přepony
//   obrazky – který ze tří obrázků ukazuje správné přiložení trojúhelníku
//   vykres  – hotový výkres: je přímka q kolmá / rovnoběžná a prochází bodem A?
// Úlohy vyrábí ulohy.js (typ rysovani a rysovani-postup), tady je jen kreslení a ovládání.

const SVG = 'http://www.w3.org/2000/svg';
const L = 340; // délka přepony
const RAD = Math.PI / 180;
const smer = (uhel) => [Math.cos(uhel * RAD), Math.sin(uhel * RAD)];
const norm180 = (u) => { let x = ((u % 180) + 180) % 180; if (x > 90) x -= 180; return x; }; // rozdíl směrů přímek (-90, 90]
const krizem = (d, v) => d[0] * v[1] - d[1] * v[0]; // vzdálenost bodu (v = bod − bod přímky) od přímky se směrem d
const skalar = (a, b) => a[0] * b[0] + a[1] * b[1];
const rozdil = (a, b) => [a[0] - b[0], a[1] - b[1]];

function el(tag, attrs = {}, ...deti) {
  const e = document.createElementNS(SVG, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  for (const d of deti) if (d != null) e.append(d);
  return e;
}
const text = (x, y, t, attrs = {}) => { const e = el('text', { x, y, ...attrs }); e.textContent = t; return e; };
function primka(bod, uhel, attrs) {
  const d = smer(uhel);
  return el('line', { x1: bod[0] - d[0] * 1400, y1: bod[1] - d[1] * 1400, x2: bod[0] + d[0] * 1400, y2: bod[1] + d[1] * 1400, ...attrs });
}
function plocha(maly = false) {
  const svg = el('svg', { viewBox: '0 0 800 500', class: 'rys-plocha' + (maly ? ' maly' : '') });
  svg.append(el('rect', { x: 0, y: 0, width: 800, height: 500, fill: '#fffdf6' }));
  // jemná čtverečková síť jako v sešitě
  const sit = el('g', { stroke: '#e6eef7', 'stroke-width': 1.5 });
  for (let x = 25; x < 800; x += 25) sit.append(el('line', { x1: x, y1: 0, x2: x, y2: 500 }));
  for (let y = 25; y < 500; y += 25) sit.append(el('line', { x1: 0, y1: y, x2: 800, y2: y }));
  svg.append(sit);
  return svg;
}
// přímka p a bod A
function zadani(svg, u, maly = false) {
  const tl = maly ? 6 : 4;
  svg.append(primka(u.p.bod, u.p.uhel, { stroke: '#34495e', 'stroke-width': tl }));
  const d = smer(u.p.uhel);
  // popisek p u kraje plochy, kousek nad přímkou
  let t = 0;
  for (const kand of [330, -330, 250, -250, 160]) {
    const x = u.p.bod[0] + d[0] * kand, y = u.p.bod[1] + d[1] * kand;
    if (x > 40 && x < 760 && y > 40 && y < 460) { t = kand; break; }
  }
  const n = [-d[1], d[0]];
  svg.append(text(u.p.bod[0] + d[0] * t - n[0] * 26, u.p.bod[1] + d[1] * t - n[1] * 26 + 12, 'p', { class: 'rys-popis', 'font-size': maly ? 54 : 34 }));
  svg.append(el('circle', { cx: u.A[0], cy: u.A[1], r: maly ? 11 : 7, fill: '#c0392b' }));
  svg.append(text(u.A[0] + 14, u.A[1] - 12, 'A', { class: 'rys-popis', 'font-size': maly ? 54 : 34 }));
}
// trojúhelník s ryskou: střed přepony M, směr přepony uhel; pravý úhel je „nad“ přeponou (směr uhel − 90°)
function trojuhelnik(attrs = {}) {
  const g = el('g', { class: 'trojuhelnik', ...attrs });
  g.append(el('polygon', { points: `${-L / 2},0 ${L / 2},0 0,${-L / 2}`, class: 'troj-telo' }));
  g.append(el('polygon', { points: `${-L / 2 + 70},-22 ${L / 2 - 70},-22 0,${-L / 2 + 70}`, class: 'troj-okno' }));
  const stupnice = el('g', { class: 'troj-stupnice' });
  for (let x = -L / 2 + 10, i = 0; x <= L / 2 - 10; x += 10, i++) stupnice.append(el('line', { x1: x, y1: 0, x2: x, y2: i % 5 ? -6 : -12 }));
  g.append(stupnice);
  g.append(el('line', { x1: 0, y1: 0, x2: 0, y2: -L / 2 + 6, class: 'troj-ryska' }));
  g.append(el('line', { x1: -L / 2, y1: 0, x2: L / 2, y2: 0, class: 'troj-prepona' }));
  return g;
}
const umisti = (g, poza) => g.setAttribute('transform', `translate(${poza.x} ${poza.y}) rotate(${poza.uhel})`);
// pravítko přiložené k levé odvěsně (z levého konce přepony k pravému úhlu), z vnější strany
function pravitko(poza) {
  const d = smer(poza.uhel), n = [d[1], -d[0]]; // n míří od přepony k pravému úhlu
  const K = [poza.x - d[0] * L / 2, poza.y - d[1] * L / 2]; // levý konec přepony
  const V = [poza.x + n[0] * L / 2, poza.y + n[1] * L / 2]; // pravý úhel
  const e = rozdil(V, K).map((x) => x / (L / Math.SQRT2)); // směr odvěsny
  const ven = [-e[1], e[0]]; // kolmo od odvěsny ven z trojúhelníku
  const ven2 = skalar(ven, rozdil([poza.x, poza.y], K)) > 0 ? ven.map((x) => -x) : ven;
  const S = [(K[0] + V[0]) / 2, (K[1] + V[1]) / 2];
  const uhel = Math.atan2(e[1], e[0]) / RAD;
  const g = el('g', { class: 'pravitko', transform: `translate(${S[0]} ${S[1]}) rotate(${uhel})` });
  const strana = skalar(ven2, [-Math.sin(uhel * RAD), Math.cos(uhel * RAD)]) > 0 ? 1 : -1;
  g.append(el('rect', { x: -700, y: strana > 0 ? 0 : -44, width: 1400, height: 44, class: 'pravitko-telo' }));
  for (let x = -700, i = 0; x <= 700; x += 10, i++) {
    const delka = i % 10 ? (i % 5 ? 7 : 12) : 18;
    g.append(el('line', { x1: x, y1: 0, x2: x, y2: strana * delka, class: 'pravitko-ryska' }));
  }
  return { g, smer: e };
}

// ---------- opravdové rýsování ----------
export function rysuj(u, { telo, chyba, konec, h, zvuk }) {
  const svg = plocha();
  zadani(svg, u);
  const vrstvaCar = el('g');
  svg.append(vrstvaCar);
  const vrstvaPravitka = el('g');
  svg.append(vrstvaPravitka);
  const troj = trojuhelnik();
  svg.append(troj);
  const uchyt = el('g', { class: 'troj-uchyt' }, el('circle', { r: 26 }), text(0, 10, '⟳', { 'text-anchor': 'middle', 'font-size': 30 }));
  svg.append(uchyt);

  const p = u.p, dp = smer(p.uhel), np = [-dp[1], dp[0]];
  let poza = { x: 620, y: 470, uhel: 12 + Math.round(Math.random() * 20) };
  let faze = 'volne'; // rovnoběžka: volne → pravitko (trojúhelník jen klouže po pravítku)
  let klouzani = null; // { start, smer }
  let stavy = {};
  let hotovo = false;

  const napoveda = h('div', { class: 'rys-napoveda' });
  const tlPravitko = h('button', { class: 'tl male rys-tl' }, '📏 Přiložit pravítko');
  const tlZpet = h('button', { class: 'tl male rys-tl' }, '↩ Odložit pravítko');
  const tlRysuj = h('button', { class: 'tl hlavni rys-tl' }, '✏️ Narýsovat podél přepony');
  const tlacitka = h('div', { class: 'rys-tlacitka' }, u.druh === 'rovnobezka' ? tlPravitko : null, u.druh === 'rovnobezka' ? tlZpet : null, tlRysuj);
  telo.append(h('div', { class: 'rys-obal' }, svg), napoveda, tlacitka);

  // přichycení: když je trojúhelník skoro správně, „cvakne“ přesně (na tabletu se prstem nedá trefit na pixel)
  function prichyt() {
    if (faze === 'pravitko') {
      // klouže jen po pravítku; přichytí se, když přepona skoro prochází bodem A
      const d = smer(poza.uhel);
      const vzd = krizem(d, rozdil(u.A, [poza.x, poza.y]));
      const k = klouzani.smer, posunJednotky = krizem(d, k); // o kolik se změní vzdálenost při posunu o 1 po pravítku
      if (Math.abs(vzd) < 12 && Math.abs(posunJednotky) > 0.1) { const t = vzd / posunJednotky; poza.x += k[0] * t; poza.y += k[1] * t; }
      return;
    }
    const dh = norm180(poza.uhel - p.uhel);
    const dr = norm180(poza.uhel - 90 - p.uhel);
    if (Math.abs(dh) < 4) poza.uhel -= dh;
    else if (Math.abs(dr) < 4) poza.uhel -= dr;
    const M = [poza.x, poza.y];
    const vzdM = krizem(dp, rozdil(M, p.bod)); // jak daleko je střed přepony od p
    if (Math.abs(norm180(poza.uhel - p.uhel)) < 0.01) {
      // přepona rovnoběžně s p: přichytit přeponu na p
      if (Math.abs(vzdM) < 14) { poza.x -= np[0] * vzdM; poza.y -= np[1] * vzdM; }
      else if (u.druh === 'kolmice') { // (u kolmice nevadí) přepona bodem A
        const vzdA = krizem(dp, rozdil(u.A, M));
        if (Math.abs(vzdA) < 12) { poza.x += np[0] * vzdA; poza.y += np[1] * vzdA; }
      }
    } else if (Math.abs(norm180(poza.uhel - 90 - p.uhel)) < 0.01) {
      // ryska rovnoběžně s p: přichytit rysku na p a přeponu na bod A (posunem po p)
      if (Math.abs(vzdM) < 14) { poza.x -= np[0] * vzdM; poza.y -= np[1] * vzdM; }
      if (u.druh === 'kolmice') {
        const posun = skalar(dp, rozdil(u.A, [poza.x, poza.y]));
        if (Math.abs(posun) < 12) { poza.x += dp[0] * posun; poza.y += dp[1] * posun; }
      }
    }
  }
  function zjistiStav() {
    const M = [poza.x, poza.y], d = smer(poza.uhel);
    const rovnobezne = Math.abs(norm180(poza.uhel - p.uhel)) < 0.5;
    const kolme = Math.abs(norm180(poza.uhel - 90 - p.uhel)) < 0.5;
    const naP = Math.abs(krizem(dp, rozdil(M, p.bod))) < 1.5;
    const presA = Math.abs(krizem(d, rozdil(u.A, M))) < 2;
    return { ryskaNaP: kolme && naP, preponaNaP: rovnobezne && naP, presA, kolme, rovnobezne };
  }
  function prekresli() {
    umisti(troj, poza);
    const d = smer(poza.uhel), n = [d[1], -d[0]];
    const U = [poza.x + n[0] * (L / 2 - 40) , poza.y + n[1] * (L / 2 - 40)];
    uchyt.setAttribute('transform', `translate(${U[0]} ${U[1]})`);
    uchyt.style.display = faze === 'pravitko' ? 'none' : '';
    stavy = zjistiStav();
    troj.classList.toggle('ryska-ok', stavy.ryskaNaP);
    troj.classList.toggle('prepona-ok', stavy.preponaNaP || (stavy.presA && (u.druh === 'kolmice' ? stavy.kolme : faze === 'pravitko')));
    let t;
    if (u.druh === 'kolmice') {
      if (!stavy.ryskaNaP) t = '1. Přilož trojúhelník tak, aby <b>ryska</b> (červená čára) ležela přesně na přímce <i>p</i>. Otáčíš úchytem ⟳ nebo dvěma prsty.';
      else if (!stavy.presA) t = '2. Posuň trojúhelník po přímce <i>p</i>, až <b>přepona</b> (nejdelší strana) prochází bodem <i>A</i>.';
      else t = '3. Výborně! Teď narýsuj přímku podél přepony ✏️';
    } else if (faze === 'volne') {
      t = stavy.preponaNaP ? '2. Přepona leží na <i>p</i>. Teď k odvěsně přilož pravítko 📏.' : '1. Přilož <b>přeponu</b> (nejdelší stranu) trojúhelníku na přímku <i>p</i>. Otáčíš úchytem ⟳ nebo dvěma prsty.';
    } else {
      t = stavy.presA ? '4. Výborně! Narýsuj přímku podél přepony ✏️' : '3. Posouvej trojúhelník <b>po pravítku</b>, až přepona prochází bodem <i>A</i>.';
    }
    napoveda.innerHTML = t;
    tlPravitko.disabled = !(faze === 'volne' && stavy.preponaNaP);
    tlPravitko.hidden = faze !== 'volne';
    tlZpet.hidden = faze !== 'pravitko';
  }
  prichyt(); prekresli();

  tlPravitko.onclick = () => {
    zvuk.klik();
    const r = pravitko(poza);
    vrstvaPravitka.innerHTML = ''; vrstvaPravitka.append(r.g);
    klouzani = { start: [poza.x, poza.y], smer: r.smer };
    faze = 'pravitko'; prekresli();
  };
  tlZpet.onclick = () => { zvuk.klik(); vrstvaPravitka.innerHTML = ''; faze = 'volne'; klouzani = null; prekresli(); };

  // ovládání prsty / myší
  const body = new Map();
  let rezim = null, start = null;
  const naSvg = (e) => {
    const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
    const q = pt.matrixTransform(svg.getScreenCTM().inverse());
    return [q.x, q.y];
  };
  const vTrojuhelniku = (b) => {
    const d = smer(poza.uhel), n = [d[1], -d[0]];
    const v = rozdil(b, [poza.x, poza.y]);
    const lx = skalar(v, d), ly = skalar(v, n); // ly = výška nad přeponou
    return ly >= -25 && ly <= L / 2 + 15 && Math.abs(lx) <= L / 2 - ly + 25;
  };
  svg.addEventListener('pointerdown', (e) => {
    if (hotovo) return;
    const b = naSvg(e);
    body.set(e.pointerId, b);
    svg.setPointerCapture(e.pointerId);
    if (body.size === 2 && faze !== 'pravitko') {
      const [b1, b2] = [...body.values()];
      rezim = 'gesto'; start = { poza: { ...poza }, b1, b2 };
    } else if (body.size === 1) {
      if (e.target.closest('.troj-uchyt')) rezim = 'otacet';
      else if (vTrojuhelniku(b)) rezim = 'posun';
      else rezim = null;
      start = { poza: { ...poza }, b };
    }
    e.preventDefault();
  });
  svg.addEventListener('pointermove', (e) => {
    if (!body.has(e.pointerId) || !rezim || hotovo) return;
    const b = naSvg(e);
    body.set(e.pointerId, b);
    if (rezim === 'posun') {
      let dx = b[0] - start.b[0], dy = b[1] - start.b[1];
      if (faze === 'pravitko') { const k = klouzani.smer, t = dx * k[0] + dy * k[1]; dx = k[0] * t; dy = k[1] * t; }
      poza.x = start.poza.x + dx; poza.y = start.poza.y + dy;
    } else if (rezim === 'otacet') {
      poza.uhel = Math.atan2(b[1] - poza.y, b[0] - poza.x) / RAD + 90;
    } else if (rezim === 'gesto' && body.size === 2) {
      const [c1, c2] = [...body.values()];
      const u0 = Math.atan2(start.b2[1] - start.b1[1], start.b2[0] - start.b1[0]);
      const u1 = Math.atan2(c2[1] - c1[1], c2[0] - c1[0]);
      poza.uhel = start.poza.uhel + (u1 - u0) / RAD;
      poza.x = start.poza.x + (c1[0] + c2[0] - start.b1[0] - start.b2[0]) / 2;
      poza.y = start.poza.y + (c1[1] + c2[1] - start.b1[1] - start.b2[1]) / 2;
    }
    poza.x = Math.max(-100, Math.min(900, poza.x)); poza.y = Math.max(-50, Math.min(650, poza.y));
    prichyt(); prekresli();
  });
  const pust = (e) => {
    body.delete(e.pointerId);
    if (body.size === 1 && rezim === 'gesto') { const [b] = [...body.values()]; rezim = 'posun'; start = { poza: { ...poza }, b }; }
    else if (!body.size) rezim = null;
  };
  svg.addEventListener('pointerup', pust);
  svg.addEventListener('pointercancel', pust);

  tlRysuj.onclick = () => {
    if (hotovo) return;
    const M = [poza.x, poza.y], d = smer(poza.uhel);
    const odchylka = u.druh === 'kolmice' ? Math.abs(norm180(poza.uhel - 90 - p.uhel)) : Math.abs(norm180(poza.uhel - p.uhel));
    const vzdA = Math.abs(krizem(d, rozdil(u.A, M)));
    const smerOk = odchylka < 2, presA = vzdA < 7;
    const cara = primka(M, poza.uhel, { class: 'rys-cara', 'stroke-width': 4 });
    vrstvaCar.append(cara);
    if (smerOk && presA) {
      hotovo = true;
      zvuk.dobre();
      // popisek q a zápis
      const q = [u.A[0] + d[0] * 120, u.A[1] + d[1] * 120];
      const qq = q[0] > 40 && q[0] < 760 && q[1] > 40 && q[1] < 460 ? q : [u.A[0] - d[0] * 120, u.A[1] - d[1] * 120];
      vrstvaCar.append(text(qq[0] + 12, qq[1] - 10, 'q', { class: 'rys-popis zeleny', 'font-size': 34 }));
      troj.classList.add('odlozeny'); uchyt.style.display = 'none'; vrstvaPravitka.innerHTML = '';
      napoveda.innerHTML = `Hotovo! <b>q ${u.druh === 'kolmice' ? '⟂' : '∥'} p</b>`;
      tlacitka.hidden = true;
      konec(true);
      return;
    }
    cara.classList.add('spatne');
    let proc;
    if (!smerOk) {
      proc = u.druh === 'kolmice'
        ? 'Čára není kolmá k přímce p. Ryska musí ležet přesně na přímce p.'
        : 'Čára není rovnoběžná s p. Přepona musí ležet na p a pak trojúhelník jen posouváš po pravítku.';
    } else proc = 'Čára neprochází bodem A. Posuň trojúhelník tak, aby přepona procházela bodem A.';
    napoveda.innerHTML = `❌ ${proc}`;
    if (chyba(cara, `${u.popis}: ${proc}`, 'rysovani')) setTimeout(() => { cara.remove(); prekresli(); }, 1600);
  };
}

const paty = (u) => { const dp = smer(u.p.uhel), t = skalar(dp, rozdil(u.A, u.p.bod)); return [u.p.bod[0] + dp[0] * t, u.p.bod[1] + dp[1] * t]; };
// trojúhelník v obrázku podle varianty (pro výběr správného přiložení)
function prilozeni(svg, u, varianta) {
  const p = u.p, dp = smer(p.uhel);
  const F = (() => { const t = skalar(dp, rozdil(u.A, p.bod)); return [p.bod[0] + dp[0] * t, p.bod[1] + dp[1] * t]; })(); // pata kolmice z A
  // pravý úhel na stranu bodu A
  const strana = krizem(dp, rozdil(u.A, p.bod)) >= 0 ? 1 : -1;
  let poza;
  if (varianta === 'ok' && u.druh === 'kolmice') poza = { x: F[0], y: F[1], uhel: p.uhel + 90 };
  else if (varianta === 'mimo-a') poza = { x: F[0] + dp[0] * 90, y: F[1] + dp[1] * 90, uhel: p.uhel + 90 };
  else if (varianta === 'prepona-na-p' || (varianta === 'ok' && u.druh === 'rovnobezka')) poza = { x: F[0], y: F[1], uhel: p.uhel + (strana > 0 ? 180 : 0) };
  else if (varianta === 'ryska-na-p') poza = { x: F[0], y: F[1], uhel: p.uhel + 90 };
  else poza = { x: F[0] + dp[0] * 60, y: F[1] + dp[1] * 60, uhel: p.uhel + 45 * strana + (strana > 0 ? 180 : 0) }; // odvěsna na p
  if (varianta === 'ok' && u.druh === 'rovnobezka') svg.append(pravitko(poza).g);
  const g = trojuhelnik(); umisti(g, poza); svg.append(g);
}
export function obrazky(u, { telo, chyba, konec, h, zvuk }) {
  const mrizka = h('div', { class: 'rys-obrazky' });
  u.obrazky.forEach((varianta, k) => {
    const svg = plocha(true);
    zadani(svg, u, false);
    prilozeni(svg, u, varianta);
    // výřez kolem trojúhelníku, ať je v malém obrázku dost vidět
    const W = 520, H = 325, st = [(u.A[0] + paty(u)[0]) / 2, (u.A[1] + paty(u)[1]) / 2];
    const x0 = Math.max(0, Math.min(800 - W, st[0] - W / 2)), y0 = Math.max(0, Math.min(500 - H, st[1] - H / 2));
    svg.setAttribute('viewBox', `${x0} ${y0} ${W} ${H}`);
    const b = h('button', { class: 'tl rys-obrazek' }, svg, h('span', { class: 'rys-pismeno' }, 'ABC'[k]));
    b.onclick = () => {
      if (k === u.spravna) { zvuk.dobre(); b.classList.add('spravne'); mrizka.querySelectorAll('button').forEach((x) => (x.disabled = true)); konec(true); }
      else if (chyba(b, `${u.popis}: vybrán obrázek ${'ABC'[k]} (${varianta})`, 'postup')) b.disabled = true;
    };
    mrizka.append(b);
  });
  telo.append(mrizka);
}

export function vykres(u, { telo, chyba, konec, h, zvuk }) {
  const svg = plocha();
  zadani(svg, u);
  const uhelQ = u.p.uhel + (u.druh === 'kolmice' ? 90 : 0) + (u.chyba === 'uhel' ? u.uhelChyby : 0);
  const dq = smer(uhelQ), nq = [-dq[1], dq[0]];
  const bodQ = u.chyba === 'mimo' ? [u.A[0] + nq[0] * 38, u.A[1] + nq[1] * 38] : u.A;
  svg.append(primka(bodQ, uhelQ, { class: 'rys-cara', 'stroke-width': 4 }));
  const q = [bodQ[0] + dq[0] * 140, bodQ[1] + dq[1] * 140];
  const qq = q[0] > 40 && q[0] < 760 && q[1] > 40 && q[1] < 460 ? q : [bodQ[0] - dq[0] * 140, bodQ[1] - dq[1] * 140];
  svg.append(text(qq[0] + 12, qq[1] - 10, 'q', { class: 'rys-popis', 'font-size': 34 }));
  telo.append(h('div', { class: 'rys-obal' }, svg));
  const tl = h('div', { class: 'moznosti svisle' });
  u.moznosti.forEach((m, k) => {
    const b = h('button', { class: 'tl moznost dlouha' }, m);
    b.onclick = () => {
      if (k === u.spravna) { zvuk.dobre(); b.classList.add('spravne'); tl.querySelectorAll('button').forEach((x) => (x.disabled = true)); konec(true); }
      else if (chyba(b, `${u.popis}: vybráno „${m}“`, 'postup')) b.disabled = true;
    };
    tl.append(b);
  });
  telo.append(tl);
}
