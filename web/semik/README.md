# Šemík a Horymír – pověst ve 3D

Stará česká pověst (podle Jiráskových Starých pověstí českých), kterou devítileté dítě prožije ve 3D:
na Questu 2 přes WebXR, na počítači a tabletu v prohlížeči. Žádný server, žádné soubory s obrázky ani modely:
krajina, stavby, Šemík i lidé se skládají z jednoduchých tvarů (three.js z `/three.module.min.js`).
Všechny postavy jsou vymyšlené, nepředstavují nikoho skutečného.

## Kapitoly (`pribeh.js`)

1. **Horymír a Šemík** – stáj v Neumětelích: nakrm Šemíka jablkem, učeš ho kartáčem, Šemík se na povel ukloní.
2. **Zlato a stříbro** – havíři kopou v obilí, dítě je obejde (klepne na ně), sedláci se bojí hladu.
3. **U knížete na Vyšehradě** – jízda na Šemíkovi přes brod na Vyšehrad, havíři přinesou truhlu stříbra, kníže dá za pravdu jim.
4. **Požár v Neumětelích** – v noci havíři zapálí stodolu, útěk na Šemíkovi.
5. **Noční jízda** – do Březových Hor a zpátky za jedinou noc (svítání).
6. **Soud** – žaloba havířů, rozsudek, poslední přání, dítě přivede Šemíka.
7. **Šemíku, hop!** – tři kola po nádvoří, výzva „Šemíku, hop!“ (spoušť / klepnutí, kde to prohlížeč umí, i nahlas),
   skok přes hradby do Vltavy, plavání, cesta domů.
8. **Věrný Šemík** – Šemík promluví, zemře, hrob před vraty, kytička, kníže odpouští.
9. **Celý příběh** – seřazení pěti událostí, dnešní Šemíkův hrob a zlatá podkova.

Každá kapitola si připraví scénu sama, takže jde začít odkudkoli (menu → Kapitoly; odemykají se postupně,
`?vse` odemkne všechny). Po každé kapitole otázka na porozumění: tři dřevěné cedule ve scéně, po chybě
vysvětlení a nový pokus. Odpověď napoprvé = podkova u kapitoly (🐴 v menu).

## Soubory

| Soubor | Co dělá |
|---|---|
| `main.js` | renderer, hráč, ovládání (VR/PC/tablet), titulky, zatmívání, API `R` pro příběh, menu |
| `pribeh.js` | postavy a scénář všech kapitol (texty, úkoly, jízdy, otázky) |
| `svet.js` | svět: Neumětely, pole, Březové Hory, Vltava s brodem, Vyšehrad; denní doby, oheň |
| `postavy.js` | člověk a kůň z tvarů + animace (chůze, cval, skok, plavání, poklona, ulehnutí) |
| `text3d.js` | text na ceduli (canvas → textura) pro titulky ve VR a cedule s odpověďmi |
| `kun3d.js` | realistický Šemík: stáhne části `kun/kun.NNN.bin`, slepí glb a vloží ho do koně; režimy → animace modelu (záloha: kůň z tvarů) |
| `kun/` | model koně „Horse“ (henrysteve973, Sketchfab, CC BY 4.0, přebarvený na bílou) rozdělený na části ≤ 600 kB; generuje `nastroje/semik-kun.mjs` |
| `praha-teren.js` | Pražská kotlina na obzoru (171 × 126, po 3,5 m) z DMR 5G; generuje `nastroje/semik-praha.py` |
| `vysehrad-teren.js` | výšková mřížka Vyšehradu (129 × 129, po 1,25 m) z výškopisu ČÚZK DMR 5G; generuje `nastroje/semik-vysehrad.py` |
| `modely.js` | další modely ze Sketchfabu: stáhne části `modely/<klic>.NNN.bin`, srovná velikost, blízké stromy jako modely, postavy s animacemi |
| `modely/` | předměty, stromy, kníže a stráž (CC BY 4.0) rozdělené na části ≤ 580 kB + `seznam.json`; generuje `nastroje/semik-modely.mjs` |
| `GLTFLoader.js`, `BufferGeometryUtils.js`, `meshopt_decoder.module.js`, `SkeletonUtils.js` | z three.js r160 (import přepsaný na `../three.module.min.js`) |
| `zvuk.js` | zvuky Web Audio (kopyta, řehtání, oheň, voda, vítr, ptáci) a hlasy: nahrávky z `hlasy/`, záloha speechSynthesis |
| `hlasy/` | namluvené repliky (ElevenLabs, `<hash>.mp3`) a `seznam.json`; generuje `nastroje/semik-hlasy.mjs` |

## Realistický kůň

