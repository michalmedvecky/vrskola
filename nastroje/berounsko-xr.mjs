// VR vstup bez headsetu: (1) prohlížeč bez podpory immersive-vr → tlačítko VR se neukáže a hra běží,
// (2) headset odmítne relaci → hláška, hra běží dál ve 3D, (3) opakovaný pokus funguje stejně.
// Skutečný vstup do VR, výkon (72 Hz) a pohodlí na Questu tímto testem ověřit nejde.
// Spuštění: (cd web && python3 -m http.server 8765) & node nastroje/berounsko-xr.mjs
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const URL = process.env.URL || 'http://localhost:8765/berounsko/';
let chyb = 0;
const ok = (p, z) => { console.log((p ? '✓ ' : '✗ ') + z); if (!p) chyb++; };
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });

// 1) bez podpory
{
  const p = await b.newPage({ viewport: { width: 1024, height: 700 } });
  const chyby = []; p.on('pageerror', (e) => chyby.push(e.message));
  await p.goto(URL);
  await p.waitForFunction(() => window.__berounsko?.lokace() === 'beroun');
  await p.waitForTimeout(800);
  ok(await p.$eval('#tl-vr', (e) => e.hidden), 'bez podpory WebXR je tlačítko VR skryté');
  ok(!chyby.length, 'bez chyb na stránce');
  await p.close();
}
// 2) + 3) odmítnutí a opakovaný pokus
{
  const p = await b.newPage({ viewport: { width: 1024, height: 700 } });
  const chyby = []; p.on('pageerror', (e) => chyby.push(e.message));
  await p.addInitScript(() => {
    let pokusu = 0;
    Object.defineProperty(navigator, 'xr', {
      configurable: true,
      value: {
        isSessionSupported: async () => true,
        requestSession: async () => { pokusu++; window.__xrPokusu = pokusu; throw new DOMException('Uživatel odmítl', 'NotAllowedError'); },
        addEventListener() {}, removeEventListener() {},
      },
    });
  });
  await p.goto(URL);
  await p.evaluate(() => localStorage.clear());
  await p.reload();
  await p.waitForFunction(() => window.__berounsko?.lokace() === 'beroun');
  await p.waitForSelector('#tl-vr:not([hidden])', { timeout: 5000 });
  ok(true, 's podporou WebXR je tlačítko VR vidět');
  await p.click('#tl-vr');
  await p.waitForFunction(() => !document.getElementById('hlaska').hidden && document.getElementById('hlaska').textContent.includes('odmítnuto'), null, { timeout: 5000 }).then(() => ok(true, 'odmítnutí: hláška a hra běží dál')).catch(() => ok(false, 'odmítnutí: chybí hláška'));
  await p.click('#tl-vr');
  await p.waitForTimeout(500);
  ok(await p.evaluate(() => window.__xrPokusu) === 2, 'opakovaný pokus o VR znovu požádá o relaci');
  // hra se po odmítnutí normálně ovládá: sebrat střep klepnutím
  const s = await p.evaluate(() => window.__berounsko.naObrazovce('strep'));
  await p.mouse.click(s.x, s.y);
  await p.waitForTimeout(400);
  ok((await p.evaluate(() => window.__berounsko.stav())).vyprava.strep, 'po odmítnutí VR jde dál hrát ve 3D');
  ok(!chyby.length, 'bez chyb na stránce' + (chyby.length ? ': ' + chyby.join(' | ') : ''));
  await p.close();
}
await b.close();
console.log(`${chyb ? '✗' : '✓'} VR: ${chyb} chyb`);
process.exit(chyb ? 1 : 0);
