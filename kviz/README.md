# Rodinný kvíz (`/kviz/`)

Jednorázová hra ve stylu Kahootu pro pár hráčů. Vlastní malý server (`server.mjs`, Node ≥ 22, bez závislostí),
stránky v `web/`, QR kód kreslí přibalený `web/qrcode.js` (qrcode-generator 1.4.4, Kazuhiko Arase, MIT).

- **Moderátor** (televize / notebook): `/kviz/moderator`. Při první návštěvě si nastaví heslo (nebo ho dá Secret
  `vrskola-kviz`, klíč `heslo`). Záložka **Hra**: QR kód a adresa, seznam hráčů (✕ vyhodí překlep), Spustit hru,
  pak mezerníkem / Enterem nebo tlačítkem: otázka → vyhodnocení (graf odpovědí) → průběžné pořadí → … → stupně vítězů.
  Záložka **Otázky**: editor (text, 2–4 možnosti, jedna i víc správných, obrázek, čas), vložení otázek textem,
  stažení / nahrání balíčku (JSON i s obrázky v base64).
- **Hráč** (mobil): `/kviz/` → jméno → čeká na start. Otázku, obrázek i odpovědi vidí na mobilu, takže jde hrát
  i na dálku. Po otázce vidí, jestli trefil, body, místo a kdo je před ním; na konci své místo a celé pořadí.
  Když mobil zhasne nebo se stránka obnoví, vrátí se do hry se svými body (token v localStorage).
- **Body** jako v Kahootu: 1000 za okamžitou odpověď, 500 na poslední chvíli, +100 za každou další správnou v řadě
  (nejvýš +500). Otázka skončí, když vyprší čas, nebo hned, jak odpoví všichni připojení.

Otázky a obrázky **nepatří do repa** (je veřejné): ukládají se na PVC `vrskola-kviz-data` (`otazky.json`,
`obrazky/`), stejně jako heslo a stav rozehrané hry (přežije restart podu). Dokud moderátor nic neuloží,
nabízí se ukázková sada `ukazka.json`.

Textový formát pro „Vložit otázky textem“:

```
1. Kolik let je dědovi?
A) 65  B) 70*  C) 72  D) 80
čas 30
```

## Lokálně

```
cd kviz && DATA_DIR=/tmp/kviz node server.mjs     # http://localhost:8082/kviz/moderator
```

## k3s

`kviz/kustomization.yaml` (Deployment, Service, PVC, ConfigMapy) je zahrnutý v kořenovém `kustomization.yaml`,
Ingress má cestu `/kviz` → Service `vrskola-kviz`. Zapomenuté heslo: smazat `/data/heslo` na PVC
(nebo nastavit Secret `vrskola-kviz`) a restartovat pod.
