// Vymyšlené postavičky (žádná podoba skutečných osob): robot Kvído a kometa Popleta. A prstenec porozumění.

export const KVIDO = `<svg viewBox="0 0 100 100" class="kvido" aria-label="robot Kvído">
  <line x1="50" y1="8" x2="50" y2="22" stroke="#9fb3ff" stroke-width="4" stroke-linecap="round"/>
  <circle cx="50" cy="7" r="6" fill="#ffd34d" class="anteny"/>
  <rect x="18" y="22" width="64" height="52" rx="18" fill="#6c7cff" stroke="#3b47c9" stroke-width="3"/>
  <rect x="26" y="32" width="48" height="28" rx="12" fill="#121a4a"/>
  <circle cx="40" cy="46" r="7" fill="#7ff6ff" class="oko"/><circle cx="60" cy="46" r="7" fill="#7ff6ff" class="oko"/>
  <circle cx="42" cy="44" r="2.2" fill="#fff"/><circle cx="62" cy="44" r="2.2" fill="#fff"/>
  <path d="M42 66 Q50 71 58 66" stroke="#121a4a" stroke-width="3" fill="none" stroke-linecap="round"/>
  <rect x="8" y="40" width="10" height="18" rx="5" fill="#9fb3ff"/><rect x="82" y="40" width="10" height="18" rx="5" fill="#9fb3ff"/>
  <rect x="34" y="76" width="32" height="14" rx="6" fill="#3b47c9"/><circle cx="50" cy="83" r="3.5" fill="#ffd34d"/>
</svg>`;

export const KOMETA = `<svg viewBox="0 0 160 100" class="kometa" aria-label="kometa Popleta">
  <defs><linearGradient id="ohon" x1="0" x2="1"><stop offset="0" stop-color="#ff7ad9" stop-opacity="0"/><stop offset="1" stop-color="#ffb347"/></linearGradient></defs>
  <path d="M0 30 Q60 40 95 46 L95 62 Q60 66 4 82 Q50 60 0 30Z" fill="url(#ohon)" class="ohon"/>
  <circle cx="115" cy="54" r="32" fill="#ffb347" stroke="#e0722b" stroke-width="3"/>
  <circle cx="104" cy="38" r="5" fill="#e0722b" opacity=".5"/><circle cx="132" cy="70" r="4" fill="#e0722b" opacity=".5"/>
  <g class="oci"><circle cx="104" cy="52" r="8" fill="#fff"/><circle cx="128" cy="50" r="10" fill="#fff"/>
  <circle cx="106" cy="54" r="3.5" fill="#2a1240"/><circle cx="125" cy="52" r="4.5" fill="#2a1240"/></g>
  <path d="M102 70 q6 -5 12 0 q6 5 12 0" stroke="#2a1240" stroke-width="3" fill="none" stroke-linecap="round"/>
  <path d="M96 40 l10 4 M136 36 l-10 6" stroke="#2a1240" stroke-width="3" stroke-linecap="round"/>
</svg>`;

// Kruhový ukazatel porozumění (0–100).
export function prstenec(p, vel = 84) {
  const r = 40, o = 2 * Math.PI * r, d = o * Math.max(0, Math.min(100, p)) / 100;
  const barva = p >= 85 ? '#ffd34d' : p >= 60 ? '#5fe08a' : p >= 30 ? '#5fb7ff' : '#b58cff';
  return `<svg viewBox="0 0 100 100" width="${vel}" height="${vel}" class="prstenec"><circle cx="50" cy="50" r="${r}" fill="none" stroke="rgba(255,255,255,.12)" stroke-width="9"/>
  ${p > 0 ? `<circle cx="50" cy="50" r="${r}" fill="none" stroke="${barva}" stroke-width="9" stroke-linecap="round" stroke-dasharray="${d} ${o}" transform="rotate(-90 50 50)"/>` : ''}</svg>`;
}
