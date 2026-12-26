# Závršský mlýn v Čejově

[Webová prohlídka](../../web/mlyn/) sleduje dvě cesty. Voda pohání kolo, převody a řemeny roztáčejí stroje. Obilí putuje z pytle přes násypku mezi válce. Právě tam žáci uvidí, jak se energie vody využije k mletí. Kapsový výtah vynese melivo na půdu, vysévač oddělí jemný podíl a svody vedou mouku k pytlům. Na závěr se podíváme do pilnice, kuchyně a na dvůr.

## Pro vyučující

1. Na stránce **/mlyn/** zvolte **Výklad** nebo stiskněte **V**. Komentář má 17 kapitol a přibližně 3 minuty 10 sekund bez přestávek. Na obrazovce můžete vypnout hlas, číst titulky, přetáčet, zastavit mezerníkem a vracet se šipkami. U soukolí a ceníku se nabízí otázka s vysvětlením.
2. V brýlích otevřete stránku přes HTTPS a vstupte do VR. Pravý úchop spouští a pozastavuje výklad. Po každé kapitole vypravěč počká na A, odpověď na otázku zazní na začátku následující kapitoly. B se vrací zpět, A a B současně výklad ukončí. Pravá páčka po stisknutí přepíná titulky. Levá přepíná světlo stejně jako T na klávesnici.
3. Po výkladu zkuste P nebo Y na levém ovladači. Proč kolo dobíhá, i když voda už neteče? V nabídce **Pohon** zpomalte převody. V nabídce **Mletí** prozkoumejte řez stolicí.
4. [Pracovní list](../../web/mlyn/Pracovni-list.html) nabízí pět úloh. Ve webové prohlídce ho najdete v nápovědě. Otevřete v prohlížeči a zvolte tisk na A4. Řešení jsou rozbalovací a v tisku se skryjí. Vyplněné údaje se nikam neodesílají.
5. Otevřete **Vybrat místo → Stodola · 1926** nebo stiskněte na klávesnici **B**. Posuňte předěl přes střechu. Co lze z fotografie vyčíst o stáří budovy? U snímku 24 porovnejte vrata a vstupte na mlat. Všech 24 stanovišť je přístupných i pěšky.
6. V [leteckém pohledu](../../web/mlyn/#let) ukažte hráz a sledujte břeh až k [hladině](../../web/mlyn/#rybnik). Kde je přítok a na které straně hráze stojí mlýn? **Přelet** spustí vyprávění mlynáře *Po stopách kapky vody* (1 min 11 s). V animovaném řezu si všimněte rozdílu hladin, otevření stavidla a naplněných korečků na jedné straně kola. Mezerou přehrávání pozastavíte, M ztiší hlas. Zvolením **Ke kolu** přejdete k pohonu v mlýně. Automatický přelet je k dispozici na obrazovce. Pro volný let použijte **R**, WASD, **E** nahoru, **Q** dolů, Shift pro zrychlení. Na mobilu držte výškové šipky. Ve VR let přepíná levý úchop, řídí ho levá páčka a výšku určuje pravá. A a B volí ze sedmi pohledů.

[Ovládání](podklady/Navod.txt) · [Přepis výkladu](podklady/Vyklad.txt) · [Přepis přeletu](podklady/Prelet.txt) · [Mechanika](podklady/Pohon.txt) · [Historie a odkazy](podklady/Prameny.txt) · [Geodata a přesnost](podklady/Podklady.txt)

Jde o názornou rekonstrukci podle malby, 42 fotografií, historických pramenů a upravených dat ČÚZK (2026, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)). Rozmístění části vybavení, práce lidí, světlo a konkrétní převodové poměry jsou interpretované. Ceník používá pražské burzovní ceny z roku 1932. Skutečné prodejní ceny tohoto mlýna nejsou doložené. Český hlas vznikl pomocí Runway. Nahrávka je součástí webu a přehrávání nevyžaduje účet ani externí službu.

## Spuštění a sestavení

Web je statický. Pro místní zkoušku z kořene repozitáře spusťte `python3 -m http.server 8198 --bind 127.0.0.1 --directory web` a otevřete `http://127.0.0.1:8198/mlyn/`. Na běžném serveru zajistěte HTTPS pro WebXR. Prohlídka vyžaduje WebGL 2.

V tomto adresáři použijte Node.js 22.12 nebo novější. Pro spuštění hotové webové verze není třeba sestavovat zdrojové soubory.

```sh
npm ci
npm run offline
npm test
```

`npm run offline` ověří otisky všech částí a obnoví podklady z webu. Přepíše pracovní kopie v `build/`, `dist/` a `reference/`. Výsledný `dist/index.html` lze otevřít samostatně bez internetu. Obsahuje i pracovní list. V `dist/` jsou rovněž GLB, nahrávka, přepis a návod. GLB obsahuje geometrii a animovaný mechanismus. Obsluha, sypké materiály, voda, zvuk, světlo a výklad běží v prohlížeči.

Po úpravě zdrojů použijte `npm run build`. Změny geometrie vyžadují nejprve `npm run geometry` s překladačem C++17. Pro úpravu vyprávění společně změňte `src/vyklad.json`, `src/lesson.mjs`, `reference/audio/vyklad.mp3` a přepis v `podklady/`. Přelet používá `reference/audio/prelet.mp3`, časování v `src/water-guide.mjs` a `src/flight.mjs` a přepis `podklady/Prelet.txt`. Před novým sestavením webu znovu nespouštějte obnovu pracovních kopií.

- Síť okolí pro let je v `src/valley.bin`. Pro běžné sestavení není potřeba vyžadovat data ze sítě. Volitelně ji lze obnovit pomocí `python3 src/prepare-valley.py` s NumPy a Pillow. Skript stáhne veřejné výškové rastry ČÚZK, převede je do místních souřadnic a uloží pro každý bod výšku nad základnou v centimetrech (int16, little endian) a výšku porostu v metrech (uint8). Soubory a licence jsou popsány v Podklady.txt.
- `npm run test:viewer` prověřuje let, výklad, mobilní ovládání, napodobený WebXR, chod strojů, zvuk a cestu zrna. Na macOS používá nainstalovaný Chrome, jinde Chromium z Playwrightu (`npx playwright install chromium`). Cestu lze určit proměnnou `CHROME`. Simulace neověřuje výkon skutečných brýlí.
- `node src/check-lesson.cjs http://127.0.0.1:8198/mlyn/` zkouší ostrý formát webu na místním serveru.
- `node clips.mjs` vytvoří tři doplňkové 28sekundové filmy z prohlídky. Potřebuje Chrome nebo Chromium a FFmpeg s libx264. Filmy a náhledy v distribučním ZIPu nejsou potřeba pro chod webu.
- `npm run web` sestaví a zapíše webové soubory i vyznačené bloky v `kustomization.yaml` a `deploy/deployment.yaml`. Data jsou uložená jednou v částech po nejvýše 760 KiB kvůli limitu ConfigMap. Nginx je čte přes projektovaný svazek. Před odesláním spusťte v kořeni repozitáře `kubectl kustomize . > /dev/null`.

Prohlížeč využívá [Three.js](THREE-LICENSE.txt) a fflate. Licenční texty jsou i ve stránce.
