# VR škola

Na kořeni webu (`web/index.html`, `/`) je **rozcestník všech her**: karty po předmětech, filtr podle zařízení (Quest / tablet / počítač),
naposledy hrané a rychlé odkazy na sady VR hry. Novou hru přidáš jedním řádkem do pole `HRY` v `web/index.html`
(ikona se bere z `<cesta>ikona.svg`). Původní VR hra níže běží na **`/vr/`** (`web/vr/index.html`, ConfigMapa `vrskola-vr`);
sdílené soubory (three.js, `sada.js`, `sady/`, `portrety/`, `pisma/`, `api/`) bere z kořene přes `<base href="/">`.
Staré odkazy s parametry hry (`/?rezim=mece`, `/?sada=…`, `/?cviceni=1`, `/?souboj=1`, `/?cas=…`) nginx přesměruje na `/vr/?…`.

VR hry pro Oculus Quest 2 na procvičování vyjmenovaných slov, shody přísudku s podmětem, malé násobilky a čínských slovíček (WebXR, three.js 0.160 přibalené).
Hry jsou „framework“: co se procvičuje, určuje vyměnitelná **sada zadání** v `web/sady/` (vyjmenovaná slova jsou
jedna z nich, `web/sady/vyjmenovana.json`; dál slovenská vybrané slová a devět sad slovenského pravopisu `sk-*.json` (s/z, spodobovanie, ä, y/i, koncovky, mäkčene, dĺžne, dvojhlásky, veľké písmená), shoda přísudku s podmětem `shoda.json`, malá násobilka
`nasobilka.json` a čínská slovíčka `cinstina.json`). Novou sadu (jiný jazyk, slovíčka, předmět) jde přidat bez programování,
viz [`web/sady/README.md`](web/sady/README.md). Sada určuje i texty v menu a portréty na zdech Bludiště.
Přesunuto z repa `smartoped` (`web/vr/`), stav včetně pauzy a tlačítka Opustit VR.

## Garnataurus – Záchrana v údolí

