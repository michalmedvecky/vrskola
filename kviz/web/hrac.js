// Hráč na mobilu: zadá jméno, pak jen odpovídá. Otázku i obrázek vidí i tady, takže jde hrát i na dálku.
import { api, spojeni, $, esc, odpovediHtml, poradiHtml, casomira, obrazekUrl, ted, misto, bodu } from './spolecne.js';

const KLIC = 'rodinny-kviz-token';
const obsah = $('#obsah');
let token = localStorage.getItem(KLIC);
let spoj = null, posledniKlic = '', zastavCas = null, odpocetId = 0, stav = null;
let mojeVolba = null;      // odpověď odeslaná, ale server ji ještě nepotvrdil

function prihlaseni(chyba = '') {
  spoj?.zavri(); spoj = null; posledniKlic = '';
  $('#lista-jm').textContent = ''; $('#lista-b').textContent = '';
  obsah.innerHTML = `
    <h1>Rodinný kvíz</h1>
    <form id="f" class="karta" style="display:grid;gap:.8em">
      <label for="jm"><b>Jak se jmenuješ?</b></label>
      <input id="jm" type="text" maxlength="20" autocomplete="nickname" autocapitalize="words" enterkeyhint="go" placeholder="Tvoje jméno" required>
      <button class="tlac hlavni">Hrát!</button>
      <div class="chyba" id="ch">${esc(chyba)}</div>
    </form>`;
  const jm = $('#jm');
  jm.value = localStorage.getItem(KLIC + '-jmeno') || '';
  jm.focus();
  $('#f').onsubmit = async (e) => {
    e.preventDefault();
    const b = e.submitter || $('#f button'); b.disabled = true;
    try {
      const r = await api('pripojit', { metoda: 'POST', data: { jmeno: jm.value } });
      token = r.token; localStorage.setItem(KLIC, token); localStorage.setItem(KLIC + '-jmeno', jm.value.trim());
      pripoj();
    } catch (err) { $('#ch').textContent = err.message; b.disabled = false; }
  };
}

function pripoj() {
  obsah.innerHTML = '<p class="ceka">Připojuji…</p>';
  spoj = spojeni('hrac=' + encodeURIComponent(token), vykresli);
}

