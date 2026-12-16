// Časový limit hrania: rodič nastaví, koľko minút denne sa môže hrať; potom sa hra zamkne
// a odomkne ju len rodič PIN-om (alebo na diaľku zo svojho telefónu cez kód ostrova – pridá čas v paneli).
//
// V stave (synchronizuje sa medzi tabletmi):
//   cas[zariadenie][deň] = odohrané sekundy (pri zlúčení maximum, spolu sa sčítajú všetky zariadenia)
//   limit = { minut, pin, pridane: { deň: minúty navyše | -1 = dnes bez limitu }, zmena }  (vyhráva novšia zmena)
// PIN sa neukladá priamo, len jeho odtlačok.
import { zariadenie } from './stav.js';
import { h, zatras } from './stanice.js';
import { zvuk, povedz, umlkni } from './zvuk.js';

export const dnes = () => new Date().toLocaleDateString('sv-SE');
const TIK = 5;                    // každých 5 s pripočíta čas
const NECINNOST = 2 * 60 * 1000;  // bez dotyku 2 min = nehrá sa (tablet leží), čas sa nepočíta

export function odtlacokPinu(pin) {
  let x = 0x811c9dc5;
  for (const c of 'kocky-pin:' + pin) { x ^= c.charCodeAt(0); x = Math.imul(x, 0x01000193) >>> 0; }
  return x.toString(36);
}
export const limitZapnuty = (s) => (s.limit?.minut || 0) > 0;
export const maPin = (s) => !!s.limit?.pin;
export function odohraneDnes(s, den = dnes()) {
  let sek = 0;
  for (const d of Object.values(s.cas || {})) sek += d?.[den] || 0;
  return sek;
}
// koľko sekúnd zostáva dnes (Infinity = bez limitu)
export function zostava(s, den = dnes()) {
  if (!limitZapnuty(s)) return Infinity;
  const navyse = s.limit.pridane?.[den] || 0;
  if (navyse < 0) return Infinity;
  return (s.limit.minut + navyse) * 60 - odohraneDnes(s, den);
}
export function zmenLimit(s, fn) {
  const l = (s.limit = { minut: 0, pin: '', pridane: {}, ...(s.limit || {}) });
  l.pridane = { ...(l.pridane || {}) };
  fn(l);
  // staré dni netreba držať
  for (const d of Object.keys(l.pridane)) if (d < dnes()) delete l.pridane[d];
  l.zmena = Date.now();
}
// pridá minúty na dnes (alebo -1 = dnes už bez limitu)
export function pridajCas(s, min) {
  zmenLimit(s, (l) => { const d = dnes(); l.pridane[d] = min < 0 ? -1 : Math.max(0, l.pridane[d] || 0) + min; });
}
// starý čas (staršie ako 14 dní) sa zmaže, aby stav nerástol
function upratCas(s) {
  const hranica = new Date(Date.now() - 14 * 864e5).toLocaleDateString('sv-SE');
  for (const d of Object.values(s.cas || {})) for (const k of Object.keys(d)) if (k < hranica) delete d[k];
}

// ---------- obrazovky ----------
// číselník na PIN (4 číslice), vráti Promise s PIN-om alebo null (zrušené)
export function zadajPin(el, nadpis, { zrus = true, extra = null } = {}) {
  return new Promise((hotovo) => {
    let pin = '';
    const bodky = h('div', 'pin-bodky', {}, [0, 1, 2, 3].map(() => h('i')));
    const kresli = () => [...bodky.children].forEach((b, i) => b.classList.toggle('plna', i < pin.length));
    const okno = h('div', 'pin-okno');
    const koniec = (v) => { el.hidden = true; el.replaceChildren(); hotovo(v); };
    const klav = h('div', 'pin-klav');
    for (const c of ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫']) {
      if (!c) { klav.append(h('span')); continue; }
      const b = h('button', 'pin-tl', { 'aria-label': c === '⌫' ? 'Zmazať' : c }, c);
      b.onclick = () => {
        if (c === '⌫') pin = pin.slice(0, -1); else if (pin.length < 4) pin += c;
        kresli();
        if (pin.length === 4) setTimeout(() => koniec(pin), 150);
      };
      klav.append(b);
    }
    okno.append(h('h3', '', {}, nadpis), bodky, klav);
    const spodok = h('div', 'pin-spodok');
    if (zrus) { const z = h('button', 'tl-text', {}, 'Zrušiť'); z.onclick = () => koniec(null); spodok.append(z); }
    if (extra) { const x = h('button', 'tl-text sede', {}, extra); x.onclick = () => koniec('extra'); spodok.append(x); }
    okno.append(spodok);
    el.replaceChildren(okno);
    el.hidden = false;
  });
}

// Overí PIN rodiča (ak je nastavený). Vráti true/false.
export async function overRodica(el, stav, nadpis = 'PIN rodiča', extra = null) {
  if (!maPin(stav)) return true;
  for (let pokus = 0; pokus < 3; pokus++) {
    const p = await zadajPin(el, pokus ? 'Zlý PIN, skúste znova' : nadpis, { extra });
    if (p === null) return false;
    if (p === 'extra') return 'extra';
    if (odtlacokPinu(p) === stav.limit.pin) return true;
    zvuk.zle();
  }
  return false;
}

