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

Postup je v `localStorage` (`kocky-v1`) a synchronizuje sa cez server (`/api/kocky`, `server/kocky.mjs`)
pod 8-znakovým kódom: panel pre rodičov ukáže kód, na druhom tablete sa zadá. Zlúčenie stavov je v `stav.js`
(kocky v batohu = získané podľa zariadení − položené v dome; dom vyhráva novšia zmena, úroveň stanice tiež).
Obsah (slová, písmená, odmeny) je v `data.js`.

## Hlas
Texty sú v `hlasy.js`, nahrávky v `hlasy/` (ElevenLabs, hlas Simona). Po zmene textu:

    ELEVENLABS_API_KEY=… node nastroje/kocky-hlasy.mjs --generuj

Skript namluví iba zmenené vety a prepíše bloky `kocky-hlasy` v `kustomization.yaml` a `deploy/deployment.yaml`.
Ak nahrávka chýba, hra skúsi slovenský hlas prehliadača.
