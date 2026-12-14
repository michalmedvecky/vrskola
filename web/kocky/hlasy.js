// Všetko, čo hra hovorí nahlas. Kľúč = názov nahrávky hlasy/<kľúč>.mp3 (nastroje/kocky-hlasy.mjs ich namluví).
// Dlhšie vety sa skladajú z krátkych nahrávok (napr. 'zaciatok' + 'w_macka'), aby ich nebolo treba namlúvať zvlášť.
import { SLOVA, PISMENA, CISLA, VEZA } from './data.js';

export const HLASY = {
  ahoj: 'Ahoj! Ja som Kubko. Vitaj na kockovom ostrove! Ťukni na miesto, kam chceš ísť.',
  kam: 'Kam pôjdeme teraz?',
  domIntro: 'Toto je tvoj pozemok. Postav si tu dom z kociek, ktoré získaš na ostrove.',
  domPoloz: 'Vyber si kocku dole a ťukni, kam ju chceš položiť.',
  domDosli: 'Tieto kocky ti už došli. Nové získaš na ostrove.',
  domKopanie: 'Teraz kocky berieš späť. Ťukni na kocku a zmizne.',
  domOprava: 'Keď sa pomýliš, ťukni na žltú šípku späť. Alebo na kocku polož prst a chvíľu ho podrž.',
  domSpat: 'Kocka je späť v batohu.',
  domChod: 'Ťukni, kam má tvoja postavička ísť. Vylezie aj na kocky.',
  domPosun: 'Pozemok je veľký! Dvoma prstami ho môžeš posúvať a približovať.',
  domStavanie: 'Teraz kocky kladieš.',

  stavbaIntro: 'Vitaj na stavenisku! Budeme stavať z kociek.',
  banaIntro: 'Vitaj v bani! Hľadáme poklady.',
  pismenkaIntro: 'Postavme most cez lávu. Pomôžu nám písmenká!',
  cestaIntro: 'Zvieratká sa rozutekali po lúke. Poďme ich nájsť!',
  cesta_ovca: 'Nájdi cestu k ovečke.', cesta_krava: 'Nájdi cestu ku kravičke.', cesta_prasa: 'Nájdi cestu k prasiatku.',
  cesta_sliepka: 'Nájdi cestu k sliepočke.', cesta_zajac: 'Nájdi cestu k zajačikovi.', cesta_kon: 'Nájdi cestu ku koníkovi.',
  vyberPostavu: 'Vyber si, za koho budeš hrať.',
  figurkaOdmena: 'A ešte figúrka do tvojej dediny!',

  vezaPostav: 'Postav vežu',
  vezaHotovo: 'Keď je veža hotová, ťukni na zelenú fajku.',
  vezaKopia: 'Postav takú istú vežu.',
  vzorRad: 'Čo príde ďalej? Dokonči rad.',
  obrazok: 'Postav taký istý obrázok. Vyber farbu a ťukni na políčko.',

  vykop: 'Ťukaj na kamene s pokladom a vykop ich.',
  kolkoPokladov: 'Koľko pokladov je vo vozíku?',
  kdeViac: 'V ktorom vozíku je viac?',
  kdeMenej: 'V ktorom vozíku je menej?',
  spolu: 'Koľko je to spolu?',
  zostalo: 'Niektoré poklady sa zakotúľali preč. Koľko ich zostalo?',


  cestaKrok: 'Ťukaj na šípky a Kubko pôjde.',
  cestaPlan: 'Najprv šípkami naplánuj celú cestu. Potom ťukni na zelené tlačidlo.',
  narazil: 'Bum! Tadiaľ to nejde.',
  nedosiel: 'Ešte sme nedošli až k zvieratku. Skús cestu opraviť.',
  hore: 'hore', dole: 'dole', vlavo: 'vľavo', vpravo: 'vpravo',

  ok1: 'Výborne!', ok2: 'Super!', ok3: 'Správne!', ok4: 'Bravo!', ok5: 'Paráda!', ok6: 'Si šikovný!',
  zle1: 'Skús ešte raz.', zle2: 'Ešte nie. Pozri sa dobre.', zle3: 'Hmm, skús to inak.',
  napoveda: 'Pomôžem ti. Pozri, čo bliká.',
  kolo: 'Hotovo! Za odmenu dostávaš nové kocky. Postav si z nich niečo doma!',
  levelUp: 'Ide ti to skvele! Nabudúce to bude trochu ťažšie.',
};

CISLA.forEach((t, n) => { HLASY['n' + n] = t; });
VEZA.forEach((t, n) => { if (n) HLASY['veza' + n] = 'Postav vežu ' + t + '.'; });
const velke = (t) => t[0].toUpperCase() + t.slice(1);
for (const w of SLOVA) {
  HLASY['w_' + w.id] = velke(w.slovo) + '.';
  HLASY['q_' + w.id] = `Na aké písmeno začína slovo ${w.slovo}?`;
  HLASY['a_' + w.id] = `${velke(w.slovo)} začína na písmeno ${PISMENA[w.p]}.`;
}
for (const [p, t] of Object.entries(PISMENA)) {
  HLASY['p_' + p] = `Písmeno ${t}.`;
  HLASY['k_' + p] = `Ktorý obrázok začína na písmeno ${t}?`;
}
