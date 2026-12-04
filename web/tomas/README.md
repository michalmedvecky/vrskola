# Tomášova mise

Doučovací aplikace pro osmáka, který kvůli nemoci zameškal výuku. Adresa po nasazení: `/tomas/`. Běží v prohlížeči
na PC, tabletu i telefonu, bez serveru. Postup je jen v `localStorage` (klíč `tomas-v1`); záloha a přenos na jiné
zařízení jdou v souhrnu pro rodiče (💾 Záloha / 📂 Načíst zálohu). Žádné zvuky.

## Jak to běží

Základna (domovská obrazovka) ukazuje **Dnešní misi** (doporučené téma z matematiky, Věty dne, doporučená planeta
z češtiny), planety po předmětech s kruhovým **ukazatelem porozumění**, hodnost, ⚡ body a 🔥 řadu dní.

Každá planeta (téma) má tři kroky:

1. **Brief** – pár karet s výkladem (robot Kvído), mezi nimi krátké „Rozumíš?“ otázky s vysvětlením.
2. **Trénink** – kola po 8 úlohách. Dovednosti se otevírají postupně (dokud neumí první, další chodí jen zřídka),
   slabší dovednosti chodí častěji. Chyba = druhý pokus (u typických chyb konkrétní rada, „pasti“), pak postup
   řešení a podobná úloha se za 2 úlohy vrátí. 💡 Nápověda ukáže první krok (úloha se počítá jen částečně).
3. **Souboj s kometou Popletou** – od 60 % porozumění; 6 úloh bez nápovědy, smí 1 chybu. Výhra = ⭐ na planetě.

**Věty dne:** 5 vět denně na celý rozbor (podmět, přísudek, předmět, přívlastek), nejdřív věty, které ještě nedělal.

## Úkoly od učitelů a Velká výzva

- **Úkoly** (`data/ukoly.json`): karta nahoře na základně, ukazuje se od `od` do `do`. Typy: `rucne` (vnější web, např.
  Umíme to – Tomáš odškrtne sám, +15 ⚡), `sada` (splněno, když projde všechny otázky pevné sady, např. příklady z hodiny),
  `tema` + `uloh` (počet úloh tréninku v tématu, bez pevných sad). Ruční úkol může mít `pozn` (text pod ním). Stav vidí i rodiče.
- **Pracovní listy** (`listy` v `data/ukoly.json`): zadání od učitelky, které Tomáš vyplní přímo v aplikaci (ukládá se
  samo, jde vytisknout). Sekce s `min` musí mít aspoň tolik vyplněných odpovědí, `radek: true` = jednořádková pole.
  Úkol `{ "list": "pujcky" }` se splní sám. Rodiče vidí stav listu v souhrnu.
- **Album vesmírných karet** (`album` v `data/vyzva.json`): další motivace po Velké výzvě. Každá planeta má kartu
  vymyšleného tvora, získá se za porozumění aspoň `prah` (85 %) a poraženou kometu. Karta zůstane, ale bledne, když planeta
  spadne pod prah. `cile`: Tomáš si vybere jeden cíl (teď 90 % → balíček Pokémon karet, nebo 97 % → hra na
  Nintendo Switch). Splněno, když má všechny karty z `predmety` (mat + čj) a jejich planety jsou najednou nad prahem cíle.
  Když splní nižší cíl a ještě nevybral, aplikace se zeptá: vzít odměnu hned, nebo jít dál. Plus legendární karty
  (7 dní v řadě, 10 komet). Úkol typu `tema` může mít `dovednosti` (počítají se jen vybrané).
- **Příslovečné určení:** značky `[pum]` místa, `[puc]` času, `[puz]` způsobu, `[pus]` míry, `[pup]` příčiny, `[puu]` účelu.
  Věta s druhem PU musí mít označená všechna slova (kromě předložek a spojek) – používá se i s perem PU a ve Větách dne.
- **Testy:** téma s `"test": "RRRR-MM-DD"` má na planetě žlutý štítek „📝 test 7. 12.“ až do dne testu
  (teď chemie – opakování a alkeny 7. 12., přírodopis – nerosty a uhličitany 8. 12.).
