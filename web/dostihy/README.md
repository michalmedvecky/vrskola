# Dukáty a dostihy

Samostatná hra pro tablet a mobil (bez VR, bez serveru) na `/dostihy/`. Procvičuje **písemné sčítání, odčítání,
násobení a dělení až do 9 cifer**. Kostra (mapa, postavička, panely, nastavení pro rodiče) je převzatá ze
[Strážců klýčú](../strazcy/README.md).

Holčička jezdí na hobbyhorsovi po stylizované mapě Posázaví (Zruč nad Sázavou – Kounice – Ledeč nad Sázavou, 24 vesnic).
V každé vesnici je truhlička: nad ní je vidět, kolik dukátů skrývá (1–5 = obtížnost), po otevření i jaký příklad.
Správně spočítaný příklad = dukáty do měšce (měšec je pořád vidět vlevo nahoře). Při chybě se truhla na chvíli zamkne,
ukáže se správné řešení a holčička odjede do sousední vesnice. Prázdná truhla se po čase znovu naplní (jiná obtížnost a příklad).
Čím dál od Kounic, tím těžší truhly (s trochou náhody).

V **Kounicích** je stáj, obchod a závodiště. Na začátku má hráčka jen starou kobylu Herku: zablácenou, rozcuchanou,
vyhublou, s hlavou dole; na dostizích zakopává o překážky. Za dukáty ji vylepšuje, na dostizích vyhrává další dukáty.

Postup se ukládá jen v prohlížeči (`localStorage`, klíč `dostihy-v1`).

## Systém vylepšení koně

Čtyři vlastnosti, každá má 8 stupňů = 8 věcí v obchodě (kupují se popořadě, ceny rostou, všechno stojí 711 dukátů):

| vlastnost | co dělá v dostizích | jak se projeví na koni |
|---|---|---|
| ❤️ Zdraví | delší sprint, rychlejší oddech, rychlejší zvednutí po zakopnutí | přestane být vyhublá, kulhat a věšet hlavu |
| 💪 Síla | vyšší rychlost a rychlejší rozběh | silnější nohy a hrudník |
| 🦘 Obratnost | delší chvilka, kdy je skok platný (zelený pruh před překážkou je delší), menší šance zavadit | – |
| ✨ Krása | diváci po každém dostihu přihodí dukáty (½ dukátu za stupeň) | koupel (zmizí bláto), lesk, učesaná hříva, lesklá kopyta, mašle, čabraka, třpytivá a zlatá uzdečka |

Proč to není úplně snadné (herní teorie):
- **Rostoucí ceny** (4 → 54 dukátů): první vylepšení je hned (po 2–3 truhlách), další stojí víc, motivace vydrží dlouho.
- **Závislost**: od 3. věci potřebuje síla i obratnost zdravého koně (věc č. *n* chce zdraví aspoň *n* − 2), takže nejde
  „napumpovat“ jednu vlastnost. Krása nic nepotřebuje, ale do dostihů nepomáhá, jen vydělává po troškách → volba „teď hezčí, nebo rychlejší?“.
- **Odpočinek**: po dostihu musí kůň odpočívat, dokud hráčka neotevře 2 truhly (nastavitelné). Dostihy tak nenahradí počítání,
  ale jsou odměna za ně.
- **Tři ligy** s rostoucím startovným a výhrou: Vesnické dostihy (zdarma, 6/3/1), Posázavský pohár (3 → 15/8/3),
  Velká kounická (6 → 32/16/6). U každé hra ukazuje odhad šance (velká / střední / malá).

## Dostihy

Jednoduchá „lineární“ hra z boku: 4 koně (hráčka + 3 soupeři počítače), každý ve své dráze, 5–7 překážek.
- 🥕 **Pobídni** (držet) = sprint, dokud má kůň síly (ukazatel nad tlačítkem). Když síly dojdou úplně, kůň je chvíli
  vyčerpaný a běží pomaleji, dokud nenabere aspoň třetinu. Síly se začnou obnovovat až 0,6 s po puštění pobídky,
  takže rychlé ťukání nedává sprint zadarmo.
