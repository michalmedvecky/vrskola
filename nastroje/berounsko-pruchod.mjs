// Průchod celou kapitolou Berounsko – 25. hodina v prohlížeči (Playwright + Chromium) skutečným ovládáním:
// tah myší/prstem = rozhlížení, klik/klepnutí na objekt nebo zem, tlačítka panelů. Stav se nepřepisuje;
// háček window.__berounsko se jen čte (kde je objekt na obrazovce, jaký je stav).
// Spuštění: (cd web && python3 -m http.server 8765) & node nastroje/berounsko-pruchod.mjs [mys|dotyk] [--snimky=/tmp/b]
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium, devices } = require('playwright');

const rezim = process.argv.includes('dotyk') ? 'dotyk' : 'mys';
const snimky = (process.argv.find((a) => a.startsWith('--snimky=')) || '').slice(9);
const URL = process.env.URL || 'http://localhost:8765/berounsko/';
let chyb = 0;
const T0 = Date.now();
const ok = (podm, zprava) => { console.log((podm ? '✓ ' : '✗ ') + zprava); if (!podm) chyb++; };
const hhmm = (m) => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');

const prohlizec = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const kontext = rezim === 'dotyk'
  // DPR=1: softwarové GL v kontejneru s DPR 2 kreslí ~4× pomaleji; dotykové ovládání i rozložení zůstávají tabletové
  ? await prohlizec.newContext({ ...devices['iPad Mini'], viewport: { width: 820, height: 1180 }, ...(process.env.DPR ? { deviceScaleFactor: +process.env.DPR } : {}) })
  : await prohlizec.newContext({ viewport: { width: 1280, height: 800 } });
const p = await kontext.newPage();
const konzole = [], sit = [];
p.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') konzole.push(m.type() + ': ' + m.text()); });
p.on('pageerror', (e) => konzole.push('pageerror: ' + e.message));
p.on('requestfailed', (r) => sit.push(r.url() + ' ' + r.failure()?.errorText));
p.on('response', (r) => { if (r.status() >= 400) sit.push(r.status() + ' ' + r.url()); });
const cdp = rezim === 'dotyk' ? await kontext.newCDPSession(p) : null;

const B = (f, ...a) => p.evaluate(([f, a]) => window.__berounsko[f](...a), [f, a]);
const stav = () => B('stav');
const cekej = (ms) => p.waitForTimeout(ms);
async function snimek(jmeno) { if (snimky) await p.screenshot({ path: `${snimky}/${rezim}-${jmeno}.png` }); }

async function tah(x0, y0, x1, y1, kroku = 8) {
  if (rezim === 'dotyk') {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x0, y: y0 }] });
    for (let i = 1; i <= kroku; i++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x0 + (x1 - x0) * i / kroku, y: y0 + (y1 - y0) * i / kroku }] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  } else {
    await p.mouse.move(x0, y0); await p.mouse.down();
    for (let i = 1; i <= kroku; i++) await p.mouse.move(x0 + (x1 - x0) * i / kroku, y0 + (y1 - y0) * i / kroku);
    await p.mouse.up();
  }
  await cekej(80);
}
async function klepni(x, y) {
  if (rezim === 'dotyk') await p.touchscreen.tap(x, y); else await p.mouse.click(x, y);
  await cekej(120);
}
async function drz(x, y, ms) {
  if (rezim === 'dotyk') {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
    await cekej(ms);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  } else { await p.mouse.move(x, y); await p.mouse.down(); await cekej(ms); await p.mouse.up(); }
  await cekej(100);
}
const vel = () => p.evaluate(() => ({ w: innerWidth, h: innerHeight }));
// kolik pixelů obrazu se posune scéna při tahu o 1 px (svislé zorné pole 70°, citlivost jako ve vstup.js)
const pomer = (vh) => (vh / 2 / Math.tan(35 * Math.PI / 180)) * (rezim === 'dotyk' ? 0.006 : 0.0045);
/** Svislý tah, který posune bod z obrazové výšky y na cilY. */
async function srovnejVysku(y, cilY) {
  const { w, h } = await vel();
  const dy = Math.max(-h * 0.35, Math.min(h * 0.35, (cilY - y) / pomer(h)));
  await tah(w / 2, h * 0.5, w / 2, h * 0.5 + dy);
}