- **Příklady v textech:** Tomáše baví iPhone Duo, proto ho výklady a některé generované úlohy používají jako vzorový předmět
  (zadání od učitelů se nemění).
- **Pevné sady:** `data/cermat.json` a `data/finance.json` (příklady od paní učitelky). Sada s `vporadi: true` jde
  v pořadí, úlohy mohou mít `kontext` (společné zadání z `kontexty`) a `tolerance` (zaokrouhlení).
- **Velká výzva** (`data/vyzva.json`): odměna od rodičů, když jsou všechna témata vybraných předmětů **najednou** nad
  prahem (teď matematika + čeština nad 90 % → balíček Pokémon karet od táty). Na základně je ukazatel s čipy témat,
  na planetě „do výzvy chybí X %“, po kole posun. Při splnění oslava a datum se zapíše natrvalo (`st.vyzva`).

## Metrika porozumění

Každá dovednost má skóre 0–1: napoprvé bez nápovědy `s += (1 − s) · 0,34`, s nápovědou/napodruhé `· 0,08`,
chyba `s · 0,6`. Po 3 dnech bez procvičení klesá o 3 % denně. Porozumění tématu = 10 % za brief + 90 % průměr
dovedností. Úrovně: Začínám, Rozumím (30 %), Umím (60 %), Mistr (85 %).

## Souhrn pro rodiče

Tlačítko 👪 na základně: čas (aktivní, jen když je vidět úloha nebo brief a dítě bylo do 90 s aktivní), dny,
úspěšnost, graf 14 dní, tabulka témat (porozumění, stav, úlohy, čas, naposledy), slabé dovednosti, chycené pasti,
záměny větných členů, posledních 10 chyb (zadání, jeho odpověď, správně), doporučení. Tisk / PDF a kopie textu.

## Soubory

| soubor | co dělá |
|---|---|
| `hra.js` | obrazovky a ovládání |
| `jadro.js` | stav, metrika, výběr dovedností, řada dní, odznaky, souhrn pro rodiče (bez DOM) |
| `kurz.js` | spojí data a vyrobí úlohu pro dovednost |
| `mat.js` | 41 generátorů matematických úloh, kontrola odpovědí (čísla, poměry, volby), pasti |
| `cj.js` | věty se značkami, kontrola rozboru, úloha „urči větný člen“ |
| `kresby.js` | vymyšlené postavičky (robot Kvído, kometa Popleta) a prstenec |
| `data/mat.json`, `cj.json`, `bonus.json` | témata: briefy, dovednosti, otázky |
| `data/cermat.json` | 28 vlastních úloh ve stylu přijímaček (ne kopie testů) |
| `data/finance.json` | příklady od paní učitelky (Vánoční nákupy), týden finanční gramotnosti |
| `data/ukoly.json`, `data/vyzva.json` | úkoly od učitelů, Velká výzva s odměnou |
| `data/vety.json` | věty na rozbor |

**Zápis věty:** `Malý[pk] pes[po] hlasitě[pu] štěká[pr].` – `po` podmět, `pr` přísudek, `pt` předmět, `pk`/`pn`
přívlastek shodný/neshodný, `pu` příslovečné určení (nebarví se). `{my} Jedeme[pr] na hory[pu].` = nevyjádřený
podmět. Předložky a spojky bez značky jsou neutrální. Místo textu může být `{ "v": "...", "pozn": "vysvětlení" }`.

**Dovednost** v JSONu: `gen` (generátor z `mat.js`), `geny` (náhodně z více), `zdroj: "cermat"`,
`typ: "teorie"` (otázky tématu), `typ: "rozbor"` s `pera` a filtrem `vety: { musi, bez }` (zvláštní značky `nevyj`,
`pr2`, `pa`), `typ: "urci"` s `moznosti`.

Kontrola dat a logiky: `node nastroje/tomas-test.mjs`. Ladění v prohlížeči: `window.__tomas`, aktuální úloha
`window.__tomasUloha`.
