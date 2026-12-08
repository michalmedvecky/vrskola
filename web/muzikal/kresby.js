// Vymyšlené postavy (žádná podoba skutečných osob): průvodce Maestro Fermáta a porota – Madam Koloratura
// a režisér Rubato. A prstenec porozumění a opona pro ukazatel cesty na jeviště.

export const FERMATA = `<svg viewBox="0 0 100 100" class="postava" aria-label="Maestro Fermáta">
  <ellipse cx="50" cy="94" rx="30" ry="5" fill="#0006"/>
  <path d="M22 96 Q24 64 50 62 Q76 64 78 96Z" fill="#1d1b2e"/>
  <path d="M42 64 L50 74 L58 64Z" fill="#fff"/><path d="M44 70 L50 74 L44 78Z M56 70 L50 74 L56 78Z" fill="#d6304f"/>
  <circle cx="50" cy="40" r="22" fill="#f2c9a0"/>
  <path d="M28 36 Q30 14 50 14 Q70 14 72 36 Q66 24 50 24 Q34 24 28 36Z" fill="#e8e8f0"/>
  <path d="M36 33 Q41 28 46 33" stroke="#555" stroke-width="2.5" fill="none" stroke-linecap="round"/><circle cx="41" cy="34" r="1.3" fill="#555"/>
  <path d="M54 33 Q59 28 64 33" stroke="#555" stroke-width="2.5" fill="none" stroke-linecap="round"/><circle cx="59" cy="34" r="1.3" fill="#555"/>
  <circle cx="41" cy="41" r="2.6" fill="#2a2140"/><circle cx="59" cy="41" r="2.6" fill="#2a2140"/>
  <path d="M40 51 Q50 47 60 51" stroke="#e8e8f0" stroke-width="5" fill="none" stroke-linecap="round"/>
  <path d="M43 55 Q50 59 57 55" stroke="#8a3a2a" stroke-width="2" fill="none" stroke-linecap="round"/>
  <line x1="76" y1="72" x2="94" y2="44" stroke="#fff" stroke-width="2.5" stroke-linecap="round" class="taktovka"/>
  <circle cx="76" cy="72" r="4" fill="#f2c9a0"/>
</svg>`;

export const KOLORATURA = `<svg viewBox="0 0 100 100" class="postava" aria-label="Madam Koloratura">
  <path d="M20 96 Q22 66 50 64 Q78 66 80 96Z" fill="#9b2b6b"/>
  <path d="M38 66 Q50 76 62 66" stroke="#ffd34d" stroke-width="3" fill="none"/>
  <path d="M24 44 Q20 10 50 10 Q80 10 76 44 Q80 62 66 64 L34 64 Q20 62 24 44Z" fill="#7a3b1c"/>
  <circle cx="50" cy="42" r="19" fill="#f6d2b4"/>
  <circle cx="43" cy="40" r="2.5" fill="#2a2140"/><circle cx="57" cy="40" r="2.5" fill="#2a2140"/>
  <path d="M39 35 l6 -2 M61 35 l-6 -2" stroke="#2a2140" stroke-width="1.8" stroke-linecap="round"/>
  <ellipse cx="50" cy="52" rx="4" ry="3" fill="#c2185b"/>
  <circle cx="38" cy="47" r="3" fill="#f48fb1" opacity=".6"/><circle cx="62" cy="47" r="3" fill="#f48fb1" opacity=".6"/>
  <path d="M50 4 l2.4 5 5.4 .6 -4 3.6 1.2 5.4 -5 -2.8 -5 2.8 1.2 -5.4 -4 -3.6 5.4 -.6Z" fill="#ffd34d"/>
</svg>`;

export const RUBATO = `<svg viewBox="0 0 100 100" class="postava" aria-label="režisér Rubato">
  <path d="M20 96 Q22 66 50 64 Q78 66 80 96Z" fill="#2f5d50"/>
  <path d="M40 64 Q50 84 60 64" fill="#f2f2f2"/>
  <circle cx="50" cy="42" r="20" fill="#e9b98f"/>
  <path d="M28 32 Q30 14 54 16 Q76 18 72 30 Q60 24 28 32Z" fill="#c62828"/><circle cx="56" cy="14" r="3" fill="#c62828"/>
  <rect x="35" y="36" width="12" height="9" rx="3" fill="none" stroke="#222" stroke-width="2"/><rect x="53" y="36" width="12" height="9" rx="3" fill="none" stroke="#222" stroke-width="2"/>
  <line x1="47" y1="40" x2="53" y2="40" stroke="#222" stroke-width="2"/>
  <circle cx="41" cy="40.5" r="2" fill="#222"/><circle cx="59" cy="40.5" r="2" fill="#222"/>
  <path d="M42 53 Q50 58 58 53" stroke="#7a3a2a" stroke-width="2.4" fill="none" stroke-linecap="round"/>
  <rect x="70" y="70" width="22" height="14" rx="2" fill="#222"/><path d="M70 70 l22 -6 l0 6Z" fill="#fff"/><path d="M74 69 l4 -1 M82 67 l4 -1" stroke="#222" stroke-width="2"/>
</svg>`;

