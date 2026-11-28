# Malá násobilka

Denní trénink malé násobilky a dělení pro tablet. Žádný příběh, jen příklady, čas a vidět zlepšení.

## Jak to funguje

- **Příklady:** 100 násobení (`a · b`, a, b = 1…10) a 100 dělení (`a·b : b`). V nastavení jdou vybrat řady a jen násobení nebo jen dělení.
- **Odpověď tužkou:** výsledek se napíše na širokou plochu, číslice vedle sebe. Tahy se rozdělí na číslice podle vodorovného
  překryvu (`psani.js`) a každá se přečte sítí z Dukátů a dostihů (`../dostihy/cislice.js` + `cislice-model.json`).
  Po zvednutí tužky se čte za 1 s (nastavitelné), tlačítko Hotovo přečte hned. Nejisté čtení nabídne možnosti bez trestu.
  Když se odpověď přečte jako chybná, ale správný výsledek byl mezi možnostmi čtení, nabídne se „Psal(a) jsem …, špatně se to přečetlo“.
  Vybrané podoby se ukládají jako vlastní rukopis (`localStorage` `nasobilka-rukopis`, oddělený od Dostihů). Jde přepnout na klávesnici,
  klávesnice počítače (číslice + Enter) funguje vždycky.
- **Čas:** měří se od zobrazení příkladu do posledního zvednutí tužky (čekání na přečtení se nepočítá).
- **Výběr příkladů** (`trenink.js`): každý příklad si pamatuje posledních 6 pokusů. Stav: *zatím nebylo*, *chyba nebo pomalu*,
  *učím se*, *zvládnuto* (3× za sebou správně a medián pod hranicí rychlosti, výchozí 4 s). Slabé mají největší váhu, zvládnuté
  se po pár dnech zase přimíchají, ×1 a ×10 chodí méně. Chybný příklad se vrátí po 2 a po 6 dalších.
- **Den a řada:** aktivní čas tréninku (chvíle bez pohybu delší než 25 s se nepočítá). Denní cíl 5 min (nastavitelné) se počítá do řady
  dní 🔥, po 10 min trénink skončí souhrnem (jde pokračovat). Nesplněný dnešek řadu ještě nepřeruší.
- **Zlepšení mezi dny:** srovnání dvou posledních dnů, graf mediánu času odpovědi po dnech s čarou cíle, graf počtu zvládnutých
  příkladů, kalendář 5 týdnů a tabulka 10×10 (násobení / dělení) obarvená podle stavu s typickým časem.

## Data

Vše jen v zařízení: `localStorage` `nasobilka-v1` (`nast`, `fakta`, `dny`, `rekord`). Nastavení pro rodiče: podržet ⚙️ 2 s.
Testovací háček `window.__nasobilka` (`stav`, `uloha`, `trenink()`, `souhrn()`).

Kontrola logiky: `node nastroje/nasobilka-test.mjs`.

## Nasazení

ConfigMapa `vrskola-nasobilka`, nginx `/nasobilka/`. Hra načítá `/dostihy/cislice.js`, `/dostihy/cislice-model.json`
a `/dostihy/zvuky.js`, takže potřebuje nasazené i Dostihy.