Na **/garnataurus/** čeká šest kapitol 3D hry pro jednoho hráče na počítači nebo tabletu. Hráč stopuje mládě, ošetří ho, odláká raptory a doprovodí Garnataura k řece. [Ovládání, podklady a sestavení](nastroje/garnataurus/README.md).

## Závršský mlýn v Čejově

Na **`/mlyn/`** je 3D prohlídka mlýna a pilnice pro počítač, tablet i WebXR. Tlačítko **Výklad** nebo klávesa **V** spustí českou komentovanou prohlídku. V brýlích použijte pravý úchop, poté A a B. [Příprava výuky, zdroje, offline verze a sestavení](nastroje/mlyn/README.md).

## Režimy

- **Střelnice** – pravá (zelená) pistole střílí správně napsaná slova, levá (červená) špatně napsaná; max 42 slov ve 360°.
- **Meče** – slova letí po dráze proti hráči, zelený meč seká správná, červený špatná (`?rezim=mece`).
- **Doplňovačka** – karty s mezerou místo y/i, hráč vystřelí správné písmeno (`?rezim=karty`).
- **Bludiště** – hráč chodí 3D bludištěm; na každé křižovatce jsou dvě šipky se slovem (jedno napsané správně,
  druhé špatně). Správná cesta vede dál, špatná do slepé uličky, kde čeká příšera a honí hráče. Příšeru jde
  rozseknout mečem, pak z ní vyletí správně napsané slovo; nebo se dá utéct zpátky ke křižovatce
  (`?rezim=bludiste`). Správná volba +1, špatná −1. Ovládání: ve VR levá páčka chůze, pravá páčka otáčení
  po 30° skocích, meče v rukou; na počítači W/S nebo ↑/↓ chůze, A/D nebo ←/→ otáčení (Q/E úkrok), klik nebo
  mezerník seká; na tabletu tlačítka ▲▼ a ◄►, seká ⚔ nebo klepnutí, rozhlížet se jde i tažením prstu.
  Meč se ukáže, až když příšera honí hráče. Chůze má zvuk kroků a jemné pohupování (ve VR jen náznak), držením
  páčky / klávesy se krok během ~2 s zrychlí (VR 2,8 → 4,6 m/s, počítač 3,6 → 6,5 m/s). Zdi jsou cihlové, podlaha
  kamenná (textury se kreslí v prohlížeči, žádné soubory). Proti nevolnosti: otáčení po skocích a při chůzi se zúží zorné pole.
  Po zdech náhodně visí portréty (určuje je sada; u vyjmenovaných slov velikáni češtiny (Hus, Dobrovský, Jungmann, Šafařík, Palacký, Mácha, Němcová)
  v rámu s mosaznou jmenovkou); jsou to volná díla Jana Vilímka, zdroje v `web/portrety/ZDROJE.md`. V k3s jsou
  ve vlastní ConfigMapě `vrskola-portrety` (nginx je servíruje z `/portrety/`). U Malé násobilky visí velcí matematici
  (Pýthagorás, Eukleidés, Archimédés, Fibonacci, Descartes, Pascal, Newton, Leibniz, Euler, Gauss, Bolzano, Ada Lovelace,
  Emmy Noether), zdroje ve `web/portrety-matematici/ZDROJE.md`, ConfigMapa `vrskola-portrety-matematici` (`/portrety-matematici/`).
  Když hráč zvolí správnou cestu, na boční zeď chodby za zatáčkou (z křižovatky není vidět) se občas pověsí malá
  cedulka se správně napsaným slovem: vždy to, které hráč právě spletl, jinak některé z už odehraných (každé nejvýš
  dvakrát). Nenápadné opakování; v Souboji třídy se cedulky nevěší, aby měly všechny děti stejné podmínky.

Každý režim jde hrát **na body**, nebo jako **Cvičení** (přepínač v menu, `?cviceni=1`): správně napsaná slova
jsou zelená, špatně napsaná červená (v Doplňovačce je zelené správné písmeno). Body se nepočítají ani nezapisují
do tabulky, na konci je jen statistika správně / nesprávně.

**Souboj třídy** (třetí přepínač v menu, `?souboj=1`): online tabulka TOP 5 pro každý režim, společná pro všechny děti.
Dítě zadá přezdívku (headset si ji pamatuje), všichni hrají stejně dlouho (`SOUBOJ_CAS`, výchozí 5 min) a výsledek se
pošle na mini server v `server/` (viz níže). V tabulce má každé jméno jen svůj nejlepší výsledek.

Hra trvá 5 minut (`?cas=30` zkrátí), tabulka 3 nejlepších se ukládá v prohlížeči headsetu. Pauza: B/Y (Esc na počítači).
Na počítači jde hrát myší (levé/pravé tlačítko, šipky otáčí).

## Strážcy klýčú (tablet, `/strazcy/`)

Samostatná hra pro tablet bez VR a bez serveru ve `web/strazcy/`: postavička chodí po mapě Berounska, v každé
vesnici odemyká truhličku a za vyřešenou úlohu dostane klíč; klíči odemyká hrad a sbírá nálepky. Mapa i úkoly
jsou vyměnitelná data (`web/strazcy/data/`), podrobnosti v [`web/strazcy/README.md`](web/strazcy/README.md).
V k3s jsou to ConfigMapy `vrskola-strazcy` a `vrskola-strazcy-data`, nginx je servíruje z `/strazcy/`.

## Dukáty a dostihy (tablet a mobil, `/dostihy/`)

Hra na písemné sčítání, odčítání, násobení a dělení až do 9 cifer ve `web/dostihy/` (bez VR, bez serveru), kostra je ze
Strážců klýčú. Holčička na hobbyhorsovi jezdí po stylizované mapě Posázaví (Zruč – Kounice – Ledeč), otevírá truhličky
příklady (1–5 dukátů podle obtížnosti) a v Kounicích za dukáty vylepšuje starou kobylu (zdraví, síla, obratnost, krása)
a jezdí s ní dostihy ve třech ligách. Číslice se píšou tužkou nebo prstem (rozpoznávání přímo v prohlížeči), jde přepnout na klávesnici. Data jsou vyměnitelná (`web/dostihy/data/`), podrobnosti a vyvážení dostihů
v [`web/dostihy/README.md`](web/dostihy/README.md). V k3s jsou to ConfigMapy `vrskola-dostihy` a `vrskola-dostihy-data`,
nginx je servíruje z `/dostihy/`.

## Malá násobilka – denní trénink (tablet, `/nasobilka/`)

Čistý trénink násobení a dělení do 100 ve `web/nasobilka/` (bez příběhu, bez serveru). Výsledek se píše tužkou nebo prstem
(rozpoznávání číslic a zvuky se berou z `/dostihy/`), měří se čas každé odpovědi. Denní cíl 5 minut buduje řadu dní 🔥,
po 10 minutách trénink sám skončí. Domovská obrazovka ukazuje srovnání se včerejškem, graf rychlosti a zvládnutých příkladů
po dnech, kalendář řady a tabulku násobilky obarvenou podle toho, co už jde. Podrobnosti v
[`web/nasobilka/README.md`](web/nasobilka/README.md). V k3s je to ConfigMapa `vrskola-nasobilka`, nginx ji servíruje z `/nasobilka/`.

## Tomášova mise – doučení 8. třídy (PC, tablet, `/tomas/`)

Aplikace pro žáka, který zameškal výuku, ve `web/tomas/` (bez serveru, postup v `localStorage`). Vesmírná základna
s planetami: **matematika** (poměr, rozdělení v poměru, zvětšení a zmenšení, úměrnost, měřítko mapy, procenta, úlohy ve
stylu přijímaček CERMAT, finanční gramotnost: slevy, inflace, půjčky), **čeština** (větná skladba: skladební dvojice, podmět, přísudek, předmět, přívlastek, celý rozbor
a denních 5 „Vět dne“) a lehčí **bonusová galaxie** (Velký Gatsby a literatura 1. pol. 20. stol., alkeny, oxidy,
ořezy a vrstvy, závislosti). Každé téma: brief s kontrolními otázkami → trénink do porozumění → souboj s kometou.
Ukazatel porozumění po tématech pro žáka a samostatný **souhrn pro rodiče** (čas, úspěšnost, kde chybuje, na co se
chytá, doporučení, tisk a kopírování). Nahoře úkoly od učitelů a Velká výzva s odměnou od rodičů. Podrobnosti v [`web/tomas/README.md`](web/tomas/README.md). V k3s ConfigMapy
`vrskola-tomas` a `vrskola-tomas-data`, nginx `/tomas/`.

## Hotel Kuriózum – anglické časy (PC, tablet i VR, `/casy/`)

Hra na present simple × present continuous ve `web/casy/` (bez serveru). Hráč je poslíček v bláznivém hotelu
plném vymyšlených hostů: v **Knize hostů** 📖 jsou jejich zvyky (simple), **klíčovou dírkou** 🔑 vidí, co dělají
právě teď (continuous). Pět pater (simple, continuous, rozlišení, otázky a zápory, líná slovesa), v každém lekce →
služba do zvládnutí → kontrola inspektora; na střeše Velká inspekce. Spokojení hosté dávají kartičky do alba,
občas přijede tajný host. Na Questu stojí hráč u recepce a odpovídá tlačítky 1–4 a zvonkem. Data jsou vyměnitelná
(`web/casy/data/`), další časy jdou přidat jako další patra, podrobnosti v [`web/casy/README.md`](web/casy/README.md).
V k3s jsou to ConfigMapy `vrskola-casy` a `vrskola-casy-data`, nginx je servíruje z `/casy/`.

## Padám padám (tablet, `/padam/`)

Hra na určování pádů podstatných jmen pro tablet (bez VR, bez serveru) ve `web/padam/`. Městečko se čtyřmi minihrami
(Pádový výtah, Ptáček se ptá, Proměny jednoho slova, Detektiv) a sedmi pádníky, kteří rostou se správnými odpověďmi.
Pád se vždy hledá přes pádovou otázku a nápovědy se postupně schovávají. Věty a slova jsou vyměnitelná data
(`web/padam/data/`), podrobnosti v [`web/padam/README.md`](web/padam/README.md). V k3s jsou to ConfigMapy
`vrskola-padam` a `vrskola-padam-data`, nginx je servíruje z `/padam/`.

## Zlomková výprava (PC, tablet i VR, `/zlomky/`)

Hra na zlomky pro deváťáky před přijímačkami z matematiky ve `web/zlomky/` (bez serveru). Na Questu jde do plného VR: tabule s hrou, 3D klávesnice na paličky, strážci jako 3D příšery. Deset ostrovů
od pojmu zlomku po složené zlomky a slovní úlohy: na každém lekce, trénink do zvládnutí všech dovedností
(složitější příklady se kontrolují po krocích) a souboj se strážcem; na konci závěrečná zkouška Brána přijímaček.
Témata, lekce a úlohy jsou vyměnitelná data (`web/zlomky/data/`), podrobnosti v [`web/zlomky/README.md`](web/zlomky/README.md).
V k3s jsou to ConfigMapy `vrskola-zlomky` a `vrskola-zlomky-data`, nginx je servíruje z `/zlomky/`.

## Slovní zoo (PC, tablet i VR, `/zoo/`)

Hra na slovní druhy ve `web/zoo/` (bez serveru). Deset druhů = deset zvířat, každé se ptá svou otázkou
(slon „Kdo? Co?“, opice „Co dělá?“…) a sní jen slova, která na ni odpovídají. V každém výběhu lekce, krmení
do zvládnutí s mizejícími nápovědami (po chybě zvíře vysvětlí proč a úloha se vrátí), věty jako vláček, Šatna
na ohebné × neohebné a souboj se Zmatkářem; na konci Velká zkouška. Na Questu stojí hráč uprostřed zoo a hází
kartičky se slovy do výběhů (ohebné vlevo, neohebné vpravo). Data jsou vyměnitelná (`web/zoo/data/`), podrobnosti
v [`web/zoo/README.md`](web/zoo/README.md). V k3s jsou to ConfigMapy `vrskola-zoo` a `vrskola-zoo-data`, nginx je
servíruje z `/zoo/`.

## Dvojvrch – soustavy rovnic (PC, tablet i VR, `/soustavy/`)

Hra na soustavy dvou rovnic o dvou neznámých pro deváťáky před přijímačkami ve `web/soustavy/` (bez serveru).
Devět táborů cestou na horu: rovnice o jedné neznámé, co je soustava (zkouška, graf), vyjádření neznámé,
dosazovací metoda, sčítací metoda, závorky a zlomky, kolik má soustava řešení (i s parametrem), slovní úlohy
a úlohy ve stylu přijímaček; nakonec závěrečná zkouška Vrchol Dvojvrchu. V každém táboře lekce, trénink do zvládnutí
(napoprvé po krocích s nápovědou, pak jen výsledek; chyba = řešení + úloha se vrátí) a souboj se strážcem.
Na Questu stejně jako Zlomková výprava: tabule s hrou a 3D klávesnice na paličky, tentokrát na horské louce.
Data jsou vyměnitelná (`web/soustavy/data/`), podrobnosti v [`web/soustavy/README.md`](web/soustavy/README.md).
V k3s jsou to ConfigMapy `vrskola-soustavy` a `vrskola-soustavy-data`, nginx je servíruje z `/soustavy/`.

## Šemík a Horymír – pověst ve 3D (VR na Questu, i PC a tablet, `/semik/`)

Celá pověst o vladykovi Horymírovi a jeho koni Šemíkovi jako 3D zážitek pro devítileté dítě ve `web/semik/`
(bez serveru, bez obrázků: svět i postavy se kreslí z tvarů v prohlížeči). Dítě je nejmladší pomocník ve stáji
v Neumětelích: krmí a češe Šemíka, sedí před Horymírem v sedle a projede s ním 9 kapitol – havíři rozkopávají pole,
prosba u knížete Křesomysla na Vyšehradě, požár dvorce, noční jízda do Březových Hor, soud, poslední přání,
skok přes hradby do Vltavy, cesta domů, Šemíkova smrt a hrob před vraty. Úkoly se dělají rukama ve scéně (šipka
ukazuje, na co klepnout / kam mířit), po každé kapitole otázka na porozumění jako dřevěné cedule ve 3D, na konci
seřazení příběhu a zlatá podkova. Ovládání: VR paprsek + spoušť (boční tlačítko = dál), PC/tablet tažení = rozhlížení, klepnutí
= výběr. Ve VR se jede plynule s ztmavením okrajů proti nevolnosti (jde vypnout). Všechny postavy mluví předem
namluvenými hlasy z ElevenLabs (`web/semik/hlasy/`, záloha speechSynthesis). Podrobnosti v [`web/semik/README.md`](web/semik/README.md). V k3s ConfigMapa
`vrskola-semik`, nginx ji servíruje z `/semik/`; hlasy jsou v ConfigMapách `vrskola-semik-hlasy-N` na `/semik/hlasy/`, realistický kůň (model „Horse“ od henrysteve973, CC BY 4.0) v `vrskola-semik-kun-N` na `/semik/kun/`, další modely (předměty, stromy, kníže, stráže; CC BY 4.0, autoři v `web/semik/README.md`) v `vrskola-semik-modely-N` na `/semik/modely/`.

## Poznávač akordů a přepis písniček (`/akordy/`, `/api/prepis`)

Pokusná verze zpěvníku ve `web/akordy/`: z mikrofonu pozná hraný akord (chroma + šablony, `jadro.js`) a v záložce
Písnička sleduje text s akordy (ChordPro) a sám posouvá na další akord. Test: `node nastroje/akordy-test.mjs`.

**Přepis písničky** (tlačítko 🎧 Přepsat): služba `server/prepis/` (Python) dostane odkaz na YouTube (yt-dlp) nebo
nahraný zvukový soubor, Demucs oddělí zpěv od doprovodu, faster-whisper přepíše text se slovy v čase a librosa najde
akordy po dobách (Viterbi přes celou píseň, tónina, návrh kapodastru). Výsledek je ChordPro, který se uloží mezi
Moje písničky. Úlohy jdou jedna po druhé, výsledky leží na PVC `vrskola-prepis-data` (60 dní).
Nasazení: Deployment `vrskola-prepis` s neupraveným `python:3.12-slim`, knihovny si init kontejner nainstaluje do PVC
(poprvé pár minut, potřebuje internet), modely se stáhnou při prvním přepisu. Ingress posílá `/api/prepis` na Service
`vrskola-prepis`. Nastavení v env: `PREPIS_WHISPER` (výchozí `medium`), `PREPIS_DEMUCS`, nepovinné heslo v Secretu
`vrskola-prepis` (klíč `heslo`). Zkouška z příkazové řádky: `cd server/prepis && python prepis.py pisen.mp3`.
Na 4 CPU trvá přepis 4minutové písničky asi 2–4 minuty (s modelem `small`).

**Moje písničky na serveru**: `POST /api/prepis/pisne` sloučí písničky ze zařízení s uloženými (podle id, novější
změna vyhrává, smazané zůstanou jako `smazano`), leží v `/data/pisne/pisne.json` na PVC, ne v gitu. Texty písní
proto do repozitáře nepatří (je veřejný): kostra v ukázkách má tečky a text si každý doplní sám.
**Najít text** (✎ → 📋): `GET /api/prepis/text?q=interpret název` hledá na LRCLIB (`TEXTY_URL`), text se pak
spojí s akordy kostry.

## Soubory

| Cesta | Co to je |
|---|---|
| `web/index.html` | celá hra |
| `web/sady/` | sady zadání (`index.json` = nabídka, `vyjmenovana.json`, `vybrane-slova.json`, `sk-*.json`, `shoda.json`, `nasobilka.json`, `anglictina.json`, `cinstina.json`, formát v `README.md`) |
| `web/pisma/` | přibalená písma sad (čínské znaky: podmnožina Noto Sans SC, OFL), generuje `nastroje/pismo-podmnozina.sh` |
| `web/sada.js` | parser sad, sdílený hrou i serverem |
| `web/three.module.min.js` | three.js 0.160 |
| `server/server.mjs` | mini server pro Souboj třídy (Node.js 22, bez závislostí) |
| `server/dostihy.mjs` | API pro Dukáty a dostihy spolu (profily, klub, zprávy, dárky, společný dostih), viz `web/dostihy/README.md` |
| `web/strazcy/` | hra Strážcy klýčú pro tablet (vlastní README) |
| `web/dostihy/` | hra Dukáty a dostihy pro tablet a mobil, písemné počítání (vlastní README) |
| `web/padam/` | hra Padám padám pro tablet, určování pádů (vlastní README) |
| `web/zlomky/` | hra Zlomková výprava, zlomky pro přijímačky (vlastní README) |
| `web/zoo/` | hra Slovní zoo, slovní druhy (vlastní README) |
| `web/soustavy/` | hra Dvojvrch, soustavy rovnic pro přijímačky (vlastní README) |
| `web/tomas/` | Tomášova mise, doučení 8. třídy: poměr, měřítko, procenta, CERMAT, větná skladba, bonusy, souhrn pro rodiče (vlastní README) |
| `web/semik/` | Šemík a Horymír, pověst prožitá ve 3D / VR (vlastní README) |
| `kustomization.yaml`, `deploy/` | nasazení do k3s |

Lokálně: `cd web && python3 -m http.server 8000` → http://localhost:8000/ (WebXR v headsetu potřebuje https).
Se soubojem: `cd server && STATIC_DIR=../web SOUBOJ_CAS=20 node server.mjs` → http://localhost:8081/.

## Server pro Souboj třídy

`server/server.mjs` běží na stejné doméně jako hra pod `/api` (Ingress posílá `/api` na Service `vrskola-api`).
Výsledky ukládá do `/data/vysledky.json` na PVC `vrskola-api-data`, takže přežijí restart.

- `GET /api/top?rezim=strelba|mece|karty|bludiste&sada=<id>` – TOP 5 a délka souboje (bez `sada` platí první sada z `index.json`)
- `POST /api/souboj/start` `{rezim, sada}` – podepsaný jednorázový lístek
- `POST /api/souboj/konec` `{rezim, sada, listek, jmeno, odpovedi}` – vyhodnocení, vrací skóre, pořadí a TOP 5

Proti podvádění: hra neposílá skóre, ale seznam odpovědí (čas, slovo, co dítě zvolilo) a body spočítá server podle
stejné sady zadání (`web/sady/`, parser `web/sada.js`). TOP 5 je pro každou sadu a režim zvlášť
(starší výsledky z doby před sadami server při startu přesune k vyjmenovaným slovům). Lístek je podepsaný (HMAC, klíč se vygeneruje do `/data/klic`), jde použít jen jednou a jen když od startu
uběhla celá délka souboje. Moc rychlé odpovědi (méně než 60 ms po sobě, víc než 2,5 správných za sekundu) se nezapočítají.
Zkušený programátor by to obejít uměl, dítě s vývojářskými nástroji v prohlížeči ne.

**Učitel** (mazání tabulky) potřebuje heslo v Secretu, bez něj je mazání vypnuté:

```sh
kubectl -n vrskola create secret generic vrskola-api-admin --from-literal=token=$(openssl rand -hex 16)
kubectl -n vrskola rollout restart deploy/vrskola-api
H="Authorization: Bearer <token>"
curl -H "$H" https://<host>/api/admin/top                                  # všechny výsledky
curl -H "$H" -X DELETE "https://<host>/api/admin/top?rezim=strelba"        # smazat tabulku Střelnice (bez rezim = všechny; &sada=<id> jen jedna sada)
curl -H "$H" -X DELETE "https://<host>/api/admin/top?jmeno=Pepa"           # odebrat jedno jméno ze všech režimů
```

**Pohádky do komnat hradu** (Strážcy klýčú): adresa seznamu z domácího serveru i s tajným kódem patří jen do Secretu.
Bez něj komnaty odkazují na web ČT. Hra dostane jen složku Bob a Bobek, videa přeposílá `vrskola-api`:

```sh
kubectl -n vrskola create secret generic vrskola-pohadky --from-literal=seznam='https://<server>/pohadky/<tajný-kód>/seznam'
kubectl -n vrskola rollout restart deploy/vrskola-api
```

Délka souboje: `SOUBOJ_CAS` v `deploy/api-deployment.yaml` (sekundy).

## Nasazení do k3s

Žádný image ani CI: `kustomization.yaml` zabalí soubory z `web/` do ConfigMapy `vrskola-web` a servíruje je
neupravený `nginxinc/nginx-unprivileged:1.29-alpine` (pinnutý digest). Změna v `web/` změní hash ConfigMapy,
takže se Deployment při dalším nasazení sám přerolluje.

Co vznikne (namespace `vrskola`): Namespace, ConfigMapy `vrskola-web-<hash>`, `vrskola-nginx-<hash>` a `vrskola-api-<hash>`,
Deployment `vrskola-api` + Service + PVC `vrskola-api-data` (64 Mi, k3s `local-path`),
Deployment `vrskola` (1 replika, port 8080, `/healthz`), Service `vrskola` (port 80), Ingress `vrskola` (Traefik, TLS).

Před nasazením:

1. V `deploy/ingress.yaml` nastavit hostname (místo `vrskola.example.com`, 2×) a DNS záznam na k3s.
2. Tamtéž nastavit `cert-manager.io/cluster-issuer` na ClusterIssuer, který v clusteru existuje
   (WebXR bez https v Questu nepoběží). Bez cert-manageru anotaci smazat a dodat Secret `vrskola-tls` jinak.

Nasazení:

```sh
kubectl apply --server-side -k .
```

`--server-side` je nutné: ConfigMapa má ~750 kB a klasický `kubectl apply` by ji nevložil do anotace
last-applied (limit 256 kB). Flux (GitRepository na toto repo + Kustomization s `path: ./`) používá server-side apply sám.

Kontrola: `kubectl -n vrskola rollout status deploy/vrskola deploy/vrskola-api`, `curl https://<host>/api/top?rezim=strelba`, pak `https://<host>/` v prohlížeči Questu.
