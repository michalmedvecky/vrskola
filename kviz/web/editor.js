// Editor otázek na moderátorské obrazovce. Otázky a obrázky se ukládají na server (do repa nepatří, je veřejné).
// Jde psát ručně, vložit text v jednoduchém formátu, nebo nahrát / stáhnout balíček (JSON i s obrázky).
import { api, API, $, esc, obrazekUrl, TVARY } from './spolecne.js';

let sada = null, hlavicky = null, el = null, zmeneno = false;

export async function editor(kontejner, h) {
  el = kontejner; hlavicky = h;
  el.innerHTML = '<p>Načítám otázky…</p>';
  try { sada = await api('otazky', { hlavicky: hlavicky() }); }
  catch (e) { el.innerHTML = `<p class="chyba">${esc(e.message)}</p>`; return; }
  zmeneno = false;
  vykresli();
}

const prazdna = () => ({ text: '', obrazek: '', moznosti: ['', '', '', ''], spravne: [], cas: 20 });

function vykresli() {
  el.innerHTML = `
    <div class="editor">
      ${sada.ukazkova ? '<p class="varovani">Teď jsou tu ukázkové otázky. Uprav je, nebo je smaž a napiš vlastní, pak Ulož.</p>' : ''}
      <div class="nastroje">
        <input type="text" id="nazev-sady" value="${esc(sada.nazev)}" maxlength="80" placeholder="Název kvízu">
        <button class="tlac hlavni" id="ulozit">💾 Uložit</button>
        <span class="stav" id="stav"></span>
      </div>
      <div class="nastroje">
        <button class="tlac maly" id="pridat">＋ Otázka</button>
        <button class="tlac maly" id="text">Vložit otázky textem</button>
        <button class="tlac maly" id="stahnout">⬇ Stáhnout balíček</button>
        <label class="tlac maly">⬆ Nahrát balíček<input type="file" id="nahrat" accept=".json,application/json" hidden></label>
        <button class="tlac maly nebezpecne" id="smazat-vse">Smazat všechny</button>
      </div>
      <div id="vkladani" class="karta skryte">
        <p class="napoveda" style="margin-top:0">Každá otázka začíná číslem, možnosti začínají písmenem A) až D), správnou označ hvězdičkou (může jich být víc).
          Nepovinně „čas 30“ (sekundy). Obrázky pak přidej u otázky tlačítkem. Vložené otázky se přidají na konec.</p>
        <textarea class="vlozit" id="vlozit-text" placeholder="1. Kolik let je dědovi?
A) 65
B) 70*
C) 72
D) 80
čas 30

2. Kdo upekl nejvíc cukroví?
A) Máma*  B) Táta  C) Babička"></textarea>
        <div class="nastroje" style="margin-top:.6em"><button class="tlac hlavni maly" id="vlozit-ok">Přidat</button><button class="tlac maly" id="vlozit-zrusit">Zavřít</button><span class="chyba" id="vlozit-ch"></span></div>
      </div>
      <div id="seznam" style="display:grid;gap:.8em"></div>
      <div class="nastroje"><button class="tlac maly" id="pridat2">＋ Otázka</button></div>
    </div>`;
  $('#nazev-sady').oninput = (e) => { sada.nazev = e.target.value; oznac(); };
  $('#ulozit').onclick = ulozit;
  $('#pridat').onclick = $('#pridat2').onclick = () => { sada.otazky.push(prazdna()); oznac(); seznam(); el.querySelector('.ot:last-child textarea')?.focus(); };
  $('#text').onclick = () => $('#vkladani').classList.toggle('skryte');
  $('#vlozit-zrusit').onclick = () => $('#vkladani').classList.add('skryte');
  $('#vlozit-ok').onclick = () => {
    const { otazky, chyby } = zTextu($('#vlozit-text').value);
    if (!otazky.length) { $('#vlozit-ch').textContent = chyby[0] || 'Žádnou otázku jsem nenašel.'; return; }
    sada.otazky.push(...otazky); oznac(); seznam();
    $('#vlozit-text').value = ''; $('#vlozit-ch').textContent = chyby.length ? 'Pozor: ' + chyby.join('; ') : '';
    stav(`Přidáno ${otazky.length} otázek, nezapomeň uložit.`);
  };
  $('#stahnout').onclick = async () => {
    if (zmeneno && !confirm('Máš neuložené změny. Balíček obsahuje jen uložené otázky. Pokračovat?')) return;
    const r = await fetch(API + 'balicek', { headers: hlavicky() });
    const a = document.createElement('a'); a.href = URL.createObjectURL(await r.blob()); a.download = 'kviz-balicek.json'; a.click();
  };
  $('#nahrat').onchange = async (e) => {
    const f = e.target.files[0]; if (!f) return;
    if (!confirm('Nahraný balíček nahradí všechny současné otázky. Pokračovat?')) return;
    try {
      stav('Nahrávám…');
      const r = await api('balicek', { metoda: 'POST', telo: await f.text(), hlavicky: { ...hlavicky(), 'content-type': 'application/json' } });
      await editor(el, hlavicky);
      stav(`Nahráno ${r.pocet} otázek.` + (r.chyby?.length ? ' Přeskočeno: ' + r.chyby.join('; ') : ''));
    } catch (err) { stav(err.message, true); }
  };
  $('#smazat-vse').onclick = () => { if (confirm('Smazat všechny otázky z editoru? (Na serveru se změní až po Uložit.)')) { sada.otazky = []; oznac(); seznam(); } };
  seznam();
}