- ⤴ **Skoč!** (klepnout, nebo klepnout kamkoli na dráhu) = odraz. Zelený pruh před překážkou ukazuje, kdy je skok platný.
  Přesně uprostřed = „Perfektní skok!“ a malé zrychlení; brzo / pozdě / bez skoku = kůň zakopne a zpomalí.
- Na PC: mezerník nebo šipka nahoru = skok, šipka doprava nebo Shift = pobídka.

Výsledek = vlastnosti koně + jak dobře hráčka skáče a šetří síly + náhoda (forma dne, zavadit jde i při dobrém skoku).
Soupeři se mírně přizpůsobují (kdo hráčce hodně uteče, trochu zvolní), v rodičovském nastavení jde přizpůsobení zesílit.

Vyvážení je ověřené simulací (`node nastroje/dostihy-vyvazeni.mjs`): robot skáče s náhodnou chybou odrazu
(dobrý hráč σ 0,07 s, průměrný 0,12 s, slabší 0,18 s). Stupeň koně = stejný stupeň zdraví, síly i obratnosti.
Šance na 1. místo / na stupně vítězů, průměrný hráč (300 závodů na buňku):

| stupeň koně | Vesnické | Posázavský pohár | Velká kounická |
|---|---|---|---|
| 0 (stará Herka) | 14 % / 68 % | 0 % / 3 % | 0 % / 0 % |
| 2 | 85 % / 100 % | 1 % / 44 % | 0 % / 2 % |
| 4 | 99 % / 100 % | 23 % / 93 % | 0 % / 38 % |
| 6 | 100 % | 76 % / 100 % | 15 % / 93 % |
| 8 (vše koupeno) | 100 % | 98 % / 100 % | 67 % / 100 % |

Takže: se starou Herkou jde vyhrát vesnické dostihy (dobrý skokan asi každý 4. závod), a i s nejlepším koněm jde prohrát
Velkou kounickou. Kdo drží pobídku pořád a nehlídá síly, dopadne hůř (sloupec „pořád pobízí“ ve výpisu).
Síla soupeřů každé ligy je v `data/dostihy.json` (`souperi` = rozsah stupňů pro slabšího, středního a silného soupeře,
`presnost` = jak přesně skáčou, `pomoc` = jak moc čekají na slabšího hráče). Po úpravě znovu pustit simulaci.

## Stáj, hříbata a chov

Když má kůň všechno koupené, hra pokračuje chovem. Ve stáji jsou **3 boxy**, další koně můžou být na pastvině
(nezávodí, ale zůstávají ve sbírce a jdou vrátit). Každý kůň má **vlastní odpočinek**, takže s víc koňmi se dá závodit
častěji, ale truhly jsou pořád potřeba (každá otevřená truhla ubere odpočinek všem koním a krmí hříbata).

**Hřebčín** (`data/chov.json`, `chov.js`): vlastní kůň + partner opačného pohlaví z hřebčína (každý den 4 jiní, vždy aspoň
jeden levný). Cena 25–190 dukátů. Hříbě:
- zdědí **talent** v síle, zdraví a obratnosti (0–2 ⭐). Talent zvedá strop vlastnosti z 8 na 9 nebo 10; hvězdné stupně
  se kupují v obchodě (⭐ věci, 70–100 dukátů). Talent = talent partnera + talent vlastního koně + 1, když má vlastní
  kůň tu vlastnost na maximu (≥ 4 → ⭐⭐, ≥ 2 → ⭐), s 20% šancí o stupeň víc a 15% o stupeň míň. Plný talent ⭐⭐
  se tak dá vychovat nejdřív ve druhé generaci.
- zdědí **kresbu** (lysina, ponožky, strakáč, jablíčka, tygřík) od jednoho z rodičů, výjimečně novou, a **vzácnou barvu**
  (zlatá, stříbrná, perleťová) asi v ⅓ případů od rodiče se vzácnou barvou, jinak jen zázrakem (2 %).
  Objevené kresby a barvy se sbírají v **atlasu srstí** (8 políček).
- umí po rodičích první dva stupně zdraví, síly a obratnosti a je vykoupané; pak musí **vyrůst: 10 truhel** (do té doby
  nezávodí a netrénuje, jen se může parádit).

## Šampionát Zlatá podkova

