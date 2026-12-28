# Fermata

Aplikaci na `/fermata/` obsluhuje stejný nginx jako `/muzikal/`. Statický web v `web/fermata/` nepotřebuje build. Dvě ConfigMapy tvoří jediný svazek. Při aktualizaci souborů zvyš verzi cache v `sw.js` a uprav test offline režimu. Při změnách podcastů zkontroluj katalog, délky a kvízy. Obrazové scény a přibalené písmo s licencí obnoví `node nastroje/fermata/scenes.mjs` ze zdrojů v `web/muzikal/`.

Aplikace má plán od 27. prosince 2026 do 13. ledna 2027, dny jsou přístupné i mimo tento rozsah. Odpovědi se ukládají do prohlížeče. Při přechodu z místního HTML použij **Zařízení → Stáhnout zálohu** a na webu **Zařízení → Načíst zálohu**. Podrobnosti odpovědí a soupis repertoáru se nepřenášejí. Synchronizace je volitelná a používá vlastní šifrovaný záznam v API `/api/muzikal/`. Soukromý párovací odkaz nezveřejňuj.

## Ověření z kořene repozitáře

```sh
for test in nastroje/fermata/tests/*.cjs; do node "$test" || exit 1; done
kubectl kustomize . > /tmp/vrskola.yaml
```

Po nasazení zkontroluj přesměrování z `/fermata`, registraci service workeru přes HTTPS a přehrávání z `/fermata/clips/` i `/muzikal/podcast/`. V tréninku zvol stupnice, přidej notu klepnutím na linku, další tažením do mezery a vyzkoušej návrat o krok. Na telefonu ověř mikrofon, posun v podcastu a přehrání staženého dílu bez sítě.
