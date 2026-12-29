# Fermata

Aplikaci na `/fermata/` obsluhuje stejný nginx jako `/muzikal/`. Statický web v `web/fermata/` nepotřebuje build. ConfigMapy se stránkami, zvuky a ilustracemi tvoří jediný svazek. Každý obrazový arch má vlastní ConfigMap kvůli limitu velikosti. Při aktualizaci souborů zvyš verzi cache v `sw.js` a uprav test offline režimu. Při změnách podcastů zkontroluj katalog, délky a kvízy. Obrazové scény a přibalené písmo s licencí obnoví `node nastroje/fermata/scenes.mjs` ze zdrojů v `web/muzikal/`.

Aplikace má plán od 27. prosince 2026 do 13. ledna 2027, dny jsou přístupné i mimo tento rozsah. Odpovědi se ukládají do prohlížeče. Při přechodu z místního HTML použij **Zařízení → Stáhnout zálohu** a na webu **Zařízení → Načíst zálohu**. Přenáší se také stav jednotlivých položek repertoáru. Podrobnosti odpovědí zůstávají na zařízení. Synchronizace je volitelná a používá vlastní šifrovaný záznam v API `/api/muzikal/`. Soukromý párovací odkaz nezveřejňuj.

## Legendy jeviště

Série 01 obsahuje 18 karet. V souboji se každá získá dvěma správnými tahy ke stejné kartě. Chybné tahy se opravují na konci. Při vyčerpání HP stačí pauza. Vyhranou kartu lze vybavit jako parťáka. Dvě další odpovědi bez nabídky možností přidají postupně 20 a 40 HP oproti základu. První čtyři karty lze získat i za 10, 40, 65 a 90 % plánu. Žádná herní akce nepřidává procenta ani balíčky. Delší bloky mají pomocné zaškrtávací kroky. Volné dny zůstávají volné.

Pořadí v `web/fermata/legends.js` odpovídá číslům v PDF, řádkům obrázkových archů a klíčům v záloze. Po vydání čísla neměň. První tři soubory atlas obsahují autorské ilustrace legend, čtvrtý soupeře. V každém jsou dvě ilustrace vedle sebe ve třech řadách. U tahů je první odpověď správná. Další uznávané zápisy jsou oddělené lomítkem. Pokrok karty se slučuje nejvyšším dosaženým stupněm, předání fyzické karty a vítězství logickým sjednocením. Styl trenéra a zvukové efekty se volí v Kariéře na daném zařízení. Čtení rad využívá dostupné místní české hlasy. Stávající Spark zpracovává jen výslovně vybraný přednes.

### Proti tátovi

Tomáš založí hru, druhý hráč opíše šest číslic a Tomáš spustí kolo. Každá z deseti otázek má společné okno 20 sekund. Oba musí potvrdit pokračování. Hráč po obnovení stránky otevře Proti tátovi a zvolí návrat do hry ve stejné kartě prohlížeče. Přístup ke hře není přístupem k tréninku.

Nasazuj web i API. Uzel `POST /api/fermata/duel` používá stejnou sadu otázek jako web. Místnosti žijí v paměti stávající jediné repliky API po 30 minut od založení. Restart je ukončí. Při škálování na více replik musí být stav místností sdílený. Kód hry i přístupové náhodné klíče se přenášejí v těle požadavku. Kvíz neodesílá jméno, zálohu, nahrávky ani tajemství pro párování.

Po nasazení zkontroluj na mobilu obrázky a zvuk souboje, zisk karty, její vývoj a předání na druhém spárovaném zařízení. Ve dvou oknech vyzkoušej rodinný kvíz, vypršení limitu a návrat po obnovení stránky. Ověř, že web i API nasadily stejnou verzi a service worker používá v12.

## Zákulisí

Odkaz z titulky vede na `/fermata/zakulisi.html`. Přidáním `#kviz` otevřeš rovnou nastavení hry. Zeď si po vyčerpání sady zamíchá příspěvky znovu. Kvíz má deset otázek s volitelným limitem 20 sekund na otázku. Při přepnutí do jiné aplikace se čas zastaví. Body platí jen v daném kole. Stránka nesahá na postup, odměny ani synchronizaci. V prohlížeči si pamatuje jen srdíčka pod klíčem `fermata-zakulisi-srdce-v1`.