Čtvrtá „liga“ v nabídce dostihů (`data/dostihy.json` → `sampionat`, `sampionat.js`): seriál **4 kol** proti stálým
čtyřem soupeřům (Šafrán, Polárka, Kapitán, Duha), body 10/7/5/3/1, startovné 10. Po čtvrtém kole dostanou tři nejlepší
podkovu do **vitríny** a 120/60/30 dukátů; po medaili začíná těžší sezóna (soupeři o 0,4 stupně silnější, nejvýš
4× = od 5. sezóny už nerostou). Soupeři tu na hráčku nečekají (bez přizpůsobení) a skáčou přesněji. Startovat jde
s koněm, který má zdraví, sílu a obratnost v průměru aspoň 6. V každém kole může běžet jiný kůň ze stáje.

Vyvážení (`node nastroje/dostihy-sampionat.mjs`), průměrný hráč σ 0,12: šance vyhrát kolo / celou sezónu / být na stupních

| kůň | sezóna 1 | sezóna 2 | sezóna 3 | sezóna 5 |
|---|---|---|---|---|
| 8 (Herka, vše koupeno) | 13 / 11 / 62 % | 8 / 3 / 33 % | 5 / 1 / 12 % | 1 / 0 / 3 % |
| 9 (talent ⭐ všude) | 34 / 49 / 92 % | 29 / 36 / 85 % | 16 / 14 / 56 % | 6 / 2 / 22 % |
| 10 (talent ⭐⭐ všude) | 66 / 92 / 100 % | 54 / 84 / 99 % | 45 / 69 / 97 % | 22 / 26 / 71 % |

Takže s Herkou jde první podkovu vybojovat (hlavně bronz a stříbro), na vyšší sezóny je potřeba vychovat koně s talentem.

## Statek v Kounicích

V Kounicích je tlačítko **🏡 Statek**: velká animovaná scéna a tři záložky s věcmi na koupení (`data/statek.json`, kreslí `statek.js`).
Je to hlavně na utrácení a radost, užitek mají jen stavby:

| Stavba | Úrovně (cena) | Užitek |
|---|---|---|
| 🏡 Dům | chaloupka → selský statek 120 → velký statek 260 → zámeček 480 | jen vzhled, zámeček má korunku 👑 |
| 🐴 Stáj | 3 boxy → 4 boxy 70 → 5 boxů 140 → 6 boxů a seník 220 | o box víc za každou úroveň |
| 🏇 Jízdárna | žádná → písková 160 → s překážkami 300 | kůň po dostihu odpočívá o 1 truhlu méně (aspoň 1); hříbata vyrostou za 7 truhel místo 10 |

K tomu 11 zvířátek (12–120 dukátů, pobíhají po dvoře, pasou se na louce, kachny plavou v rybníčku) a 9 ozdob zahrady
(tulipány až větrný mlýn, 10–150). Na louce se pasou vlastní koně (hříbata jsou menší) a jeden trénuje v jízdárně.
Všechno dohromady stojí 2 680 dukátů. Kamarádky v klubu můžou statek navštívit (tlačítko 🏡 u jejich karty).

## Spolu s kamarádkami (každá na svém tabletu)

Tlačítko 👭 nahoře. Potřebuje server `vrskola-api` (soubor `server/dostihy.mjs`, cesta `/api/dostihy`); bez něj hra
normálně funguje, jen 👭 hlásí, že server není dostupný.

- **Profil**: holčička napíše jméno, server vrátí id a tajný token (tablet si je pamatuje v localStorage `dostihy-spolu`).
  Postup hry se po každé změně (s 8s zpožděním a při uspání tabletu) **zálohuje na server**. V rodičovském nastavení je
  **kód obnovy**: na jiném tabletu ho stačí vložit do „Obnovit“ a vrátí se profil i celý postup.
- **Klub**: jedna založí klub a dostane 6znakový kód (bez záměnných znaků 0/O, 1/I/L), kamarádka ho napíše. V klubu je
  nejvýš 8 holek. Vidí se koně kamarádek (vizitka: kůň, počet koní, výhry, poháry) a kdo je zrovna online.
