// Všetko, čo hra hovorí nahlas. Kľúč = názov nahrávky hlasy/<kľúč>.mp3 (nastroje/kocky-hlasy.mjs ich namluví).
// Dlhšie vety sa skladajú z krátkych nahrávok (napr. 'zaciatok' + 'w_macka'), aby ich nebolo treba namlúvať zvlášť.
import { SLOVA, PISMENA, CISLA, VEZA, CITANIE, NAZVY_PISMEN } from './data.js';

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

  // ---------- Kocková hora ----------
  horaIntro: 'Vitaj v kockovej hore! Na každom poschodí sú iné úlohy. Ťukni na poschodie.',
  horaKam: 'Ktoré poschodie skúsime?',
  domVyber: 'Ťukni na figúrku v dedine a môžeš chodiť aj s ňou.',
  vybavaNova: 'Za skvelý výkon dostávaš novú výbavu!',
  vybavaPanel: 'Toto je tvoja výbava. Ťukni na vec a postavička si ju oblečie.',
  vybavaZamknute: 'Túto vec ešte nemáš. Získaš ju za super výkon v hore.',
  vybavaLenPostavy: 'Výbavu si môžu obliecť iba postavičky.',

  poctyIntro: 'Tu počítame sami. Najprv vypočítaj, potom ti ukážem prečo.',
  napisVysledok: 'Vypočítaj a ťukni výsledok na tlačidlách.',
  pozriPreco: 'Pozri sa, ako sa to počíta.',
  plus: 'plus', minus: 'mínus', je: 'je', a: 'a', do: 'do', kolko: 'koľko',
  mame: 'Máme', pridame: 'Pridáme', spoluJe: 'Spolu je to', zoberieme: 'Zoberieme', zostane: 'Zostane',
  doDesat: 'Najprv doplníme do desiatich.', zostaneEste: 'Zostane ešte',
  najprvDoDesat: 'Najprv zoberieme po desať.', potomEste: 'Potom zoberieme ešte',
  kolkoChyba: 'Koľko chýba od', chyba: 'Chýba',
  porovnaj: 'Ktoré znamienko patrí medzi čísla?',
  jeViacAko: 'je viac ako', jeMenejAko: 'je menej ako', jeRovnako: 'je rovnako ako',

  zilaIntro: 'Diamantová žila! Krumpáčom vykopeme správne hrudy.',
  zilaPocet: 'Vykop všetky hrudy s takýmto počtom diamantov:',
  zilaHladame: 'Hľadáme toľko:',
  zilaDesat: 'Vykop vždy dve hrudy, ktoré majú spolu desať diamantov.',
  nieJeDesat: 'To nie je desať.',

  slovaIntro: 'Písmenková žila! Z písmeniek vykopeme slová.',
  slovaUkaz: 'Vykop písmenká tak, ako idú v slove za sebou.',
  slovaZapamataj: 'Pozri sa dobre na slovo. Potom ho vykop spamäti.',
  slovaPocuj: 'Počúvaj slovo a vykop jeho písmenká.',
  saPise: 'sa píše', hladame: 'Hľadáme',

  radyIntro: 'Čo bude ďalej? Nájdi, čo sa opakuje.',
  opakujeSa: 'Pozri, stále dookola sa opakuje to isté.',
  kolkoDalej: 'Aká veža príde ďalej?',
  pribudneJedna: 'Vždy pribudne jedna kocka.', pribudnuDve: 'Vždy pribudnú dve kocky.',
  otocDalej: 'Kam bude ukazovať ďalšia šípka?',
  otacaSa: 'Šípka sa zakaždým otočí rovnako.',

  bludiskoIntro: 'Bludiská v bani! Ťahaj prstom po chodbe a nájdi cestu von.',
  bludiskoVon: 'Nájdi cestu k zelenému východu.',
  bludiskoKluc: 'Dvere sú zamknuté. Nájdi kľúč rovnakej farby.',
  bludiskoPaka: 'Páka otvára a zatvára mreže.',
  bludiskoDiamanty: 'Pozbieraj všetky diamanty, až potom sa otvorí východ.',
  bludiskoPriklad: 'Tieto dvere otvorí iba správny výsledok.',
  bludiskoTma: 'V bani je tma. Svieti iba tvoj lampáš.',
  bludiskoPresne: 'Ani jeden zbytočný krok! Skvelé!',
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

// hora: slová na čítanie, hláskovanie, výbava
for (const w of CITANIE) if (!HLASY['w_' + w.id]) HLASY['w_' + w.id] = velke(w.slovo.toLowerCase()) + '.';
for (const [p, t] of Object.entries(NAZVY_PISMEN)) HLASY['l_' + p] = t;
const VECI = {
  prilba: ['Železná prilba!', 'Zlatá prilba!', 'Diamantová prilba!'], mec: ['Železný meč!', 'Zlatý meč!', 'Diamantový meč!'],
  kusa: ['Železná kuša!', 'Zlatá kuša!', 'Diamantová kuša!'], stit: ['Železný štít!', 'Zlatý štít!', 'Diamantový štít!'],
  lampas: ['Železný lampáš!', 'Zlatý lampáš!', 'Diamantový lampáš!'], brnenie: ['Železné brnenie!', 'Zlaté brnenie!', 'Diamantové brnenie!'],
  koruna: ['Strieborná koruna!', 'Zlatá koruna!', 'Diamantová koruna!'],
};
for (const [id, t] of Object.entries(VECI)) t.forEach((x, i) => { HLASY['v_' + id + (i + 1)] = x; });
