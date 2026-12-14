// Synchronizácia ostrova cez server (/api/kocky): ten istý ostrov na viacerých tabletoch.
// Kód postupu leží v localStorage, stav se po změně pošle se zpožděním. Při kolizi verzí se stavy sloučí.
import { sluc } from './stav.js';

const KLIC_KOD = 'kocky-kod', KLIC_VERZE = 'kocky-verze';
const API = '/api/kocky';
let ziskej = null, nastav = null, posluchac = () => {};
let casovac = null, bezi = false, znovu = false;
export const stav = { kod: null, verze: 0, ok: null, chyba: '', naposledy: null };

try { stav.kod = localStorage.getItem(KLIC_KOD); stav.verze = Number(localStorage.getItem(KLIC_VERZE)) || 0; } catch { /* bez úložiště */ }
const ulozKod = () => { try { stav.kod ? localStorage.setItem(KLIC_KOD, stav.kod) : localStorage.removeItem(KLIC_KOD); localStorage.setItem(KLIC_VERZE, String(stav.verze)); } catch { /* nic */ } };
const hlas = () => posluchac({ ...stav });
const bezSync = (s) => { const c = { ...s }; delete c.sync; return c; };

async function api(metoda, cesta, telo) {
  const r = await fetch(API + cesta, { method: metoda, headers: telo ? { 'Content-Type': 'application/json' } : {}, body: telo ? JSON.stringify(telo) : undefined, cache: 'no-store' });
  const data = await r.json().catch(() => ({}));
  return { status: r.status, data };
}

// getStav() vrací aktuální stav, setStav(s) ho nahradí sloučeným (a uloží lokálně), onZmena(info) pro ikonku.
export async function spust(getStav, setStav, onZmena) {
  ziskej = getStav; nastav = setStav; posluchac = onZmena || posluchac;
  window.addEventListener('focus', () => stahni());
  // offline: postup se dál ukládá do zařízení; po návratu sítě se sloučí se serverem a odešle
  window.addEventListener('online', () => (stav.kod ? stahni() : zaloz()));
  setInterval(() => { if (stav.ok === false && navigator.onLine) (stav.kod ? stahni() : zaloz()); }, 60000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) stahni(); else odesliHned(); });
  if (!stav.kod) await zaloz(); else await stahni();
}

async function zaloz() {
  try {
    const { status, data } = await api('POST', '/novy', { stav: bezSync(ziskej()) });
    if (status !== 200) throw new Error(data.chyba || 'server neodpovídá');
    stav.kod = data.kod; stav.verze = data.verze; stav.ok = true; stav.chyba = ''; stav.naposledy = Date.now();
    ulozKod();
  } catch (e) { stav.ok = false; stav.chyba = navigator.onLine ? 'bez spojenia so serverom – ostrov sa ukladá len v tomto zariadení' : 'offline – ostrov sa ukladá tu a odošle sa po pripojení'; }
  hlas();
}

// Stáhne stav ze serveru a sloučí ho s místním. Když je místní novější, pošle ho.
export async function stahni() {
  if (!stav.kod || !ziskej) return;
  try {
    const { status, data } = await api('GET', '/stav?kod=' + encodeURIComponent(stav.kod));
    if (status === 404) { stav.ok = false; stav.chyba = 'kód na serveri nie je'; hlas(); return; }
    if (status !== 200) throw new Error();
    const mistni = bezSync(ziskej());
    const spolu = data.stav ? sluc(mistni, data.stav) : mistni;
    stav.verze = data.verze; ulozKod();
    nastav(spolu);
    stav.ok = true; stav.chyba = ''; stav.naposledy = Date.now();
    if (!data.stav || JSON.stringify(spolu) !== JSON.stringify(sluc(data.stav, data.stav))) odesli();
  } catch { stav.ok = false; stav.chyba = navigator.onLine ? 'bez spojenia – skúsim to znova' : 'offline – odošle sa po pripojení'; }
  hlas();
}

// Po každé změně: odešle za 3 s (víc změn najednou = jeden požadavek).
export function odesli() { clearTimeout(casovac); casovac = setTimeout(odesliHned, 3000); }
export async function odesliHned() {
  clearTimeout(casovac);
  if (!stav.kod || !ziskej) return;
  if (bezi) { znovu = true; return; }
  bezi = true;
  try {
    for (let pokus = 0; pokus < 3; pokus++) {
      const s = bezSync(ziskej());
      const { status, data } = await api('PUT', '/stav', { kod: stav.kod, verze: stav.verze, stav: s });
      if (status === 200) { stav.verze = data.verze; stav.ok = true; stav.chyba = ''; stav.naposledy = Date.now(); ulozKod(); break; }
      if (status === 409) { stav.verze = data.verze; if (data.stav) nastav(sluc(s, data.stav)); continue; }
      throw new Error(data.chyba || 'chyba serveru');
    }
  } catch { stav.ok = false; stav.chyba = navigator.onLine ? 'bez spojenia – odošle sa neskôr' : 'offline – odošle sa po pripojení'; }
  bezi = false; hlas();
  if (znovu) { znovu = false; odesli(); }
}

// Připojí toto zařízení k existujícímu kódu (místní postup se přidá ke společnému).
export async function pripoj(kod) {
  const k = String(kod || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (k.length !== 8) return 'Kód má 8 znakov.';
  const { status } = await api('GET', '/stav?kod=' + k).catch(() => ({ status: 0 }));
  if (status === 404) return 'Taký kód nepoznám.';
  if (status !== 200) return 'Server teraz neodpovedá, skúste to o chvíľu.';
  stav.kod = k; stav.verze = 0; ulozKod();
  await stahni();
  await odesliHned();
  return null;
}
export const hezkyKod = (k) => (k ? k.slice(0, 4) + '-' + k.slice(4) : '');

// Odpojí toto zariadenie (pri „Začať odznova“): ostrov na serveri zostane, toto zariadenie si založí nový.
export function odpoj() { stav.kod = null; stav.verze = 0; ulozKod(); }
