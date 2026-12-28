# Fermata

Aplikaci na `/fermata/` obsluhuje stejný nginx jako `/muzikal/`. Statický web v `web/fermata/` nepotřebuje build. Dvě ConfigMapy tvoří jediný svazek. Při aktualizaci souborů zvyš verzi cache v `sw.js` a uprav test offline režimu. Při změnách podcastů zkontroluj katalog, délky a kvízy. Obrazové scény a přibalené písmo s licencí obnoví `node nastroje/fermata/scenes.mjs` ze zdrojů v `web/muzikal/`.

Aplikace má plán od 27. prosince 2026 do 13. ledna 2027, dny jsou přístupné i mimo tento rozsah. Odpovědi se ukládají do prohlížeče. Při přechodu z místního HTML použij **Zařízení → Stáhnout zálohu** a na webu **Zařízení → Načíst zálohu**. Přenáší se také stav jednotlivých položek repertoáru. Podrobnosti odpovědí zůstávají na zařízení. Synchronizace je volitelná a používá vlastní šifrovaný záznam v API `/api/muzikal/`. Soukromý párovací odkaz nezveřejňuj.

## Společný postup a čtyři balíčky

Na počítači zvol **Propojit mobil → Vytvořit spojení**. Na telefonu načti QR kód a potvrď **Sloučit pokrok**. V nainstalované PWA můžeš do nabídky Zařízení vložit soukromý odkaz přímo. Neukládej odkazy do veřejných služeb. Kdo odkaz zná, má přístup k pokroku. QR se generuje v prohlížeči knihovnou z `kviz/web/qrcode.js`, kterou Kustomize připojí pod `/fermata/qrcode.js`.

Od 28. 12. do 6. 1. se počítá 78 bloků. Uznané bloky se počítají jednou podle dne a čísla bloku, i když student cvičí na více zařízeních. Každý blok má stejnou váhu. Za 20, 39, 59 a 78 bloků se odemknou balíčky Pokémon. Záznam o předání je společné potvrzení bez rodičovského zámku. Jednou získané balíčky se neodebírají.

Úplná sada odevzdaných úloh nebo kvíz uzavře příslušný tréninkový blok. Pouhé zobrazení řešení se jako odevzdání nepočítá. Ostatní práci lze potvrdit ručně. Úspěšnost odpovědí zůstává samostatnou metrikou. Při výpadku zůstávají změny v zařízení a po návratu sítě se sloučí.

## Repertoár

Karty skladeb a básně jsou přístupné z plánu, pokroku a bloků Jeviště a Zpěv. Sada je společná pro obě školy. Původní soupis podle požadavků zůstává samostatný. Pořadí položek v `program` je trvalé kvůli identifikátorům historie. Každý pokus ukládá čtyři vlastní kritéria a krátkou poznámku. Zařízení slučují posledních 12 pokusů u každého díla podle ID. Záloha i šifrovaná synchronizace zahrnují také zvolený nástupní tón. Samotné pokusy nepřidávají body k odměnám.

Mikrofon je volitelný. Dvě verze po 25 sekundách zůstávají v paměti stránky do odchodu z karty. U písně lze podle vlastní tóniny vybrat a přehrát první tón. Analýza porovnává první stabilní tón s vybraným cílem, orientační tolerance je 35 centů. Bez cíle ukazuje délku nejdelší vnitřní pauzy pod prahem hlasitosti. Kvalitu herectví posuzuje posluchač. Aplikace nepoužívá externí AI ani neodesílá zvuk.

## Ověření z kořene repozitáře

```sh
for test in nastroje/fermata/tests/*.cjs; do node "$test" || exit 1; done
kubectl kustomize . > /tmp/vrskola.yaml
```

Po nasazení zkontroluj přesměrování z `/fermata`, registraci service workeru přes HTTPS a přehrávání z `/fermata/clips/` i `/muzikal/podcast/`. V tréninku zvol stupnice, přidej notu klepnutím na linku, další tažením do mezery a vyzkoušej návrat o krok. Na telefonu ověř mikrofon, posun v podcastu a přehrání staženého dílu bez sítě.