/** Otočí pohled tahem tak, aby bod (x, z) byl před hráčem. */
async function otocKe(x, z, y = null) {
  for (let i = 0; i < 4; i++) {
    const h = await B('hrac');
    const cil = Math.atan2(-(x - h.x), -(z - h.z));
    let d = cil - h.yaw; d = Math.atan2(Math.sin(d), Math.cos(d));
    if (Math.abs(d) < 0.05) break;
    const fov = await p.evaluate(() => 70);
    const k = (fov / 70) * (rezim === 'dotyk' ? 0.006 : 0.0045);
    const { w, h: vh } = await vel();
    let px = d / k;
    while (Math.abs(px) > 1) {
      const kus = Math.max(-w * 0.4, Math.min(w * 0.4, px));
      await tah(w / 2, vh * 0.35, w / 2 + kus, vh * 0.35);
      px -= kus;
    }
  }
}

/** Dojde na (x, z) klikáním na zem po úsecích. */
async function jdiNa(x, z, y = 0, popis = '', dosazeno = null) {
  if (process.env.LADENI) console.log('  → jdu na', popis, ((Date.now() - T0) / 1000).toFixed(0) + ' s');
  for (let pokus = 0; pokus < 14; pokus++) {
    if (dosazeno && await dosazeno()) return true;
    const h = await B('hrac');
    const d = Math.hypot(x - h.x, z - h.z);
    if (d < 1.6) return true;
    await otocKe(x, z);
    const kus = Math.min(d, 9) / d;
    const tx = h.x + (x - h.x) * kus, tz = h.z + (z - h.z) * kus;
    const s = await B('bodNaObrazovce', tx, y, tz);
    const { w, h: vh } = await vel();
    if (s.za || s.x < 0 || s.y < 0 || s.x > w || s.y > vh) {
      if (process.env.LADENI) console.log('     cíl mimo obraz', JSON.stringify(s), JSON.stringify(h));
      // nad obrazem → tah dolů (pohled nahoru), pod obrazem nebo za zády → tah nahoru (pohled dolů)
      // tah nahoru posune scénu nahoru; posun o úměrný kus (citlivost ≈ 3,4 px obrazu na 1 px tahu)
      if (s.za) await tah(w / 2, vh * 0.5, w / 2, vh * 0.3); else await srovnejVysku(s.y, vh * 0.6);
      continue;
    }
    if (process.env.LADENI) console.log('    ', JSON.stringify(h), '→', tx.toFixed(1), tz.toFixed(1), JSON.stringify(await B('zasah', s.x, s.y)));
    await klepni(s.x, s.y);
    await cekej(Math.min(2600, 400 + d * 260));
  }
  ok(false, 'nedošel jsem na ' + popis + ` (${x}, ${z})`);
  return false;
}

/** Klikne na interaktivní objekt (otočí se k němu, když je mimo obraz). */
async function klikNa(id) {
  for (let i = 0; i < 4; i++) {
    let s = await B('naObrazovce', id);
    if (!s) { ok(false, 'objekt není ve scéně: ' + id); return false; }
    const { w, h } = await vel();
    if (s.za || s.x < 20 || s.y < 20 || s.x > w - 20 || s.y > h - 20) {
      await otocKe(s.svet.x, s.svet.z);
      const k = await B('naObrazovce', id);
      if (!k.za && (k.y > h - 20 || k.y < 20)) await srovnejVysku(k.y, h * 0.5);
      continue;
    }
    // trefit viditelnou část objektu (sedadla, zábradlí a panely ho mohou částečně zakrývat)
    for (const [dx, dy] of [[0, 0], [0, -0.04], [0, -0.08], [0, -0.12], [0, 0.04], [-0.02, -0.04], [0.02, -0.04], [0, -0.18]]) {
      const x = s.x + dx * w, y = s.y + dy * h;
      const z = await B('zasah', x, y);
      if (z?.inter === id) { await klepni(x, y); return true; }
    }
    if (process.env.LADENI) console.log('     nezasaženo', id, JSON.stringify(s), JSON.stringify(await B('zasah', s.x, s.y)));
    // zakryté nebo na okraji: natočit se k objektu, pak srovnat výšku pohledu
    await otocKe(s.svet.x, s.svet.z);
    const k2 = await B('naObrazovce', id);
    if (k2 && !k2.za) await srovnejVysku(k2.y, h * 0.45);
    continue;
  }
  ok(false, 'nepodařilo se trefit ' + id);
  return false;
}
async function tlacitko(id) {
  const sel = `#panel button[data-id="${id}"]`;
  if (rezim === 'dotyk') await p.tap(sel, { timeout: 20000 }); else await p.click(sel, { timeout: 20000 });
  await cekej(150);
}
async function zavriPanel() { if (await p.$('#panel:not([hidden]) .zavrit')) { await (rezim === 'dotyk' ? p.tap('#panel .zavrit') : p.click('#panel .zavrit')); await cekej(150); } }
async function cekejNa(fn, popis, ms = 15000) {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) { if (await fn()) return true; await cekej(200); }
  ok(false, 'čekání: ' + popis); return false;
}

