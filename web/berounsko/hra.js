// Režie kapitoly: propojuje čistý herní stav (pribeh.js) s lokacemi, panely, zvukem a vstupy.
// Stav se mění jen akcemi reduceru; po každém milníku se uloží jedním zápisem.
import * as THREE from '/three.module.min.js';
import { proved, pocetHodin } from './pribeh.js';
import { uloz } from './uloziste.js';
import { hhmm, nahled, usek as usekJizdy, spojeProUsek, nabidkaAktivace, typJizdenky, VYSVETLENI } from './jizdne.js';
import * as S from './sklo.js';
import { odlesky, cile, vyreseno, START_OTOCENI, HODIN_CELKEM } from './hadanka.js';
import { novaSimulace, vstup as simVstup, posun as simPosun } from './simulace.js';
import { uvolni, canvasTex } from './pomoc.js';
import { vytvorBeroun, BRANA, NADRAZI } from './beroun.js';
import { vytvorVlak, planJizdy } from './vlak.js';
import { vytvorNizbor } from './nizbor.js';
import { vytvorHut, STOJAN } from './hut.js';

const LOKACE_FAZE = {
  brana: 'beroun', k_nadrazi: 'beroun', nadrazi_tam: 'beroun', beroun_zpet: 'beroun', finale: 'beroun', hotovo: 'beroun',
  jizda_tam: 'vlak', jizda_zpet: 'vlak', nizbor: 'nizbor', nadrazi_zpet: 'nizbor', sklarna: 'hut',
};
const MLHA = {
  beroun: ['#c9d2da', 25, 230], vlak: ['#cdd7df', 70, 520], nizbor: ['#cdd6dc', 35, 260], hut: ['#120d0a', 9, 40],
};
const STREP_CIL = 62;         // natočení střepu, kdy odraz míří ke slunci
const BRUS_START = 35;       // výrobek začíná mimo rysky (35° od první)