- **Zprávy**: psaní i rychlé zprávy a smajlíky jedním klepnutím, nejvýš 200 znaků, chat drží posledních 200 zpráv.
  Rodiče můžou v nastavení smazat celý chat klubu. Nová zpráva mimo klub = bublina a červený odznak na 👭.
- **Dárky**: 🎁 u kamarádky pošle 5–100 dukátů; nejvýš 300 dukátů za den. Kamarádka je dostane, hned jak má hru
  zapnutou (dukáty přiletí do měšce). Dárky se nepočítají do „vyděláno“ ve statistice.
- **Společný dostih**: „Pozvat na dostih“ → výběr ligy → kamarádky dostanou pozvánku (i mimo klub, kdekoli na mapě).
  Až se přidají (nejvýš 4 holky + 3 počítačoví soupeři), zakladatelka klepne na Start a dostih začne na všech tabletech
  naráz (server určí semínko a čas startu; 2 s „Připravit…“ a 3 s odpočet). Startovné se neplatí, výhra i odpočinek
  koně jsou jako u obyčejného dostihu té ligy, soupeři na nikoho nečekají.

Jak se dostih synchronizuje: počítačové soupeře počítá každý tablet sám, ale **stejně**. Každý kůň má vlastní generátor
náhody ze semínka a svého pořadí a simulace běží po pevných krocích 1/60 s podle serverového času (`Zavod` v `dostihy.js`,
`KROK`). Svého koně řídí každá sama a jeho polohu posílá ~8× za sekundu; kamarádčin kůň se kreslí 0,3 s pozadu a plynule
mezi přijatými polohami (`pridejVzorek`, `nastavVzdalene`). Čas v cíli si každý tablet hlásí sám, pořadí je proto na
všech tabletech stejné. Když se kamarádka odpojí, dostih skončí 30 s po mém doběhu a ona se zařadí podle poslední polohy.

Server si nic nepočítá za děti: dukáty jsou dál jen na tabletu, server hlídá jen limity dárků. Data: `/data/dostihy/db.json`
(profily s otiskem tokenu, kluby, zprávy, dárky) a `/data/dostihy/zalohy/<id>.json` (zálohy postupu, desítky kB).

| API `/api/dostihy/…` | |
|---|---|
| `POST /hrac {jmeno}` | nový profil → `{id, token}`; dál hlavička `X-Hrac: <id>.<token>` |
| `GET /ja`, `POST /jmeno`, `DELETE /hrac` | profil |
| `PUT /zaloha {stav, vizitka}`, `GET /zaloha` | záloha postupu |
| `POST /klub/novy`, `POST /klub/vstup {kod}`, `POST /klub/opustit`, `GET /klub` | klub |
| `POST /zpravy {text}`, `DELETE /zpravy` | zprávy |
| `POST /dar {komu, dukaty}`, `POST /dar/vyzvednout {id}` | dárky |
| `POST /vyzva {obtiznost, pocet}`, `POST /vyzva/odmena` | výzva týdne (těžké truhly za celý klub) |
| `GET /proud?hrac=<id>.<token>` | živé události (SSE): `ahoj`, `clen`, `zprava`, `smazano`, `dar`, `dekuji`, `zavod`, `pozice` |
| `POST /zavod/novy`, `/zavod/<id>/pridat`, `/odejit`, `/start`, `/pozice`, `/cil` | společný dostih (jen v paměti, 15 min) |

`/proud` a `/pozice` jsou mimo omezovač požadavků (300 za minutu na IP), protože obě holky bývají za stejnou IP.

## Těžké truhly se vyplatí

Dřív dala truhla tolik dukátů, kolik měla obtížnost (1–5), a holky zjistily, že pět jedniček je rychlejších než jedna pětka.
Teď (`data/ukoly.json` → `odmeny`, dá se měnit bez programování):

| obtížnost | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|
| dukáty | 1 | 2 | 4 | 7 | 12 |
| zlaté podkovičky | – | – | – | 1 | 2 |
| ubere koním odpočinku (a přidá hříbatům růstu) | 1 | 1 | 2 | 2 | 3 |

