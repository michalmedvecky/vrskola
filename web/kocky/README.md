# Kockový ostrov

Výuková hra pre šesťročného predškoláka, po slovensky, na tablet. Kockový (voxelový) svet s vlastnou grafikou
a vymyslenou postavičkou Kubkom. Všetko hovorí hlas, čítať netreba.

- **Ostrov** (3D, three.js z `/three.module.min.js`): štyri stanice a pozemok s vlastným domom. Ťahaním sa ostrov otáča.
- **Stavenisko** – veža z N kociek (počítanie do 10), kópia farebnej veže, vzory (AB, AAB, ABC…), prekreslenie obrázka 3×3 a 4×4.
- **Baňa** – vykopanie pokladov a spočítanie, porovnanie viac/menej, sčítanie a odčítanie do 10 (rámik po 5).
- **Písmenká** – prvé písmeno slova podľa obrázka, opačne obrázok k písmenu; správne písmená stavajú most cez lávu.
- **Cestička** – šípky hore/dole/vľavo/vpravo: najprv krok po kroku, potom plánovanie celej cesty (prvé programovanie).
- Kolo = 5 úloh, odmena = 6 kociek a jedna figúrka (z Cestičky zvieratko, ku ktorému došlo naposledy).
- Dedina: pozemok 96×96, výška 32 (`DEDINA` v svet.js). Na ostrove je zmenšený model (mierka 1:4).
  Jeden prst otáča, dva prsty posúvajú a približujú. Figúrky (`f:<id>`) sa kladú ako kocky.
- Postavička hráča sa vyberá na úvodnej obrazovke (`postavy.js`, vlastné návrhy – žiadne postavy z iných hier).
- Úroveň 1–5 pre každú stanicu stúpne po kole s najviac jednou chybou. Pre rodičov: podržať ⚙️ na ostrove.
- V režime 🚶 sa dá ťuknúť na figúrku v dedine a chodiť s ňou (presun = zmena kľúča v `stav.dom`).
- 👀 = pohľad vlastnými očami (FPV, `svet.fpv()`): joystick vľavo, ťahanie prstom = rozhliadanie, ⬆️ skok; na PC W/S/šípky,
  A/D úkrok, šípky ←/→ otáčanie, medzera, Esc. Kolízie s kockami, schodík o 1 kocku vyjde sám, skok ~1,4 kocky.
  Chodí ten, kto je vybraný v 🚶 (aj figúrka – po návrate zostane, kam došla). Postavička v dome stojí na podlahe, nie na streche.

## Kocková hora (učivo 1. triedy)
Hora na severe ostrova (`hora.js`, `bludisko.js`), v nej poschodia; dieťa vždy najprv samo vyrieši, potom hra ukáže prečo.
- **Počítaj sám** – výsledok sa naťuká na tlačidlách 0–9 (do 10, do 20 bez/s prechodom cez desiatku, chýbajúce číslo,
  porovnávanie). Vysvetlenie na desiatkových rámčekoch: dopočítanie, „najprv do desiatich“, odoberanie.
- **Diamantová žila** – vykopať hrudy s daným počtom diamantov (kocka, rozhádzané, číslica), dvojice do 10.
- **Písmenková žila** – slová z 3–5 písmen (`CITANIE` v data.js): najprv vidí slovo, potom ho vidí len chvíľu,
  potom ho iba počuje. Na záver hra slovo vyhláskuje.
- **Čo bude ďalej** – opakujúce sa rady farieb, tvarov, oboch naraz, rastúce veže, otáčajúca sa šípka.
- **Bludiská v bani** – úrovne 1–8 (aj pre staršie deti): kľúče a dvere, páka a mreže, diamanty, dvere s príkladom, tma.
  Hra pozná najkratšiu cestu (`najkratsia`), za bludisko bez zbytočného kroku je výkon pre štít.
- **Výbava** (`vybava.js`): prilba, meč, kuša, štít, lampáš, brnenie, koruna, každá v stupni železná/zlatá/diamantová.
  Stupeň sa počíta z výkonov (`stav.vykon` po zariadeniach, `stav.dni`), kto čo nosí je `stav.oblek` (`hrac` alebo
  súradnice figúrky). Šatník: tlačidlo v hore a 🛡️ v dedine (oblieka toho, kto práve chodí).
- **Bonusové poschodia** (`bonus.js`): ⏰ Hodiny (celé a pol, čítanie aj nastavenie ručičiek), 💶 Eurá (spočítaj, zaplať
  presne, kto má viac; do 20 €), 🔺 Tvary (nájdi všetky, koľko ich je; rovinné aj telesá). Rátajú sa do lampáša.

Postup je v `localStorage` (`kocky-v1`) a synchronizuje sa cez server (`/api/kocky`, `server/kocky.mjs`)
pod 8-znakovým kódom: panel pre rodičov ukáže kód, na druhom tablete sa zadá. Zlúčenie stavov je v `stav.js`
(kocky v batohu = získané podľa zariadení − položené v dome; dom vyhráva novšia zmena, úroveň stanice tiež).
Obsah (slová, písmená, odmeny) je v `data.js`.

## Hlas
Texty sú v `hlasy.js`, nahrávky v `hlasy/` (ElevenLabs, hlas Simona). Po zmene textu:

    ELEVENLABS_API_KEY=… node nastroje/kocky-hlasy.mjs --generuj

Skript namluví iba zmenené vety a prepíše bloky `kocky-hlasy` v `kustomization.yaml` a `deploy/deployment.yaml`.
Ak nahrávka chýba, hra skúsi slovenský hlas prehliadača.

## Čas hrania (casovac.js)
Rodič v paneli (⚙️) nastaví denný limit (15–120 min) a 4-miestny PIN. Čas sa počíta len pri hre (úvod zatvorený, karta viditeľná,
dotyk za posledné 2 min), každých 5 s, v `stav.cas[zariadenie][deň]` – spolu za všetky pripojené tablety. Po vypršaní zámok 😴;
🔒 → PIN → +15/+30/+60 min alebo dnes bez limitu (`stav.limit.pridane[deň]`). S PIN-om sa aj panel otvára len po PIN-e.
Odomknúť sa dá aj z rodičovho telefónu pripojeného kódom ostrova (zamknutý tablet si každých ~20 s stiahne stav).
Zabudnutý PIN: 🔒 → „Zabudnutý PIN“ → kód ostrova zruší PIN aj limit. PIN sa ukladá len ako odtlačok (`odtlacokPinu`).
