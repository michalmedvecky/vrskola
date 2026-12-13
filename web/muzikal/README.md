# Cesta na jeviště – příprava na teoretickou část talentovek (muzikálové herectví)

Aplikace na `/muzikal/` pro PC, telefon a Quest (WebXR). Provede Tomáše vším, co chce konzervatoř u teoretické
zkoušky oboru muzikál (6. 1. a 13. 1. 2027, dvě konzervatoře): písemný test z hudební nauky, nauka s rytmem a sluchem, dějiny hudby a kultury.

- **Cesta na jeviště** (hlavní obrazovka): start, kde je teď, kolik chybí do cíle 85 %, kolik % denně, kolik dní
  zbývá, a bílá čárka s tím, kde by měl být podle plánu. Opona na obrázku se otvírá s připraveností.
- **14 témat** (`data/kurz.json`): každé má lekci (teorie s notami a zvukem), trénink po 8 úlohách a „Před porotou“
  (od 60 %, 6 úloh, 1 chyba). Za téma na 85 % + porotu je plakát muzikálu (`data/cil.json`, vymyšlené tituly).
- **Úlohy** (`ulohy.js`): výběr, zápis not do osnovy (myš/prst), taktové čáry, diktát na klaviatuře,
  tleskání (tlačítko/mezerník, vyhodnocení s tolerancí tempa), zpěv do mikrofonu (autokorelace, `mikrofon.js`).
- **Generálka**: zkouška nanečisto (písemná + ústní část) se skóre do grafu.
- **Řada dní = Tomášova melodie** (`cil.json → melodieRady`): každý aktivní den (12 úloh nebo rozcvička) přidá notu, jeden vynechaný den za týden zachrání pomlka, za 36 dní je melodie celá. Odznaky po 3, 7, 14, 21 a 36 dnech.
- **Zákulisí** (`feed.js`, kreslené „fotky“ v `obrazky.js`): Dějiny a kultura jako sociální síť – stories skladatelů (podržení = pauza) s anketou-kvízem, kvízy jako Kahoot (4 barevné dlaždice, odpočet, body za rychlost, série), **Zákulisí LIVE** (10 otázek proti vymyšleným kamarádům, tabulka, stupně vítězů), nekonečný feed (kvíz v komentářích, fakta, lekce jako karusel), dvojklik/♡ = uloženo k opakování. Odpovědi jdou do dovedností témat skladatele a kultura. Účty jsou vymyšlené. **Portréty** skladatelů (`portrety/`, volná díla z Wikimedia Commons, autoři a odkazy v `portrety/seznam.json`, zmenšuje `nastroje/muzikal-portrety.py`) s Insta filtry; kdo portrét nemá (žijící a nedávní autoři), má iniciály. **Hudební ukázky** (`ukazky.js`, `data/ukazky.json`): 13 témat volných děl; hrají se nahrávky `ukazky/*.mp3` – stejné noty zahrané vzorky skutečných nástrojů FluidR3 GM (MIT) skriptem `nastroje/muzikal-ukazky/render.py` (`node udalosti.mjs > ud.json && python3 render.py ud.json cache web/muzikal/ukazky`, pak upravit ConfigMapy vrskola-muzikal-ukazky-N); když se nahrávka nenačte, hraje malý orchestr ve Web Audio – v postech, jako hudba ve stories (podržení pozastaví i hudbu), kvíz **Poznej skladbu** a **Reels** (po dohrání „Kdo to složil?“ s portréty). Dopamin: úrovně Komparz → Broadway, „+body“, konfety, létající srdíčka, počty lajků, notifikace za série.
- **Pro rodiče**: souhrn, doporučení, chyby, tisk, záloha.
- **Synchronizace** (`sync.js` + `server/muzikal.mjs`): postup je pod 8místným kódem na serveru, na dalším zařízení
  se kód zadá v „Pro rodiče“. Při souběhu server vrátí 409 a klient stavy sloučí (`jadro.js → sluc`).
- **VR jeviště** (`vr.js`): porota u stolu, opona se otvírá podle připravenosti, nad ní zlatá kolejnice (start,
  plán, teď, cíl). Ladička = sluch (lucerny s odpověďmi), buben = rytmus (tleská se ovladači k sobě nebo spouští),
  klavír = diktát (melodie se zahraje paličkami, noty se kreslí na 3D osnovu). Plakáty visí na bočních stěnách.
  Náhled bez headsetu: `?vrnahled=1`.

Notové písmo: podmnožina Bravura (`noty.woff2`, SIL OFL, viz `noty-LICENCE.txt`). Zvuk je syntetizovaný (Web Audio).
Postavy poroty (Maestro Fermáta, Madam Koloratura, Režisér Rubato) jsou vymyšlené.

Kontrola: `node nastroje/muzikal-test.mjs`. Lokálně: `PORT=8099 DATA_DIR=/tmp/m STATIC_DIR=web node server/server.mjs`
a otevřít `http://localhost:8099/muzikal/index.html`.

## Svět muzikálu a MuzikálTV

Čtvrtý oddíl `svet` má tři plnohodnotná témata (lekce, trénink, porota, plakát): `muzikaly` (Nejslavnější muzikály),
`sceny` (Muzikálové scény v ČR a ve světě, divadlo zevnitř) a `herci` (Muzikáloví herci). Váha 0,5, aby nepřebila nauku.

**MuzikálTV** (`tv.js`, data `data/tv.json`) je oddíl jako YouTube: mřížka videí s filtry, hledání, Shorts (fakta z lekcí
s rychlou otázkou) a stránka videa s výkladem (Než pustíš video, Všimni si, Zapamatuj si), třemi kontrolními otázkami,
komentáři kamarádů a dalšími videi. Videa se vkládají přes `youtube-nocookie.com` až po ťuknutí na náhled; jsou hlavně
z oficiálních kanálů (ověřeno přes YouTube oEmbed). Odpovědi se zapisují do dovedností témat jako trénink. Stav `st.tv`.
Nové video = záznam v `tv.json` (YouTube id, téma, dovednost, výklad, 3 otázky se správnou odpovědí na indexu 0).

**Podcasty Za oponou** (`podcast.js`, `podcast/seznam.json`) jsou samostatná sekce na domovské obrazovce (pod Dnešním
programem): seznam epizod, přehrávač (části mp3 za sebou, ±15 s, rychlost, pokračování), Kahoot po poslechu 80 % a hodnocení
bavilo / chce další díl. Stav zůstává v `st.tv.podcast` (kvůli zálohám a slučování), souhrn je v Pro rodiče.

## Offline

`sw.js` (registruje ho `hra.js`) drží appku v cache „muzikal-app-v1“: síť napřed, bez sítě z cache, takže po první návštěvě
jde trénink i bez internetu. Postup se ukládá do localStorage a `sync.js` ho po události `online` (a každou minutu, když
odeslání selhalo) sloučí se serverem. Podcasty: tlačítko Stáhnout uloží části do cache „muzikal-podcast“, service worker je
pak servíruje i s Range (206) pro posun v přehrávači; „Uložit jako MP3“ spojí části do jednoho souboru. YouTube videa
a hudební ukázky offline nejdou.
