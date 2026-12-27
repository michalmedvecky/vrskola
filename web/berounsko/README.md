# Berounsko – 25. hodina (kapitola 1: Brána 05)

3D hra pro děti 10–15 let na **`/berounsko/`**. Hráč začíná před Plzeňskou bránou v Berouně, sebere lesklý střep,
podle světla najde cestu na nádraží, porovná S7 a S75, koupí jízdenku podle času, jede vlakem S75 do Nižboru,
ve (fiktivní) sklárně v Lánské ulici vyfoukne a vybrousí vlastní kus skla, vrátí se vlakem a v bráně vyřeší světelnou
hádanku. Rozsvítí se pozice 05 na 24hodinovém ciferníku a počítadlo „1 z 24“. Kapitola končí tady; další stanoviště zatím nejsou.

Hraje se na počítači (myš + klávesnice), na tabletu jedním prstem a na Questu 3/3S přes WebXR (tlačítko 🥽 VR,
jen přes https). Žádný server, žádné přihlášení, žádný mikrofon, GPS, reklama ani volání AI za běhu.

## Spuštění

```sh
cd web && python3 -m http.server 8765
# http://localhost:8765/berounsko/        (?dev = měření snímku, draw calls, trojúhelníků a textur)
```

Hra nemá build: čisté ES moduly jako ostatní hry v repu, three.js 0.160 z `/three.module.min.js`.
WebXR potřebuje bezpečný kontext (https nebo localhost). V k3s ji servíruje nginx z ConfigMapy `vrskola-berounsko`.

## Testy

```sh
node nastroje/berounsko-test.mjs                       # čistá logika: 242 kontrol
(cd web && python3 -m http.server 8765) &
node nastroje/berounsko-pruchod.mjs mys   --snimky=/tmp/b  # celý průchod myší (Playwright, ~8 min se softwarovým GL)
node nastroje/berounsko-pruchod.mjs dotyk --snimky=/tmp/b  # celý průchod dotykem (tablet; DPR=1 zrychlí softwarové GL)
node nastroje/berounsko-xr.mjs                          # VR: nepodporováno, odmítnutí, opakovaný pokus
```

`berounsko-test.mjs` hlídá: časy všech tří spojů, všech 18 kombinací jízdenka × aktivace × spoj, ochrannou minutu,
pokrytí celého úseku, zmeškaný vlak 10:43 a náhradní 12:29, dvojí potvrzení a opakované platby, atomické uložení
nákupu + nástupu, obnovu po výpadku úložiště a poškozeném záznamu, jedinou odměnu za profil (i po nové výpravě),
pravidla skla ([30,30,30] ano, [30,23,30] a [26,34,30] ne, strop 45, krok zpět), brus (355° a 125° ano, 250° a
opakovaný zásah ne, všechny krajní ±5°), řešitelnost hádanky pro každý platný výrobek a stejný výsledek simulace
při 30, 60, 72 a 90 FPS i při nepravidelných snímcích.

Průchod v prohlížeči hraje skutečným ovládáním (tah = rozhlížení, klik/klepnutí na zem a objekty, tlačítka panelů,
držení píšťaly). Háček `window.__berounsko` jen čte stav a polohy objektů na obrazovce; nic nemění.

## Ovládání

| | PC | tablet | Quest |
|---|---|---|---|
| rozhlížení | tah myší | tah prstem | hlava |
| chůze | klik na zem, WASD / šipky | klepnutí na zem | páčka dopředu = teleport |
| otočení | tah, ←/→ | tah | páčka do stran = 30° |
| akce | klik na objekt | klepnutí | paprsek + spoušť |
| foukání | držet píšťalu / mezerník, F = krátký foukanec | držet píšťalu nebo tlačítko | držet spoušť, úchop = krátký foukanec |
| přiblížení | kolečko | dva prsty | — |
| menu | ⚙ | ⚙ | A/X |

Zásah do světa se vyhodnocuje paprskem: první pevný objekt na paprsku musí být ten interaktivní a musí být v dosahu;
na vzdálený objekt hráč nejdřív sám dojde. Panely mají na obrazovce tlačítka ≥ 48 CSS px, ve VR jsou to prostorové
panely (žádné HTML mimo headset). Ve vlaku jde zapnout **klidnou jízdu** (krajina se posouvá po krocích se stmíváním)
a **pevný horizont**; ve VR i hru **vsedě**. Při odmítnutí, nedostupnosti i ukončení VR hra běží dál ve 3D.

## Soubory

