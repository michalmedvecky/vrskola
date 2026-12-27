# Stav práce – Berounsko, kapitola 1

Krátký zápis pro navázání (aktualizovat po každém milníku).

## Hotovo

- Čistá logika + data (`jizdni-rad.json`, `jizdne.js`, `sklo.js`, `hadanka.js`, `pribeh.js`, `uloziste.js`, `simulace.js`),
  `node nastroje/berounsko-test.mjs` → 242 kontrol OK; typová kontrola JSDoc (`tsc --checkJs`) logických modulů bez chyb.
- Čtyři lokace (Beroun s bránou a nádražím, vlak s údolím, Nižbor se stezkou, huť), panely HTML/VR, vstupy PC/tablet/Quest,
  syntetizovaný zvuk, titulky, mapa, VR HUD na zápěstí, měření `?dev`.
- k3s: ConfigMapa `vrskola-berounsko`, volume v `deploy/deployment.yaml`, nginx blok `# >>> berounsko`, řádek v rozcestníku.
  Ověřeno `nginx -t`, skutečné servírování přes nginx (301 /berounsko → /berounsko/, JSON, three.js z kořene) a `kustomize build`.

## Ověřené příkazy

```sh
node nastroje/berounsko-test.mjs
(cd web && python3 -m http.server 8765) &
node nastroje/berounsko-pruchod.mjs mys --snimky=/tmp/b     # LADENI=1 vypisuje kroky chůze
node nastroje/berounsko-pruchod.mjs dotyk --snimky=/tmp/b
node nastroje/berounsko-xr.mjs
```

`OD=nizbor` u průchodu je jen pro ladění druhé půlky (stav připraví skript); za ověření platí jen běh bez `OD`.
`DPR=1` u dotyku: v kontejneru se tabletový průchod s DPR 2 kreslí ~4× pomaleji (střep pak „trvá“ 14 s jen kvůli vykreslování).

Pozor: v kontejneru je jen softwarové GL (swiftshader, ~10 FPS), průchod trvá ~8 minut. Výkon Questu z toho nevyvozovat.

## Poučení z ladění

- `Object.assign(mesh, { position })` v three.js nefunguje (position je jen pro čtení) → `umisti()` v `pomoc.js`.
- Překážky na cestě (dům přes ulici, lampy, břeh u mostu, staniční budova přes nástupiště) blokovaly klikání na zem;
  pěší trasy držet volné a všechno, po čem se chodí, dát do `podlahy`.
- Testovací skript: svislý tah posouvá scénu ~2,6× víc, než je tah (myš, 800 px výšky) – korekce pohledu počítat poměrem,
  jinak pohled osciluje mezi nebem a dlažbou. Po vstupu do zóny, která hráče přenese (brána → finále), už neklikat.
- Simulace omezuje krok snímku na 0,25 s; v pomalém GL proto držení trvá v simulaci kratší dobu než podle hodin stránky.
- Ve voze sedadla zakrývají spodek dveří – klikat na horní část (test zkouší víc bodů objektu).

## Vlastní review (Codex CLI v prostředí není)

Prošel jsem podle zadání: nákup + nástup jedna akce a jedno uložení; druhé potvrzení neplatí podruhé; jízdenka platí od minuty
po aktivaci; zmeškaný 10:43 → 12:29 bez nové platby navíc; návrat před rozhodnutím obnoví i vitrínu; poškozený záznam se
zálohuje a odměny se zachrání; hodina 05 jen jednou na profil; časy simulace nezávisí na FPS. Nalezeno a opraveno: HUD po
dobroušení ukazoval 09:18, i když panel psal 10:30 (čas se teď posune při dokončení kusu); překážky na stezce v Nižboru
(lampy, cedule); orientace hráče po příjezdu do Nižboru.

## Další krok

Neověřeno na skutečném Questu 3/3S (výkon 72 Hz, pohodlí, ovladače). Další kapitoly/stanoviště zatím nevyrábět.