function seznam() {
  const s = $('#seznam');
  s.innerHTML = sada.otazky.map((o, i) => `
    <div class="karta ot" data-i="${i}">
      <div class="cis">${i + 1}</div>
      <div>
        <textarea data-k="text" maxlength="300" placeholder="Text otázky">${esc(o.text)}</textarea>
        <div class="moz">${[0, 1, 2, 3].map((j) => `
          <label data-i="${j}" title="Zaškrtni, když je tahle odpověď správná"><span>${TVARY[j]}</span>
            <input type="text" data-m="${j}" maxlength="120" value="${esc(o.moznosti[j] || '')}" placeholder="${j < 2 ? 'Možnost' : 'Možnost (nepovinná)'}">
            <input type="checkbox" data-s="${j}" ${o.spravne.includes(j) ? 'checked' : ''}></label>`).join('')}
        </div>
      </div>
      <div class="strana">
        ${o.obrazek ? `<img src="${esc(obrazekUrl(o.obrazek))}" alt="">` : ''}
        <div class="radek">
          <label class="tlac maly">🖼 ${o.obrazek ? 'Změnit' : 'Obrázek'}<input type="file" accept="image/*" data-obr hidden></label>
          ${o.obrazek ? '<button class="tlac maly" data-akce="bez-obr">✕</button>' : ''}
        </div>
        <div class="radek">⏱ <input type="number" min="5" max="120" data-k="cas" value="${o.cas}"> s</div>
        <div class="radek">
          <button class="tlac maly" data-akce="nahoru" title="Posunout nahoru">↑</button>
          <button class="tlac maly" data-akce="dolu" title="Posunout dolů">↓</button>
          <button class="tlac maly nebezpecne" data-akce="smazat" title="Smazat otázku">🗑</button>
        </div>
      </div>
    </div>`).join('') || '<p style="text-align:center;opacity:.8">Zatím žádné otázky.</p>';

  s.querySelectorAll('.ot').forEach((k) => {
    const o = sada.otazky[+k.dataset.i];
    k.querySelector('[data-k=text]').oninput = (e) => { o.text = e.target.value; oznac(); };
    k.querySelector('[data-k=cas]').oninput = (e) => { o.cas = +e.target.value || 20; oznac(); };
    k.querySelectorAll('[data-m]').forEach((inp) => inp.oninput = () => { o.moznosti[+inp.dataset.m] = inp.value; oznac(); });
    k.querySelectorAll('[data-s]').forEach((cb) => cb.onchange = () => {
      const j = +cb.dataset.s;
      o.spravne = cb.checked ? [...new Set([...o.spravne, j])].sort() : o.spravne.filter((x) => x !== j);
      oznac();
    });
    k.querySelector('[data-obr]').onchange = async (e) => {
      const f = e.target.files[0]; if (!f) return;
      try {
        stav('Nahrávám obrázek…');
        const r = await api('obrazek', { metoda: 'POST', telo: await zmensi(f), hlavicky: { ...hlavicky(), 'content-type': 'application/octet-stream' } });
        o.obrazek = r.obrazek; oznac(); seznam(); stav('Obrázek nahrán, nezapomeň uložit.');
      } catch (err) { stav(err.message, true); }
    };
    k.querySelectorAll('[data-akce]').forEach((b) => b.onclick = () => {
      const i = +k.dataset.i, a = b.dataset.akce, l = sada.otazky;
      if (a === 'smazat' && !confirm(`Smazat otázku ${i + 1}?`)) return;
      if (a === 'smazat') l.splice(i, 1);
      if (a === 'nahoru' && i > 0) [l[i - 1], l[i]] = [l[i], l[i - 1]];
      if (a === 'dolu' && i < l.length - 1) [l[i + 1], l[i]] = [l[i], l[i + 1]];
      if (a === 'bez-obr') o.obrazek = '';
      oznac(); seznam();
    });
  });
}