- Za příklad **bez jediné chyby** +1 dukát.
- Od obtížnosti 4: **první chyba se nepočítá** (🛡️ u srdíček), po neúspěchu se truhla **nezamkne** (jde to hned zkusit
  s jiným příkladem) a za aspoň **půlku vyřešených kroků** je půlka dukátů.
- **Zlaté podkovičky** (druhá měna, HUD vedle dukátů) jsou jen z těžkých truhel a z výzvy týdne. Jen za ně (spolu s dukáty)
  jdou koupit nejlepší věci: hvězdné stupně v obchodě (2–3), vzácní partneři Zlatohřivák a Perla (3), na statku zámeček (3),
  jízdárna s překážkami, páv a větrný mlýn (2). Pole `podkovy` u věci v datech.
- **Výzva týdne v klubu** (👭): spolu vyřešit 6 těžkých truhel na holku (aspoň 10) od pondělí do neděle; každá si pak
  vyzvedne 30 dukátů a 2 podkovičky. Bez internetu se vyřešené truhly počítají a pošlou se po připojení.

## Úlohy

| operace | obtížnost 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|
| + sčítání | 3 + 2–3 cifry | 4 + 3–4 | 5–6 + 4–6 | 7 + 5–7 | 8–9 + 7–8 |
| − odčítání | 3 − 2–3 | 4 − 3–4 | 5–6 − 4–6 | 7 − 5–7 | 8–9 − 6–9 |
| × násobení | 2–3 × 1 cifra | 4 × 1 | 3–4 × 2 | 5–6 × 2 | 5–6 × 3 |
| : dělení | 2–3 : 1 cifra, beze zbytku | 4 : 1, beze zbytku | 5–6 : 1, se zbytkem | 4–5 : 2 | 7–9 : 2 |

Výsledek má vždy nejvýš 9 cifer. U sčítání a odčítání je zaručený minimální počet přechodů přes desítku (`minPrechodu`).
- **Pod sebou** (+, −, ×): píše se zprava, každá číslice se kontroluje hned. Nad sloupcem se po napsání číslice ukáže
  přenos („1 si pamatuj“, u odčítání česká metoda doplňováním); jde vypnout v nastavení. Násobení víceciferným: nejdřív
  mezivýsledky (každý o místo doleva), pak součet.
- **Dělení** po česku: „Kolikrát se 7 vejde do 45?“ → číslice podílu, „Kolik zbude?“ → zbytek se napíše pod číslo
  a připíše se k němu další číslice dělence. Poslední zbytek je zbytek dělení.
- Po chybě ubude srdíčko a objeví se nápověda přesně k tomu kroku (např. `7 + 5 + 1 = 13 → napiš 3, 1 si pamatuj`,
  `6 × 7 = 42 – to je víc než 40, zkus menší číslo`). Srdíček je podle nastavení (výchozí 2), u obtížnosti 3+ o jedno, u 5 o dvě víc.

### Psaní tužkou

Výchozí zápis čísel je **psaní tužkou nebo prstem** na psací plochu vedle příkladu (v nastavení jde přepnout na číselnou
klávesnici). Po zvednutí tužky a chvilce (0,9 s) se číslice přečte a zapíše do políčka.
- Čte ji malá konvoluční síť přímo v prohlížeči, bez internetu (`cislice.js`, váhy `cislice-model.json`, 140 kB, int8).
  Natrénovaná na MNIST + syntetických českých jedničkách s náběhem a sedmičkách s čárkou
  (`nastroje/dostihy-cislice-synt.py`, `nastroje/dostihy-cislice-trenink.py`), na testu MNIST 99,4 %.
- Když si čtení není jisté, zeptá se „Co jsi napsala? 1 / 7 / ✏️ Znovu“ – nejistota se nikdy nepočítá jako chyba
  a nabídka se ukazuje bez ohledu na to, jestli je odpověď správně (neprozradí výsledek).
- Vybraná podoba se uloží jako vzorek rukopisu. V nastavení je **„Naučit hru můj rukopis“**: každá číslice dvakrát;
  hra pak čte podle vnitřních rysů sítě i vlastní vzorky (localStorage `dostihy-rukopis`, nejvýš 12 na číslici).
- Jakmile tablet ohlásí stylus (Apple Pencil, S Pen), dotyky prstem a dlaní se na ploše ignorují.
- Klávesnice počítače funguje pořád (číslice, Enter, Backspace).