// ---------------- průchod ----------------
await p.goto(URL + (URL.includes('?') ? '&' : '?') + 'dev');
await p.evaluate(() => localStorage.clear());
await p.reload();
await p.waitForFunction(() => window.__berounsko?.lokace() === 'beroun');
// OD=nizbor jen pro ladění: připraví stav po příjezdu do Nižboru a první část přeskočí (to NENÍ celý průchod).
const OD = process.env.OD;
let s;
if (OD === 'nizbor') {
  await p.evaluate(async () => {
    const { proved, novyStav } = await import('./pribeh.js');
    const rad = await (await fetch('jizdni-rad.json')).json();
    let st = novyStav(rad);
    for (const [typ, x] of [['seberStrep'], ['natocStrep'], ['projdiBranou'], ['dojdiNaNadrazi'], ['zvolLinku', { linka: 'S75' }], ['kupANastup', { spoj: '7709', jizdenka: 'kratka', aktivace: 538 }], ['vystup']]) st = proved(rad, st, { typ, ...(x || {}) }).stav;
    localStorage.setItem('berounsko-25h-v1', JSON.stringify(st));
  });
  await p.reload();
  await p.waitForFunction(() => window.__berounsko?.lokace() === 'nizbor');
  console.log('! ladění: začátek přeskočen, stav připraven skriptem – výsledek není celý průchod');
} else {
const t0 = Date.now();
await snimek('brana');
// do pěti sekund od zobrazení: střep
await klikNa('strep');
ok((await stav()).vyprava.strep, `střep sebrán za ${((Date.now() - t0) / 1000).toFixed(1)} s od zobrazení scény`);
ok(Date.now() - t0 < 5000, 'střep jde sebrat do 5 s');
// natočení ke světlu: tlačítka panelu (+15° ×4 = 60°, cíl 62° ±12°)
for (let i = 0; i < 4; i++) await tlacitko('k+');
ok((await stav()).vyprava.smer, 'střep natočený ke světlu, na dlažbě je směr');
await snimek('brana-smer');
// projdi obloukem brány a dojdi k nádraží (zkrácený pěší úsek)
await jdiNa(6, 0, 0, 'za bránu');
ok((await stav()).vyprava.faze === 'k_nadrazi', 'prošel obloukem brány');
await jdiNa(25, 0, 0, 'roh ulice'); await jdiNa(25, 22, 0, 'k mostu'); await jdiNa(25, 40, 0, 'za most'); await jdiNa(14, 48, 0.55, 'nástupiště');
await cekejNa(async () => (await stav()).vyprava.faze === 'nadrazi_tam', 'nádraží');
ok(hhmm((await stav()).vyprava.cas) === '08:53', 'příchod na nádraží 08:53');
await snimek('nadrazi');
// tabule: S7 je omyl, S75 správně
await klikNa('tabule');
await tlacitko('S7');
ok((await B('panel')).text.some((t) => t.includes('S7 jede po proudu')), 'S7: ukázán rozdíl tras');
await tlacitko('S75');
ok((await stav()).vyprava.linka === 'S75', 'vybrána S75');
await tlacitko('zavrit');
// jízdenka u dveří: nejdřív neplatná (krátká 08:54), pak platná (krátká 08:58)
await klikNa('dvere');
await tlacitko('typ:kratka'); await tlacitko('akt:534');
await tlacitko('koupit');
ok((await stav()).vyprava.penize === 36 && (await stav()).vyprava.faze === 'nadrazi_tam', 'neplatná jízdenka nic nestrhla');
await tlacitko('akt:538');
ok((await B('panel')).text.some((t) => t.startsWith('✓ Platí 08:59–09:14')), 'náhled 08:58: platí 08:59–09:14');
await snimek('jizdenka');
await tlacitko('koupit');
await cekejNa(async () => (await B('lokace')) === 'vlak', 'nástup do vlaku');
s = await stav();
ok(s.vyprava.penize === 24 && s.vyprava.jizdenky.tam?.cena === 12, 'zaplaceno 12 Kč jednou, zbývá 24 Kč');
// jízda tam celá (≈36 s), v Hýskově zachytit vzpomínku
await cekej(1500);
await snimek('vlak');
await cekejNa(async () => (await B('jizda'))?.hyskov, 'Hýskov', 40000);
await klikNa('strep-vlak');
ok((await stav()).vyprava.vzpominka, 'vzpomínka z Hýskova zachycena');
await cekejNa(async () => (await B('jizda'))?.konec, 'konec jízdy', 40000);
await klikNa('dvere-ven');
await cekejNa(async () => (await B('lokace')) === 'nizbor', 'Nižbor');
ok(hhmm((await stav()).vyprava.cas) === '09:13', 'příjezd do Nižboru 09:13');
await snimek('nizbor');
}
await jdiNa(28.5, 4, 0.55, 'konec nástupiště'); await jdiNa(28.5, 21, 0, 'Lánská'); await jdiNa(38, 25, 0, 'Lánská 2'); await jdiNa(38, 33, 0, 'před sklárnou');
await klikNa('vrata-sklarna');
await cekejNa(async () => (await B('lokace')) === 'hut', 'sklárna');
ok(hhmm((await stav()).vyprava.cas) === '09:18', 'příchod do sklárny 09:18');
await cekej(500);
await snimek('hut');
// forma, pec, foukání
await klikNa('forma-kulata');
ok((await stav()).vyprava.dilna.forma === 'kulata', 'zvolena kulatá forma');
await klikNa('pec');
await cekejNa(async () => (await B('foukani')), 'dojít k peci a nabrat sklo', 12000);
ok((await B('foukani'))?.davky.join() === '0,0,0', 'naberu sklo: dávky [0,0,0]');
// skutečné držení píšťaly, pak krok zpět
const pist = await B('naObrazovce', 'pistala');
// skutečnou délku držení měříme z časových razítek událostí, jak je viděla stránka (v pomalém GL se doručí opožděně)
await p.evaluate(() => {
  window.__drzeni = {};
  addEventListener('pointerdown', (e) => { window.__drzeni.od = e.timeStamp; }, { capture: true, once: true });
  addEventListener('pointerup', (e) => { window.__drzeni.do = e.timeStamp; }, { capture: true, once: true });
});
await drz(pist.x, pist.y + 30, 400);
const drzeno = await p.evaluate(() => (window.__drzeni.do - window.__drzeni.od) / 1000);
const poDrzeni = (await B('foukani')).davky[0];
// simulace počítá v herním čase; při trhaných snímcích (softwarové GL) omezí krok na 0,25 s, proto se porovnává s ním
const simDrzeno = await B('posledniDrzeni');
const cekane = Math.round(simDrzeno * 30);
ok(simDrzeno > 0 && simDrzeno <= drzeno + 0.05 && Math.abs(poDrzeni - cekane) <= 1,
  `držení píšťaly ${drzeno.toFixed(2)} s (v simulaci ${simDrzeno.toFixed(2)} s) přidalo ${poDrzeni} bodů (30 Hz → čekáno ${cekane} ±1)`);