// ---------- strážca času ----------
// ziskaj(): aktuálny stav; uloz(): uloží lokálne; odosli(): pošle na server; stiahni(): načíta zo servera;
// hraSa(): beží hra (nie úvodná obrazovka); el: prekryv zámku; pinEl: prekryv na PIN; naZamok(v): hra sa zamkla/odomkla
export function spustCasovac({ ziskaj, uloz, odosli, stiahni, hraSa, el, pinEl, naZamok, kodOstrova, zabudnuty }) {
  let posledne = Date.now(), zamknute = false, upozornil = {}, odoslane = 0, stahuj = 0;
  const dotyk = () => { posledne = Date.now(); };
  for (const ev of ['pointerdown', 'keydown']) window.addEventListener(ev, dotyk, { capture: true, passive: true });

  function kresliZamok() {
    const s = ziskaj();
    const odomkni = h('button', 'zamok-rodic', { 'aria-label': 'Pre rodičov' }, '🔒');
    odomkni.onclick = () => odomykanie();
    el.replaceChildren(h('div', 'zamok-obsah', {},
      h('div', 'zamok-spi', {}, '😴'),
      h('h2', '', {}, 'Dnes sme sa už nahrali!'),
      h('p', '', {}, 'Kubko ide spať. Zajtra sa hráme znova.'),
      h('p', 'zamok-cas', {}, `Dnes: ${Math.round(odohraneDnes(s) / 60)} min`)),
    odomkni);
  }
  function zamkni() {
    if (zamknute) return;
    zamknute = true; umlkni();
    kresliZamok(); el.hidden = false;
    naZamok?.(true);
    povedz('casKoniec');
    odosli(true);
  }
  function odomkniHru() {
    if (!zamknute) return;
    zamknute = false; el.hidden = true; pinEl.hidden = true;
    naZamok?.(false);
  }
  async function odomykanie() {
    const s = ziskaj();
    const ok = await overRodica(pinEl, s, 'Odomknúť – PIN rodiča', 'Zabudnutý PIN');
    if (ok === 'extra') { zabudnutyPin(); return; }
    if (!ok) return;
    // výber, koľko času pridať
    const okno = h('div', 'pin-okno');
    const volba = (txt, min) => { const b = h('button', 'tl-text', {}, txt); b.onclick = () => { pridajCas(ziskaj(), min); uloz(); odosli(true); pinEl.hidden = true; kontrola(); }; return b; };
    const zatvor = h('button', 'tl-text sede', {}, 'Nechať zamknuté'); zatvor.onclick = () => { pinEl.hidden = true; };
    okno.append(h('h3', '', {}, 'Pridať čas na dnes'), h('div', 'pin-volby', {}, volba('+15 min', 15), volba('+30 min', 30), volba('+1 hodina', 60), volba('Dnes bez limitu', -1)), zatvor);
    pinEl.replaceChildren(okno); pinEl.hidden = false;
  }
  // zabudnutý PIN: overí sa kódom ostrova (je v paneli rodičov; dieťa ho nepozná) → PIN aj limit sa zrušia
  function zabudnutyPin() {
    const vstup = h('input', 'sync-vstup', { placeholder: 'ABCD-EFGH', maxlength: '9', autocapitalize: 'characters', autocomplete: 'off', spellcheck: 'false' });
    const ok = h('button', 'tl-text', {}, 'Zrušiť PIN'), spat = h('button', 'tl-text sede', {}, 'Späť');
    const okno = h('div', 'pin-okno', {}, h('h3', '', {}, 'Zabudnutý PIN'),
      h('p', '', {}, 'Zadajte kód ostrova (rodičovský panel → Hrať na viacerých zariadeniach, alebo z druhého zariadenia). PIN aj limit sa zrušia, potom ich nastavte znova.'),
      vstup, h('div', 'pin-spodok', {}, spat, ok));
    const norm = (k) => String(k || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    ok.onclick = () => {
      if (!kodOstrova() || norm(vstup.value) !== norm(kodOstrova())) { zatras(vstup); zvuk.zle(); return; }
      zabudnuty(); pinEl.hidden = true; kontrola();
    };
    spat.onclick = () => { pinEl.hidden = true; };
    pinEl.replaceChildren(okno); pinEl.hidden = false;
  }
  function kontrola() {
    const s = ziskaj(), z = zostava(s);
    if (z <= 0) zamkni(); else odomkniHru();
    return z;
  }
  setInterval(() => {
    const s = ziskaj();
    if (zamknute) {
      // čaká sa na rodiča: odomknúť sa dá aj z iného zariadenia (pridaný čas príde zo servera) alebo o polnoci
      if (++stahuj % 4 === 0) stiahni();
      if (zostava(s) > 0) odomkniHru(); else if (!el.hidden) el.querySelector('.zamok-cas').textContent = `Dnes: ${Math.round(odohraneDnes(s) / 60)} min`;
      return;
    }
    if (!limitZapnuty(s) || document.hidden || !hraSa() || Date.now() - posledne > NECINNOST) return;
    const d = dnes(), moje = ((s.cas ||= {})[zariadenie] ||= {});
    moje[d] = (moje[d] || 0) + TIK;
    upratCas(s); uloz();
    if (Date.now() - odoslane > 60000) { odoslane = Date.now(); odosli(); }
    const z = zostava(s);
    if (z <= 0) { zamkni(); return; }
    const kluc = d + ':' + (s.limit.pridane?.[d] || 0);
    if (z <= 60 && !upozornil[kluc + 'm1']) { upozornil[kluc + 'm1'] = 1; povedz('casMinuta'); }
    else if (z <= 300 && z > 240 && !upozornil[kluc + 'm5']) { upozornil[kluc + 'm5'] = 1; povedz('casPat'); }
  }, TIK * 1000);
  // aj hneď po spustení (napr. tablet sa zapol po vypršaní času)
  setTimeout(kontrola, 300);
  return { kontrola, get zamknute() { return zamknute; } };
}
