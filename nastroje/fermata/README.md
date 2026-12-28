# Fermata

Aplikaci na `/fermata/` obsluhuje stejný nginx jako `/muzikal/`. Statický web v `web/fermata/` nepotřebuje build. Dvě ConfigMapy tvoří jediný svazek. Při aktualizaci souborů zvyš verzi cache v `sw.js` a uprav test offline režimu. Při změnách podcastů zkontroluj katalog, délky a kvízy. Obrazové scény a přibalené písmo s licencí obnoví `node nastroje/fermata/scenes.mjs` ze zdrojů v `web/muzikal/`.

Aplikace má plán od 27. prosince 2026 do 13. ledna 2027, dny jsou přístupné i mimo tento rozsah. Odpovědi se ukládají do prohlížeče. Při přechodu z místního HTML použij **Zařízení → Stáhnout zálohu** a na webu **Zařízení → Načíst zálohu**. Přenáší se také stav jednotlivých položek repertoáru. Podrobnosti odpovědí zůstávají na zařízení. Synchronizace je volitelná a používá vlastní šifrovaný záznam v API `/api/muzikal/`. Soukromý párovací odkaz nezveřejňuj.

## Společný postup a čtyři balíčky

Na počítači zvol **Propojit mobil → Vytvořit spojení**. Na telefonu načti QR kód a potvrď **Sloučit pokrok**. V nainstalované PWA můžeš do nabídky Zařízení vložit soukromý odkaz přímo. Neukládej odkazy do veřejných služeb. Kdo odkaz zná, má přístup k pokroku. QR se generuje v prohlížeči knihovnou z `kviz/web/qrcode.js`, kterou Kustomize připojí pod `/fermata/qrcode.js`.

Od 28. 12. do 4. 1. se počítá 66 bloků. Sedm plných dnů má po devíti blocích, Silvestr má tři dopolední bloky na 60 minut. Dne 5. 1. je volno s možností otevřít nedokončené úkoly z minulých dnů. Na 6. 1. připadají jen přijímačky. Uznané bloky se počítají jednou podle dne a čísla bloku, i když student cvičí na více zařízeních. Každý blok má stejnou váhu. Za 17, 33, 50 a 66 bloků se odemknou balíčky Pokémon. Záznam o předání je společné potvrzení bez rodičovského zámku. Jednou získané balíčky se neodebírají.

Kalendář na úvodní stránce zobrazuje dva samostatné ukazatele pokroku. Druhá část pro MKP od 7. do 13. 1. má vlastní postup bez odměn. Přes **Všechny úkoly** lze otevřít původní blok nebo vybrat jen nesplněné úkoly včetně filtru do dnešního data podle pražského času. Úvod z 27. 12. je mimo obě počítadla.

V plných dnech první části úplná sada odevzdaných úloh nebo kvíz uzavře příslušný tréninkový blok. Pouhé zobrazení řešení se jako odevzdání nepočítá. Ostatní práci lze potvrdit ručně. Úspěšnost odpovědí zůstává samostatnou metrikou. Při výpadku zůstávají změny v zařízení a po návratu sítě se sloučí.

## Repertoár

Karty skladeb a básně jsou přístupné z plánu, pokroku a bloků Jeviště a Zpěv. Sada je společná pro obě školy. Původní soupis podle požadavků zůstává samostatný. Pořadí položek v `program` je trvalé kvůli identifikátorům historie. Každý pokus ukládá čtyři vlastní kritéria a krátkou poznámku. Zařízení slučují posledních 12 pokusů u každého díla podle ID. Záloha i šifrovaná synchronizace zahrnují také zvolený nástupní tón. Samotné pokusy nepřidávají body k odměnám.

Mikrofon je volitelný. Dvě verze po 25 sekundách zůstávají v paměti stránky do odchodu z karty. U písně lze podle vlastní tóniny vybrat a přehrát první tón. Analýza porovnává první stabilní tón s vybraným cílem, orientační tolerance je 35 centů. Bez cíle ukazuje délku nejdelší vnitřní pauzy pod prahem hlasitosti. Běžné nahrávání a porovnání A/B je místní. Pouze po potvrzení tlačítkem **Odeslat ukázku** předá web vybranou stopu (2 až 25 sekund), číslo díla a variantu A/B na vlastní server. Bez konfigurace AI funguje trénink dál.

