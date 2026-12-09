# Strážcy klýčú

Samostatná hra pro tablet (bez VR, bez serveru) na `/strazcy/`. Dítě si nastrojí postavičku, na hradě vidí
zámky (výchozí 10) a vydá se po mapě kraje hledat klíče. V každé vesnici je truhlička (Berounsko má 24 vesnic): nejdřív krátká hádanka
na zámku (2–3 možnosti), pak úloha. Za vyřešenou úlohu kousek klíče (výchozí jsou dvě truhly na jeden klíč, tedy 20 truhel na 10 zámků), za nevyřešenou se truhla zamkne
na 1 minutu (nastavitelné) a postavička odejde do sousední vesnice. Klíče se kdykoli vkládají do zámků na hradě; když povolí
všechny, dítě dostane nálepku do sbírky (36 druhů, pak zlaté verze) a hrad se zamkne znovu na další kolo.
Za počet odemčených hradů roste hodnost (Poutník → … → Legenda).

Hra začíná úvodní obrazovkou s názvem (klepnutí na Hrát zároveň odemkne zvuk). Měří se, jak dlouho trvalo
odemknout celý hrad: počítá se jen čas, kdy je hra otevřená a dítě v posledních 2 minutách sáhlo na obrazovku.
Čas se ukáže u nové nálepky (s rekordem), v albu u každé nálepky a na úvodní obrazovce.

Postup se ukládá jen v prohlížeči tabletu (`localStorage`, klíč `marketka-v1` z doby, kdy se hra jmenovala Marketka).

**Pro rodiče:** ozubené kolečko vpravo nahoře, podržet 2 s. Počet zámků, truhliček na jeden klíč, pauza po chybě, počet srdíček
v úloze (kolik chyb se odpustí), která témata se procvičují, zvuk, statistika po tématech a seznam posledních
chyb (co přesně dítě spletlo), úprava postavičky, smazání postupu.

Na tabletu jde stránku přidat na plochu (manifest, spustí se přes celou obrazovku na šířku).

## Soubory

| Soubor | Co dělá |
|---|---|
| `index.html`, `styl.css` | kostra stránky a vzhled |
| `hra.js` | obrazovky, pravidla hry, ukládání |
| `mapa.js` | kreslení mapy na canvas (paralaxa, naklánění domů a stromů, mraky), chůze po cestách, posun a přiblížení prsty |
| `postava.js` | vymyšlená postavička a její volby (kůže, vlasy, oblečení, pokrývka hlavy, brašnička) |
| `ulohy.js` | „motory“ úloh: z dat témat vyrábí konkrétní úlohy a otázky na zámky (bez DOM, testuje se v Node) |
| `ulohy-ui.js` | zobrazení úloh a kontrola každého kroku |
| `rysovani.js` | rýsování trojúhelníkem s ryskou (posun a otáčení prsty, pravítko), obrázky přiložení a kontrola výkresu |
| `nalepky.js`, `zvuky.js` | nálepky a hodnosti, zvuky (WebAudio) a předčítání (speechSynthesis) |
| `data/` | **vyměnitelná data**: mapy a sady úkolů |

## Výměna úkolů (bez programování)

`data/ukoly.json` je seznam sad úkolů; každá sada je seznam témat (souborů). Když je sad víc, rodič je přepíná
v nastavení (nebo odkazem `?ukoly=<id>`). Nová látka = nový soubor tématu a jeho zápis do sady.

```json
{ "baliky": [ { "id": "4-trida", "nazev": "4. třída", "temata": ["ukoly-pravopis.json", "ukoly-pady.json"] } ] }
```

Téma:

```json
{
  "id": "pravopis",
  "nazev": "Vyjmenovaná slova po P a S",      // vidí jen rodič (nastavení, statistika)
  "kouzlo": "Kouzelný nápis",                  // vidí dítě nad úlohou
  "zamena": { "y": "i", "i": "y", "ý": "í", "í": "ý" },
  "ulohy": [ { "typ": "doplnovacka", "vaha": 3, ... }, { "typ": "diktat", "vaha": 1, ... } ],
  "zamky": { ... }
}
```

`vaha` určuje, jak často se daný druh úlohy objeví. Věty a zadání se vybírají náhodně, ale hra si pamatuje posledních
300 použitých a dává přednost těm, které dítě ještě nevidělo (opakují se, až když se vystřídají ostatní). Počty a anglické věty
se generují, takže se prakticky neopakují. Typy úloh:

| typ | data | co dítě dělá |
|---|---|---|
| `doplnovacka` | `vety: ["Kůň klop[ý]tl…"]`, `minMezer`, `nahlas: true` | doplňuje písmena jedno po druhém; špatná možnost ze `zamena`, nebo výslovně `[ý\|í]` (první je správná). S `nahlas` je to krátký diktát: hra text přečte (a tlačítko 🔊 znovu) |
| `diktat` | `vety` jako výše, `moznosti` | hra větu přečte nahlas, dítě vybere správně napsanou ze 2–3 variant (bez českého hlasu v tabletu se vynechá) |
| `urcovani` | `vety: ["Babička dala [vnučce\|3] [jablko\|4]."]`, `moznosti: [{hodnota, popis, napoveda}]`, `minSlov` | u každého zvýrazněného slova vybere hodnotu (pády, ale klidně slovní druhy, rody…) |
| `vyber` | `polozky: [{otazka, moznosti: ["správně", "špatně", …]}]` nebo `generator: "present-casy"` se `slovnik` | obecná otázka s výběrem; generátor dělá věty present simple × continuous (I play × I am playing) podle signálních slov |
| `pisemne` | `operace: "-"` nebo `"×"`, rozsahy `a`, `b`, u odčítání `minPrechodu` | počítá pod sebou zprava, každá číslice se kontroluje hned; u násobení dvojciferným nejdřív mezivýsledky, pak součet. S `prenosy: true` píše i malá čísla „pamatuji si“ a při chybě vidí vysvětlení (7 × 8 + 2 = 58 → píšeš 8, pamatuješ si 5); rodič vidí, jestli chybuje v mezivýsledcích, přenosech, nebo součtu |
| `slozene` | `sablony: [{vyraz: "(a − b) × c", a: [40, 300], …}]`, `max` | nejdřív vybere, co se počítá první, pak zapisuje mezivýsledky; generátor hlídá celá nezáporná čísla |
| `skladani` | `polozky: [{pokyn, predloha, vysledek, navic}]` nebo `generator: "present-simple"` se `slovnik` | skládá větu z kartiček, kartičky navíc jsou chytáky (`Do`/`Does`, `plays`); taky `generator: "present-casy"` |
| `rysovani-postup` | `druhy: ["kolmice", "rovnobezka"]`, `co: ["prilozeni", "poradi", "chyba"]` | vybere správně přiložený trojúhelník, seřadí kroky postupu, nebo najde chybu na hotovém výkresu |
| `rysovani` | `druhy` jako výše | narýsuje kolmici / rovnoběžku bodem A: trojúhelník posouvá a otáčí prsty, u rovnoběžky přiloží pravítko a klouže po něm |

Co platí pro všechny typy: `az: {podtyp: "rysovani-postup", ok: 3}` = úloha se objeví až po 3 zvládnutých úlohách daného
podtypu (nejdřív postup, pak rýsování). `"slovnik": "@sport"` vezme slovník z `slovniky.sport` v tématu (sdílí ho víc úloh).

Zámky truhel (`zamky`): `slova: ["p[y]tel", …]` (chybějící písmeno), `polozky: [{otazka, moznosti}]`,
`generator: "pocty-zpameti"` (násobilka, sčítání a odčítání zpaměti) nebo `generator: "z-uloh"` (otázka se
vyrobí z úloh tématu: jeden pád, jedno písmeno, správná věta ze dvou).

Kontrola po úpravě: `node nastroje/strazcy-test-ulohy.mjs` (vygeneruje stovky úloh a zámků z každého tématu
a ověří je; `-v` vypíše ukázky).

## Komnaty hradu (odměny)