Příspěvky a otázky jsou v `web/fermata/karty.js`. Správná je první položka ze čtyř, pořadí při hře se losuje. Po změně počtu karet uprav i test. Výběr pro časové osy je v `zakulisi.js`. Fotografie z původního Muzikálu mají odkaz na autora a licenci u příspěvku. Když se fotografie nenačte, zůstane ilustrace.

Podklady k obsahu zahrnují [IBDB](https://www.ibdb.com/broadway-show/west-side-story-9232), [Andrew Lloyd Webber](https://www.andrewlloydwebber.com/show/jesus-christ-superstar), [MTI](https://www.mtishows.com/rent), [Národní divadlo](https://www.narodni-divadlo.cz/cs/aktuality/vyroci-prvniho-otevreni-narodniho-divadla), [Semafor](https://www.semafor.cz/minulost-semaforu), [Polednici](https://cs.wikisource.org/wiki/Kytice_z_pov%C4%9Bst%C3%AD_n%C3%A1rodn%C3%ADch/Polednice) a [Dědovu mísu](https://cs.wikisource.org/wiki/Knihy_ver%C5%A1%C5%AF/D%C4%9Bdova_m%C3%ADsa).

## Společný postup a čtyři balíčky

Na počítači zvol **Propojit mobil → Vytvořit spojení**. Na telefonu načti QR kód a potvrď **Sloučit pokrok**. V nainstalované PWA můžeš do nabídky Zařízení vložit soukromý odkaz přímo. Neukládej odkazy do veřejných služeb. Kdo odkaz zná, má přístup k pokroku. QR se generuje v prohlížeči knihovnou z `kviz/web/qrcode.js`, kterou Kustomize připojí pod `/fermata/qrcode.js`.

Od 28. 12. do 4. 1. se počítá 66 bloků. Sedm plných dnů má po devíti blocích, Silvestr má tři dopolední bloky na 60 minut. Dne 5. 1. je volno s možností otevřít nedokončené úkoly z minulých dnů. Na 6. 1. připadají jen přijímačky. Uznané bloky se počítají jednou podle dne a čísla bloku, i když student cvičí na více zařízeních. Každý blok má stejnou váhu. Za 17, 33, 50 a 66 bloků se odemknou balíčky Pokémon. Záznam o předání je společné potvrzení bez rodičovského zámku. Jednou získané balíčky se neodebírají.

Kalendář na úvodní stránce zobrazuje dva samostatné ukazatele pokroku. Druhá část pro MKP od 7. do 13. 1. má vlastní postup bez odměn. Přes **Všechny úkoly** lze otevřít původní blok nebo vybrat jen nesplněné úkoly včetně filtru do dnešního data podle pražského času. Úvod z 27. 12. je mimo obě počítadla.

V plných dnech první části úplná sada odevzdaných úloh nebo kvíz uzavře příslušný tréninkový blok. Pouhé zobrazení řešení se jako odevzdání nepočítá. Ostatní práci lze potvrdit ručně. Úspěšnost odpovědí zůstává samostatnou metrikou. Při výpadku zůstávají změny v zařízení a po návratu sítě se sloučí.

## Repertoár

V Repertoáru jsou Polednice (ID 0) a [Dědova mísa](https://cs.wikisource.org/wiki/Knihy_ver%C5%A1%C5%AF/D%C4%9Bdova_m%C3%ADsa) od Jana Nerudy (ID 6). Starší záznamy skladeb mají rezervované identifikátory a nevstupují do hodnocení přednesu. V plánu se písně připomínají k přípravě mimo aplikaci. Připomínka se potvrzuje ručně na stejném místě jako dřívější blok. Samotné pokusy na Jevišti nepřidávají body k odměnám.

Ve sluchových úlohách zůstává reprodukce tónů, hlasů akordů a krátkých motivů přes mikrofon. Mikrofon slouží také k tleskání a volitelně k přednesu. Obě verze přednesu po 25 sekundách zůstávají v paměti stránky do odchodu z karty. Analýza ukazuje délku nejdelší vnitřní pauzy. Běžné nahrávání a porovnání A/B je místní. Pouze po potvrzení tlačítkem **Odeslat ukázku** předá web vybranou stopu (2 až 25 sekund), číslo díla a variantu A/B na vlastní server. Bez konfigurace AI funguje trénink dál.

## Herecký kouč na NVIDIA DGX Spark

Postup je určený správci Sparku a k3s. Model Gemma 4 E4B IT s podporou audia obsluhuje vLLM. Provoz mezi serverem API a Sparkem veď přes Tailscale. Port 8097 nepřidávej do veřejného Ingressu. Přístup v tailnetu omez na zdroj používaný k3s. První sestavení a stažení vah vyžaduje internet. Zpracování hlasu nemá cloudovou zálohu.

1. Na Sparku ověř Docker s podporou GPU a přihlášený Tailscale. Z kořene repozitáře spusť `bash nastroje/fermata/spark/start.sh`. Skript zkontroluje volnou paměť (nejméně 22 GiB, ostatní služby nevypíná), stáhne váhy pevné revize přes HTTPS s navazováním a kontrolou SHA-256 do `~/fermata/models`, sestaví obraz z vLLM 0.32.0 (ARM64, CUDA 13) s audio dekodéry a spustí kontejner `fermata-spark` jen na 127.0.0.1:8097. Do tailnetu ho publikuje `tailscale serve --tcp 8097` (ne do internetu). Model zabere asi 21 GiB (váhy BF16 15 GiB, KV cache 2 GiB). Online FP8 kvantizace na GB10 s vLLM 0.32 padá, proto BF16. První start kompiluje asi 8 minut. Skript ponechá existující kontejner stejného jména beze změny. Modelový klíč vznikne v `~/.config/fermata-spark/key`.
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

Pro ověření na HTTPS otevři **Repertoár → Polednice**, nahraj hlas dospělého, vyber AI kouče a zkontroluj, že zrušení dialogu neposílá žádný zvuk. Po potvrzení ověř českou radu, přehrání okamžiku a nový pokus. Přečtení rady je dostupné, pokud má zařízení lokální český hlas. Zopakuj kontrolu s Dědovou mísou a ověř oddělené ukládání obou básní. Odmítnutí čistého tónu v automatické kontrole samo o sobě neověří kvalitu rad.

Web přenáší PCM 16 kHz mono. API nahrávku nejdřív změří v paměti (`server/fermata-dsp.mjs`): hlasitost, pauzy, délku úseků bez nádechu, rozsah výšky hlasu, rozdíly síly mezi větami, zřetelnost souhlásek. Ticho, čistý tón a šum odmítne bez kontaktu se Sparkem. Pak pošle WAV na Spark, kde model nahrávku v paměti přepíše a označí pokyny pro AI. Přepis neopouští funkci, neukládá se a student ho nevidí. Nahrávku s pokyny pro AI kouč odmítne. Radu skládá aplikace z pevných českých vět a naměřených čísel (čas, délka úseku, rozsah v půltónech), model tedy nemůže studentovi poslat vlastní text. Měření výšek ve sluchových úlohách probíhá místně a je oddělené od hereckého kouče. Rada nemění skóre. Přenáší se mezi zařízeními jen tehdy, když student vloží cvičení do poznámky a uloží pokus. Jeden proces API povoluje jeden rozbor současně, nejvýš 80 požadavků za klouzavých 24 hodin (proměnná `FERMATA_COACH_DAILY`) s odstupem 3 sekund. Po restartu se limit obnoví.

Proč takto: v testech na Sparku 28. 12. 2026 Gemma 4 E4B spolehlivě přepisovala češtinu a poznala vložené pokyny, ale tempo, pauzy a melodii hlasu neposuzovala (čistý tón označila za řeč, rychlé čtení za „mírné tempo“, monotónní a dramatické čtení dostalo stejnou radu). Proto prozodii měří API a model slouží jako kontrola obsahu.

## Ověření z kořene repozitáře

```sh
for test in nastroje/fermata/tests/*.cjs; do node "$test" || exit 1; done
kubectl kustomize . > /tmp/vrskola.yaml
```

Po nasazení zkontroluj přesměrování z `/fermata`, registraci service workeru přes HTTPS a přehrávání z `/fermata/clips/` i `/muzikal/podcast/`. V tréninku zvol stupnice, přidej notu klepnutím na linku, další tažením do mezery a vyzkoušej návrat o krok. Na telefonu ověř mikrofon, posun v podcastu a přehrání staženého dílu bez sítě.