## Herecký kouč na NVIDIA DGX Spark

Postup je určený správci Sparku a k3s. Model Gemma 4 E4B IT s podporou audia obsluhuje vLLM. Provoz mezi serverem API a Sparkem veď přes Tailscale. Port 8097 nepřidávej do veřejného Ingressu. Přístup v tailnetu omez na zdroj používaný k3s. První sestavení a stažení vah vyžaduje internet. Zpracování hlasu nemá cloudovou zálohu.

1. Na Sparku ověř Docker s podporou GPU, dostupnou paměť a disk pro obraz i váhy a přihlášený Tailscale. Z kořene repozitáře spusť `bash nastroje/fermata/spark/start.sh`. Docker sestaví obraz s audio závislostmi, stáhne model a naváže port na Tailscale IPv4. Skript ponechá existující kontejner stejného jména beze změny. Vyčkej na připravenost. Modelový klíč vznikne v uživatelském adresáři `~/.config/fermata-spark/key`.
2. Nasaď tuto revizi webu i API běžným postupem vrskola. Ověř, že `vrskola-api` vidí Spark přes Tailscale na TCP 8097. V případě použití egress proxy nastav proměnnou `SPARK_HOST` na jméno služby ve tvaru `sluzba.namespace.svc.cluster.local`. Jinak skript zjistí Tailscale adresu přes SSH.
3. Na správním počítači s kubectl, openssl a přístupem přes SSH ke stejnému účtu na Sparku spusť z kořene repozitáře následující příkaz s vlastními hodnotami.

```sh
KUBE_CONTEXT='<kontext k3s>' SPARK_SSH='<alias Sparku>' bash nastroje/fermata/spark/connect.sh
```

Skript založí v namespace `vrskola` Secret `fermata-coach` s položkami `url`, `model`, `key` a `code`. Existující Secret nepřepíše. Restartuje jen `vrskola-api` (jedna replika, krátká nedostupnost) a ověří spojení syntetickým tónem. Samostatně lze kontrolu opakovat příkazem níže. Při chybě během kontroly už Secret může existovat.

```sh
kubectl --context "$KUBE_CONTEXT" -n vrskola exec -i deployment/vrskola-api -- node --input-type=module < nastroje/fermata/spark/probe.mjs
```

Položku `code` předej rodině soukromě přes správce tajemství. Do webu nepatří `key`. Kód je v prohlížeči jen po dobu otevření stránky. Po změně Secretu restartuj API. Pro vypnutí kouče odeber z jeho konfigurace URL a restartuj API. Nespouštěj výpis Secretu ani ladění s výpisem těla požadavků do sdílených logů.

Pro ověření na HTTPS otevři **Repertoár → Polednice**, nahraj hlas dospělého, vyber AI kouče a zkontroluj, že zrušení dialogu neposílá žádný zvuk. Po potvrzení ověř českou radu, přehrání okamžiku a nový pokus. Přečtení rady je dostupné, pokud má zařízení lokální český hlas. Stejnou zkoušku proveď u písně. Ujisti se, že model reaguje odlišně na dvě odlišná podání. Odmítnutí čistého tónu v automatické kontrole samo o sobě neověří kvalitu rad.

Web přenáší PCM 16 kHz mono. API přidá WAV hlavičku a odešle data na pevně nastavený server v paměti. Model vybírá přibližnou sekundu, silnou stránku a problém z vymezených možností, aplikace k němu připojí české cvičení. Nezobrazuje volný text modelu. Rada nemění skóre. Přenáší se mezi zařízeními jen tehdy, když student vloží cvičení do poznámky a uloží pokus. Jeden proces API povoluje jeden rozbor současně, maximálně 24 požadavků za klouzavých 24 hodin s odstupem 5 sekund. Po restartu se limit obnoví.

## Ověření z kořene repozitáře

```sh
for test in nastroje/fermata/tests/*.cjs; do node "$test" || exit 1; done
kubectl kustomize . > /tmp/vrskola.yaml
```

Po nasazení zkontroluj přesměrování z `/fermata`, registraci service workeru přes HTTPS a přehrávání z `/fermata/clips/` i `/muzikal/podcast/`. V tréninku zvol stupnice, přidej notu klepnutím na linku, další tažením do mezery a vyzkoušej návrat o krok. Na telefonu ověř mikrofon, posun v podcastu a přehrání staženého dílu bez sítě.
