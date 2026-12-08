#!/usr/bin/env python3
"""Fotky pojmů pro Zákulisí (nástroje, divadla, Broadway…): náhledy z Wikimedia Commons, oříznuté na 4:5, webp.
Vstup: složka se staženými <klic>.jpg a meta.json (titul, autor, licence, zdroj – z Commons API).
Použití: muzikal-fotky.py <složka> <web/muzikal/fotky>"""
import json, os, sys
from PIL import Image

# klíč → (hesla jako regulární výraz, kde fotku použít; posun ořezu 0–1 vodorovně)
HESLA = {
  'narodni-divadlo': (r'Národní divad', .5), 'stavovske-divadlo': (r'Stavovsk', .5), 'rudolfinum': (r'Rudolfin|filharmoni', .5),
  'karlin': (r'Karlín', .5), 'semafor': (r'Semafor', .5), 'osvobozene-divadlo': (r'Osvobozen|Voskovec|Werich', .5),
  'prazske-jaro': (r'Pražské jaro', .5), 'broadway': (r'Broadway|^muzikál$', .5), 'west-end': (r'West End', .5),
  'opera': (r'^opera$|Státní opera', .5), 'smycce': (r'smyčc|housl', .5), 'drevene': (r'dřevěn|hoboj|klarinet|flétn|fagot', .5),
  'zestove': (r'žesť|lesní roh|trubk|pozoun|tuba', .5), 'bici': (r'bicí|tympán', .5), 'dirigent': (r'dirigent|taktovk', .5),
  'orchestriste': (r'orchestřišt', .5), 'kvarteto': (r'kvartet', .5), 'symfonie': (r'^symfonie$|symfonick\w* orchestr', .5),
}
OPRAVA_AUTORA = {'narodni-divadlo': 'uživatel Wikimedia Commons (viz zdroj)'}
src, cil = sys.argv[1], sys.argv[2]
meta = json.load(open(os.path.join(src, 'meta.json')))
os.makedirs(cil, exist_ok=True)
out = {}
for klic, (hesla, posun) in HESLA.items():
    p = os.path.join(src, klic + '.jpg')
    if klic not in meta or not os.path.exists(p) or os.path.getsize(p) < 3000:
        continue
    im = Image.open(p).convert('RGB'); w, h = im.size
    if h / w > 1.25:
        nh = int(w * 1.25); t = int((h - nh) * 0.3); im = im.crop((0, t, w, t + nh))
    else:
        nw = int(h / 1.25); l = int((w - nw) * posun); im = im.crop((l, 0, l + nw, h))
    im = im.resize((400, 500), Image.LANCZOS)
    im.save(os.path.join(cil, klic + '.webp'), 'WEBP', quality=72, method=6)
    m = meta[klic]
    autor = OPRAVA_AUTORA.get(klic, m['autor'].replace('Unknown authorUnknown author', 'neznámý autor').replace('Unknown author', 'neznámý autor').replace(' (talk)', ''))
    out[klic] = {'soubor': klic + '.webp', 'hesla': hesla, 'autor': autor[:80], 'licence': 'volné dílo' if m['licence'] == 'Public domain' else m['licence'], 'zdroj': m['zdroj']}
json.dump({'poznamka': 'Fotky pojmů – Wikimedia Commons, autoři a licence u každé fotky (nastroje/muzikal-fotky.py).', 'fotky': out},
          open(os.path.join(cil, 'seznam.json'), 'w'), ensure_ascii=False, indent=1)
print(len(out), 'fotek:', ', '.join(out))
