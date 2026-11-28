// Malá násobilka – denní trénink násobení a dělení do 100 pro tablet. Bez příběhu.
// Odpovědi se píšou tužkou (rozpoznávání číslic z Dukátů a dostihů), měří se čas každé odpovědi.
// Denní cíl 5 minut buduje řadu dní 🔥, po 10 minutách trénink sám skončí. Grafy ukazují zlepšení mezi dny.
// Vše se ukládá jen v tomto zařízení (localStorage `nasobilka-v1`).
import * as T from './trenink.js';
import { h, psaciPlocha, klavesnice, klavesyPocitace } from './psani.js';
import { nactiModel, modelPripraven, nastavKlicRukopisu, ulozVzorek, smazRukopis, pocetVzorku } from '../dostihy/cislice.js';
import { zvuk, nastavZtlumeni } from '../dostihy/zvuky.js';
import { kreslicart, kalendar, tabulka, prstenec } from './grafy.js';

nastavKlicRukopisu('nasobilka-rukopis');
const KLIC = 'nasobilka-v1';
let stav = nacti();
function nacti() { try { return T.opravStav(JSON.parse(localStorage.getItem(KLIC))); } catch { return T.novyStav(); } }
function uloz() { try { localStorage.setItem(KLIC, JSON.stringify(stav)); } catch { /* plné úložiště */ } }
nastavZtlumeni(!stav.nast.zvuk);

