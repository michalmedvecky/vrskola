// Berounsko – 25. hodina: spuštění. Jediný renderer three.js a jediná smyčka setAnimationLoop.
// Odděleno: čistý stav (pribeh.js), simulace 30 Hz (simulace.js v hra.js), vykreslení (lokace) a vstupy (vstup.js).
import * as THREE from '/three.module.min.js';
import { bezpecneUloziste, nacti, KLIC } from './uloziste.js';
import { Hra } from './hra.js';
import { Vstup } from './vstup.js';
import { Panely } from './panel.js';
import { Zvuk } from './zvuk.js';

const $ = (id) => document.getElementById(id);
const parametry = new URLSearchParams(location.search);
const DEV = parametry.has('dev');

async function spust() {
  let rad;
  try {
    rad = await (await fetch('jizdni-rad.json', { cache: 'no-cache' })).json();
  } catch {
    $('nacitani').innerHTML = 'Nepodařilo se načíst jízdní řád.<small>Zkus stránku obnovit.</small>';
    return;
  }
  const uloziste = bezpecneUloziste((() => { try { return window.localStorage; } catch { return undefined; } })());
  const { stav, varovani } = nacti(rad, uloziste);

  const renderer = new THREE.WebGLRenderer({ canvas: $('svet'), antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(innerWidth, innerHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = false;   // stíny šetříme (Quest); místo nich měkké skvrny
  renderer.xr.enabled = true;
  renderer.xr.setReferenceSpaceType('local-floor');

  const scena = new THREE.Scene();
  const kamera = new THREE.PerspectiveCamera(70, innerWidth / innerHeight, 0.05, 900);
  kamera.rotation.order = 'YXZ';
  const hrac = new THREE.Group();
  hrac.add(kamera);
  kamera.position.set(0, 1.45, 0);
  scena.add(hrac);

  const panely = new Panely($('panel'));
  scena.add(panely.mesh);
  const zvuk = new Zvuk(kamera);
  const ui = {
    cas: $('cas'), penize: $('penize'), hodiny: $('hodiny'), ukol: $('ukol'), titulky: $('titulky'), hlaska: $('hlaska'),
    mapa: $('mapa'), prechod: $('prechod'), zvuk: $('tl-zvuk'),
  };
  ui.zvuk.textContent = zvuk.ztlumeno ? '🔇' : '🔊';
  const hra = new Hra({ rad, stav, varovani, uloziste, scena, kamera, hrac, renderer, panely, zvuk, ui });
  const vstup = new Vstup({ renderer, kamera, hrac, hra, panely, napoveda: $('napoveda') });
  hra.vstup = vstup;
  hra.pripojXRHud(renderer.xr.getControllerGrip(0));
  hra.start();

  // ---------- tlačítka vpravo nahoře ----------
  $('tl-zvuk').addEventListener('click', () => { zvuk.start(); hra.prepniZvuk(); });
  $('tl-titulky').addEventListener('click', () => { const z = hra.prepniTitulky(); $('tl-titulky').style.opacity = z ? 1 : 0.5; });
  $('tl-menu').addEventListener('click', () => {
    zvuk.start();
    let potvrd = false;
    const model = () => ({
      titul: 'Nastavení', text: ['Ovládání: tažení = rozhlížení, klik/klepnutí = chůze nebo akce, kolečko/dva prsty = přiblížení. Klávesy: WASD/šipky chůze, mezerník drž = foukat, F krátký foukanec, Q/E otáčení, M zvuk.'],
      tlacitka: [
        { id: 'klidna', text: (hra.nastaveni.klidna ? '✓ ' : '') + 'Klidná jízda vlakem' },
        { id: 'horizont', text: (hra.nastaveni.horizont ? '✓ ' : '') + 'Pevný horizont' },
        { id: 'smazat', text: potvrd ? 'Opravdu smazat? Klikni znovu' : 'Smazat postup', sirka: 'cela' },
      ],
    });
    panely.ukaz(model(), {
      naKlik: (id) => {
        if (id === 'zavrit') return panely.skryj();
        if (id === 'klidna') hra.nastaveni.klidna = !hra.nastaveni.klidna;
        if (id === 'horizont') { hra.nastaveni.horizont = !hra.nastaveni.horizont; if (hra.lokace?.objekty.horizont) hra.lokace.objekty.horizont.visible = hra.nastaveni.horizont; }
        if (id === 'smazat') {
          if (!potvrd) { potvrd = true; } else { try { localStorage.removeItem(KLIC); } catch { /* nic */ } location.reload(); return; }
        }
        panely.obnov(model());
      },
    });
  });

  // ---------- WebXR (Quest 3/3S): jen po gestu, v bezpečném kontextu; jinak pokračuje běžné 3D ----------
  const tlVR = $('tl-vr');
  if (window.isSecureContext && navigator.xr?.isSessionSupported) {
    navigator.xr.isSessionSupported('immersive-vr').then((ok) => { tlVR.hidden = !ok; }).catch(() => { tlVR.hidden = true; });
  }
  let zacinaVR = false;
  tlVR.addEventListener('click', async () => {
    zvuk.start();
    if (zacinaVR || renderer.xr.isPresenting) return;
    zacinaVR = true;
    try {
      const session = await navigator.xr.requestSession('immersive-vr', { optionalFeatures: ['local-floor', 'bounded-floor'] });
      session.addEventListener('end', () => {
        vstup.poVR();
        panely.nastavXR(false);
        hra.hlaska('VR ukončeno. Hraješ dál na obrazovce.');
      });
      await renderer.xr.setSession(session);
      try { renderer.xr.setFoveation(1); } catch { /* nepodporováno */ }
      // stabilních 72 Hz, pokud je headset nabízí
      const fr = session.supportedFrameRates;
      if (fr && session.updateTargetFrameRate) {
        const cil = [...fr].includes(72) ? 72 : null;
        if (cil) session.updateTargetFrameRate(cil).catch(() => {});
      }
      panely.nastavXR(true);
      if (panely.otevreny) panely.umisti(kamera);
      hra.hlaska('Jsi ve VR. Spoušť = klik, páčka = teleport a otáčení, A/X = menu.');
    } catch (e) {
      hra.hlaska('VR se nespustilo (' + (e?.name === 'NotAllowedError' ? 'odmítnuto' : 'není k dispozici') + '). Hraješ dál na obrazovce.');
    } finally { zacinaVR = false; }
  });

  addEventListener('resize', () => {
    if (renderer.xr.isPresenting) return;
    kamera.aspect = innerWidth / innerHeight; kamera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
  });

  // ---------- vývojářské měření (?dev) ----------
  const perf = $('perf');
  perf.hidden = !DEV;
  const mereni = { n: 0, suma: 0, max: 0, t: 0 };

  // ---------- smyčka ----------
  const hodiny = new THREE.Clock();
  renderer.setAnimationLoop((t) => {
    const dt = Math.min(hodiny.getDelta(), 0.1);
    const t0 = performance.now();
    vstup.update(dt);
    hra.update(dt, t / 1000);
    renderer.render(scena, kamera);
    if (DEV) {
      const ms = performance.now() - t0;
      mereni.n++; mereni.suma += dt * 1000; mereni.max = Math.max(mereni.max, dt * 1000); mereni.t += dt;
      if (mereni.t > 0.5) {
        const i = renderer.info;
        perf.textContent = `snímek ${(mereni.suma / mereni.n).toFixed(1)} ms (max ${mereni.max.toFixed(1)}) · CPU ${ms.toFixed(1)} ms\n` +
          `draw calls ${i.render.calls} · trojúhelníky ${i.render.triangles}\ntextury ${i.memory.textures} · geometrie ${i.memory.geometries}` +
          (renderer.xr.isPresenting ? ' · VR' : '');
        mereni.n = 0; mereni.suma = 0; mereni.max = 0; mereni.t = 0;
      }
    }
  });
  $('nacitani').remove();

  // Testovací háček jen pro čtení (Playwright): kde na obrazovce jsou interaktivní objekty a jaký je stav.
  // Nic nemění – testy hrají skutečným ovládáním.
  window.__berounsko = {
    stav: () => JSON.parse(JSON.stringify(hra.stav)),
    lokace: () => hra.lokace?.id,
    panel: () => (panely.model ? { titul: panely.model.titul, text: [].concat(panely.model.text || []), tlacitka: (panely.model.tlacitka || []).map((t) => t.id) } : null),
    foukani: () => (hra.foukani ? { ...hra.foukani, historie: hra.foukani.historie.length } : null),
    posledniDrzeni: () => hra.posledniDrzeni ?? null,
    hrac: () => ({ x: hrac.position.x, z: hrac.position.z, yaw: hrac.rotation.y }),
    uhly: () => ({ strep: hra.strepUhel, brus: hra.brusUhel, cifernik: hra.otoceni }),
    jizda: () => (hra.jizda ? { t: hra.jizda.t, delka: hra.jizda.plan.delka, konec: hra.jizda.konec, hyskov: !!hra.hyskovOkno } : null),
    naObrazovce(id) {
      let cil = null;
      hra.lokace?.skupina.traverse((o) => { if (!cil && o.userData.interakce?.id === id && o.visible) cil = o; });
      if (!cil) return null;
      const box = new THREE.Box3().setFromObject(cil);
      const p = box.getCenter(new THREE.Vector3());
      const v = p.clone().project(kamera);
      return { x: (v.x + 1) / 2 * innerWidth, y: (1 - v.y) / 2 * innerHeight, za: v.z > 1, svet: { x: p.x, y: p.y, z: p.z }, vzdalenost: p.distanceTo(kamera.getWorldPosition(new THREE.Vector3())) };
    },
    bodNaObrazovce(x, y, z) {
      const v = new THREE.Vector3(x, y, z).project(kamera);
      return { x: (v.x + 1) / 2 * innerWidth, y: (1 - v.y) / 2 * innerHeight, za: v.z > 1 };
    },
    zasah: (x, y) => { const z = vstup.zObrazovky(x, y); return z && { inter: z.inter?.id, podlaha: !!z.podlaha, panel: !!z.panel, vzdalenost: z.vzdalenost, bod: z.bod && { x: z.bod.x, y: z.bod.y, z: z.bod.z } }; },
    info: () => ({ calls: renderer.info.render.calls, tris: renderer.info.render.triangles, textury: renderer.info.memory.textures, geometrie: renderer.info.memory.geometries }),
  };
  // jen pro ladění (?dev), testy průchodu ho nepoužívají
  if (DEV) window.__berounsko.ladeniPostav = (x, z, yaw) => vstup.postav({ x, z, yaw });
}

spust();