Šemík je model **„Horse“ od henrysteve973** ze Sketchfabu (https://sketchfab.com/3d-models/horse-a6f860e43e364619bccb174a1ac7d0c9,
licence CC BY 4.0, srst přebarvená na bílou, autor uveden v menu). Má 13 animací (stání, krok, cval, skok, dopad, plavání, žraní,
vzpínání, hrabání, pád), které `kun3d.js` mapuje na režimy koně (`stoj`, `krok`, `klus`, `cval`, `skok`, `dopad`, `plave`, `lezi`,
`umira`, `poklona`, `zere`, `kyvne`, `vzpina`, `tlapa`). Velikost se srovná podle kosti hřbetu tak, aby jezdci seděli v sedle (`SEDLO`).
Postup od stažení po rozdělení do ConfigMap je v hlavičce `nastroje/semik-kun.mjs`. Prkna, sláma a tráva se kreslí do canvasu
v `svet.js` (`prknaTex`, `slamaTex`, `trava` – 40 000 stébel v jednom volání kolem dvorce).

## Vyšehrad

Skála má skutečný obrys z výškopisu **DMR 5G © ČÚZK** (CC BY 4.0): vodorovně zmenšená 1 : 8, převýšení zvětšené tak, aby temeno
bylo ve 24 m, sráz na západě padá přímo do Vltavy (tam Šemík skáče). Barokní bastiony jsou vyhlazené a místo kamenných hradeb
stojí hradiště z Křesomyslovy doby: hliněný val s palisádou, dřevěné strážní věže a brána na východě, kam vede cesta po náspu.
Postup a mapování jsou v hlavičce `nastroje/semik-vysehrad.py`.

### Praha na obzoru, řeka a lesy

Kolem Vyšehradu je Pražská kotlina ze stejného výškopisu (měřítko 1 : 11, nižší převýšení), Vltava pod Hradčany je srovnaná s řekou ve hře.
Na Hradčanech stojí menší dřevěné hradiště (ovál s palisádou a síní), kolem jsou vsi. Nic dnešního – jen kopce, řeka, lesy a dřevo.

Vltava je vlastní shader (`vodaMat` ve `svet.js`): vlnky tekoucí na sever, odraz barvy nebe podle Fresnela, odlesk slunce, mělčina a pěna
u nepravidelných břehů a čeřiny na brodu. Nemá textury ani odrazový render, takže je na Questu levná. Podél břehů rostou trsy rákosí kývající se ve větru.

Lesy (`LESY`, `lesHloubka`) jsou souvislé porosty s roztřepeným okrajem, strom zhruba každé 3–4 m, smrky a listnáče v oddílech.
Každý les má vlastní `InstancedMesh`, takže les mimo zorné pole se nekreslí; kmeny se kreslí jen u okraje. Blízké stromy nahradí modely
(smrk, břízy; duby jen u solitérů, v hustém lese vypadaly prořídle). Půda pod lesem je tmavší.

## Další modely

Ze Sketchfabu, všechny s licencí CC BY 4.0 (autoři jsou uvedeni i v menu). Zmenšené pro Quest (textury 512 px webp, zjednodušení,
meshopt): z ~140 MB na ~5,6 MB. Vkládá je `S.osadModely` v `svet.js` (předměty, palisáda, stromy) a `oblecCloveka` v `modely.js`
(kníže, stráže). Když se model nenačte, zůstane věc z tvarů. Stromy blíž než ~70 m jsou modely (nejvýš desítky kusů), dál
zůstávají kužely a koule, aby to Quest utáhl. Kníže nemá animaci sezení, proto stojí před trůnem. Postup je v hlavičce
`nastroje/semik-modely.mjs`, seznam s uid v `nastroje/semik-modely/modely.mjs`.

| ve hře | model | autor |
|---|---|---|
| košík s jablky | „Woven basket with 16 apples“ | FunWithBlender |
| sud, bedny a sudy | „Crates And Barrels“ | SpatialNeglect |
| vůz | „Medieval wooden cart“ | rakutin |
| pluh | „Medieval Plough“ | Andy Woodhead |
| kůly palisády | „Free Palisade logs“ | Joan LP |
| opuštěná chalupa | „Old House wooden“ | wagnerlima07 |
| trůn | „Wooden throne“ | Mandrake |
| louče | „Torch“ | DJMaesen |
| truhla | „Old wooden chest“ | Yury Misiyuk |
| smrky | „Pine Tree [Game-ready]“ | Wenedi |
| břízy | „Birch trees“ | Igor_K. |
| duby | „oak trees“ | DJMaesen |
| kníže | „Armored King“ | Calviking073 |
| stráže | „Medieval Knight“ | by__Rx |
| Horymír, havíři | „Virtual model wool tunic Svend“ | chambersu1996 |
| sedlák, havíři, lidé, posel | „Virtual model linen tunic Svend“ | chambersu1996 |
| selka, ženy | „Virtual model linen tunic & slim Revna“ | chambersu1996 |

### Horymír z modelu s kostrou