Rozsahy jsou v `data/ukoly.json` (počty cifer `[od, do]` pro každou obtížnost), takže jdou měnit bez programování.

## Pro rodiče

Ozubené kolečko vpravo nahoře, podržet 2 s: které operace se počítají, nejnižší a nejvyšší obtížnost truhel, srdíčka,
pauza po chybě, za jak dlouho se prázdná truhla naplní (výchozí 15 min), odpočinek koně po dostihu, jak moc soupeři čekají,
přenos nad sloupcem, psaní tužkou / klávesnice a učení rukopisu, zvuk, hraní spolu (kód obnovy, záloha, smazání chatu, odpojení tabletu), statistika (podle operací a obtížností), poslední chyby, úprava postavičky, smazání postupu.
Tajný kód: napsat na klávesnici `HOPHOP` = 20 dukátů (na zkoušení obchodu a dostihů).

## Soubory

| Soubor | Co dělá |
|---|---|
| `index.html`, `styl.css` | kostra stránky a vzhled |
| `hra.js` | obrazovky, truhly, dukáty, Kounice (stáj, obchod, výběr dostihu), nastavení, ukládání |
| `mapa.js` | mapa na canvasu (ze Strážců: paralaxa, cesty, posun a přiblížení prsty), závodiště a stáj v Kounicích, truhly s dukáty |
| `postava.js` | holčička (ze Strážců, přidaná jezdecká helma) a hobbyhorse s volbami (barva, hříva, uzdička, ozdoba, tyč) |
| `kun.js` | závodní kůň: vlastnosti z koupených věcí, kreslení z boku podle zdraví, síly a krásy, jezdkyně |
| `ulohy.js` | generátory příkladů podle obtížnosti, přenosy, kroky písemného dělení (bez DOM, testuje se v Node) |
| `ulohy-ui.js` | počítání pod sebou a písemné dělení s kontrolou každého kroku a nápovědou; psací plocha a klávesnice |
| `cislice.js`, `cislice-model.json` | rozpoznávání psaných číslic (síť v čistém JS) a vzorky rukopisu |
| `dostihy.js` | simulace dostihu (bez DOM, testuje a vyvažuje se v Node) |
| `chov.js` | dědičnost hříbat (talent, kresba, vzácná barva) a partneři dne v hřebčínu |
| `sampionat.js` | šampionát Zlatá podkova: soupeři sezóny, body, tabulka |
| `dostihy-ui.js` | obrazovka dostihu: kreslení, tlačítka, klávesnice; společný dostih (kamarádky ze sítě) |
| `statek.js` | statek v Kounicích: animovaná scéna a efekty staveb (boxy, odpočinek, růst hříbat) |
| `spolu.js` | hraní spolu: profil, klub, zprávy, dárky, společný dostih (síť a SSE, bez DOM) |
| `zvuky.js` | zvuky (WebAudio, ze Strážců + mince, kopyta, skok) |
| `data/` | **vyměnitelná data**: mapa, rozsahy příkladů, obchod, dostihové ligy a šampionát, hřebčín, statek |

Mapa se píše v GPS a převádí stejným nástrojem jako Berounsko:

```sh
node nastroje/strazcy-mapa.mjs nastroje/dostihy-posazavi.gps.json > web/dostihy/data/mapa-posazavi.json
```

Souřadnice jsou přibližné a mapa je stylizovaná; Kounice jsou herní centrum mezi Zručí a Ledčí na Sázavě.

Kontrola po úpravě dat: `node nastroje/dostihy-test.mjs` (stovky příkladů ze všech operací a obtížností, obchod, mapa,
dostihy; `-v` vypíše ukázky). Nový soubor v `data/` je potřeba zapsat i do `kustomization.yaml` (ConfigMapa `vrskola-dostihy-data`).

## Lokálně

```sh
cd web && python3 -m http.server 8000   # → http://localhost:8000/dostihy/
# i s hraním spolu (server s API):
cd server && STATIC_DIR=../web DATA_DIR=/tmp/dostihy-data node server.mjs   # → http://localhost:8081/dostihy/index.html
```