export const POROTA = [
  { jmeno: 'Maestro Fermáta', kresba: FERMATA, pochvala: 'Bravo! To byla čistá práce.', vytka: 'Hmm. Tady bych chtěl slyšet víc jistoty.' },
  { jmeno: 'Madam Koloratura', kresba: KOLORATURA, pochvala: 'Ach, to mě potěšilo!', vytka: 'Ještě jednou a s citem, drahoušku.' },
  { jmeno: 'Režisér Rubato', kresba: RUBATO, pochvala: 'Výborně, beru tě do role!', vytka: 'Stop! Zkusíme to znovu.' },
];

export function prstenec(p, vel = 84) {
  const r = 40, o = 2 * Math.PI * r, d = o * Math.max(0, Math.min(100, p)) / 100;
  const barva = p >= 85 ? '#ffd34d' : p >= 60 ? '#5fe08a' : p >= 30 ? '#ff8fb6' : '#c9a0ff';
  return `<svg viewBox="0 0 100 100" width="${vel}" height="${vel}" class="prstenec"><circle cx="50" cy="50" r="${r}" fill="none" stroke="rgba(255,255,255,.12)" stroke-width="9"/>
  ${p > 0 ? `<circle cx="50" cy="50" r="${r}" fill="none" stroke="${barva}" stroke-width="9" stroke-linecap="round" stroke-dasharray="${d} ${o}" transform="rotate(-90 50 50)"/>` : ''}</svg>`;
}

// Jeviště s oponou: opona se roztahuje podle připravenosti (0–100), na konci svítí reflektor na „TY“.
export function jeviste(p) {
  const ot = Math.max(0, Math.min(1, p / 85)), w = 46 * (1 - ot * 0.82);
  const zar = ot >= 1;
  return `<svg viewBox="0 0 200 110" class="jeviste" aria-hidden="true">
  <defs>
    <linearGradient id="opona" x1="0" x2="1"><stop offset="0" stop-color="#7a0f22"/><stop offset=".5" stop-color="#b3172f"/><stop offset="1" stop-color="#7a0f22"/></linearGradient>
    <radialGradient id="svetlo" cx=".5" cy="0" r="1"><stop offset="0" stop-color="#fff6c8" stop-opacity="${0.25 + 0.6 * ot}"/><stop offset="1" stop-color="#fff6c8" stop-opacity="0"/></radialGradient>
  </defs>
  <rect x="0" y="0" width="200" height="110" fill="#1a0b14"/>
  <rect x="8" y="14" width="184" height="80" fill="#2a1420"/>
  <path d="M100 14 L64 94 L136 94Z" fill="url(#svetlo)"/>
  <ellipse cx="100" cy="92" rx="${18 + 18 * ot}" ry="4" fill="#fff6c8" opacity="${0.15 + 0.5 * ot}"/>
  <g transform="translate(100 66)" opacity="${0.35 + 0.65 * ot}"><circle cy="-14" r="6" fill="#ffd34d"/><path d="M-8 18 Q-9 -4 0 -6 Q9 -4 8 18Z" fill="#ffd34d"/><path d="M-8 0 L-15 -10 M8 0 L15 -10" stroke="#ffd34d" stroke-width="3" stroke-linecap="round"/></g>
  <path d="M8 14 h${w} q-6 40 ${-w * 0.25} 80 h${-w * 0.75}Z" fill="url(#opona)"/>
  <path d="M192 14 h${-w} q6 40 ${w * 0.25} 80 h${w * 0.75}Z" fill="url(#opona)"/>
  <rect x="0" y="0" width="200" height="16" fill="#8f1428"/><path d="M0 16 Q25 26 50 16 Q75 26 100 16 Q125 26 150 16 Q175 26 200 16" fill="#8f1428"/>
  <rect x="0" y="94" width="200" height="16" fill="#3a1d10"/>
  ${[20, 50, 80, 120, 150, 180].map((x, i) => `<circle cx="${x}" cy="101" r="2.4" fill="${i / 6 < ot ? '#ffd34d' : '#5a3a2a'}"/>`).join('')}
  ${zar ? '<text x="100" y="12" text-anchor="middle" font-size="9" fill="#ffd34d" font-weight="700">PŘIPRAVEN!</text>' : ''}
</svg>`;
}