| Soubor | Co dělá |
|---|---|
| `jizdni-rad.json` | jediný datový soubor dopravy: stanice, pásma, spoje (minuty od půlnoci, `[příjezd, odjezd]`), jízdenky, ceny, aktivace, scénář časů |
| `jizdne.js` | jízdní řád a jízdné: úseky, platnost (ochranná minuta), náhled pokrytí – čistá logika |
| `sklo.js` | foukání (3 polohy, dávky, strop 45, krok zpět), vyhodnocení tvaru, broušení plošek, GlassMade |
| `hadanka.js` | odlesky na 24h ciferníku, tolerance ±10°, řešení pro každý platný výrobek |
| `pribeh.js` | reducer herního stavu (fáze, čas událostmi, peníze, jízdenky, dílna, odměna) a kontrola záznamu |
| `uloziste.js` | verzované uložení jedním zápisem, výpadek úložiště, poškozený záznam |
| `simulace.js` | pevný krok 30 Hz se vstupy s časovým razítkem (nezávislé na FPS) |
| `hra.js` | režie: lokace, panely, titulky, zóny, značka cíle, VR HUD |
| `vstup.js` | myš, dotyk, klávesnice, ovladače Questu (paprsek, teleport, krokové otáčení) |
| `panel.js` | panely jako HTML i jako canvas ve VR |
| `beroun.js`, `vlak.js`, `vlak3d.js`, `nizbor.js`, `hut.js` | čtyři lokace (procedurální modely) |
| `sklo3d.js` | deformovaná geometrie skla (forma × dávky × plošky) |
| `materialy.js`, `pomoc.js`, `zvuk.js` | procedurální textury, pomůcky, syntetizovaný zvuk |

## Vypnutí funkce a návrat změn

Hra je samostatná trasa. Vypnout ji jde bez zásahu do ostatních her:

1. v `deploy/default.conf` smazat blok mezi `# >>> berounsko` a `# <<< berounsko`,
2. v `deploy/deployment.yaml` smazat volume a volumeMount `berounsko`,
3. v `kustomization.yaml` smazat ConfigMapu `vrskola-berounsko`,
4. v `web/index.html` smazat řádek `/berounsko/` v poli `HRY`.

Úplný návrat: `git revert` commitu s touto hrou (všechny soubory hry jsou ve `web/berounsko/` a `nastroje/berounsko-*`).
Uložený postup je v prohlížeči pod klíčem `berounsko-25h-v1` (⚙ → Smazat postup, dvě klepnutí).

## Co je schematické

- **Krajina a vzdálenosti**: Beroun (brána, ulice, most přes Berounku, nádraží), údolí Berounky a Nižbor jsou
  vymyšlené zjednodušené scény se zkrácenými pěšími úseky. Nejde o geodata ani přesné zaměření; mapa v rohu je schéma.
- **Plzeňská brána** je stylizovaná (věž s klenutým průchodem, hodiny, jehlanová střecha), ne přesný model.
- **Sklárna „dílna Ema“ a sklářka Ema jsou fiktivní.** Sklářská minihra je výuková stylizace (forma × broušení).
- **24hodinový ciferník** je „pohled do minulosti“ podle zadání (orloj z roku 1508); podobu jsme nemohli ověřit
  a je kreslený volně. Brána ani jiná místa se ve hře nikdy nezavírají.
- **Jízdní řád a tarif** jsou uzavřený výukový scénář pro čtvrtek 17. 12. 2026 (časy S75 podle zadání, ceny dvou
  zvýhodněných jízdenek podle zadání). Spoj S7 je jen pro srovnání tras, jeho čas je ilustrativní. Žádný živý feed,
  žádný nákup, žádný systémový čas.

## Zdroje a licence

Vše ve hře (modely, textury, zvuky) je vytvořené kódem v tomto adresáři; three.js je pod licencí MIT.
Podklady pro dokumentaci a data (ze zadání; z vývojového prostředí nebyly dostupné, takže je nikdo z nás neotevřel):

- Muzeum Beroun, Plzeňská brána: https://muzeum-beroun.cz/05/2011/brana/
- Rückl, sklářské know-how a kontakt: https://ruckl.com/pages/know-how, https://ruckl.com/pages/kontakt/
  (jen inspirace řemeslem; skutečná firma ve hře nevystupuje)
- Berounsko.net, výlet do Nižboru: https://www.berounsko.net/vylety/verejnou-dopravou-z-prahy-utajene-krasy-nizboru/
- PID jízdní řády vlaků 2027, str. 202–203: https://pid.cz/wp-content/uploads/ke-stazeni/tiskoviny/2026/A5_jr_vlaky_2027_komplet_PID.pdf
- Tarif PID 2026: https://pid.cz/wp-content/uploads/system/tarif_spp_historie/Tarif_PID_2026-01-01_komplet_d1_d2_d3_d4_d5_d6_d7_d8_d9.pdf
- PID, jak pořídit jízdenku: https://pid.cz/jizdne-a-tarif/jak-poridit-jizdenku/