function vykresli(s) {
  stav = s;
  if (s.faze === 'neznamy') { localStorage.removeItem(KLIC); token = null; prihlaseni(); return; }
  $('#lista-jm').textContent = s.ja.jmeno;
  $('#lista-b').textContent = `${s.ja.body} ${bodu(s.ja.body)}`;
  const q = s.otazka;
  const odp = s.ja.odpoved;
  if (odp || s.faze !== 'otazka') mojeVolba = null;
  // překreslit jen při změně toho, co hráč vidí (jinak by mu pod prstem mizela tlačítka)
  const klic = JSON.stringify([s.faze, q?.cislo, q?.start, !!odp || mojeVolba !== null, s.faze === 'lobby' ? s.pocetHracu : 0, s.faze !== 'otazka' ? [s.ja, s.poradi] : 0]);
  if (klic === posledniKlic) return;
  posledniKlic = klic;
  zastavCas?.(); zastavCas = null; clearInterval(odpocetId);

  switch (s.faze) {
    case 'lobby':
      obsah.innerHTML = `
        <div class="velke">🎄</div>
        <h1>Jsi ve hře, ${esc(s.ja.jmeno)}!</h1>
        <p class="ceka">Čekáme, až moderátor spustí hru…</p>
        <p class="drobne">Připojených hráčů: ${s.pocetHracu}</p>
        <button class="tlac maly" id="zmenit" style="justify-self:center;margin:0 auto">Změnit jméno</button>`;
      $('#zmenit').onclick = async () => { await api('odejit', { metoda: 'POST', data: { token } }).catch(() => {}); localStorage.removeItem(KLIC); token = null; prihlaseni(); };
      break;

    case 'otazka': {
      const odeslano = odp ? odp.volba : mojeVolba;
      const obr = q.obrazek ? `<img class="obrazek" src="${esc(obrazekUrl(q.obrazek))}" alt="">` : '';
      if (odeslano !== null && odeslano !== undefined) {
        obsah.innerHTML = `
          <div class="drobne">Otázka ${q.cislo} z ${q.pocet}</div>
          <div class="otazka-text">${esc(q.text)}</div>
          ${odpovediHtml(q, { vybrana: odeslano })}
          <p class="ceka"><b>Odpověď odeslána.</b> Počkej na ostatní…</p>
          <div class="casomira"><div id="bar"></div></div>`;
        obsah.querySelectorAll('.odp').forEach((el) => { if (+el.dataset.i !== odeslano) el.classList.add('zhasla'); });
        zastavCas = casomira($('#bar'), q);
        break;
      }
      obsah.innerHTML = `
        <div class="lista" style="font-size:.9em"><span>Otázka ${q.cislo} z ${q.pocet}</span><span id="zbyva"></span></div>
        <div class="otazka-text">${esc(q.text)}</div>
        ${obr}
        <div id="odpocet" class="odpocet"></div>
        <div id="tlacitka">${odpovediHtml(q, { tag: 'button' })}</div>
        <div class="casomira"><div id="bar"></div></div>`;
      const tl = $('#tlacitka'), od = $('#odpocet');
      const pripraven = () => {
        const zbyva = q.start - ted();
        if (zbyva > 0) { tl.style.visibility = 'hidden'; od.textContent = Math.ceil(zbyva / 1000); od.style.display = ''; }
        else { tl.style.visibility = ''; od.style.display = 'none'; clearInterval(odpocetId); }
      };
      pripraven(); odpocetId = setInterval(pripraven, 100);
      zastavCas = casomira($('#bar'), q, $('#zbyva'));
      tl.querySelectorAll('button').forEach((b) => b.onclick = () => odpovez(+b.dataset.i));
      break;
    }

    case 'odhaleni': {
      const ja = s.ja, o = ja.odpoved;
      const spravne = q.spravne.map((i) => q.moznosti[i]).join(' / ');
      let blok;
      if (!o) blok = `<div class="vysledek nic"><div class="velke">⏰</div><p>Nestihl(a) jsi odpovědět.</p><p>Správně: <b>${esc(spravne)}</b></p></div>`;
      else if (o.spravne) blok = `<div class="vysledek ano"><div class="velke">✔</div><p style="font-size:1.4em">Správně!</p><p style="font-size:1.8em">+${o.body}</p>${ja.serie > 1 ? `<p>🔥 ${ja.serie}× v řadě</p>` : ''}</div>`;
      else blok = `<div class="vysledek ne"><div class="velke">✘</div><p style="font-size:1.4em">Vedle</p><p>Správně: <b>${esc(spravne)}</b></p></div>`;
      obsah.innerHTML = `${blok}${mistoHtml(s)}`;
      break;
    }

    case 'poradi':
      obsah.innerHTML = `<h1>Průběžné pořadí</h1>${mistoHtml(s)}${poradiHtml(s.poradi, { jaJmeno: s.ja.jmeno })}`;
      break;

    case 'konec': {
      const ja = s.ja, medaile = ['🥇', '🥈', '🥉'][ja.misto - 1] || '🎉';
      obsah.innerHTML = `
        <div class="velke">${medaile}</div>
        <div class="misto-velke">${misto(ja.misto)} místo</div>
        <p><b>${ja.body}</b> ${bodu(ja.body)} · správně ${ja.spravnych}${ja.nejrychlejsi !== null ? ` · nejrychleji za ${(ja.nejrychlejsi / 1000).toFixed(1).replace('.', ',')} s` : ''}</p>
        <h1>Konečné pořadí</h1>
        ${poradiHtml(s.poradi, { jaJmeno: ja.jmeno })}`;
      break;
    }
  }
}

function mistoHtml(s) {
  const ja = s.ja;
  let posun = '';
  if (ja.predtim && ja.misto < ja.predtim) posun = ' <span class="sip nahoru">▲</span>';
  else if (ja.predtim && ja.misto > ja.predtim) posun = ' <span class="sip dolu">▼</span>';
  const pred = ja.predemnou ? `<p class="drobne">${ja.predemnou.rozdil ? `Před tebou: ${esc(ja.predemnou.jmeno)}, o ${ja.predemnou.rozdil} ${bodu(ja.predemnou.rozdil)}.` : `Stejně bodů jako ${esc(ja.predemnou.jmeno)}.`}</p>` : (ja.misto === 1 ? '<p class="drobne">Vedeš! 👑</p>' : '');
  return `<div><p style="font-size:1.4em;margin:.2em"><b>${misto(ja.misto)} místo</b>${posun} z ${s.pocetHracu}</p>${pred}</div>`;
}

async function odpovez(i) {
  if (mojeVolba !== null) return;
  mojeVolba = i;
  navigator.vibrate?.(30);
  vykresli(stav);
  try { await api('odpoved', { metoda: 'POST', data: { token, volba: i } }); }
  catch (e) {
    if (e.message === 'už odpovězeno') return;
    mojeVolba = null; posledniKlic = ''; vykresli(stav);
  }
}

if (token) pripoj(); else prihlaseni();
