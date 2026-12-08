// Hudební ukázky: témata slavných volných děl, zahraná v prohlížeči malým syntetickým orchestrem.
// Melodie ze zápisu (osnova.zZapisu), doprovod z akordů po taktech podle stylu (arpeggio, valčík, pochod, habanera…).
import { zZapisu, naMelodii } from './osnova.js';
import * as Z from './zvuk.js';

const KOREN = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, h: 11, b: 10 };
const TYPY = { '': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10], dim: [0, 3, 6] };
// „Fis“, „Es“, „As“, „B“ (= b), „Hm“, „C7“ → { koren: 0–11, tony: intervaly }
export function akord(s) {
  if (!s || s === '-') return null;
  const m = /^([A-Ha-h])(is|es|s)?(m7|m|7|dim)?$/.exec(s);
  if (!m) throw new Error('Neznámý akord ' + s);
  let k = KOREN[m[1].toLowerCase()];
  if (m[2] === 'is') k += 1; else if (m[2]) k -= 1;
  return { koren: (k + 12) % 12, tony: TYPY[m[3] || ''] };
}
// tón akordu v dané oktávě (MIDI), i = pořadí tónu (může přetéct do další oktávy)
function tonAkordu(a, i, zaklad) {
  const n = a.tony.length, okt = Math.floor(i / n), j = ((i % n) + n) % n;
  return zaklad + a.koren + a.tony[j] + 12 * okt;
}

// Rozpis ukázky na noty: [{ n: nástroj, m, t: začátek v dobách, d: délka v dobách, s: síla }], celková délka v dobách.
export function rozpis(u) {
  const mel = naMelodii(zZapisu(u.zapis));
  const noty = [];
  let t = 0;
  for (const x of mel) {
    if (x.m != null) {
      const tony = Array.isArray(x.m) ? x.m : [x.m];
      for (const m of tony) noty.push({ n: u.nastroj, m, t, d: x.d, s: tony.length > 1 ? 0.6 : 0.85, r: 'm' });
      if (u.zdvojit && tony.length === 1) noty.push({ n: u.nastroj, m: tony[0] + u.zdvojit, t, d: x.d, s: 0.6, r: 'm' });
    }
    t += x.d;
  }
  const delka = t, dop = u.doprovod || {}, akordy = (dop.akordy || '').split(/\s+/).filter(Boolean).map(akord);
  const takt = u.takt || 4, pred = u.pred || 0, nas = dop.nastroj || 'klavir';
  const B = 36, S = 48; // basová oktáva (C2…) a oktáva akordů (C3…)
  akordy.forEach((a, k) => {
    if (!a) return;
    const z = pred + k * takt, konec = Math.min(z + takt, delka);
    if (konec <= z) return;
    const bas = (tt, dd, s = 0.7) => noty.push({ n: 'basa', m: B + a.koren, t: tt, d: dd, s });
    const ak = (tt, dd, s = 0.4, od = 0) => { for (let i = od; i < od + 3; i++) noty.push({ n: nas, m: tonAkordu(a, i, S + (a.koren < 4 ? 12 : 0)), t: tt, d: dd, s }); };
    const krok = (d, fn) => { for (let tt = z, i = 0; tt < konec - 1e-6; tt += d, i++) fn(tt, Math.min(d, konec - tt), i); };
    switch (dop.styl) {
      case 'drzene': bas(z, konec - z, 0.6); ak(z, konec - z, 0.35); break;
      case 'arpeggio': bas(z, konec - z, 0.55); krok(0.5, (tt, dd, i) => noty.push({ n: nas, m: tonAkordu(a, [0, 1, 2, 3, 2, 1][i % 6], 48), t: tt, d: dd * 2, s: 0.4 })); break;
      case 'rozklad': krok(takt, (tt) => [0, 1, 3].forEach((i, q) => noty.push({ n: nas, m: tonAkordu(a, i, 36), t: tt + q * 0.25, d: 0.5, s: 0.45 }))); break;
      case 'pochod': krok(1, (tt, dd, i) => (i % 2 ? ak(tt, dd * 0.8, 0.35) : bas(tt, dd, 0.7))); break;
      case 'osminy': bas(z, konec - z, 0.55); krok(0.5, (tt, dd) => ak(tt, dd * 0.8, 0.25)); break;
      case 'tremolo': bas(z, konec - z, 0.55); krok(0.25, (tt, dd) => ak(tt, dd, 0.16)); break;
      case 'umpa': krok(0.5, (tt, dd, i) => (i % 2 ? ak(tt, dd * 0.7, 0.3) : bas(tt, dd, 0.6))); break;
      case 'umpapa': krok(0.5, (tt, dd, i) => (i % 3 ? ak(tt, dd * 0.7, 0.28) : bas(tt, dd, 0.65))); break;
      case 'habanera': krok(2, (tt) => [[0, 0.75, 0], [0.75, 0.25, 0], [1, 0.5, 7], [1.5, 0.5, 0]].forEach(([o, d, p]) => { if (tt + o < konec) noty.push({ n: 'basa', m: B + a.koren + p, t: tt + o, d, s: 0.75 }); })); ak(z, 0.4, 0.2); ak(z + 1, 0.4, 0.2); break;
      default: break;
    }
  });
  return { noty, delka };
}

// Přehraje ukázku: nahrávku nahranými nástroji (u.nahravka, mp3), a když se nenačte, syntetický orchestr.
// Vrací ovladač { zastav(), hraje() }. priPostupu(0..1) volá ~10× za sekundu, priKonci(dohrano).
let aktualni = null;
export function zastavUkazku() { if (aktualni) aktualni.zastav(); }
export const prednacti = (u) => (u?.nahravka ? Z.nactiNahravku(u.nahravka) : Promise.resolve(null));
export function hraj(u, { priPostupu, priKonci, tempo, synteza = false } = {}) {
  zastavUkazku();
  let ovl = null, stopa = null, sekund = 0, bezi = true, timer = null, hraneMs = 0, posledni = 0;
  ovl = {
    u,
    hraje: () => bezi,
    zastav() {
      if (!bezi) return; bezi = false; clearInterval(timer); if (stopa) stopa.zastav(0.25);
      if (aktualni === ovl) aktualni = null;
      priKonci?.(false);
    },
  };
  aktualni = ovl;
  const spust = (buf) => {
    if (!bezi) return;
    stopa = Z.novaStopa(() => ovl.zastav(), { dozvuk: !buf });
    if (buf && stopa) { Z.hrajBuffer(buf, stopa.vstup); sekund = buf.duration + 0.1; }
    else {
      const { noty, delka } = rozpis(u), doba = 60 / (tempo || u.tempo || 90);
      sekund = delka * doba + 0.8;
      if (stopa) for (const x of noty) Z.hrajNotu(x.n, x.m, x.t * doba + 0.05, Math.max(0.2, x.d * doba * 0.96), x.s, stopa.vstup);
    }
    posledni = performance.now();
    timer = setInterval(() => {
      // čas běží jen když hraje audio kontext (podržená story ho pozastaví)
      const ted = performance.now(); if (!stopa || stopa.a.state === 'running') hraneMs += ted - posledni; posledni = ted;
      const p = hraneMs / 1000 / sekund;
      priPostupu?.(Math.min(1, p));
      if (p >= 1) { bezi = false; clearInterval(timer); if (aktualni === ovl) aktualni = null; if (stopa) stopa.zastav(0.3); priKonci?.(true); }
    }, 100);
  };
  if (u.nahravka && !synteza) prednacti(u).then(spust); else spust(null);
  return ovl;
}