Horymír je realistický muž ve vlněné tunice („Virtual model wool tunic Svend“). Model má jen jednu animaci (běh), proto se pózy
skládají přímo z kostí (`oblecKostrou` a `pozujKostru` v `modely.js`): stejná čísla jako u postav z tvarů (`animujCloveka`)
plus kolena a lokty. Hodí se na každý model s kostrou v Unreal stylu (pelvis, spine_0N, thigh_l, calf_l, upperarm_l, …).
Model měl dvě vady: pleť s průhledností BLEND (oči a zuby prosvítaly obličejem, kreslí se s ořezem průhlednosti)
a vlasy posunuté o desítky metrů pod postavu (odstraní je `nastroje/semik-modely/vlasy.mjs`, hlava má vlasy namalované).

Stejně se oblékají sedlák, selka, havíři, lidé na Vyšehradě i posel (`kostrou(…)` v `main.js`). Volby `oblecKostrou`:
`barvy: { Tunic: 0x555560 }` přebarví látku (kopie materiálu), `cepice: { posun, mira }` přestěhuje pokrývku hlavy postavy
z tvarů (klobouk, bílá kápě havířů) na kost hlavy. Nástroj z pravé ruky (motyka, kumpač, lampa) jde na kost ruky
(`userData.ruka`). `vlasy.mjs` maže každou síť, která leží celá mimo postavu.

### Živé postavy

`animujCloveka` (postavy.js) přidává stojícím přenášení váhy, dýchání, pohupování rukou a rozhlížení; kdo mluví, gestikuluje
a kývá hlavou a kdo je do 12 m, otáčí hlavu k hráči (`KAMERA`). Mrkat modely neumí: nemají víčka ani obličejové kosti.

## Ovládání a scéna

- **Kartáčování** (`R.kartacuj` v main.js): hráč se postaví k boku koně, na srsti jsou fleky bláta (shader na materiálu koně
  v klidových souřadnicích kostry, takže jedou s pohybem), kartáč se drží na povrchu (myš, prst i ovladač) a fleky mizí drhnutím.
- **Jablko** letí ke kosti horního pysku (`BN_UP_Lip`).
- **Chůze ve VR**: levá páčka chodí (do 12 m od místa, kam scéna hráče postavila), pravá otáčí po 30° s mrknutím.
- **Chůze na tabletu a PC**: páčka vlevo dole (`#packa`, jen když hra běží a hráč nesedí na koni) a klávesy W A S D; stejný `chodPesky()` jako ve VR.
- **Chalupy** `roubenka()` v svet.js: roubené stěny z kulatin (jeden draw), hliněná mazanice, došková střecha, prkenné štíty.
- **Pole**: zoraný pás se skutečnými hřbety brázd, obilí ~16 000 trsů ze zkřížených průhledných ploch s větrem ve shaderu.
- **Cesty** (`cestaTex`): vyjeté koleje, tráva uprostřed, kamínky, měkké okraje.

## Hlasy postav

Každá replika (vypravěč, Horymír, kníže, havíři, sedlák, selka, posel, strážce, Šemík) je předem namluvená
v ElevenLabs (`eleven_multilingual_v2`, čeština, každá postava vlastní hlas – tabulka `HLAS` ve skriptu).
Soubor se jmenuje podle hashe textu titulku, takže hra najde nahrávku sama; když nahrávka chybí (změněný text),
použije se speechSynthesis jako dřív. Po změně textů v `pribeh.js` stačí:

```
NODE_USE_ENV_PROXY=1 ELEVENLABS_API_KEY=… node nastroje/semik-hlasy.mjs --generuj
```

Namluví jen chybějící repliky, smaže staré a přepíše bloky `semik-hlasy` v `kustomization.yaml`
a `deploy/deployment.yaml` (nahrávky jsou ve více ConfigMapách `vrskola-semik-hlasy-N` po ≤ 600 kB kvůli
limitu 1 MiB; v podu je spojuje projected volume, nginx je servíruje z `/semik/hlasy/`).
Pevné věty z `main.js`, které se mají namluvit, mají před literálem komentář `/*hlas*/`.

## API pro scénář

`R.rekni(kdo, text, mluvci)` čeká na „dál“; `R.titulek(kdo, text, s)` nečeká; `R.klikni(cil|[cile], pokyn)`
ukáže šipku a čeká na výběr; `R.otazka(text, [{t, ikona, ok, proc}])`; `R.serad([{t, ikona}])`; `R.hop()`;
`R.jed(postava, body, {rychlost, rezim})` pohyb po křivce; `R.nasedni(kun)` / `R.stuj(pos, divatSeNa)`;
`R.prechod(fn)` zatmění; `R.cekej(s)`, `R.tween(s, fn)`.

## Testování

`cd web && python3 -m http.server 8000` → http://localhost:8000/semik/. Parametry jen pro testy:
`?auto` (sám kliká a odpovídá správně), `?rychle=5` (zrychlí čas), `?kapitola=7` (rovnou začne kapitolou),
`?vse` (odemkne kapitoly). Háček `window.__semik` (`hraj(i)`, `stav()`, `R`, `S`, `H`).
Postup se ukládá v `localStorage` pod `semik-v1`.