await tlacitko('zpet');
await cekej(150);
ok((await B('foukani')).davky.join() === '0,0,0', 'krok zpět');
for (let strana = 0; strana < 3; strana++) {
  for (let i = 0; i < 3; i++) await tlacitko('kratka');
  if (strana < 2) await tlacitko('otoc:1');
}
await cekej(200);
ok((await B('foukani')).davky.join() === '30,30,30', 'dávky [30,30,30]');
await snimek('foukani');
await tlacitko('zkontrolovat');
await cekejNa(async () => (await stav()).vyprava.dilna.brus, 'po vychladnutí');
await cekej(1800);
// brus: 35° je mimo (zamítnuto), pak 0°, 120°, 240°
await tlacitko('brousit');
ok((await stav()).vyprava.dilna.brus.uhly.every((x) => x === null), '35° zamítnuto');
for (let i = 0; i < 7; i++) await tlacitko('k:-5');
await tlacitko('brousit');
await tlacitko('brousit');
ok((await B('panel')).text.some((t) => t.includes('už je zbroušená')), 'opakovaný zásah zamítnut');
await tlacitko('k:120'); await tlacitko('brousit');
await tlacitko('k:120'); await tlacitko('brousit');
s = await stav();
ok(JSON.stringify(s.vyprava.sklo) === JSON.stringify({ form: 'kulata', doses: [30, 30, 30], facetAngles: [0, 120, 240], toneId: 'kulata-c6' }), 'GlassMade {kulata, [30,30,30], [0,120,240]}');
await snimek('brus');
ok((await B('panel')).tlacitka.includes('druhy'), 'nabídnut druhý pokus s viditelným posunem');
await tlacitko('zavrit');
await klikNa('dvere-ven');
await cekejNa(async () => (await B('lokace')) === 'nizbor', 'zpět v Nižboru');
ok(hhmm((await stav()).vyprava.cas) === '10:35', 'zpět na nádraží 10:35');
await klikNa('tabule');
await tlacitko('7708');
await tlacitko('typ:kratka'); await tlacitko('akt:640');
await tlacitko('koupit');
await cekejNa(async () => (await B('lokace')) === 'vlak', 'nástup zpět');
ok((await stav()).vyprava.penize === 12, 'po dvou levnějších zbývá 12 Kč');
// jízda zpět: přeskočit animaci (stejná poloha, čas a cena)
await cekej(800);
await tlacitko('preskocit');
await cekejNa(async () => (await B('jizda'))?.konec, 'konec jízdy zpět');
await klikNa('dvere-ven');
await cekejNa(async () => (await B('lokace')) === 'beroun', 'Beroun');
ok(hhmm((await stav()).vyprava.cas) === '10:55', 'návrat v 10:55');
await jdiNa(25, 40, 0, 'z nádraží'); await jdiNa(25, 18, 0, 'přes most'); await jdiNa(25, 0, 0, 'ulice'); // po vstupu do zóny brány hra sama postaví hráče před ciferník; pak už neklikat
await jdiNa(5, 0, 0, 'k bráně', async () => (await stav()).vyprava.faze === 'finale');
await cekejNa(async () => (await stav()).vyprava.faze === 'finale', 'finále');
await cekej(900);
await snimek('finale');
for (let i = 0; i < 5; i++) await tlacitko('k:-5');
await cekejNa(async () => (await stav()).vyprava.faze === 'hotovo', 'hádanka');
s = await stav();
ok(Object.keys(s.profil.odmeny).length === 1 && s.profil.odmeny['brana-05'], 'hodina 05 rozsvícena');
ok((await p.textContent('#hodiny')).includes('1 z 24'), 'počítadlo 1 z 24');
await snimek('hodina05');
// obnova stránky: pořád jeden výrobek a jedna hodina
await p.reload();
await p.waitForFunction(() => window.__berounsko?.lokace() === 'beroun');
s = await stav();
ok(s.profil.vitrina.length === 1 && Object.keys(s.profil.odmeny).length === 1 && s.vyprava.faze === 'hotovo', 'po obnově 1 výrobek a 1 hodina');
// nová výprava: čerstvý rozpočet, hodina zůstává
await klikNa('cifernik');
await tlacitko('nova');
await cekej(1500);
s = await stav();
ok(s.vyprava.penize === 36 && s.vyprava.cislo === 2 && Object.keys(s.profil.odmeny).length === 1, 'nová výprava 36 Kč, hodina zůstává');
const info = await B('info');
console.log(`  výkon (swiftshader, jen orientačně): draw calls ${info.calls}, trojúhelníky ${info.tris}, textury ${info.textury}`);
ok(!konzole.filter((x) => !/GPU stall|GL Driver|swiftshader|WebGL/i.test(x)).length, 'konzole bez chyb' + (konzole.length ? ': ' + konzole.slice(0, 5).join(' | ') : ''));
ok(!sit.length, 'síť bez chyb' + (sit.length ? ': ' + sit.join(' | ') : ''));
await prohlizec.close();
console.log(`${chyb ? '✗' : '✓'} průchod (${rezim})${OD ? ' – JEN LADĚNÍ OD ' + OD : ''}: ${chyb} chyb`);
process.exit(chyb ? 1 : 0);
