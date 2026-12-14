// Obsah stanic Kockového ostrova (slovensky). Úlohy sa generujú z týchto zoznamov, kód stanic netreba meniť.

// Písmenká: slovo, obrázok (emoji) a prvé písmeno. Iba slová, ktorých prvá hláska je jasne počuť.
export const SLOVA = [
  { id: 'auto', slovo: 'auto', obr: '🚗', p: 'A' },
  { id: 'ananas', slovo: 'ananás', obr: '🍍', p: 'A' },
  { id: 'banan', slovo: 'banán', obr: '🍌', p: 'B' },
  { id: 'balon', slovo: 'balón', obr: '🎈', p: 'B' },
  { id: 'citron', slovo: 'citrón', obr: '🍋', p: 'C' },
  { id: 'dom', slovo: 'dom', obr: '🏠', p: 'D' },
  { id: 'duha', slovo: 'dúha', obr: '🌈', p: 'D' },
  { id: 'gitara', slovo: 'gitara', obr: '🎸', p: 'G' },
  { id: 'hruska', slovo: 'hruška', obr: '🍐', p: 'H' },
  { id: 'had', slovo: 'had', obr: '🐍', p: 'H' },
  { id: 'jablko', slovo: 'jablko', obr: '🍎', p: 'J' },
  { id: 'jahoda', slovo: 'jahoda', obr: '🍓', p: 'J' },
  { id: 'konik', slovo: 'koník', obr: '🐴', p: 'K' },
  { id: 'kohut', slovo: 'kohút', obr: '🐓', p: 'K' },
  { id: 'krava', slovo: 'krava', obr: '🐄', p: 'K' },
  { id: 'lopta', slovo: 'lopta', obr: '⚽', p: 'L' },
  { id: 'lev', slovo: 'lev', obr: '🦁', p: 'L' },
  { id: 'liska', slovo: 'líška', obr: '🦊', p: 'L' },
  { id: 'macka', slovo: 'mačka', obr: '🐱', p: 'M' },
  { id: 'mys', slovo: 'myš', obr: '🐭', p: 'M' },
  { id: 'mesiac', slovo: 'mesiac', obr: '🌙', p: 'M' },
  { id: 'mrkva', slovo: 'mrkva', obr: '🥕', p: 'M' },
  { id: 'nos', slovo: 'nos', obr: '👃', p: 'N' },
  { id: 'noha', slovo: 'noha', obr: '🦵', p: 'N' },
  { id: 'ovca', slovo: 'ovca', obr: '🐑', p: 'O' },
  { id: 'oko', slovo: 'oko', obr: '👁️', p: 'O' },
  { id: 'pes', slovo: 'pes', obr: '🐶', p: 'P' },
  { id: 'prasa', slovo: 'prasa', obr: '🐷', p: 'P' },
  { id: 'ryba', slovo: 'ryba', obr: '🐟', p: 'R' },
  { id: 'raketa', slovo: 'raketa', obr: '🚀', p: 'R' },
  { id: 'slnko', slovo: 'slnko', obr: '☀️', p: 'S' },
  { id: 'slon', slovo: 'slon', obr: '🐘', p: 'S' },
  { id: 'sova', slovo: 'sova', obr: '🦉', p: 'S' },
  { id: 'syr', slovo: 'syr', obr: '🧀', p: 'S' },
  { id: 'tulipan', slovo: 'tulipán', obr: '🌷', p: 'T' },
  { id: 'torta', slovo: 'torta', obr: '🎂', p: 'T' },
  { id: 'ucho', slovo: 'ucho', obr: '👂', p: 'U' },
  { id: 'vlak', slovo: 'vlak', obr: '🚂', p: 'V' },
  { id: 'vcela', slovo: 'včela', obr: '🐝', p: 'V' },
  { id: 'zajac', slovo: 'zajac', obr: '🐰', p: 'Z' },
  { id: 'zmrzlina', slovo: 'zmrzlina', obr: '🍦', p: 'Z' },
];

// Ako hlas číta písmeno (slovenské názvy písmen).
export const PISMENA = {
  A: 'á', B: 'bé', C: 'cé', D: 'dé', G: 'gé', H: 'há', J: 'jé', K: 'ká', L: 'el', M: 'em',
  N: 'en', O: 'ó', P: 'pé', R: 'er', S: 'es', T: 'té', U: 'ú', V: 'vé', Z: 'zet',
};

// Písmená, ktoré sa deťom pletú – dávajú sa spolu na vyšších úrovniach.
export const PODOBNE = { M: 'N', N: 'M', B: 'D', D: 'B', P: 'R', R: 'P', O: 'C', C: 'O', V: 'U', U: 'V', K: 'H', H: 'K', S: 'Z', Z: 'S' };

export const CISLA = ['nula', 'jeden', 'dva', 'tri', 'štyri', 'päť', 'šesť', 'sedem', 'osem', 'deväť', 'desať',
  'jedenásť', 'dvanásť', 'trinásť', 'štrnásť', 'pätnásť', 'šestnásť', 'sedemnásť', 'osemnásť', 'devätnásť', 'dvadsať'];

// Veža z N kociek (genitív sa ťažko skladá, preto celé vety).
export const VEZA = ['', 'z jednej kocky', 'z dvoch kociek', 'z troch kociek', 'zo štyroch kociek', 'z piatich kociek',
  'zo šiestich kociek', 'zo siedmich kociek', 'z ôsmich kociek', 'z deviatich kociek', 'z desiatich kociek'];

// Farby pre stavbu (materiál z textury.js + ako sa farba volá).
export const FARBY = [
  { mat: 'vlnaCervena', nazov: 'červená' },
  { mat: 'vlnaModra', nazov: 'modrá' },
  { mat: 'vlnaZlta', nazov: 'žltá' },
  { mat: 'vlnaZelena', nazov: 'zelená' },
];

// Odmeny: aké kocky dáva ktorá stanica.
export const ODMENY = {
  stavba: ['tehla', 'dosky', 'sklo', 'vlnaBiela'],
  bana: ['kamen', 'zlato', 'diamant', 'kamen'],
  pismenka: ['drevo', 'listie', 'piesok', 'dosky'],
  cesta: ['vlnaCervena', 'vlnaModra', 'vlnaZlta', 'vlnaZelena'],
};