export class Hra {
  constructor({ rad, stav, varovani, uloziste, scena, kamera, hrac, renderer, panely, zvuk, ui }) {
    Object.assign(this, { rad, stav, uloziste, scena, kamera, hrac, renderer, panely, zvuk, ui });
    this.lokace = null;
    this.sim = novaSimulace();
    this.foukani = null;
    this.nabrano = false;
    this.zar = 0;
    this.strepUhel = 0;
    this.otaceni = { smer: 0 };    // držené otáčení (střep, výrobek, ciferník)
    this.brusUhel = BRUS_START;
    this.otoceni = START_OTOCENI;
    this.vybranySpoj = null;
    this.vybranaJizdenka = { jizdenka: 'kratka', aktivace: null };
    this.jizda = null;
    this.titulkyFronta = [];
    this.titulkyZap = true;
    this.nastaveni = { klidna: false, horizont: false };
    this.cas = 0;
    this.dalsiCile = [];
    this.vstup = null;
    // značka cíle (co dělat dál)
    this.znackaCile = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.3, 12), new THREE.MeshBasicMaterial({ color: '#ffd257', transparent: true, opacity: 0.85, toneMapped: false }));
    this.znackaCile.rotation.x = Math.PI; this.znackaCile.userData.nepevne = true;
    scena.add(this.znackaCile);
    // střep v ruce (PC/tablet: v rohu pohledu, VR: v levé ruce)
    this.strepVRuce = this.vyrobStrepVRuce();
    // světelná skvrna odrazu na dlažbě
    this.skvrna = new THREE.Mesh(new THREE.CircleGeometry(0.35, 24), new THREE.MeshBasicMaterial({ color: '#fff3c4', transparent: true, opacity: 0.8, depthWrite: false, toneMapped: false }));
    this.skvrna.rotation.x = -Math.PI / 2; this.skvrna.visible = false; this.skvrna.userData.nepevne = true;
    scena.add(this.skvrna);
    this.xrHud = this.vyrobXRHud();
    if (varovani === 'poskozeno') this.hlaska('Uložená hra byla poškozená, začínáš znovu. Rozsvícené hodiny zůstaly.');
    if (varovani === 'uloziste') this.hlaska('Prohlížeč neumožňuje ukládat. Hra jede, ale po zavření se postup ztratí.');
  }

  get v() { return this.stav.vyprava; }

  // ---------- stav ----------
  akce(a) {
    const r = proved(this.rad, this.stav, a);
    if (r.stav !== this.stav) this.stav = r.stav;
    if (r.ulozit && !r.chyba) {
      if (!uloz(this.uloziste, this.stav) && !this.varovaniUlozeni) {
        this.varovaniUlozeni = true;
        this.hlaska('Postup se nepodařilo uložit (úložiště je plné nebo vypnuté). Hra pokračuje.');
      }
    }
    this.obnovHUD();
    return r;
  }

  gesto() { this.zvuk.start(); }

  // ---------- lokace ----------
  start() {
    this.prepniLokaci(LOKACE_FAZE[this.v.faze], true);
    if (this.v.faze === 'brana' && !this.v.strep) {
      this.titulek('Ráno před Plzeňskou bránou v Berouně. Na dlažbě se něco leskne.', null, 5);
    } else this.titulek('Pokračuješ tam, kde jsi skončil.', null, 3);
  }

  prepniLokaci(id, spawn = true) {
    if (this.lokace) {
      this.scena.remove(this.lokace.skupina);
      uvolni(this.lokace.skupina);
      if (this.lokace.objekty?.sklo?.dispose) this.lokace.objekty.sklo.dispose();
      this.lokace = null;
    }
    this.panely.skryj();
    const tvorba = { beroun: vytvorBeroun, vlak: vytvorVlak, nizbor: vytvorNizbor, hut: vytvorHut }[id];
    const lok = tvorba(this, { zpet: this.v.faze === 'jizda_zpet' });
    this.lokace = lok;
    this.scena.add(lok.skupina);
    const [c, near, far] = MLHA[id];
    this.scena.fog = new THREE.Fog(c, near, far);
    this.scena.background = new THREE.Color(c);
    this.zvuk.nastavAmbient({ beroun: 'mesto', vlak: 'vlak', nizbor: 'nizbor', hut: 'hut' }[id], lok.objekty);
    if (spawn) this.vstup?.postav(lok.spawn[this.v.faze] || Object.values(lok.spawn)[0]);
    this.pripravFazi();
    this.obnovHUD();
  }

  /** Přechod se zatmavením: uprostřed provede fn (změna lokace). */
  prechod(text, fn, trvani = 1100) {
    const el = this.ui.prechod;
    el.textContent = text || '';
    el.classList.add('zobrazit');
    this.xrZatmeni = 1;
    setTimeout(() => {
      fn?.();
      setTimeout(() => { el.classList.remove('zobrazit'); this.xrZatmeni = 0; }, trvani / 2);
    }, trvani / 2);
  }

  /** Po změně fáze: připraví viditelnost objektů v lokaci. */
  pripravFazi() {
    const lok = this.lokace, v = this.v, o = lok.objekty;
    this.ui.mapa.hidden = !lok.mapa;
    if (lok.id === 'beroun') {
      o.strep.visible = !v.strep;
      const smerVidet = v.smer && (v.faze === 'brana' || v.faze === 'k_nadrazi');
      o.sipka.userData.cil = smerVidet ? 0.9 : 0;
      if (!smerVidet) o.sipka.material.opacity = 0;
      o.stopa.visible = v.faze === 'k_nadrazi';
      o.finale.visible = v.faze === 'finale' || v.faze === 'hotovo';
      if (o.finale.visible) this.pripravFinale();
      o.vlak.skupina.visible = ['k_nadrazi', 'nadrazi_tam', 'brana'].includes(v.faze);
    }
    if (lok.id === 'vlak') this.pripravJizdu();
    if (lok.id === 'nizbor') {
      o.stopa.visible = v.faze === 'nizbor';
      o.vlak.skupina.visible = v.faze === 'nadrazi_zpet';
    }
    if (lok.id === 'hut') this.pripravDilnu();
    this.strepVRuce.visible = v.strep && v.faze === 'brana' && !v.smer;
  }

  // ---------- klikání ----------
  muzeDrzet(id) { return id === 'pistala' && this.foukani && this.nabrano && !this.v.dilna.davky; }

  klik(inter, obj) {
    this.zvuk.klik();
    const id = inter.id, v = this.v;
    switch (id) {
      case 'strep': return this.seberStrep();
      case 'tabule': return v.faze === 'nadrazi_zpet' ? this.panelSpojeZpet() : this.panelTabule();
      case 'dvere': return this.dvereVlaku();
      case 'dvere-ven': return this.lokace.id === 'vlak' ? this.vystoupit() : this.odnestVyrobek();
      case 'strep-vlak': return this.vzpominka();
      case 'vrata-sklarna':
        if (v.faze === 'nizbor') { const r = this.akce({ typ: 'dojdiDoSklarny' }); if (!r.chyba) this.prechod('Lánská ulice · sklárna', () => this.prepniLokaci('hut')); }
        else this.napoveda('Výrobek máš. Vlak do Berouna jede z nástupiště.');
        return;
      case 'forma-kulata': case 'forma-kapka': return this.zvolFormu(id.slice(6));
      case 'pec': return this.pec();
      case 'pistala': return this.panelFoukani();
      case 'kotouc': return this.brousit();
      case 'vyrobek': return this.panelBrus();
      case 'ema': return this.emaRadi();
      case 'info': return this.panely.ukaz({ titul: 'Forma × broušení', text: ['Tvarování ve formě: žhavé sklo se nafoukne do dřevěné formy, ta určí obrys. Dřevo se namáčí, takže se nevznítí, sklo jen zasyčí.', 'Broušení: až sklo vychladne, brusič přitlačí kus na otáčející se kotouč a vybrousí plošky. Rovné plošky lámou a odrážejí světlo.', 'Ve hře je to zjednodušené: tvar hlídáš očima, plošky podle zlatých rysek.'], tlacitka: [{ id: 'zavrit', text: 'Rozumím', styl: 'hlavni' }] }, { naKlik: () => this.panely.skryj() });
      case 'cifernik': return v.faze === 'hotovo' ? this.panelHotovo() : this.panelFinale();
      default: return undefined;
    }
  }

  drz(id, zapnuto) {
    if (id === 'pistala' || id === 'foukat') {
      if (!this.foukani) return;
      simVstup(this.sim, this.sim.cas, { druh: zapnuto ? 'drz' : 'pust' });
      // pro měření: jak dlouho trvalo držení v čase simulace (při trhaných snímcích se krok omezí na 0,25 s)
      if (zapnuto) this._drzOd = this.sim.cas; else if (this._drzOd != null) { this.posledniDrzeni = this.sim.cas - this._drzOd; this._drzOd = null; }
      this.zvuk.foukej(zapnuto ? 1 : 0);
      return;
    }
    if (id === 'otoc-') this.otaceni.smer = zapnuto ? -1 : 0;
    if (id === 'otoc+') this.otaceni.smer = zapnuto ? 1 : 0;
  }

  ztrataVstupu() {
    if (this.foukani?.drzi || this.sim.fronta.length) simVstup(this.sim, this.sim.cas, { druh: 'pust' });
    this.otaceni.smer = 0;
    this.zvuk.foukej(0);
  }

  klavesa(kod, dolu) {
    const v = this.v;
    if (kod === 'Space') { if (this.muzeDrzet('pistala') || (!dolu && this.foukani)) this.drz('pistala', dolu); return true; }
    if (!dolu) { if (kod === 'KeyQ' || kod === 'KeyE') { this.otaceni.smer = 0; } return false; }
    if (kod === 'KeyF') { if (this.foukani && this.nabrano && !v.dilna.davky) { simVstup(this.sim, this.sim.cas, { druh: 'kratka' }); this.zvuk.foukej(0.8); setTimeout(() => this.zvuk.foukej(0), 180); } return true; }
    if (kod === 'KeyQ' || kod === 'KeyE') {
      const s = kod === 'KeyQ' ? -1 : 1;
      if (this.foukani && !v.dilna.davky) simVstup(this.sim, this.sim.cas, { druh: 'otoc', smer: s });
      else this.otocKrokem(s * 5);
      return true;
    }
    if (kod === 'KeyZ' || kod === 'KeyC') { this.otocKrokem(kod === 'KeyZ' ? -120 : 120); return true; }
    if (kod === 'Enter') { if (v.dilna.brus && !S.hotovyBrus(v.dilna.brus)) this.brousit(); return true; }
    if (kod === 'Escape') { if (this.panely.otevreny && this.panely.model.zavrit !== false) this.panely.skryj(); return true; }
    if (kod === 'KeyM') { this.prepniZvuk(); return true; }
    return false;
  }

  /** Otočení o krok podle toho, co se zrovna otáčí (střep, výrobek u kotouče, ciferník). */
  otocKrokem(stupne) {
    const v = this.v;
    if (v.faze === 'brana' && v.strep && !v.smer) { this.strepUhel = S.normalizuj(this.strepUhel + stupne); this.kontrolaStrepu(); this.obnovPanel(); }
    else if (v.faze === 'sklarna' && v.dilna.brus && !S.hotovyBrus(v.dilna.brus)) { this.brusUhel = S.normalizuj(Math.round((this.brusUhel + stupne) * 1000) / 1000); this.obnovPanel(); }
    else if (v.faze === 'finale') { this.otoceni = Math.round((this.otoceni + stupne) * 1000) / 1000; this.kontrolaHadanky(); this.obnovPanel(); }
  }

  obnovPanel() { if (this.panely.otevreny && this.panely.model.obnov) this.panely.obnov(this.panely.model.obnov()); }

  // ---------- Beroun: střep ----------
  seberStrep() {
    const r = this.akce({ typ: 'seberStrep' });
    if (r.chyba) return;
    this.lokace.objekty.strep.visible = false;
    this.strepVRuce.visible = true;
    this.zvuk.cink('kulata-c6');
    this.titulek('V odrazu střepu se mihne vlak… a žhavá pec.', null, 3.5);
    this.titulek('Tohle sklo poznávám. Dovezeš mi ho do Nižboru?', 'Ema', 5);
    this.titulek('Natoč střep ke světlu: odraz ti ukáže cestu.', null, 4);
    this.panelStrep();
  }

  panelStrep() {
    const model = () => ({
      titul: 'Střep v ruce', styl: 'maly',
      text: ['Natoč střep tak, aby chytil ranní slunce. Světlo na dlažbě ukáže směr.', `Natočení: ${Math.round(this.strepUhel)}°`],
      tlacitka: [{ id: 'k-', text: '⟲ 15°' }, { id: 'otoc-', text: '⟲ drž', drz: true }, { id: 'otoc+', text: '⟳ drž', drz: true }, { id: 'k+', text: '⟳ 15°' }],
      obnov: () => model(),
    });
    this.panely.ukaz(model(), {
      naKlik: (id) => { if (id === 'k-') this.otocKrokem(-15); else if (id === 'k+') this.otocKrokem(15); else if (id === 'zavrit') this.panely.skryj(); },
      naDrz: (id, on) => this.drz(id, on),
    });
    this.umistitPanel();
  }

  kontrolaStrepu() {
    if (this.v.smer) return;
    if (Math.abs(S.odchylka(this.strepUhel, STREP_CIL)) <= 12) {
      const r = this.akce({ typ: 'natocStrep' });
      if (r.chyba) return;
      this.otaceni.smer = 0;
      this.panely.skryj();
      this.strepVRuce.visible = false;
      this.skvrna.visible = false;
      this.lokace.objekty.sipka.userData.cil = 0.9;
      this.zvuk.cink('kapka-e6');
      this.titulek('Odraz se rozběhl po dlažbě a ukazuje skrz bránu. Projdi obloukem a pak sleduj šipky k nádraží.', null, 5);
    }
  }

  // ---------- Beroun: tabule a jízdenka ----------
  kresliTrasy(zvyraznit) {
    return {
      sirka: 900, vyska: 300,
      kresli: (ctx, w, h) => {
        ctx.fillStyle = '#f4efe2'; ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#7fa6c2'; ctx.lineWidth = 18; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(40, 200); ctx.bezierCurveTo(250, 120, 350, 260, 450, 170); ctx.bezierCurveTo(600, 90, 700, 240, 870, 150); ctx.stroke();
        const bod = (x, y, t, c = '#222') => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, 9, 0, 7); ctx.fill(); ctx.font = 'bold 22px system-ui'; ctx.fillText(t, x - 30, y - 18); };
        const linka = (body, barva, sila) => { ctx.strokeStyle = barva; ctx.lineWidth = sila; ctx.beginPath(); body.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); };
        linka([[450, 150], [330, 175], [220, 140], [110, 170]], '#2a8a4a', zvyraznit === 'S75' ? 10 : 6);
        linka([[450, 150], [580, 120], [700, 200], [860, 130]], '#c2482a', zvyraznit === 'S7' ? 10 : 6);
        bod(450, 150, 'Beroun');
        bod(330, 175, 'Závodí', '#2a8a4a'); bod(220, 140, 'Hýskov', '#2a8a4a'); bod(110, 170, 'NIŽBOR', '#2a8a4a');
        bod(580, 120, 'Srbsko', '#c2482a'); bod(700, 200, 'Karlštejn', '#c2482a'); bod(860, 130, 'Praha', '#c2482a');
        ctx.fillStyle = '#2a8a4a'; ctx.font = 'bold 26px system-ui'; ctx.fillText('S75 ← proti proudu, na západ', 20, 270);
        ctx.fillStyle = '#c2482a'; ctx.fillText('S7 → po proudu, na Prahu', 560, 270);
        ctx.fillStyle = '#555'; ctx.font = 'italic 18px system-ui'; ctx.fillText('schéma, ne mapa', 20, 28);
      },
    };
  }

  panelTabule(vysledek) {
    const v = this.v;
    if (v.faze !== 'nadrazi_tam') {
      if (v.faze === 'k_nadrazi') this.napoveda('Nejdřív dojdi na nástupiště.');
      else this.napoveda('Odjezdy: výukový jízdní řád, čtvrtek 17. 12. 2026.');
      return;
    }
    const s75 = usekJizdy(this.rad, '7709', 'beroun', 'nizbor');
    const s7 = this.rad.spoje.find((s) => s.linka === 'S7');
    const jm = (id) => this.rad.stanice[id].nazev;
    const text = [
      'Výukový jízdní řád · čtvrtek 17. 12. 2026. Kam jede který vlak? Porovnej zastávky.',
      `S75 (trať 174) Os 7709 ${hhmm(s75.odjezd)} → ${s75.zastavky.map((z) => jm(z.stanice) + ' ' + hhmm(z.prijezd)).join(' · ')}`,
      `S7 (trať 171) ${hhmm(s7.zastaveni[0].cas)} → ${s7.zastaveni.map((z) => jm(z.stanice)).join(' · ')} (jen pro srovnání)`,
    ];
    if (vysledek === 'S7') text.push('✗ S7 jede po proudu Berounky na Prahu. Nižbor na ní není. Podívej se na schéma: Nižbor leží na druhou stranu.');
    if (vysledek === 'S75') text.push('✓ S75 jede proti proudu přes Hýskov do Nižboru. Teď si u dveří vlaku vyber jízdenku.');
    this.panely.ukaz({
      titul: 'Odjezdy z Berouna', text, obrazek: this.kresliTrasy(vysledek),
      tlacitka: vysledek === 'S75'
        ? [{ id: 'zavrit', text: 'K vlaku', styl: 'hlavni' }]
        : [{ id: 'S75', text: 'S75 · Rakovník', styl: 'vedlejsi' }, { id: 'S7', text: 'S7 · Praha', styl: 'vedlejsi' }],
    }, {
      naKlik: (id) => {
        if (id === 'zavrit') { this.panely.skryj(); return; }
        const r = this.akce({ typ: 'zvolLinku', linka: id });
        if (r.chyba === 'spatna-linka') this.zvuk.chyba();
        this.panelTabule(id);
      },
    });
    this.umistitPanel();
  }

  dvereVlaku() {
    const v = this.v;
    if (v.faze === 'nadrazi_tam') {
      if (v.linka !== 'S75') { this.napoveda('Nejdřív na tabuli zjisti, který vlak jede do Nižboru.'); return; }
      this.panelJizdenka('7709');
    } else if (v.faze === 'nadrazi_zpet') {
      if (!this.vybranySpoj) { this.napoveda('Nejdřív na tabuli vyber spoj do Berouna.'); this.panelSpojeZpet(); return; }
      this.panelJizdenka(this.vybranySpoj);
    } else this.napoveda('Tenhle vlak teď nepotřebuješ.');
  }

  panelSpojeZpet(zprava) {
    const v = this.v;
    const spoje = spojeProUsek(this.rad, 'zpet', v.cas);
    const text = [`Teď je ${hhmm(v.cas)}. Vlaky S75 do Berouna (výukový jízdní řád):`];
    for (const s of spoje) text.push(`Os ${s.spoj}: Nižbor ${hhmm(s.odjezd)} → Beroun ${hhmm(s.prijezd)}${s.nahradni ? ' (další spoj)' : ''}${s.odjel ? ' · UŽ ODJEL' : ''}`);
    if (zprava) text.push(zprava);
    this.panely.ukaz({
      titul: 'Odjezdy z Nižboru', text,
      tlacitka: spoje.map((s) => ({ id: s.spoj, text: `${hhmm(s.odjezd)} · Os ${s.spoj}`, vybrano: this.vybranySpoj === s.spoj })),
    }, {
      naKlik: (id) => {
        if (id === 'zavrit') { this.panely.skryj(); return; }
        const s = spoje.find((x) => x.spoj === id);
        if (s.odjel) { this.zvuk.chyba(); this.panelSpojeZpet(`Os ${id} odjel v ${hhmm(s.odjezd)}. Najdi další spoj.`); return; }
        this.vybranySpoj = id;
        this.vybranaJizdenka = { jizdenka: 'kratka', aktivace: null };
        this.panelJizdenka(id);
      },
    });
    this.umistitPanel();
  }

  /** Jízdenka: vratný náhled na společné ose (ochranná minuta, platnost, cesta). Teprve potvrzení platí a posouvá čas. */
  panelJizdenka(spoj, zprava, nabidniNavrat) {
    const v = this.v, rad = this.rad;
    const klic = v.faze === 'nadrazi_tam' ? 'tam' : 'zpet';
    const u = rad.useky[klic];
    const jizda = usekJizdy(rad, spoj, u.od, u.do);
    const nabidka = nabidkaAktivace(rad, spoj);
    const vyber = this.vybranaJizdenka;
    if (vyber.aktivace == null || !nabidka.includes(vyber.aktivace)) vyber.aktivace = nabidka[0];
    const n = nahled(rad, { spoj, od: u.od, do: u.do, typ: vyber.jizdenka, aktivace: vyber.aktivace, ted: v.cas });
    const typ = typJizdenky(rad, vyber.jizdenka);
    const verdikt = n.ok ? `✓ Platí ${hhmm(n.platnost.od)}–${hhmm(n.platnost.do)} a pokryje celou cestu ${hhmm(jizda.odjezd)}–${hhmm(jizda.prijezd)}.` : '✗ ' + n.duvody.map((d) => VYSVETLENI[d]).join(' ');
    const text = [
      `Os ${spoj}: ${rad.stanice[u.od].nazev} ${hhmm(jizda.odjezd)} → ${rad.stanice[u.do].nazev} ${hhmm(jizda.prijezd)} · celá cesta v pásmu ${jizda.pasma.join(', ')}.`,
      `Máš ${v.penize} Kč. Je ${hhmm(v.cas)}. Zvýhodněná elektronická jízdenka začne platit minutu po aktivaci. Náhled nic nestojí.`,
      verdikt,
    ];
    if (zprava) text.push(zprava);
    const casy = [...nabidka, n.platnost.do, jizda.prijezd, jizda.odjezd];
    const tMin = Math.min(...casy) - 2, tMax = Math.max(...casy, nabidka[0] + 32) + 2;
    const obrazek = {
      sirka: 900, vyska: 230,
      kresli: (ctx, w) => {
        const x = (t) => 40 + ((t - tMin) / (tMax - tMin)) * (w - 80);
        ctx.fillStyle = '#f7f4ec'; ctx.fillRect(0, 0, w, 230);
        ctx.strokeStyle = '#333'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(40, 190); ctx.lineTo(w - 40, 190); ctx.stroke();
        ctx.fillStyle = '#333'; ctx.font = '18px system-ui'; ctx.textAlign = 'center';
        for (let t = Math.ceil(tMin / 5) * 5; t <= tMax; t += 5) { ctx.fillRect(x(t) - 1, 184, 2, 12); ctx.fillText(hhmm(t), x(t), 215); }
        // cesta vlakem
        ctx.fillStyle = '#2f6fde'; ctx.fillRect(x(jizda.odjezd), 40, x(jizda.prijezd) - x(jizda.odjezd), 34);
        ctx.fillStyle = '#fff'; ctx.font = 'bold 18px system-ui'; ctx.fillText('jízda ' + hhmm(jizda.odjezd) + '–' + hhmm(jizda.prijezd), (x(jizda.odjezd) + x(jizda.prijezd)) / 2, 63);
        // ochranná minuta + platnost
        ctx.fillStyle = '#9a9a9a'; ctx.fillRect(x(n.platnost.aktivace), 100, x(n.platnost.od) - x(n.platnost.aktivace), 40);
        ctx.fillStyle = n.ok ? '#2a8a4a' : '#c2482a'; ctx.fillRect(x(n.platnost.od), 100, x(n.platnost.do) - x(n.platnost.od), 40);
        ctx.fillStyle = '#fff'; ctx.fillText(`${typ.minut} min`, (x(n.platnost.od) + x(n.platnost.do)) / 2, 126);
        ctx.fillStyle = '#333'; ctx.textAlign = 'left'; ctx.font = '16px system-ui';
        ctx.fillText('aktivace ' + hhmm(n.platnost.aktivace) + ' · šedá = ochranná minuta', 40, 165);
        for (const t of [jizda.odjezd, jizda.prijezd]) { ctx.strokeStyle = '#2f6fde'; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.moveTo(x(t), 30); ctx.lineTo(x(t), 190); ctx.stroke(); ctx.setLineDash([]); }
        ctx.textAlign = 'left';
      },
    };
    const tl = [
      ...rad.jizdenky.map((j) => ({ id: 'typ:' + j.id, text: `${j.pasem} pásma · ${j.minut} min · ${j.cena} Kč`, vybrano: vyber.jizdenka === j.id })),
      ...nabidka.map((t) => ({ id: 'akt:' + t, text: 'aktivace ' + hhmm(t), vybrano: vyber.aktivace === t })),
    ];
    if (spoj === '7710' && v.cas < nabidka[0]) tl.push({ id: 'cekej', text: `⏩ Počkat do ${hhmm(nabidka[0])}`, sirka: 'cela' });
    tl.push({ id: 'koupit', text: `Koupit za ${typ.cena} Kč a nastoupit`, styl: 'hlavni', sirka: 'cela' });
    if (nabidniNavrat) tl.push({ id: 'navrat', text: '↩ Vrátit se před druhý pokus', sirka: 'cela' });
    this.panely.ukaz({ titul: 'Jízdenka · ' + (klic === 'tam' ? 'cesta do Nižboru' : 'cesta do Berouna'), text, obrazek, tlacitka: tl }, {
      naKlik: (id) => {
        if (id === 'zavrit') { this.panely.skryj(); return; }
        if (id.startsWith('typ:')) { vyber.jizdenka = id.slice(4); this.panelJizdenka(spoj, null, nabidniNavrat); return; }
        if (id.startsWith('akt:')) { vyber.aktivace = +id.slice(4); this.panelJizdenka(spoj, null, nabidniNavrat); return; }
        if (id === 'cekej') { this.akce({ typ: 'cekej', do: nabidka[0] }); this.panelJizdenka(spoj, 'Počkal jsi na nástupišti.'); return; }
        if (id === 'navrat') { this.vratitPredRozhodnuti(); return; }
        if (id === 'koupit') {
          const r = this.akce({ typ: 'kupANastup', spoj, jizdenka: vyber.jizdenka, aktivace: vyber.aktivace });
          if (r.chyba) {
            this.zvuk.chyba();
            const z = r.chyba === 'odjel' ? `Os ${spoj} už odjel v ${hhmm(r.odjezd)}. Vyber další spoj na tabuli.`
              : r.chyba === 'neplatna' ? 'Tahle jízdenka by nevystačila – nic se nestrhlo. ' + r.duvody.map((d) => VYSVETLENI[d]).join(' ')
                : r.chyba === 'penize' ? 'Na tuhle jízdenku nemáš dost peněz.' : 'Teď to nejde.';
            if (r.chyba === 'odjel') { this.vybranySpoj = null; this.panelSpojeZpet(z); return; }
            this.panelJizdenka(spoj, z, r.nabidniNavrat);
            return;
          }
          this.zvuk.mince();
          this.panely.skryj();
          this.prechod(`Nástup · Os ${spoj}`, () => this.prepniLokaci('vlak'));
        }
      },
    });
    this.umistitPanel();
  }

  vratitPredRozhodnuti() {
    const r = this.akce({ typ: 'vratPredRozhodnuti' });
    if (r.chyba) return;
    this.vybranySpoj = null;
    this.panely.skryj();
    this.prechod('Zpátky před druhý pokus', () => this.prepniLokaci(LOKACE_FAZE[this.v.faze]));
    this.titulek('Vrátil ses do dílny před rozhodnutím o druhém pokusu. První výrobek máš.', null, 4);
  }

  // ---------- jízda ----------
  pripravJizdu() {
    const v = this.v;
    const u = this.rad.useky[v.jizda.usek];
    const jizda = usekJizdy(this.rad, v.jizda.spoj, u.od, u.do);
    const plan = planJizdy(jizda);
    this.jizda = { plan, jizda, t: 0, konec: false, posledniS: plan.poloha(plan.t0), skok: 0 };
    this.lokace.nastavPolohu(plan.poloha(plan.t0));
    this.lokace.objekty.horizont.visible = this.nastaveni.horizont;
    this.titulek(v.jizda.usek === 'tam' ? `Os ${v.jizda.spoj} se rozjíždí z Berouna proti proudu Berounky.` : `Os ${v.jizda.spoj} veze tebe i tvůj výrobek do Berouna.`, null, 4);
    if (v.jizda.usek === 'tam') this.titulek('V Hýskově zkus podržet střep u okna (klikni na něj na stolku). Je to bonus.', null, 5);
    this.panelJizdy();
  }

  panelJizdy() {
    const model = () => ({
      titul: null, styl: 'maly', zavrit: false,
      text: [this.jizda?.konec ? 'Vlak stojí. Vystup dveřmi na konci vozu.' : 'Jízda podle výukového jízdního řádu.'],
      tlacitka: [
        ...(this.jizda?.konec ? [] : [{ id: 'preskocit', text: '⏩ Přeskočit jízdu' }]),
        { id: 'klidna', text: (this.nastaveni.klidna ? '✓ ' : '') + 'Klidná jízda' },
        { id: 'horizont', text: (this.nastaveni.horizont ? '✓ ' : '') + 'Pevný horizont' },
      ],
      obnov: () => model(),
    });
    this.panely.ukaz(model(), {
      naKlik: (id) => {
        if (id === 'preskocit') this.jizda.t = this.jizda.plan.delka;
        if (id === 'klidna') this.nastaveni.klidna = !this.nastaveni.klidna;
        if (id === 'horizont') { this.nastaveni.horizont = !this.nastaveni.horizont; this.lokace.objekty.horizont.visible = this.nastaveni.horizont; }
        this.obnovPanel();
      },
    });
    this.umistitPanel(1.1);
  }

  updateJizda(dt) {
    const j = this.jizda; if (!j || this.lokace?.id !== 'vlak') return;
    j.t = Math.min(j.plan.delka, j.t + dt);
    const minuta = j.plan.t0 + (j.t / j.plan.delka) * (j.plan.t1 - j.plan.t0);
    this.casJizdy = minuta;
    let s = j.plan.poloha(minuta);
    const rychlost = Math.min(1, Math.abs(s - j.posledniS) / Math.max(dt, 1e-3) / 40);
    j.posledniS = s;
    if (this.nastaveni.klidna) {
      // klidná varianta: krajina se posouvá po krocích s krátkým stmíváním (méně plynulého pohybu = méně nevolnosti)
      j.skok -= dt;
      if (j.skok <= 0 || j.t >= j.plan.delka) { j.skok = 2.5; j.klidS = s; this.zablesk = 0.6; }
      s = j.klidS ?? s;
    }
    this.lokace.nastavPolohu(s);
    this.zvuk.nastavVlak(this.nastaveni.klidna ? rychlost * 0.5 : rychlost);
    // ukazatel zastávek
    const dalsi = j.jizda.zastavky.find((z) => z.prijezd > minuta - 0.01 && z.stanice !== j.jizda.zastavky[0].stanice) || j.jizda.zastavky[j.jizda.zastavky.length - 1];
    const stoji = j.jizda.zastavky.find((z) => minuta >= z.prijezd - 0.05 && minuta <= z.odjezd + 0.05);
    const jm = (id) => this.rad.stanice[id].nazev;
    this.lokace.ukazatel(stoji ? 'Stanice: ' + jm(stoji.stanice) : 'Příští zastávka: ' + jm(dalsi.stanice), 'S75 · Os ' + j.jizda.spoj + ' · směr ' + jm(j.jizda.do), Math.floor(minuta));
    // Hýskov: okno pro bonus
    const hy = j.jizda.zastavky.find((z) => z.stanice === 'hyskov');
    this.hyskovOkno = !!hy && minuta >= hy.prijezd - 1 && minuta <= hy.odjezd + 0.5;
    const strep = this.lokace.objekty.strep;
    strep.material.emissiveIntensity = this.hyskovOkno && this.v.faze === 'jizda_tam' && !this.v.vzpominka ? 1.2 + Math.sin(performance.now() / 150) * 0.6 : 0.4;
    if (!j.konec && j.t >= j.plan.delka) {
      j.konec = true;
      this.zvuk.nastavVlak(0);
      this.lokace.objekty.kridla.forEach((k, i) => { k.position.z = (i ? 1 : -1) * 0.85; });
      if (!this.renderer.xr.isPresenting) this.vstup?.podivejSe(this.lokace.objekty.dvere.getWorldPosition(new THREE.Vector3()).setY(1.1));
      this.titulek(this.v.faze === 'jizda_tam' ? 'Nižbor! Vystup dveřmi na konci vozu.' : 'Beroun! Vystup a dojdi k Plzeňské bráně.', null, 4);
      this.obnovPanel();
    }
  }

  vzpominka() {
    const v = this.v;
    if (v.faze !== 'jizda_tam') { this.napoveda('Střep odráží údolí.'); return; }
    if (v.vzpominka) { this.napoveda('Vzpomínku už máš.'); return; }
    if (!this.hyskovOkno) { this.napoveda(this.casJizdy > 549.5 ? 'Hýskov už je za námi. Nevadí, je to jen bonus.' : 'Teď v odrazu nic zvláštního není. Zkus to v Hýskově.'); return; }
    const r = this.akce({ typ: 'zachytVzpominku' });
    if (r.chyba) return;
    this.zvuk.cink('kapka-e6');
    this.zablesk = 1;
    this.titulek('Střep zachytil vzpomínku: volavka u Berounky pod vápenkou v Hýskově. Vrátí se u brány.', null, 5);
  }

  vystoupit() {
    const j = this.jizda;
    if (!j?.konec) { this.napoveda('Vlak ještě jede. Vystoupíš v cílové stanici (nebo jízdu přeskoč).'); return; }
    const r = this.akce({ typ: 'vystup' });
    if (r.chyba) return;
    this.jizda = null;
    const kam = LOKACE_FAZE[this.v.faze];
    this.prechod(kam === 'nizbor' ? 'Nižbor' : 'Beroun', () => this.prepniLokaci(kam));
    if (this.v.faze === 'nizbor') this.titulek('Sklárna je v Lánské ulici. Sleduj šipky po stezce.', null, 4);
  }

  // ---------- dílna ----------
  pripravDilnu() {
    const v = this.v, o = this.lokace.objekty;
    this.foukani = null; this.nabrano = false;
    o.formaMisto.clear();
    if (v.dilna.forma) this.postavFormu(v.dilna.forma);
    o.formy.kulata.visible = v.dilna.forma !== 'kulata';
    o.formy.kapka.visible = v.dilna.forma !== 'kapka';
    o.sklo.mesh.visible = false;
    o.aktivni.visible = false;
    o.drzak.visible = !!v.dilna.davky || !!v.sklo;
    if (v.dilna.davky) {
      this.obnovVyrobek();
      this.vstup?.postav(this.lokace.pozice.brus);
      if (!S.hotovyBrus(v.dilna.brus)) setTimeout(() => this.panelBrus(), 50);
    } else if (v.sklo) {
      o.vyrobek.nastav({ forma: v.sklo.form, davky: v.sklo.doses, facety: v.sklo.facetAngles });
      o.vyrobek.mesh.rotation.y = THREE.MathUtils.degToRad(90 - this.brusUhel);
      this.ukazZnacky(v.sklo.form, v.sklo.doses);
    }
    if (!v.dilna.forma && !v.sklo) {
      this.titulek('Vítej v dílně! Tvůj střep je z mého skla. Uděláme spolu nový kus.', 'Ema', 4.5);
      this.titulek('Nejdřív si na stole vyber formu: kulatou, nebo kapku.', 'Ema', 4.5);
    }
    if (v.pokus === 2 && !v.dilna.forma) this.titulek('Druhý pokus: zkus tentokrát jinou formu.', 'Ema', 4);
  }

  postavFormu(forma) {
    const o = this.lokace.objekty;
    o.formaMisto.clear();
    const f = this.lokace.forma3D(forma);
    f.children.forEach((c) => { if (c.userData.pul != null) c.position.x = (c.userData.pul ? -1 : 1) * 0.06; });
    o.formaMisto.add(f);
  }

  zvolFormu(forma) {
    const v = this.v;
    if (v.faze !== 'sklarna') return;
    if (v.dilna.davky) { this.napoveda('Sklo už je vyfouknuté, teď se brousí.'); return; }
    if (v.sklo && v.pokus === 1 && !v.dilna.forma) { this.panelHotovyKus(); return; }
    const r = this.akce({ typ: 'zvolFormu', forma });
    if (r.chyba) return;
    const o = this.lokace.objekty;
    o.formy.kulata.visible = forma !== 'kulata'; o.formy.kapka.visible = forma !== 'kapka';
    this.postavFormu(forma);
    this.foukani = null; this.nabrano = false; o.sklo.mesh.visible = false;
    this.titulek(forma === 'kulata' ? 'Kulatá forma: sklo musí být ze všech stran stejně baňaté.' : 'Kapka: dole široká, nahoře se zužuje.', 'Ema', 4);
    this.titulek('Teď naber žhavé sklo z pece.', 'Ema', 3.5);
  }

  pec() {
    const v = this.v;
    if (v.faze !== 'sklarna') return;
    if (!v.dilna.forma) { this.napoveda('Nejdřív si vyber formu na stole.'); return; }
    if (v.dilna.davky) { this.napoveda('Tvůj kus už chladne. Teď ho zbrus.'); return; }
    this.zar = 1;
    if (!this.nabrano) {
      this.nabrano = true;
      this.foukani = S.novyFoukani();
      this.sim = novaSimulace();
      this.lokace.objekty.sklo.mesh.visible = true;
      this.titulek('Žhavá kapka skla je na píšťale. Drž píšťalu (nebo tlačítko Foukat) a foukej.', 'Ema', 4.5);
    } else this.titulek('Sklo je zase žhavé a poddajné.', 'Ema', 2.5);
    this.vstup?.postav(this.lokace.pozice.foukani);
    this.vstup?.podivejSe(new THREE.Vector3(STOJAN.x, STOJAN.y + 0.15, STOJAN.z));
    this.panelFoukani();
  }

  panelFoukani(problem) {
    const v = this.v;
    if (!this.foukani || v.dilna.davky) { if (!v.dilna.davky) this.napoveda('Nejdřív naber sklo v peci.'); return; }
    const forma = S.FORMY[v.dilna.forma].nazev;
    const model = () => ({
      titul: 'Foukání · ' + forma, styl: 'maly',
      text: problem ? [problem] : ['Foukej do strany, která je k tobě (zlatá šipka). Píšťalou otáčej po třetinách, ať se sklo rozfoukne rovnoměrně a dotkne se průsvitné siluety.'],
      tlacitka: [
        { id: 'otoc:-1', text: '⟲ otočit' }, { id: 'foukat', text: '💨 Foukat (drž)', drz: true, styl: 'hlavni' }, { id: 'otoc:1', text: '⟳ otočit' },
        { id: 'kratka', text: '💨 krátký foukanec' }, { id: 'zpet', text: '↶ krok zpět' }, { id: 'novy', text: '🔄 nový pokus' },
        { id: 'zkontrolovat', text: 'Zavřít formu a zkontrolovat', sirka: 'cela' },
      ],
    });
    this.panely.ukaz(model(), {
      naKlik: (id) => {
        if (id === 'zavrit') { this.panely.skryj(); return; }
        if (id.startsWith('otoc:')) { simVstup(this.sim, this.sim.cas, { druh: 'otoc', smer: +id.slice(5) }); return; }
        if (id === 'kratka') { simVstup(this.sim, this.sim.cas, { druh: 'kratka' }); this.zvuk.foukej(0.8); setTimeout(() => this.zvuk.foukej(0), 180); return; }
        if (id === 'zpet') { simVstup(this.sim, this.sim.cas, { druh: 'zpet' }); this.zvyrazneni = []; return; }
        if (id === 'novy') { this.foukani = S.novyFoukani(); this.sim = novaSimulace(); this.zvyrazneni = []; this.zar = 1; this.titulek('Nová kapka skla. Pokus je zdarma.', 'Ema', 3); this.panelFoukani(); return; }
        if (id === 'zkontrolovat') this.zkontrolujFoukani();
      },
      naDrz: (id, on) => this.drz(id, on),
    });
    this.umistitPanel();
  }

  zkontrolujFoukani() {
    // dojeď simulaci (vstupy ve frontě) a ukonči držení
    simVstup(this.sim, this.sim.cas, { druh: 'pust' });
    simPosun(this.sim, 0.07, (u) => this.naSimVstup(u), () => { this.foukani = S.krok(this.foukani); });
    const d = this.foukani.davky.slice();
    const r = this.akce({ typ: 'potvrdFoukani', davky: d });
    if (r.chyba === 'tvar') {
      this.zvuk.chyba();
      this.zvyrazneni = r.strany.map((s) => s.index);
      // otoč problémovou stranu k hráči
      this.foukani = { ...this.foukani, poloha: r.strany[0].index };
      const popis = S.POPIS_PROBLEMU[r.strany[0].problem];
      this.panelFoukani('✗ ' + popis + ' Problémová strana svítí červeně a je natočená k tobě. Můžeš dát krok zpět, nebo začít znovu zdarma.');
      return;
    }
    if (r.chyba) return;
    this.zvyrazneni = [];
    this.zvuk.foukej(0);
    this.panely.skryj();
    const o = this.lokace.objekty;
    this.prechod('Po vychladnutí…', () => {
      o.sklo.mesh.visible = false; o.formaMisto.clear();
      this.foukani = null; this.nabrano = false;
      this.brusUhel = BRUS_START;
      o.drzak.visible = true;
      this.obnovVyrobek();
      this.vstup?.postav(this.lokace.pozice.brus);
      this.vstup?.podivejSe(o.drzak.position.clone().setY(1.05));
      this.titulek('Sklo vychladlo. Teď na kotouči vybrousíme tři plošky podle zlatých rysek.', 'Ema', 4.5);
      this.panelBrus();
    }, 2400);
  }

  ukazZnacky(forma, davky) {
    const o = this.lokace.objekty;
    o.znacky.forEach((z, i) => {
      const th = (S.ZNACKY[i] * Math.PI) / 180;
      const rr = 0.085 * 1.08 * (0.32 + 0.68 * (davky[i] / 30));
      z.position.set(Math.sin(th) * rr, 0.12, Math.cos(th) * rr);
      z.visible = !(this.v.dilna.brus?.uhly[i] != null);
    });
  }

  obnovVyrobek() {
    const v = this.v, o = this.lokace.objekty;
    const facety = v.dilna.brus ? v.dilna.brus.uhly : [null, null, null];
    o.vyrobek.nastav({ forma: v.dilna.forma, davky: v.dilna.davky, facety });
    this.ukazZnacky(v.dilna.forma, v.dilna.davky);
  }

  panelBrus(zprava) {
    const v = this.v;
    if (!v.dilna.brus) { if (v.sklo) this.panelHotovyKus(); return; }
    if (S.hotovyBrus(v.dilna.brus)) { this.panelHotovyKus(); return; }
    const hotovo = v.dilna.brus.uhly.filter((x) => x != null).length;
    const model = () => ({
      titul: 'Broušení plošek', styl: 'maly',
      text: [`Natoč výrobek tak, aby zlatá ryska byla přímo proti kotouči, a brus. Hotovo ${hotovo} ze 3. Natočení ${Math.round(this.brusUhel * 10) / 10}°.`, ...(zprava ? [zprava] : [])],
      tlacitka: [
        { id: 'k:-120', text: '−120°' }, { id: 'k:-5', text: '−5°' }, { id: 'otoc-', text: '⟲ drž', drz: true },
        { id: 'otoc+', text: '⟳ drž', drz: true }, { id: 'k:5', text: '+5°' }, { id: 'k:120', text: '+120°' },
        { id: 'brousit', text: '⚙ Brousit', styl: 'hlavni', sirka: 'cela' },
      ],
      obnov: () => model(),
    });
    this.panely.ukaz(model(), {
      naKlik: (id) => {
        if (id === 'zavrit') { this.panely.skryj(); return; }
        if (id.startsWith('k:')) this.otocKrokem(+id.slice(2));
        if (id === 'brousit') this.brousit();
      },
      naDrz: (id, on) => this.drz(id, on),
    });
    this.umistitPanel();
  }

  brousit() {
    const v = this.v;
    if (v.faze !== 'sklarna' || !v.dilna.brus || S.hotovyBrus(v.dilna.brus)) return;
    const r = this.akce({ typ: 'brousit', uhel: this.brusUhel });
    if (r.chyba) {
      this.zvuk.chyba();
      const nejbl = S.ZNACKY.map((z) => S.odchylka(this.brusUhel, z)).sort((a, b) => Math.abs(a) - Math.abs(b))[0];
      this.panelBrus(r.chyba === 'brus-uz' ? '✗ Tahle ploška už je zbroušená. Najdi další rysku.' : `✗ Ryska není proti kotouči (odchylka ${Math.round(Math.abs(nejbl))}°). Kotouč nic nezbrousil.`);
      return;
    }
    this.zvuk.brus();
    this.lokace.jiskry(30);
    this.obnovVyrobek();
    if (r.udalost === 'hotovo-sklo') {
      setTimeout(() => this.zvuk.cink(this.v.sklo.toneId), 500);
      this.titulek('Poslechni, jak zvoní! To je tvůj kus.', 'Ema', 4);
      this.panelHotovyKus();
    } else this.panelBrus('✓ Ploška hotová.');
  }

  panelHotovyKus() {
    const v = this.v, sk = v.sklo;
    if (!sk) return;
    const posun = this.rad.scenar.druhyPokusPosun;
    const hotovoV = this.rad.scenar.konecPrace + v.posun + posun;
    const naNadrazi = hotovoV + this.rad.scenar.cestaNaNadrazi;
    const text = [`Hotový kus: ${S.FORMY[sk.form].nazev.toLowerCase()}, tři plošky. Je ${hhmm(this.rad.scenar.konecPrace + v.posun)}.`, 'Odnes ho dveřmi na nádraží.'];
    const tl = [{ id: 'zavrit', text: 'Dobře', styl: 'hlavni' }];
    if (v.pokus === 1) {
      const ujede = spojeProUsek(this.rad, 'zpet', naNadrazi).filter((s) => s.odjel).map((s) => hhmm(s.odjezd));
      text.push(`Chceš druhý pokus s jinou formou? Posune čas o ${posun} min: hotovo v ${hhmm(hotovoV)}, na nádraží v ${hhmm(naNadrazi)}.${ujede.length ? ' Vlak v ' + ujede.join(', ') + ' ti ujede, pojedeš dalším.' : ''} Nový kus nahradí ten první.`);
      tl.push({ id: 'druhy', text: `Druhý pokus (+${posun} min)` });
    }
    this.panely.ukaz({ titul: 'Výrobek hotový', text, tlacitka: tl }, {
      naKlik: (id) => {
        if (id === 'druhy') {
          const r = this.akce({ typ: 'druhyPokus' });
          if (!r.chyba) { this.panely.skryj(); this.prechod(`Druhý pokus · ${hhmm(this.rad.scenar.konecPrace + this.v.posun)} hotovo`, () => this.prepniLokaci('hut', false)); }
          return;
        }
        this.panely.skryj();
      },
    });
    this.umistitPanel();
  }

  odnestVyrobek() {
    const v = this.v;
    if (v.faze !== 'sklarna') return;
    if (!v.sklo) { this.napoveda('Nejdřív dokonči svůj výrobek.'); return; }
    const r = this.akce({ typ: 'odnesNaNadrazi' });
    if (r.chyba) return;
    this.vybranySpoj = null;
    this.prechod(`Zpátky na nádraží · ${hhmm(this.v.cas)}`, () => this.prepniLokaci('nizbor'));
    this.titulek('Na tabuli vyber spoj do Berouna.', null, 4);
  }

  emaRadi() {
    const v = this.v;
    const rada = !v.dilna.forma && !v.sklo ? 'Vyber formu na stole.' : !v.dilna.davky && !this.nabrano ? 'Naber sklo v peci.' : !v.dilna.davky ? 'Foukej a otáčej, dokud sklo nevyplní siluetu. Na čísla nekoukej, koukej na tvar.' : v.dilna.brus && !S.hotovyBrus(v.dilna.brus) ? 'Ryska musí být přesně proti kotouči.' : 'Odnes svůj kus na nádraží. Brána v Berouně na něj čeká.';
    this.titulek(rada, 'Ema', 4);
  }

  naSimVstup(u) {
    const f = this.foukani; if (!f) return;
    if (u.druh === 'drz') this.foukani = S.zacniDrzet(f);
    else if (u.druh === 'pust') this.foukani = S.pustit(f);
    else if (u.druh === 'kratka') this.foukani = S.kratkaDavka(f);
    else if (u.druh === 'otoc') this.foukani = S.otocit(f, u.smer);
    else if (u.druh === 'zpet') this.foukani = S.zpet(f);
  }

  updateDilna(dt) {
    if (this.lokace?.id !== 'hut') return;
    const o = this.lokace.objekty, v = this.v;
    if (this.foukani) {
      simPosun(this.sim, dt, (u) => this.naSimVstup(u), () => { this.foukani = S.krok(this.foukani); });
      const f = this.foukani;
      this.zar = Math.max(0.15, this.zar - dt * 0.012);
      o.sklo.nastav({ forma: v.dilna.forma, davky: f.davky, zvyrazni: this.zvyrazneni || [], zar: this.zar });
      const cil = -(f.poloha * 2 * Math.PI) / 3;
      let d = cil - o.pistala.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d));
      o.pistala.rotation.y += d * Math.min(1, dt * 8);
      o.aktivni.visible = true;
      o.aktivni.position.y = STOJAN.y + 0.12 + Math.sin(performance.now() / 200) * 0.01;
      if (!f.drzi) this.zvuk.foukej(0);
    } else o.aktivni.visible = false;
    if (v.dilna.brus && !S.hotovyBrus(v.dilna.brus) && this.otaceni.smer) { this.brusUhel = S.normalizuj(this.brusUhel + this.otaceni.smer * 20 * dt); this.obnovPanelPomalu(); }
    if (o.drzak.visible) o.vyrobek.mesh.rotation.y += (THREE.MathUtils.degToRad(90 - this.brusUhel) - o.vyrobek.mesh.rotation.y) * Math.min(1, dt * 10);
  }

  obnovPanelPomalu() { const t = performance.now(); if (!this._posledniObnova || t - this._posledniObnova > 120) { this._posledniObnova = t; this.obnovPanel(); } }

  // ---------- finále u brány ----------
  pripravFinale() {
    const o = this.lokace.objekty, sk = this.v.sklo;
    o.sklo.nastav({ forma: sk.form, davky: sk.doses, facety: sk.facetAngles });
    this.otoceni = this.v.faze === 'hotovo' ? 0 : START_OTOCENI;
    this.kresliFinale();
    if (this.v.faze === 'finale') {
      // celý ciferník i výrobek v záběru (na PC a tabletu; ve VR se hlavou nehýbe za hráče)
      const c = o.cif.skupina.getWorldPosition(new THREE.Vector3()); c.y -= 0.35;
      this.vstup?.podivejSe(c);
      this.titulek('Tvůj výrobek stojí v paprsku. Jeho plošky vrhají tři odlesky na starý ciferník.', null, 5);
      setTimeout(() => this.panelFinale(), 600);
    }
  }

  kresliFinale() {
    const o = this.lokace?.objekty; if (!o?.cif || !this.v.sklo) return;
    const sk = this.v.sklo;
    const hotovo = this.v.faze === 'hotovo';
    o.cif.nastav(cile(0), odlesky(sk), this.otoceni, hotovo || vyreseno(sk, this.otoceni));
    // paprsky odlesků od skla k ciferníku
    const zdroj = o.sklo.mesh.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, 0.12, 0));
    o.odleskPaprsky.forEach((l, i) => {
      const cil = o.cif.odlesky[i].getWorldPosition(new THREE.Vector3());
      const d = cil.clone().sub(zdroj);
      l.position.copy(zdroj).addScaledVector(d, 0.5);
      l.scale.set(1, d.length(), 1);
      l.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
    });
    o.sklo.mesh.rotation.y = 0;
  }

  panelFinale(zprava) {
    if (this.v.faze !== 'finale') return;
    const model = () => ({
      titul: 'Světelná hádanka', styl: 'maly',
      text: ['Otáčej ciferníkem, až všechny tři odlesky padnou do modrých kroužků.', 'Pohled do minulosti: staročeský 24hodinový ciferník (orloj z roku 1508).', ...(zprava ? [zprava] : [])],
      tlacitka: [{ id: 'k:-5', text: '⟲ 5°' }, { id: 'otoc-', text: '⟲ drž', drz: true }, { id: 'otoc+', text: '⟳ drž', drz: true }, { id: 'k:5', text: '⟳ 5°' }],
      obnov: () => model(),
    });
    this.panely.ukaz(model(), {
      naKlik: (id) => { if (id === 'zavrit') this.panely.skryj(); else if (id.startsWith('k:')) this.otocKrokem(+id.slice(2)); },
      naDrz: (id, on) => this.drz(id, on),
    });
    this.umistitPanel();
  }

  kontrolaHadanky() {
    this.kresliFinale();
    if (this.v.faze !== 'finale' || !vyreseno(this.v.sklo, this.otoceni)) return;
    const r = this.akce({ typ: 'vyresHadanku', otoceni: this.otoceni });
    if (r.chyba) return;
    this.otaceni.smer = 0;
    this.zvuk.cink(this.v.sklo.toneId);
    setTimeout(() => this.zvuk.zvon(), 700);
    this.kresliFinale();
    this.titulek('Sklo cinklo a brána odpověděla zvonem. Pozice 05 se rozsvítila.', null, 5);
    if (this.v.vzpominka) this.titulek('Ve světle se mihne tvoje vzpomínka: volavka u Berounky v Hýskově.', null, 5);
    this.panelHotovo(r.udalost === 'hodina');
  }

  panelHotovo(nova) {
    const n = pocetHodin(this.stav);
    const text = [nova ? `Hodina 05 svítí! Máš ${n} z ${HODIN_CELKEM}.` : `Hodina 05 už svítí. Máš ${n} z ${HODIN_CELKEM}. Hodina se za stanoviště dává jen jednou.`,
      `Vrátil ses v ${hhmm(this.v.cas - this.rad.scenar.cestaKBrane)} a zbylo ti ${this.v.penize} Kč.`,
      'Můžeš vyrazit znovu: nová výprava má čerstvých 36 Kč a v dílně zkusíš druhou formu. Další hodiny přijdou v dalších kapitolách.'];
    const obrazek = this.v.vzpominka ? {
      sirka: 600, vyska: 180,
      kresli: (ctx, w, h) => {
        const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#f3e1b8'); g.addColorStop(1, '#6f8f9c');
        ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#b8b2a5'; ctx.fillRect(380, 30, 120, 90); ctx.fillRect(470, 10, 20, 110);
        ctx.fillStyle = '#4d6b78'; ctx.fillRect(0, 130, w, 50);
        ctx.strokeStyle = '#d7dde2'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(150, 140); ctx.lineTo(160, 95); ctx.lineTo(190, 80); ctx.lineTo(205, 60); ctx.stroke();
        ctx.fillStyle = '#2a2a2a'; ctx.font = 'italic 20px serif'; ctx.fillText('vzpomínka z Hýskova', 16, 26);
      },
    } : null;
    this.panely.ukaz({ titul: '🕔 Hodina 05', text, obrazek, tlacitka: [{ id: 'nova', text: 'Nová výprava (36 Kč)', styl: 'hlavni' }, { id: 'zavrit', text: 'Rozhlédnout se' }] }, {
      naKlik: (id) => {
        if (id === 'nova') {
          const r = this.akce({ typ: 'novaVyprava' });
          if (!r.chyba) { this.panely.skryj(); this.prechod('Nová výprava · 36 Kč', () => this.prepniLokaci('beroun')); this.titulek('Nová výprava. Střep už znáš: projdi bránou k nádraží.', null, 4); }
          return;
        }
        this.panely.skryj();
      },
    });
    this.umistitPanel();
  }

  // ---------- zóny (pěší úseky) ----------
  kontrolaZon() {
    const lok = this.lokace, v = this.v; if (!lok) return;
    const p = this.hrac.position;
    if (lok.id === 'beroun') {
      const vPruchodu = Math.abs(p.x - BRANA.x) < 3.4 && Math.abs(p.z) < 1.9;
      if (v.faze === 'brana' && vPruchodu) {
        if (v.smer) {
          const r = this.akce({ typ: 'projdiBranou' });
          if (!r.chyba) { this.pripravFazi(); this.titulek('Jsi ve městě. Malá mapa vlevo dole ukazuje cestu k nádraží přes most.', null, 5); }
        } else if (!this._hintBrana) { this._hintBrana = true; this.napoveda(v.strep ? 'Nejdřív natoč střep ke světlu, ať víš, kudy dál.' : 'Na dlažbě před branou se něco leskne.'); }
      }
      if (v.faze === 'k_nadrazi' && Math.hypot(p.x - NADRAZI.x, p.z - NADRAZI.z) < 7) {
        const r = this.akce({ typ: 'dojdiNaNadrazi' });
        if (!r.chyba) { this.pripravFazi(); this.titulek(`Nádraží Beroun, ${hhmm(this.v.cas)}. Na tabuli porovnej, kam jedou S7 a S75.`, null, 5); }
      }
      if (v.faze === 'beroun_zpet' && p.x < 7 && p.x > -4 && Math.abs(p.z) < 7) {
        const r = this.akce({ typ: 'dojdiKBrane' });
        if (!r.chyba) { this.vstup?.postav(lok.spawn.finale); this.pripravFazi(); }
      }
    }
  }

  // ---------- cíl (značka „co dál“) ----------
  cilovyBod() {
    const lok = this.lokace, v = this.v, o = lok?.objekty; if (!lok) return null;
    const w = (obj, dy = 0.6) => { const p = obj.getWorldPosition(new THREE.Vector3()); p.y += dy; return p; };
    if (lok.id === 'beroun') {
      if (v.faze === 'brana') return !v.strep ? w(o.strep, 0.5) : v.smer ? new THREE.Vector3(0, 2.5, 0) : null;
      if (v.faze === 'k_nadrazi') return new THREE.Vector3(NADRAZI.x, 2.4, NADRAZI.z);
      if (v.faze === 'nadrazi_tam') return v.linka ? w(o.vlak.dvere[1], 2.4) : w(o.tabule, 3.4);
      if (v.faze === 'beroun_zpet') return new THREE.Vector3(4, 2.5, 0);
      if (v.faze === 'finale') return w(o.cif.skupina, 1.4);
    }
    if (lok.id === 'vlak') return this.jizda?.konec ? w(o.dvere, 2.2) : this.hyskovOkno && v.faze === 'jizda_tam' && !v.vzpominka ? w(o.strep, 0.25) : null;
    if (lok.id === 'nizbor') return v.faze === 'nizbor' ? w(o.vrata, 4.2) : this.vybranySpoj ? w(o.vlak.dvere[1], 2.4) : w(o.tabule, 3.4);
    if (lok.id === 'hut') {
      if (v.sklo && !v.dilna.forma) return w(o.dvere, 2.9);
      if (!v.dilna.forma) return w(o.stul, 1.5);
      if (!this.nabrano && !v.dilna.davky) return w(o.pec, 2.5);
      if (v.dilna.brus && !S.hotovyBrus(v.dilna.brus)) return w(o.kotoucOsa, 0.55);
      if (v.sklo) return w(o.dvere, 2.9);
    }
    return null;
  }

  // ---------- HUD a titulky ----------
  ukol() {
    const v = this.v;
    switch (v.faze) {
      case 'brana': return !v.strep ? 'Seber lesklý střep na dlažbě.' : !v.smer ? 'Natoč střep ke světlu.' : 'Projdi obloukem brány.';
      case 'k_nadrazi': return 'Dojdi k nádraží (šipky a mapa).';
      case 'nadrazi_tam': return !v.linka ? 'Na tabuli porovnej S7 a S75.' : 'U dveří vyber jízdenku a nastup.';
      case 'jizda_tam': return this.jizda?.konec ? 'Vystup dveřmi.' : 'Jedeš do Nižboru (bonus v Hýskově).';
      case 'nizbor': return 'Dojdi do sklárny v Lánské ulici.';
      case 'sklarna':
        if (!v.dilna.forma && v.sklo) return 'Odnes výrobek dveřmi na nádraží.';
        if (!v.dilna.forma) return 'Vyber formu na stole.';
        if (!v.dilna.davky) return this.nabrano ? 'Foukej a otáčej píšťalou.' : 'Naber sklo v peci.';
        if (!S.hotovyBrus(v.dilna.brus)) return 'Zbrus tři plošky.';
        return 'Odnes výrobek dveřmi na nádraží.';
      case 'nadrazi_zpet': return this.vybranySpoj ? 'U dveří vyber jízdenku a nastup.' : 'Na tabuli vyber spoj do Berouna.';
      case 'jizda_zpet': return this.jizda?.konec ? 'Vystup dveřmi.' : 'Jedeš zpět do Berouna.';
      case 'beroun_zpet': return 'Dojdi k Plzeňské bráně.';
      case 'finale': return 'Srovnej odlesky s kroužky.';
      case 'hotovo': return 'Hodina 05 svítí.';
      default: return '';
    }
  }

  obnovHUD() {
    const v = this.v, ui = this.ui;
    const cas = this.lokace?.id === 'vlak' && this.casJizdy ? Math.floor(this.casJizdy) : v.cas;
    ui.cas.textContent = hhmm(cas);
    ui.penize.textContent = v.penize + ' Kč';
    ui.hodiny.textContent = `🕐 ${pocetHodin(this.stav)} z ${HODIN_CELKEM}`;
    ui.ukol.textContent = this.ukol();
    this.kresliXRHud(cas);
  }

  titulek(text, mluvci, sekund = 4) {
    this.titulkyFronta.push({ text, mluvci, sekund });
    if (this.titulkyFronta.length === 1) this.dalsiTitulek();
  }

  dalsiTitulek() {
    const t = this.titulkyFronta[0];
    const el = this.ui.titulky;
    if (!t) { el.hidden = true; this.kresliXRTitulek(null); return; }
    el.hidden = !this.titulkyZap;
    el.innerHTML = '';
    if (t.mluvci) { const b = document.createElement('b'); b.textContent = t.mluvci + ': '; el.append(b); }
    el.append(document.createTextNode(t.mluvci ? '„' + t.text + '“' : t.text));
    this.kresliXRTitulek(t);
    clearTimeout(this._tt);
    this._tt = setTimeout(() => { this.titulkyFronta.shift(); this.dalsiTitulek(); }, t.sekund * 1000);
  }

  napoveda(text) { this.hlaska(text, 2600); }

  hlaska(text, ms = 4200) {
    const el = this.ui.hlaska;
    el.textContent = text; el.hidden = false;
    clearTimeout(this._th);
    this._th = setTimeout(() => { el.hidden = true; }, ms);
    this.kresliXRTitulek({ text, mluvci: null }, true);
  }

  prepniZvuk() { const z = this.zvuk.prepniZtlumeni(); this.ui.zvuk.textContent = z ? '🔇' : '🔊'; return z; }
  prepniTitulky() { this.titulkyZap = !this.titulkyZap; this.ui.titulky.hidden = !this.titulkyZap || !this.titulkyFronta.length; return this.titulkyZap; }

  // ---------- VR: zápěstí, titulky, menu ----------
  vyrobXRHud() {
    const tex = canvasTex(512, 200, () => {});
    const hud = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.078), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false }));
    hud.userData.nepevne = true;
    const ttex = canvasTex(1024, 160, () => {});
    const tit = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.14), new THREE.MeshBasicMaterial({ map: ttex, transparent: true, depthTest: false, toneMapped: false }));
    tit.renderOrder = 60; tit.position.set(0, -0.32, -1.1); tit.visible = false; tit.userData.nepevne = true;
    this.kamera.add(tit);
    const zatmeni = new THREE.Mesh(new THREE.SphereGeometry(0.4, 12, 8), new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0, side: THREE.BackSide, depthTest: false }));
    zatmeni.renderOrder = 100; zatmeni.userData.nepevne = true;
    this.kamera.add(zatmeni);
    return { hud, tex, tit, ttex, zatmeni };
  }

  pripojXRHud(grip) {
    const h = this.xrHud.hud;
    grip.add(h);
    h.position.set(0, 0.06, 0.08); h.rotation.set(-Math.PI / 2.6, 0, 0);
  }

  kresliXRHud(cas) {
    const ctx = this.xrHud.tex.image.getContext('2d');
    ctx.clearRect(0, 0, 512, 200);
    ctx.fillStyle = 'rgba(16,22,32,0.9)'; ctx.beginPath(); ctx.roundRect(0, 0, 512, 200, 20); ctx.fill();
    ctx.fillStyle = '#7fd8ff'; ctx.font = 'bold 54px monospace'; ctx.fillText(hhmm(cas), 20, 64);
    ctx.fillStyle = '#ffd38a'; ctx.font = 'bold 40px system-ui'; ctx.fillText(this.v.penize + ' Kč', 200, 60);
    ctx.fillStyle = '#e8eef5'; ctx.fillText(`🕐 ${pocetHodin(this.stav)}/24`, 360, 60);
    ctx.font = '30px system-ui'; ctx.fillText(this.ukol().slice(0, 34), 20, 130);
    ctx.fillStyle = '#9fb3c8'; ctx.font = '24px system-ui'; ctx.fillText('A/X: menu · páčka: teleport/otočení', 20, 180);
    this.xrHud.tex.needsUpdate = true;
  }

  kresliXRTitulek(t, kratce) {
    const { tit, ttex } = this.xrHud;
    if (!t) { tit.visible = false; return; }
    const ctx = ttex.image.getContext('2d');
    ctx.clearRect(0, 0, 1024, 160);
    ctx.fillStyle = 'rgba(0,0,0,0.72)'; ctx.beginPath(); ctx.roundRect(0, 0, 1024, 160, 24); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '36px system-ui'; ctx.textBaseline = 'top';
    const txt = (t.mluvci ? t.mluvci + ': ' : '') + t.text;
    const slova = txt.split(' '); let radek = '', y = 18;
    for (const s of slova) { const z = radek ? radek + ' ' + s : s; if (ctx.measureText(z).width > 980) { ctx.fillText(radek, 22, y); y += 44; radek = s; } else radek = z; }
    ctx.fillText(radek, 22, y);
    ttex.needsUpdate = true;
    tit.visible = this.renderer.xr.isPresenting && (this.titulkyZap || kratce);
  }

  xrMenu() {
    this.panely.ukaz({
      titul: 'Menu', text: ['VR ovládání: spoušť = klik/drž, páčka dopředu = teleport, do stran = otočení o 30°, úchop = krátký foukanec.'],
      tlacitka: [
        { id: 'zvuk', text: this.zvuk.ztlumeno ? '🔇 Zapnout zvuk' : '🔊 Ztlumit' },
        { id: 'titulky', text: this.titulkyZap ? '💬 Titulky: zap' : '💬 Titulky: vyp' },
        { id: 'sedim', text: this.vstup.sedimVR ? '🪑 Hraji vsedě: ano' : '🪑 Hraji vsedě: ne' },
        { id: 'horizont', text: (this.nastaveni.horizont ? '✓ ' : '') + 'Pevný horizont' },
        { id: 'klidna', text: (this.nastaveni.klidna ? '✓ ' : '') + 'Klidná jízda' },
        { id: 'konec', text: 'Ukončit VR', styl: 'hlavni' },
      ],
    }, {
      naKlik: (id) => {
        if (id === 'zavrit') { this.panely.skryj(); return; }
        if (id === 'zvuk') this.prepniZvuk();
        if (id === 'titulky') this.prepniTitulky();
        if (id === 'sedim') this.vstup.sedimVR = !this.vstup.sedimVR;
        if (id === 'horizont') { this.nastaveni.horizont = !this.nastaveni.horizont; if (this.lokace.objekty.horizont) this.lokace.objekty.horizont.visible = this.nastaveni.horizont; }
        if (id === 'klidna') this.nastaveni.klidna = !this.nastaveni.klidna;
        if (id === 'konec') { this.renderer.xr.getSession()?.end(); this.panely.skryj(); return; }
        this.xrMenu();
      },
    });
    this.umistitPanel();
  }

  umistitPanel(vzd) { if (this.renderer.xr.isPresenting) this.panely.umisti(this.kamera, vzd); }

  vyrobStrepVRuce() {
    const g = new THREE.Group();
    const odraz = canvasTex(256, 256, (ctx, w, h) => {
      const gr = ctx.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#d8f4ff'); gr.addColorStop(1, '#7fb9d8');
      ctx.fillStyle = gr; ctx.fillRect(0, 0, w, h);
      // vlak
      ctx.fillStyle = '#f2f3ef'; ctx.fillRect(20, 120, 150, 40); ctx.fillStyle = '#1f7a45'; ctx.fillRect(20, 150, 150, 10);
      ctx.fillStyle = '#26323d'; for (let x = 30; x < 160; x += 28) ctx.fillRect(x, 126, 18, 14);
      // pec
      ctx.fillStyle = '#7a5a48'; ctx.beginPath(); ctx.arc(200, 210, 46, Math.PI, 0); ctx.fill();
      ctx.fillStyle = '#ffb347'; ctx.beginPath(); ctx.arc(200, 200, 16, 0, 7); ctx.fill();
    });
    const tvar = new THREE.Shape([new THREE.Vector2(-0.05, -0.04), new THREE.Vector2(0.06, -0.05), new THREE.Vector2(0.05, 0.05), new THREE.Vector2(-0.02, 0.06), new THREE.Vector2(-0.06, 0.01)]);
    const geo = new THREE.ShapeGeometry(tvar);
    const pos = geo.attributes.position, uv = geo.attributes.uv;
    for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) / 0.12 + 0.5, pos.getY(i) / 0.12 + 0.5);
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: odraz, transparent: true, opacity: 0.92, side: THREE.DoubleSide, toneMapped: false }));
    g.add(m);
    g.position.set(0.11, -0.1, -0.32);
    g.visible = false;
    g.userData.nepevne = true;
    this.kamera.add(g);
    return g;
  }

  // ---------- hlavní smyčka ----------
  update(dt, t) {
    this.cas += dt;
    const lok = this.lokace; if (!lok) return;
    lok.update?.(dt, t, this.v.cas);
    if (this.otaceni.smer) {
      const v = this.v;
      if (v.faze === 'brana' && v.strep && !v.smer) { this.strepUhel = S.normalizuj(this.strepUhel + this.otaceni.smer * 45 * dt); this.kontrolaStrepu(); this.obnovPanelPomalu(); }
      if (v.faze === 'finale') { this.otoceni += this.otaceni.smer * 25 * dt; this.kontrolaHadanky(); this.obnovPanelPomalu(); }
    }
    // střep v ruce: natočení a světelná skvrna
    if (this.strepVRuce.visible) {
      this.strepVRuce.rotation.set(0.3, THREE.MathUtils.degToRad(this.strepUhel - STREP_CIL) * 0.6, 0);
      const p = this.hrac.position;
      const a = THREE.MathUtils.degToRad(this.strepUhel) + this.hrac.rotation.y;
      this.skvrna.visible = true;
      this.skvrna.position.set(p.x - Math.sin(a) * 2.6, 0.03, p.z - Math.cos(a) * 2.6);
      if (this.renderer.xr.isPresenting) {
        const grip = this.renderer.xr.getControllerGrip(0);
        if (this.strepVRuce.parent !== grip) { grip.add(this.strepVRuce); this.strepVRuce.position.set(0, 0.05, -0.05); }
      } else if (this.strepVRuce.parent !== this.kamera) { this.kamera.add(this.strepVRuce); this.strepVRuce.position.set(0.11, -0.1, -0.32); }
    } else this.skvrna.visible = false;
    this.updateJizda(dt);
    this.updateDilna(dt);
    this.kontrolaZon();
    // značka cíle
    const cil = this.panely.otevreny && !this.renderer.xr.isPresenting ? null : this.cilovyBod();
    this.znackaCile.visible = !!cil;
    if (cil) { this.znackaCile.position.copy(cil); this.znackaCile.position.y += Math.sin(t * 3) * 0.08; this.znackaCile.rotation.y += dt * 2; }
    // mapa
    if (lok.mapa && !this.ui.mapa.hidden) this.kresliMapu();
    // zatmění ve VR a záblesk
    const z = this.xrHud.zatmeni.material;
    const cilZ = Math.max(this.xrZatmeni || 0, this.zablesk || 0);
    z.opacity += (cilZ - z.opacity) * Math.min(1, dt * 8);
    if (this.zablesk) this.zablesk = Math.max(0, this.zablesk - dt * 2);
    if (this.lokace.id === 'vlak') { const c = Math.floor(this.casJizdy || 0); if (c !== this._hudC) { this._hudC = c; this.obnovHUD(); } }
  }

  kresliMapu() {
    const c = this.ui.mapa, ctx = c.getContext('2d');
    const now = performance.now(); if (this._mapaT && now - this._mapaT < 100) return; this._mapaT = now;
    const { sx, sz } = this.lokace.mapa(ctx, c.width, c.height);
    const cil = this.cilovyBod();
    if (cil) { ctx.fillStyle = '#ffb648'; ctx.beginPath(); ctx.arc(sx(cil.x), sz(cil.z), 6, 0, 7); ctx.fill(); }
    const p = this.hrac.position, yaw = this.hrac.rotation.y;
    ctx.save(); ctx.translate(sx(p.x), sz(p.z)); ctx.rotate(-yaw);
    ctx.fillStyle = '#c2482a'; ctx.beginPath(); ctx.moveTo(0, -9); ctx.lineTo(6, 6); ctx.lineTo(-6, 6); ctx.closePath(); ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#555'; ctx.font = '10px system-ui'; ctx.textAlign = 'left'; ctx.fillText('S ↑ · schéma', 4, c.height - 4);
  }
}