const app = document.getElementById('app');
const fmtS = (s) => (s == null ? '–' : s.toFixed(1).replace('.', ',') + ' s');
const fmtMin = (ms) => { const s = Math.round(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const pluralDny = (n) => (n === 1 ? 'den' : n >= 2 && n <= 4 ? 'dny' : 'dní');
const datum = (k) => { const [, m, d] = k.split('-').map(Number); return `${d}. ${m}.`; };
function toast(text, dlouho = 2200) {
  const t = h('div', { class: 'toast' }, text);
  document.body.append(t);
  setTimeout(() => t.classList.add('pryc'), dlouho);
  setTimeout(() => t.remove(), dlouho + 500);
}
function konfety() {
  const c = h('div', { class: 'konfety' });
  for (let i = 0; i < 40; i++) {
    c.append(h('i', { style: `left:${Math.random() * 100}%;background:hsl(${Math.random() * 360} 80% 60%);animation-delay:${Math.random() * 0.4}s;animation-duration:${1.4 + Math.random()}s` }));
  }
  document.body.append(c);
  setTimeout(() => c.remove(), 3000);
}

// ---------- domovská obrazovka ----------
function domov() {
  stop?.();
  app.innerHTML = '';
  const dnes = T.den();
  const d = stav.dny[dnes] || { ms: 0, n: 0 };
  const { rada, dnesSplneno } = T.rada(stav);
  const cilMs = stav.nast.cilMinut * 60000;
  const zbyva = Math.max(0, cilMs - d.ms);

  const hlava = h('header', { class: 'hlava' },
    h('h1', {}, 'Malá násobilka'),
    tlacitkoNastaveni());
  const plamen = h('div', { class: 'plamen' + (dnesSplneno ? ' hori' : rada ? ' ceka' : '') },
    h('span', { class: 'plamen-ikona' }, '🔥'),
    h('b', {}, String(rada)),
    h('span', {}, `${pluralDny(rada)} v řadě`));
  const dnesKarta = h('section', { class: 'karta dnes' },
    h('div', { class: 'dnes-prstenec' }, prstenec(d.ms / cilMs, fmtMin(Math.min(d.ms, 3600000)), `z ${stav.nast.cilMinut}:00`)),
    h('div', { class: 'dnes-text' },
      plamen,
      h('p', { class: 'dnes-popis' }, dnesSplneno
        ? (d.ms >= stav.nast.maxMinut * 60000 ? 'Dnes máš hotovo. Zítra zas!' : 'Dnešní cíl splněn ✓ Můžeš přidat ještě chvilku.')
        : d.ms > 0 ? `Do dnešního cíle zbývá ${fmtMin(zbyva)} min.` : rada ? `Dnes trénuj aspoň ${stav.nast.cilMinut} minut, ať řada nezhasne.` : `Trénuj každý den ${stav.nast.cilMinut}–${stav.nast.maxMinut} minut.`),
      stav.rekord.rada > 1 ? h('p', { class: 'male' }, `Nejdelší řada: ${stav.rekord.rada} ${pluralDny(stav.rekord.rada)}`) : null,
      h('button', { class: 'tl velke hlavni', onclick: trenink }, d.n ? 'Trénovat dál ▶' : 'Trénovat ▶')));

  app.append(hlava, dnesKarta);
  app.append(kartaZlepseni());
  app.append(h('section', { class: 'karta' }, h('h2', {}, 'Posledních 5 týdnů'), kalendar(stav, dnes)));
  app.append(kartaTabulky());
}

function kartaZlepseni() {
  const p = T.prehledDnu(stav);
  const karta = h('section', { class: 'karta' }, h('h2', {}, 'Jak se zlepšuješ'));
  if (p.length < 1) { karta.append(h('p', { class: 'male' }, 'Po prvním tréninku tu uvidíš, jak rychle odpovídáš a kolik příkladů už umíš. Každý další den přibude bod.')); return karta; }
  const s = p.filter((x) => x.med != null);
  if (s.length >= 2) {
    const a = s[s.length - 2], b = s[s.length - 1];
    const rozdil = a.med - b.med;
    karta.append(h('div', { class: 'srovnani' },
      h('div', {}, h('span', {}, datum(a.den)), h('b', {}, fmtS(a.med))),
      h('div', { class: 'sipka' }, '→'),
      h('div', {}, h('span', {}, datum(b.den)), h('b', {}, fmtS(b.med))),
      h('div', { class: 'srovnani-vysledek ' + (rozdil > 0.05 ? 'lepsi' : rozdil < -0.05 ? 'horsi' : '') },
        rozdil > 0.05 ? `o ${fmtS(rozdil)} rychleji` : rozdil < -0.05 ? `o ${fmtS(-rozdil)} pomaleji` : 'stejně rychle')));
  }
  const posl = p.slice(-30);
  karta.append(h('h3', {}, 'Průměrný čas odpovědi (medián) – čím níž, tím líp'));
  karta.append(kreslicart(posl.filter((x) => x.med != null), {
    hodnota: (x) => x.med, cil: stav.nast.cilRychlost, jednotka: ' s', popis: (x) => `${datum(x.den)}: ${fmtS(x.med)} · ${Math.round(x.presnost * 100)} % správně · ${x.n} příkladů · ${Math.round(x.min)} min`,
    nula: true, datum,
  }));
  const celkem = T.aktivniFakta(stav.nast).length;
  karta.append(h('h3', {}, `Zvládnuté příklady (z ${celkem}) – rychle a bez chyby`));
  karta.append(kreslicart(posl, {
    hodnota: (x) => x.zv, max: celkem, jednotka: '', plocha: true, popis: (x) => `${datum(x.den)}: zvládnuto ${x.zv} z ${celkem}`, nula: true, datum,
  }));
  return karta;
}

let tabulkaOp = 'x';
function kartaTabulky() {
  const karta = h('section', { class: 'karta' });
  const obsah = h('div');
  const prepni = (op) => { tabulkaOp = op; obsah.replaceChildren(tabulka(stav, op)); zal.querySelectorAll('button').forEach((b) => b.classList.toggle('vybrany', b.dataset.op === op)); };
  const zal = h('div', { class: 'zalozky' },
    h('button', { class: 'tl zalozka', 'data-op': 'x', onclick: () => prepni('x') }, 'Násobení ·'),
    h('button', { class: 'tl zalozka', 'data-op': ':', onclick: () => prepni(':') }, 'Dělení :'));
  karta.append(h('div', { class: 'karta-hlava' }, h('h2', {}, 'Tabulka násobilky'), zal), obsah,
    h('div', { class: 'legenda' },
      h('span', {}, h('i', { class: 'st-zvladnuty' }), 'zvládnuto'),
      h('span', {}, h('i', { class: 'st-ucim' }), 'učím se'),
      h('span', {}, h('i', { class: 'st-slaby' }), 'chyba nebo pomalu'),
      h('span', {}, h('i', { class: 'st-novy' }), 'zatím nebylo')),
    h('p', { class: 'male' }, `Číslo v políčku je typický čas posledních odpovědí. Zvládnuto = 3× za sebou správně a rychleji než ${stav.nast.cilRychlost} s.`));
  prepni(stav.nast.nasobeni || !stav.nast.deleni ? tabulkaOp : ':');
  return karta;
}

// ---------- trénink ----------
let stop = null;
function trenink() {
  stop?.();
  zvuk.klik();
  app.innerHTML = '';
  const dnes = T.den();
  const zacatek = { ...T.denniZaznam(stav, dnes) };
  const zvladnuteNaZacatku = new Set(T.aktivniFakta(stav.nast).filter((k) => T.stavFaktu(stav.fakta[k], stav.nast.cilRychlost * 1000) === 'zvladnuty'));
  const relace = { n: 0, ok: 0, casy: [], chyby: [] };
  const vyber = T.vytvorVyber(stav);
  const cilMs = stav.nast.cilMinut * 60000, maxMs = stav.nast.maxMinut * 60000;
  let cilOznamen = T.splneno(stav, dnes);
  let konecOznamen = (stav.dny[dnes]?.ms || 0) >= maxMs;
  let klic = null, uloha = null, zobrazeno = 0, posledniTik = performance.now(), ceka = false, combo = 0;

  // horní lišta
  const lista = h('div', { class: 'lista' });
  const pruh = h('div', { class: 'pruh' }, h('div', { class: 'pruh-plneni' }), h('div', { class: 'pruh-cil', style: `left:${(cilMs / maxMs) * 100}%` }, '🔥'));
  const casText = h('div', { class: 'lista-cas' });
  const skore = h('div', { class: 'lista-skore' });
  lista.append(h('button', { class: 'tl konec', onclick: () => souhrn() }, '✕ Konec'), h('div', { class: 'lista-stred' }, pruh, casText), skore);
  const zadani = h('div', { class: 'zadani' });
  const zpetna = h('div', { class: 'zpetna' });
  const vstupObal = h('div', { class: 'vstup' });
  app.append(h('div', { class: 'trenink' }, lista, h('div', { class: 'plocha-ulohy' }, zadani, zpetna), vstupObal));

  const psani = stav.nast.vstup === 'tuzka' && modelPripraven();
  const vstup = psani ? psaciPlocha(odpoved, { cekani: stav.nast.cekani, zvukKlik: zvuk.klik }) : klavesnice(odpoved, { zvukKlik: zvuk.klik });
  vstupObal.append(vstup);
  klavesyPocitace(vstup, odpoved);

  const ukazListu = () => {
    const ms = stav.dny[dnes]?.ms || 0;
    pruh.firstChild.style.width = Math.min(100, (ms / maxMs) * 100) + '%';
    pruh.classList.toggle('splneno', ms >= cilMs);
    casText.textContent = ms < cilMs ? `${fmtMin(ms)} / ${stav.nast.cilMinut}:00` : `${fmtMin(ms)} ✓`;
    skore.innerHTML = `✓ <b>${relace.ok}</b>` + (combo >= 5 ? ` <span class="combo">⚡${combo}</span>` : '');
  };
  // aktivní čas: skutečný čas mezi kroky, jedna chvíle max 25 s (odběhnutí)
  const tikni = () => {
    const t = performance.now();
    if (!document.hidden) T.pridejCas(stav, Math.min(t - posledniTik, T.MAX_CAS), dnes);
    posledniTik = t;
    ukazListu();
  };
  const viditelnost = () => { if (!document.hidden) posledniTik = performance.now(); else { tikni(); uloz(); } };
  document.addEventListener('visibilitychange', viditelnost);
  const hodiny = setInterval(() => { if (!document.hidden && performance.now() - posledniTik < T.MAX_CAS) { tikni(); kontrolaCasu(); } }, 1000);
  stop = () => { clearInterval(hodiny); document.removeEventListener('visibilitychange', viditelnost); stop = null; };

  function kontrolaCasu() {
    const ms = stav.dny[dnes]?.ms || 0;
    if (!cilOznamen && ms >= cilMs) {
      cilOznamen = true;
      const r = T.rada(stav);
      stav.rekord.rada = Math.max(stav.rekord.rada, r.rada);
      uloz();
      zvuk.fanfara(); konfety();
      toast(`🔥 Denní cíl splněn! ${r.rada} ${pluralDny(r.rada)} v řadě`, 3200);
    }
    if (!konecOznamen && ms >= maxMs && !ceka) { konecOznamen = true; souhrn(true); }
  }

  function dalsi() {
    if (!app.contains(zadani)) return;
    klic = vyber.dalsi();
    uloha = T.rozlozFakt(klic);
    zadani.innerHTML = `<span class="priklad">${uloha.text.replace(':', '<i>:</i>').replace('·', '<i>·</i>')} =</span> <span class="otaznik">?</span>`;
    zadani.className = 'zadani nove';
    zpetna.innerHTML = '';
    vstup.odemkni();
    ceka = false;
    zobrazeno = performance.now();
    window.__nasobilka.uloha = { klic, vysledek: uloha.vysledek };
  }

  function odpoved({ cislo, cteni, konecPsani }) {
    if (ceka || !uloha) return;
    ceka = true;
    const ms = Math.max(200, (konecPsani || performance.now()) - zobrazeno);
    const ok = Number(cislo) === uloha.vysledek;
    const otaznik = zadani.querySelector('.otaznik');
    otaznik.textContent = cislo;
    relace.n++;
    if (ok) {
      combo++;
      relace.ok++; relace.casy.push(ms);
      T.zapisOdpoved(stav, klic, true, ms);
      tikni(); uloz();
      const rychle = ms <= stav.nast.cilRychlost * 1000;
      otaznik.className = 'otaznik dobre';
      zpetna.innerHTML = `<span class="cas ${rychle ? 'rychle' : ''}">${rychle ? '⚡ ' : ''}${fmtS(ms / 1000)}</span>`;
      (rychle ? zvuk.perfekt : zvuk.dobre)();
      if (combo > 0 && combo % 10 === 0) toast(`⚡ ${combo} správně za sebou!`);
      setTimeout(() => { ceka = false; kontrolaCasu(); if (app.contains(zadani)) dalsi(); }, 550);
      return;
    }
    // chyba: ukázat správný výsledek, příklad se brzy vrátí
    combo = 0;
    zvuk.spatne();
    otaznik.className = 'otaznik spatne';
    zadani.append(h('span', { class: 'spravne' }, String(uloha.vysledek)));
    let vyrizeno = false;
    const pokracuj = (zapsatOk) => {
      if (vyrizeno) return;
      vyrizeno = true;
      clearTimeout(casovac);
      if (zapsatOk) {
        relace.ok++; relace.casy.push(ms);
        T.zapisOdpoved(stav, klic, true, ms);
        String(uloha.vysledek).split('').forEach((c, i) => ulozVzorek(Number(c), cteni[i].rysy));
      } else {
        relace.chyby.push(klic);
        T.zapisOdpoved(stav, klic, false, ms);
        vyber.chyba(klic);
      }
      tikni(); uloz();
      ceka = false; kontrolaCasu();
      if (app.contains(zadani)) dalsi();
    };
    zpetna.innerHTML = '';
    zpetna.append(h('span', { class: 'chyba-text' }, `${uloha.text} = ${uloha.vysledek}`));
    let casovac = setTimeout(() => pokracuj(false), 2600);
    if (cteni && T.moznaSpatneCteni(cteni, uloha.vysledek)) {
      zpetna.append(h('button', { class: 'tl male-tl', onclick: () => { zvuk.klik(); pokracuj(true); } }, `Psal(a) jsem ${uloha.vysledek}, špatně se to přečetlo`));
      clearTimeout(casovac); casovac = setTimeout(() => pokracuj(false), 4000);
    }
    zpetna.append(h('button', { class: 'tl male-tl', onclick: () => pokracuj(false) }, 'Dál ▶'));
  }

  function souhrn(casVyprsel = false) {
    tikni();
    stop?.();
    T.ulozSnapshot(stav, dnes);
    const r = T.rada(stav);
    stav.rekord.rada = Math.max(stav.rekord.rada, r.rada);
    uloz();
    if (!relace.n) { domov(); return; }
    const nove = T.aktivniFakta(stav.nast).filter((k) => !zvladnuteNaZacatku.has(k) && T.stavFaktu(stav.fakta[k], stav.nast.cilRychlost * 1000) === 'zvladnuty');
    const med = T.median(relace.casy);
    const por = T.porovnani(stav, dnes);
    const dnesMs = stav.dny[dnes].ms;
    app.innerHTML = '';
    const k = h('section', { class: 'karta souhrn' });
    k.append(h('h2', {}, casVyprsel ? `${stav.nast.maxMinut} minut! Pro dnešek super práce.` : 'Konec tréninku'));
    k.append(h('div', { class: 'cisla' },
      h('div', {}, h('b', {}, String(relace.n)), h('span', {}, 'příkladů')),
      h('div', {}, h('b', {}, Math.round((relace.ok / relace.n) * 100) + ' %'), h('span', {}, 'správně')),
      h('div', {}, h('b', {}, fmtS(med == null ? null : med / 1000)), h('span', {}, 'typický čas')),
      h('div', {}, h('b', {}, fmtMin(dnesMs - zacatek.ms)), h('span', {}, 'doba tréninku'))));
    if (por?.pred && por.dnes.med != null) {
      const rozdil = por.pred.med - por.dnes.med;
      k.append(h('p', { class: 'srovnani-veta ' + (rozdil > 0.05 ? 'lepsi' : '') },
        rozdil > 0.05 ? `🚀 Dnes odpovídáš o ${fmtS(rozdil)} rychleji než ${datum(por.pred.den)} (${fmtS(por.pred.med)} → ${fmtS(por.dnes.med)}).`
          : rozdil < -0.05 ? `Dnes ${fmtS(por.dnes.med)}, minule ${fmtS(por.pred.med)}. Nevadí, zítra to půjde zase rychleji.`
            : `Stejně rychle jako minule (${fmtS(por.dnes.med)}).`));
    }
    if (nove.length) {
      k.append(h('h3', {}, `Nově zvládnuto: ${nove.length}`), h('div', { class: 'cipy' }, nove.slice(0, 24).map((x) => h('span', { class: 'cip dobre' }, T.rozlozFakt(x).text))));
    }
    const chyby = [...new Set(relace.chyby)];
    if (chyby.length) {
      k.append(h('h3', {}, 'Na tyhle si dej pozor'), h('div', { class: 'cipy' }, chyby.slice(0, 12).map((x) => { const f = T.rozlozFakt(x); return h('span', { class: 'cip' }, `${f.text} = ${f.vysledek}`); })));
    }
    k.append(h('div', { class: 'plamen velky' + (r.dnesSplneno ? ' hori' : '') }, h('span', { class: 'plamen-ikona' }, '🔥'), h('b', {}, String(r.rada)), h('span', {}, `${pluralDny(r.rada)} v řadě`)));
    if (!r.dnesSplneno) k.append(h('p', { class: 'male' }, `Do dnešního cíle chybí ${fmtMin(cilMs - dnesMs)} min.`));
    const tl = h('div', { class: 'tlacitka' }, h('button', { class: 'tl velke hlavni', onclick: domov }, 'Hotovo'));
    if (dnesMs < maxMs || !casVyprsel) tl.prepend(h('button', { class: 'tl velke', onclick: trenink }, 'Ještě chvilku'));
    k.append(tl);
    app.append(k);
    if (r.dnesSplneno && !zacatek.ms) konfety();
  }

  window.__nasobilka.souhrn = souhrn;
  ukazListu();
  dalsi();
}

// ---------- nastavení (pro rodiče: podržet 2 s) ----------
function tlacitkoNastaveni() {
  const b = h('button', { class: 'tl kulate', 'aria-label': 'Nastavení' }, '⚙️');
  let t = 0;
  const pust = () => { clearTimeout(t); b.classList.remove('drzim'); };
  b.addEventListener('pointerdown', () => { b.classList.add('drzim'); t = setTimeout(() => { pust(); nastaveni(); }, 2000); });
  b.addEventListener('pointerup', () => { if (b.classList.contains('drzim')) toast('Nastavení pro rodiče: podrž ⚙️ 2 sekundy'); pust(); });
  b.addEventListener('pointerleave', pust);
  b.addEventListener('pointercancel', pust);
  return b;
}
function nastaveni() {
  const n = stav.nast;
  const panel = h('div', { class: 'panel-obal' });
  const p = h('div', { class: 'panel' });
  const zavri = () => { uloz(); nastavZtlumeni(!n.zvuk); panel.remove(); domov(); };
  const volba = (nazev, moznosti, hodnota, nastav) => {
    const r = h('div', { class: 'volba-moznosti' });
    for (const [v, text] of moznosti) {
      const b = h('button', { class: 'tl zalozka' + (v === hodnota() ? ' vybrany' : ''), onclick: () => { nastav(v); r.querySelectorAll('button').forEach((x, i) => x.classList.toggle('vybrany', moznosti[i][0] === hodnota())); } }, text);
      r.append(b);
    }
    return h('div', { class: 'volba' }, h('div', { class: 'volba-nazev' }, nazev), r);
  };
  const rady = h('div', { class: 'volba-moznosti' });
  for (let i = 1; i <= 10; i++) {
    const b = h('button', { class: 'tl zalozka' + (n.rady.includes(i) ? ' vybrany' : '') }, String(i));
    b.onclick = () => {
      if (n.rady.includes(i)) { if (n.rady.length > 1) n.rady = n.rady.filter((x) => x !== i); } else n.rady = [...n.rady, i].sort((a, c) => a - c);
      b.classList.toggle('vybrany', n.rady.includes(i));
    };
    rady.append(b);
  }
  const smazVse = h('button', { class: 'tl nebezpecne' }, 'Smazat všechny výsledky');
  smazVse.onclick = () => {
    if (!smazVse.dataset.potvrd) { smazVse.dataset.potvrd = '1'; smazVse.textContent = 'Opravdu smazat? Klepni znovu'; return; }
    const nast = stav.nast; stav = T.novyStav(); stav.nast = nast; uloz(); zavri();
  };
  const rukopis = h('button', { class: 'tl' }, `Zapomenout rukopis (${pocetVzorku()} vzorků)`);
  rukopis.onclick = () => { smazRukopis(); rukopis.textContent = 'Rukopis zapomenut'; };
  p.append(h('button', { class: 'zavrit', onclick: zavri }, '✕'), h('h2', { class: 'nadpis' }, 'Nastavení'),
    h('div', { class: 'volba' }, h('div', { class: 'volba-nazev' }, 'Které řady'), rady),
    volba('Co trénovat', [['obe', 'Násobení i dělení'], ['x', 'Jen násobení'], [':', 'Jen dělení']],
      () => (n.nasobeni && n.deleni ? 'obe' : n.nasobeni ? 'x' : ':'), (v) => { n.nasobeni = v !== ':'; n.deleni = v !== 'x'; }),
    volba('Denní cíl (počítá se do řady)', [[3, '3 min'], [5, '5 min'], [7, '7 min'], [10, '10 min']], () => n.cilMinut, (v) => { n.cilMinut = v; n.maxMinut = Math.max(n.maxMinut, v); }),
    volba('Trénink skončí po', [[10, '10 min'], [15, '15 min'], [20, '20 min']], () => n.maxMinut, (v) => { n.maxMinut = Math.max(v, n.cilMinut); }),
    volba('Rychlá odpověď je do', [[3, '3 s'], [4, '4 s'], [5, '5 s'], [6, '6 s']], () => n.cilRychlost, (v) => { n.cilRychlost = v; }),
    volba('Odpovědi', [['tuzka', '✏️ Tužkou'], ['klavesnice', '🔢 Klávesnicí']], () => n.vstup, (v) => { n.vstup = v; }),
    volba('Přečíst po zvednutí tužky', [[600, '0,6 s'], [1000, '1 s'], [1500, '1,5 s']], () => n.cekani, (v) => { n.cekani = v; }),
    volba('Zvuky', [[true, 'Zapnuté'], [false, 'Vypnuté']], () => n.zvuk, (v) => { n.zvuk = v; }),
    h('div', { class: 'tlacitka' }, rukopis, smazVse),
    h('p', { class: 'male' }, 'Výsledky se ukládají jen v tomto tabletu.'));
  panel.append(p);
  panel.addEventListener('click', (e) => { if (e.target === panel) zavri(); });
  document.body.append(panel);
}

// ---------- start ----------
window.__nasobilka = { get stav() { return stav; }, uloz, domov, trenink };
nactiModel().catch(() => { /* bez modelu jen klávesnice */ }).finally(() => {
  document.getElementById('nacitani').hidden = true;
  domov();
});