Nápad Markétky: s každým odemčeným hradem se uvnitř otevřou jedny dveře do komnaty. Za dveřmi je ve výchozí verzi jeden díl
pohádky Bob a Bobek – králíci z klobouku na webu České televize.
**Díly z domácího serveru (výchozí):** `"zdroj": "/api/pohadky"` v `odmeny.json`. Server `vrskola-api` si stáhne seznam
pohádek z domácího serveru, vybere jen složku `POHADKY_SLOZKA` („Bob a Bobek“), přeskočí díly čekající na převod
a hře vrátí `{ dily: [{ nazev, ep, video: "/api/pohadky/video/<n>" }] }`. Videa přeposílá on (s podporou Range, jde přetáčet),
takže prohlížeč nikdy nevidí tajný kód ani odkaz na celou sdílenou složku. Díl se přehraje přímo ve hře a po dokoukání
se hra sama vrátí do hradu. Adresa seznamu i s tajným kódem je jen v Secretu (nikdy v repu):

```
kubectl -n vrskola create secret generic vrskola-pohadky --from-literal=seznam='https://<server>/pohadky/<tajný-kód>/seznam'
kubectl -n vrskola rollout restart deployment/vrskola-api
```

**Když domácí server neodpoví:** díly se načítají na pozadí (start hry nečeká); při otevření komnat hra počká a zkusí to
znovu. Odkazy na ČT se při nastaveném `zdroj` nepoužívají (u nás nefungují): v kině se ukáže „zkus to za chvíli“ s tlačítkem
↻ Zkusit znovu. Server si pamatuje poslední seznam, takže krátký výpadek domácího serveru nevadí. Když je v úložišti méně
dílů, než kolik `od` přeskakuje, vezmou se poslední dostupné. Odkazy na ČT (popup okno) zůstávají jen bez `zdroj`.
Volitelně u komnaty `"video": "<adresa pro iframe>"` (zdroj, který vkládání povoluje) nebo `"soubor": "<adresa videa>"`.
Komnaty jsou vidět na hradě, v albu a hned po otevření hradu.

`data/odmeny.json`:

```json
{ "nazev": "Komnaty hradu", "popis": "…", "komnaty": [ { "nazev": "Na ulici", "popisek": "Bob a Bobek 1/39", "odkaz": "https://www.ceskatelevize.cz/porady/…/" } ] }
```

Další díly (nebo úplně jiné odměny) se přidávají na konec seznamu. **Výměna řady:** `"od": 13` = prvních 13 dílů se přeskočí (z domácího serveru i v `komnaty` jsou díly 14–26); když se `od` změní, komnaty začnou znovu zamčené a s každým dalším hradem se otevře jedna. Když soubor chybí nebo je seznam prázdný, komnaty se nezobrazí.

## Výměna mapy

`data/mapy.json` je seznam map (víc map = výběr v nastavení, nebo `?mapa=<id>`). Mapa je JSON v pixelech:

```json
{
  "id": "berounsko", "nazev": "Berounsko", "sirka": 2680, "vyska": 2599,
  "start": "beroun",                                   // město s hradem
  "pozadi": { "barva": "#b7d98b", "obrazek": "data/moje-mapa.jpg" },   // obojí nepovinné
  "mesta": [ { "id": "beroun", "nazev": "Beroun", "x": 1474, "y": 957, "velikost": 3 } ],
  "cesty": [ ["beroun", "tetin"], ["tetin", "srbsko", [[1700, 1150]]] ],   // volitelně body, kudy cesta vede
  "reky": [ { "nazev": "Berounka", "sirka": 16, "body": [[0, 400], …] } ],
  "lesy": [ { "body": [[…], …] } ], "kopce": [ { "x": …, "y": …, "r": 120 } ], "popisky": [ { "text": "Brdy", "x": …, "y": … } ]
}
```

Nejjednodušší je psát mapu v GPS a převést ji: `nastroje/strazcy-berounsko.gps.json` je zdroj Berounska
(souřadnice jsou přibližné, stačí z mapy.cz), převod:

```sh
node nastroje/strazcy-mapa.mjs nastroje/strazcy-berounsko.gps.json > web/strazcy/data/mapa-berounsko.json
```

Nový soubor v `data/` je potřeba zapsat i do `kustomization.yaml` (ConfigMapa `vrskola-strazcy-data`).

## Tajný klíč pro rodiče

Na klávesnici (PC) napište během hry `HOPHOP`: do brašny přibude 10 klíčů (nejvýš tolik, kolik zbývá zámků), takže jde hned vyzkoušet hrad, nálepku a komnaty bez luštění truhel. Kód je na konci `hra.js`.

## Lokálně

```sh
cd web && python3 -m http.server 8000   # → http://localhost:8000/strazcy/
```