function oznac() { zmeneno = true; stav('Neuloženo'); }
function stav(t, chyba = false) { const s = $('#stav'); if (s) { s.textContent = t; s.style.color = chyba ? '#ffb3bd' : ''; } }

async function ulozit() {
  // prázdné možnosti vyhodit a čísla správných odpovědí přepočítat
  const otazky = sada.otazky.map((o) => {
    const nove = [], spravne = [];
    o.moznosti.forEach((m, j) => { if (String(m).trim()) { if (o.spravne.includes(j)) spravne.push(nove.length); nove.push(m); } });
    return { ...o, moznosti: nove, spravne };
  });
  try {
    const r = await api('otazky', { metoda: 'PUT', data: { nazev: sada.nazev, otazky }, hlavicky: hlavicky() });
    zmeneno = false; sada.ukazkova = false; el.querySelector('.varovani')?.remove();
    stav(r.chyby?.length ? `Uloženo ${r.pocet} otázek. Přeskočeno: ${r.chyby.join('; ')}` : `Uloženo ${r.pocet} otázek ✔`, !!r.chyby?.length);
  } catch (e) { stav(e.message + (e.data?.chyby?.length ? ': ' + e.data.chyby.join('; ') : ''), true); }
}

// Zmenší fotku z mobilu na rozumnou velikost (do 1600 px, JPEG), ať se rychle načte všem hráčům.
async function zmensi(f) {
  if (f.type === 'image/gif') return f;
  const bmp = await createImageBitmap(f, { imageOrientation: 'from-image' }).catch(() => null);
  if (!bmp) return f;
  const k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas'); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
  const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(bmp, 0, 0, c.width, c.height);
  return await new Promise((ok) => c.toBlob(ok, 'image/jpeg', 0.85));
}

// Jednoduchý textový formát: „1. Otázka“, pak „A) možnost“ (i víc na řádku), hvězdička = správně, „čas 30“.
export function zTextu(text) {
  const otazky = [], chyby = [];
  let o = null;
  const hotovo = () => {
    if (!o) return;
    if (o.moznosti.length < 2) chyby.push(`„${o.text.slice(0, 30)}…“ má méně než 2 možnosti`);
    else if (!o.spravne.length) chyby.push(`„${o.text.slice(0, 30)}…“ nemá hvězdičkou označenou správnou odpověď`);
    else otazky.push(o);
    o = null;
  };
  for (let radek of text.split(/\r?\n/)) {
    radek = radek.trim();
    if (!radek) continue;
    let m;
    if ((m = /^(?:čas|cas)\s*:?\s*(\d+)/i.exec(radek)) && o) { o.cas = +m[1]; continue; }
    if (/^(obrázek|obrazek|foto)\s*:/i.test(radek)) continue;
    if (/^[A-Da-d]\s*[).:]/.test(radek) && o) {
      for (const kus of radek.split(/(?=(?:^|\s)[A-Da-d]\s*[).:]\s)/)) {
        const mm = /^\s*[A-Da-d]\s*[).:]\s*(.*)$/.exec(kus); if (!mm) continue;
        let t = mm[1].trim(); const ok = /\*\s*$/.test(t) || /^\*/.test(t); t = t.replace(/^\*|\*\s*$/g, '').trim();
        if (!t || o.moznosti.length >= 4) continue;
        if (ok) o.spravne.push(o.moznosti.length);
        o.moznosti.push(t);
      }
      continue;
    }
    if ((m = /^\d+\s*[.)]\s*(.+)$/.exec(radek))) { hotovo(); o = { text: m[1], obrazek: '', moznosti: [], spravne: [], cas: 20 }; continue; }
    if (o && !o.moznosti.length) o.text += ' ' + radek;        // pokračování textu otázky
  }
  hotovo();
  return { otazky, chyby };
}
