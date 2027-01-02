# Garnataurus – Záchrana v údolí

Příběhová hra pro jednoho hráče kolem 12 let. Na [stránce hry](../../web/garnataurus/) se v šesti kapitolách střídá hledání stop, sběr zásob, péče o mládě, dvě zvukové návnady, doprovod k řece a tři paměťové hádanky. Každá nová hra vybere jeden ze tří úkrytů. Po chycení se hráč vrátí na kontrolní bod.

## První kroky

Ve srubu 54 vezmi ze stolu vysílačku. Otoč se a vyjdi ven na louku. Žlutá značka tě vede k nejbližšímu úkolu a mapa ukazuje ostatní cíle. Zásoby můžeš sbírat v libovolném pořadí. Před raptory se schovej v budově, odlákej je kamínkem nebo je zblízka zažeň vodou.

Na telefonu a tabletu se pohybuj páčkou vlevo a rozhlížej se tahem prstu po scéně. Pro běh podrž běžce. Žlutou rukou zvedneš předmět nebo prozkoumáš stopu. V dolní liště najdeš kamínek, kapku vody, píšťalku, svítilnu, skrčenou postavu a dron. Stejné ikony uvidíš v pokynech. Před pohlazením Garnataura klepni na skrčenou postavu a pak na žlutou ruku.

Při pronásledování se vpravo objeví velká kapka se směrem a vzdáleností raptora. Drž páčku a druhým prstem klepni na kapku. Při sprintu můžeš z běžce přejet přímo na kapku a dál držet prst na obrazovce. Voda sama zamíří na nejbližšího pronásledovatele s volným výhledem, i když běží za tebou. Na počítači stejně funguje R. Mimo honičku střílíš před sebe.

Dosah je 12 metrů a doplnění vody trvá 2 sekundy. Při předčasném klepnutí během honičky pistole počká na první možný zásah. Po skončení honičky nebo vzletu dronu se připravený výstřel zruší.

| Akce | Ovládání na počítači |
| --- | --- |
| Chůze a běh | WASD nebo šipky, drž Shift pro běh |
| Výhled | Tažení myší nebo kliknutí do scény a pohyb myši |
| Sebrat, prozkoumat, potvrdit | E nebo mezerník |
| Plížení, svítilna | C, F |
| Hodit kamínek, vystříknout vodu | Q, R |
| Přivolat nebo zastavit mládě při doprovodu | X |
| Dron, přiblížení | G, drž Z |
| Mapa, batoh, pauza | M, B, Esc nebo P |

Hra vyžaduje WebGL 2. Zvuky se vytvářejí ve Web Audio. Postup se po dokončených úkolech ukládá do `localStorage` pod klíčem `Garnataurus.udoli.v1`. Zůstává v konkrétním prohlížeči a po vítězství se uvolní. Pokud prohlížeč místní uložení blokuje, fungují kontrolní body do zavření stránky.

## Sestavení a kontrola

Hotový web je statický. Z kořene repozitáře spusťte `python3 -m http.server 8197 --bind 127.0.0.1 --directory web` a otevřete [místní hru](http://127.0.0.1:8197/garnataurus/).

Pro vývoj použijte Node.js 22.12 nebo novější. V tomto adresáři spusťte `npm ci`. Příkazy níže pracují se stejnými zdroji a uloženými částmi textur.

- `npm run build` sestaví stránku, ikonu a kód pro `web/garnataurus`. Po změně zdrojů zahrňte do commitu také přegenerovaný web.
- `npm run offline` sestaví soubor `Zachrana-v-udoli.html` s vloženými daty. Otevře se přímo v prohlížeči.
- `npm run maskot` vyexportuje a znovu načte `Maskot-Garnataurus.glb` s animacemi Odpočinek, Poskok a Pozdrav.
- `npx playwright install chromium` a `npm test` spustí kontrolu webového rozcestníku, dotykového ovládání, postupu, kolizí, pastí, doprovodu, hádanek, finále a obnovy kontrolního bodu. Pro již nainstalovaný Chrome stačí `CHROME_CHANNEL=chrome npm test`. Testovací rozhraní je pouze v lokálním souboru `hra-test.html`.

V `src/` vzniká terén, vegetace, stavby a průchozí interiéry. V `hra/` je simulace, ovládání, postavy a rozhraní. Soubory textur větší než 760 KiB jsou v `web/garnataurus/` uložené po dvou dílech. Názvy určuje `build.mjs`, spojení v prohlížeči zajišťuje `loader.js`. Při změně počtu souborů upravte také seznam ConfigMap v kořenovém `kustomization.yaml` a v `deploy/deployment.yaml`.

## Podklady

Herní rekonstrukce letního areálu u Sázavy vychází z dodaného leteckého snímku, [mapy areálu](https://www.garnataurus.cz/mapa-arealu), [galerie interiérů](https://www.garnataurus.cz/fotky-z-akci/interier) a [exteriérů](https://www.garnataurus.cz/fotky-z-akci/exterier). Dispozice pokojů, některé budovy a vegetace jsou přibližné. Profil maskota vychází ze znaku Garnataurus dodaného k projektu. Příběh, brána a návnady jsou fiktivní.

- Upravený reliéf © ČÚZK, [DMR 5G](https://ags.cuzk.gov.cz/arcgis2/rest/services/dmr5g/ImageServer), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Výřez je interpolovaný, u břehů a staveb lokálně upravený.
- Textury pod [CC0](https://polyhaven.com/license) od Poly Haven zahrnují [Leafy Grass](https://polyhaven.com/a/leafy_grass), [Rough Wood](https://polyhaven.com/a/rough_wood), [Grass Path 2](https://polyhaven.com/a/grass_path_2), [Aerial Grass Rock](https://polyhaven.com/a/aerial_grass_rock), [Brown Mud Leaves 01](https://polyhaven.com/a/brown_mud_leaves_01) a [Kloofendal 48d Partly Cloudy](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky).
- Three.js r169, [licence MIT](THREE-LICENSE.txt).
