// Moderátorská obrazovka (televize / notebook): QR kód, start, otázky, vyhodnocení, pořadí, stupně vítězů.
// Ovládání i klávesnicí: mezerník / Enter = další krok.
import { api, spojeni, $, esc, odpovediHtml, poradiHtml, casomira, obrazekUrl, ted, bodu } from './spolecne.js';
import { editor } from './editor.js';

const KLIC = 'rodinny-kviz-moderator';
const obsah = $('#obsah');
const adresaHry = location.href.replace(/[^/]*([?#].*)?$/, '');      // stránka hráče = složka moderátorské stránky
let token = sessionStorage.getItem(KLIC) || localStorage.getItem(KLIC);
const videni = new Set();      // hráči, jejichž „přilet“ do lobby už byl animovaný
let zalozka = 'hra', stav = null, posledniKlic = '', zastavCas = null, spoj = null;

const hlavicky = () => ({ 'x-moderator': token });
const rizeni = (akce, id) => api('rizeni', { metoda: 'POST', data: { akce, id }, hlavicky: hlavicky() }).catch((e) => alert(e.message));

function qrSvg(text) {
  const q = qrcode(0, 'M'); q.addData(text); q.make();
  return q.createSvgTag({ cellSize: 4, margin: 2, scalable: true });
}

/* ---------- přihlášení ---------- */
async function start() {
  const info = await api('moderator', { hlavicky: token ? hlavicky() : {} });
  if (info.prihlasen) return hotovo();
  obsah.innerHTML = `
    <form class="karta prihlaseni" id="f">
      <h2 style="margin:0;font-size:1.5em">${info.hesloNastaveno ? 'Moderátor' : 'Nastav heslo moderátora'}</h2>
      <p class="napoveda" style="margin:0">${info.hesloNastaveno ? 'Zadej heslo moderátora.' : 'Jsi tu poprvé. Zvol si heslo (aspoň 4 znaky), bez něj nikdo jiný hru neovládne ani neuvidí otázky.'}</p>
      <input type="password" id="h" autocomplete="current-password" placeholder="Heslo" required>
      <label class="napoveda"><input type="checkbox" id="pamatovat" checked> Zapamatovat na tomhle zařízení</label>
      <button class="tlac hlavni">${info.hesloNastaveno ? 'Přihlásit' : 'Nastavit a pokračovat'}</button>
      <div class="chyba" id="ch"></div>
    </form>`;
  $('#h').focus();
  $('#f').onsubmit = async (e) => {
    e.preventDefault();
    try {
      const r = await api('prihlasit', { metoda: 'POST', data: { heslo: $('#h').value } });
      token = r.token;
      sessionStorage.setItem(KLIC, token);
      if ($('#pamatovat').checked) localStorage.setItem(KLIC, token);
      hotovo();
    } catch (err) { $('#ch').textContent = err.message; }
  };
}

function hotovo() {
  $('#hlavicka').classList.remove('skryte');
  document.querySelectorAll('.zalozky button').forEach((b) => b.onclick = () => prepni(b.dataset.z));
  $('#cela').onclick = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.();
  $('#qr-mini').innerHTML = qrSvg(adresaHry);
  $('#adresa-mini').textContent = adresaHry.replace(/^https?:\/\//, '');
  spoj = spojeni('moderator=' + encodeURIComponent(token), (s) => {
    if (s.kdo !== 'moderator') {
      // relace propadla (třeba po restartu serveru) → znovu přihlásit
      spoj.zavri(); localStorage.removeItem(KLIC); sessionStorage.removeItem(KLIC); token = null;
      $('#hlavicka').classList.add('skryte'); $('#roh').classList.add('skryte'); start(); return;
    }
    stav = s; if (zalozka === 'hra') vykresli();
  });
  if (!hotovo.klavesy) hotovo.klavesy = document.addEventListener('keydown', (e) => {
    if (zalozka !== 'hra' || e.target.closest('input, textarea')) return;
    if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); $('#dalsi')?.click(); }
  }) || true;
}

function prepni(z) {
  zalozka = z; posledniKlic = '';
  document.querySelectorAll('.zalozky button').forEach((b) => b.classList.toggle('aktivni', b.dataset.z === z));
  zastavCas?.(); zastavCas = null;
  $('#roh').classList.add('skryte');
  if (z === 'editor') editor(obsah, hlavicky);
  else if (stav) vykresli();
}

/* ---------- zvuky (bez souborů) ---------- */
let ac = null;
function ton(f, delka = 0.12, typ = 'sine', hlasitost = 0.15, za = 0) {
  try {
    ac ||= new AudioContext();
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + za;
    o.type = typ; o.frequency.value = f; o.connect(g); g.connect(ac.destination);
    g.gain.setValueAtTime(hlasitost, t); g.gain.exponentialRampToValueAtTime(0.001, t + delka);
    o.start(t); o.stop(t + delka);
  } catch {}
}
const fanfara = () => [523, 659, 784, 1047].forEach((f, i) => ton(f, 0.25, 'triangle', 0.18, i * 0.12));

/* ---------- vykreslení hry ---------- */
function vykresli() {
  const s = stav;
  $('#nazev').textContent = s.nazev;
  const q = s.otazka;
  const klic = JSON.stringify([s.faze, q?.cislo, q?.start, s.faze === 'lobby' || s.faze === 'otazka' ? s.hraci : 0, s.faze === 'otazka' ? 0 : s.poradi, s.pocetOtazek, s.ukazkova]);
  if (klic === posledniKlic) return;
  const novaFaze = !posledniKlic.startsWith(JSON.stringify([s.faze, q?.cislo]).slice(0, -1));
  posledniKlic = klic;
  $('#roh').classList.toggle('skryte', s.faze === 'lobby');

  if (s.faze === 'otazka' && !novaFaze) {
    // během otázky jen obnovit, kdo už odpověděl (ať neposkakuje časomíra ani obrázek)
    $('#pocitadlo').innerHTML = `${s.odpovedelo}<br><small>z ${s.hraci.length}</small>`;
    return;
  }
  zastavCas?.(); zastavCas = null;

  switch (s.faze) {
    case 'lobby': {
      obsah.innerHTML = `
        <div class="lobby">
          <div class="qr">${qrSvg(adresaHry)}</div>
          <div>
            <p style="margin:0;font-size:1.3em">Naskenuj QR kód nebo otevři</p>
            <p class="adresa">${esc(adresaHry.replace(/^https?:\/\//, ''))}</p>
            <p style="font-size:1.3em;margin:.5em 0 0"><b>${s.hraci.length}</b> ${s.hraci.length === 1 ? 'hráč' : s.hraci.length >= 2 && s.hraci.length <= 4 ? 'hráči' : 'hráčů'} · ${s.pocetOtazek} otázek</p>
            ${s.ukazkova ? '<p class="varovani">Zatím jsou nahrané jen ukázkové otázky. Vlastní přidáš v záložce Otázky.</p>' : ''}
            <div class="hraci">${s.hraci.map((h) => `<span class="${h.pripojen ? '' : 'odpojen'} ${videni.has(h.id) ? '' : 'novy'}">${esc(h.jmeno)}<button data-id="${h.id}" title="Vyhodit">✕</button></span>`).join('') || '<span style="opacity:.6">Čekáme na hráče…</span>'}</div>
          </div>
        </div>
        <div class="ovladani">
          ${s.hraci.length ? '<button class="tlac maly nebezpecne" id="vse">Vyhodit všechny</button>' : ''}
          <button class="tlac hlavni" id="dalsi" ${s.hraci.length ? '' : 'disabled'}>Spustit hru ▶</button>
        </div>`;
      s.hraci.forEach((h) => videni.add(h.id));
      obsah.querySelectorAll('.hraci button').forEach((b) => b.onclick = () => rizeni('vyhodit', b.dataset.id));
      $('#vse')?.addEventListener('click', () => confirm('Opravdu vyhodit všechny hráče?') && rizeni('vyhoditVse'));
      $('#dalsi').onclick = () => { ac ||= new AudioContext(); rizeni('start'); };
      break;
    }

    case 'otazka': {
      obsah.innerHTML = `
        <div class="ovladani"><span class="info">Otázka ${q.cislo} z ${q.pocet}</span><button class="tlac maly" id="dalsi">Ukončit otázku</button></div>
        <div class="otazka-text">${esc(q.text)}</div>
        <div class="telo-otazky">
          <div class="kolecko" id="cas">${q.cas}</div>
          <div>${q.obrazek ? `<img class="obrazek" src="${esc(obrazekUrl(q.obrazek))}" alt="">` : ''}</div>
          <div class="pocitadlo" id="pocitadlo">${s.odpovedelo}<br><small>z ${s.hraci.length}</small></div>
        </div>
        <div id="odp">${odpovediHtml(q)}</div>
        <div class="casomira"><div id="bar"></div></div>`;
      $('#dalsi').onclick = () => rizeni('dalsi');
      const odp = $('#odp'); odp.style.visibility = 'hidden';
      let posledni = null;
      zastavCas = casomira($('#bar'), q, $('#cas'));
      const tik = setInterval(() => {
        if (ted() >= q.start) odp.style.visibility = '';
        const z = Math.ceil((q.konec - ted()) / 1000);
        if (z !== posledni && z <= 5 && z > 0 && ted() >= q.start) ton(880, 0.08, 'square', 0.06);
        posledni = z;
        if (z <= 0) clearInterval(tik);
      }, 100);
      const stary = zastavCas; zastavCas = () => { stary(); clearInterval(tik); };
      ton(660, 0.15, 'triangle'); ton(990, 0.2, 'triangle', 0.15, 0.15);
      break;
    }

    case 'odhaleni': {
      const max = Math.max(1, ...q.rozlozeni);
      obsah.innerHTML = `
        <div class="ovladani"><span class="info">Otázka ${q.cislo} z ${q.pocet} · odpovědělo ${s.odpovedelo} z ${s.hraci.length}</span><button class="tlac hlavni" id="dalsi">Pořadí ▶</button></div>
        <div class="otazka-text">${esc(q.text)}</div>
        <div class="odhaleni-grafu">${q.moznosti.map((_, i) => `<div class="sloupec" style="opacity:${q.spravne.includes(i) ? 1 : .45}"><span>${q.spravne.includes(i) ? '✔ ' : ''}${q.rozlozeni[i]}</span><div style="height:0;background:var(--c${i})" data-v="${q.rozlozeni[i] / max}"></div></div>`).join('')}</div>
        ${odpovediHtml(q, { odhalit: true })}`;
      requestAnimationFrame(() => requestAnimationFrame(() => obsah.querySelectorAll('.sloupec > div').forEach((d) => d.style.height = (d.dataset.v * 100) + '%')));
      $('#dalsi').onclick = () => rizeni('dalsi');
      ton(523, 0.15, 'triangle'); ton(784, 0.3, 'triangle', 0.15, 0.12);
      break;
    }

    case 'poradi': {
      const posledni = q.cislo >= q.pocet;
      obsah.innerHTML = `
        <div class="ovladani"><span class="info">Po ${q.cislo}. otázce z ${q.pocet}</span><button class="tlac hlavni" id="dalsi">${posledni ? 'Vyhlásit výsledky 🏆' : 'Další otázka ▶'}</button></div>
        <h2>Průběžné pořadí</h2>
        ${poradiHtml(s.poradi.slice(0, 8), { zisky: true, sipky: true })}
        ${s.poradi.length > 8 ? `<p style="text-align:center;opacity:.8">…a dalších ${s.poradi.length - 8}</p>` : ''}`;
      $('#dalsi').onclick = () => rizeni('dalsi');
      break;
    }

    case 'konec': {
      const p = s.poradi;
      const stupen = (x, n) => x ? `<div class="stupen s${n}"><div class="jm">${esc(x.jmeno)}</div><div class="b">${x.body} ${bodu(x.body)}</div><div class="sloup">${x.misto}</div></div>` : '';
      // na stupních je nejvýš jeden hráč na stupeň; při shodě bodů rozhoduje pořadí v seznamu (abecedně)
      obsah.innerHTML = `
        <div class="ovladani"><span class="info">Konec hry</span><button class="tlac maly" id="znovu">Nová hra se stejnými hráči</button></div>
        <h2>🏆 Vítězové 🏆</h2>
        <div class="stupne">${stupen(p[1], 2)}${stupen(p[0], 1)}${stupen(p[2], 3)}</div>
        ${p.length > 3 ? `<div style="margin-top:1.5em">${poradiHtml(p.slice(3))}</div>` : ''}`;
      $('#znovu').onclick = () => confirm('Začít novou hru? Body se vynulují.') && rizeni('lobby');
      setTimeout(fanfara, 2400);
      break;
    }
  }
}

start().catch((e) => { obsah.innerHTML = `<p class="chyba">Server neodpovídá: ${esc(e.message)}</p>`; });
