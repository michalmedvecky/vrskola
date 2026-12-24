// Sdílené kousky hráče i moderátora: API, živé spojení (SSE), čas serveru, vykreslení odpovědí.
export const API = new URL('api/', location.href.replace(/[^/]*$/, '')).href;   // relativně, ať hra běží pod jakoukoli cestou
export const TVARY = ['▲', '◆', '●', '■'];
export const $ = (s, el = document) => el.querySelector(s);
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export async function api(cesta, { metoda = 'GET', data, hlavicky = {}, telo } = {}) {
  const r = await fetch(API + cesta, {
    method: metoda, headers: { ...(data ? { 'content-type': 'application/json' } : {}), ...hlavicky },
    body: telo ?? (data ? JSON.stringify(data) : undefined),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(j.chyba || `chyba ${r.status}`), { status: r.status, data: j });
  return j;
}

// rozdíl hodin serveru a zařízení, aby odpočet seděl i na mobilu se špatně nastaveným časem
let posun = 0;
export const ted = () => Date.now() + posun;

// Živé spojení: volá naStav(stav) po každé změně, samo se znovu připojí (mobil zhasne, Wi-Fi vypadne…).
export function spojeni(dotaz, naStav, naChybu) {
  let es, mrtve = null, zavreno = false;
  const otevri = () => {
    es = new EventSource(API + 'udalosti?' + dotaz);
    es.onmessage = (e) => {
      const s = JSON.parse(e.data);
      posun = s.ted - Date.now();
      naStav(s);
    };
    es.onerror = () => {
      // EventSource se znovu připojuje sám; když server řekne 404 (hráč už neexistuje), spojení se zavře natrvalo
      if (es.readyState === EventSource.CLOSED && !zavreno) {
        naChybu?.();
        clearTimeout(mrtve); mrtve = setTimeout(otevri, 2500);
      }
    };
  };
  otevri();
  // po probuzení mobilu spojení raději otevřít znovu, ať hned dostane aktuální stav
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !zavreno) { es.close(); otevri(); } });
  return { zavri() { zavreno = true; es.close(); clearTimeout(mrtve); } };
}

export function obrazekUrl(o) {
  if (!o) return '';
  return /^https:/.test(o) ? o : new URL('obrazky/' + o, location.href.replace(/[^/]*$/, '')).href;
}

// tlačítka / dlaždice odpovědí
export function odpovediHtml(q, { tag = 'div', vybrana = null, odhalit = false, pocty = false } = {}) {
  return `<div class="odpovedi">${q.moznosti.map((m, i) => {
    const sp = odhalit && q.spravne?.includes(i);
    const cls = ['odp', sp ? 'spravna' : '', odhalit && !sp ? 'zhasla' : '', vybrana === i ? 'vybrana' : ''].join(' ');
    return `<${tag} class="${cls}" data-i="${i}"><span class="tvar">${TVARY[i]}</span><span>${esc(m)}</span>${pocty && q.rozlozeni ? `<span class="pocet">${q.rozlozeni[i]}</span>` : ''}</${tag}>`;
  }).join('')}</div>`;
}

export function poradiHtml(seznam, { jaJmeno = null, zisky = false, sipky = false } = {}) {
  return `<ol class="poradi">${seznam.map((p) => {
    let sip = '';
    if (sipky && p.predtim) sip = p.misto < p.predtim ? '<span class="sip nahoru">▲</span>' : p.misto > p.predtim ? '<span class="sip dolu">▼</span>' : '<span class="sip"></span>';
    else if (sipky) sip = '<span class="sip"></span>';
    return `<li class="${p.jmeno === jaJmeno ? 'ja' : ''}"><span class="misto">${p.misto}.</span>${sip}<span class="jm">${esc(p.jmeno)}</span>${zisky ? `<span class="zisk">${p.ziskano ? '+' + p.ziskano : ''}</span>` : ''}<span class="b">${p.body}</span></li>`;
  }).join('')}</ol>`;
}

// plynulá časomíra: element s vnitřním <div>, zbývající sekundy do el2 (nepovinné)
export function casomira(bar, q, cisla) {
  let id = 0;
  const krok = () => {
    const zbyva = Math.max(0, q.konec - ted()), celkem = q.konec - q.start;
    const pomer = ted() < q.start ? 1 : zbyva / celkem;
    if (bar) bar.style.transform = `scaleX(${pomer})`;
    if (cisla) cisla.textContent = ted() < q.start ? q.cas : Math.ceil(zbyva / 1000);
    if (zbyva > 0) id = requestAnimationFrame(krok);
  };
  krok();
  return () => cancelAnimationFrame(id);
}

export const misto = (n) => (n ? n + '.' : '–');
export function bodu(n) { return n === 1 ? 'bod' : n >= 2 && n <= 4 ? 'body' : 'bodů'; }
