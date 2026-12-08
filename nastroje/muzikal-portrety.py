#!/usr/bin/env python3
"""Portréty skladatelů pro Zákulisí: zmenšené náhledy volných děl z Wikimedia Commons.
Stažení: náhled 330 px (upload.wikimedia.org/.../thumb/...), tady se ořízne na 4:5 a uloží jako webp.
Použití: muzikal-portrety.py <složka se staženými id.jpg> <web/muzikal/portrety>"""
import json, os, sys
from PIL import Image

ZDROJE = {
  'bach': ('Johann Sebastian Bach.jpg', 'Elias Gottlob Haussmann, 1748'),
  'handel': ('George Frideric Handel by Balthasar Denner.jpg', 'Balthasar Denner, kolem 1727'),
  'vivaldi': ('Vivaldi.jpg', 'neznámý malíř, kolem 1723'),
  'mozart': ('Croce-Mozart-Detail.jpg', 'Johann Nepomuk della Croce, kolem 1781'),
  'beethoven': ('Beethoven.jpg', 'Joseph Karl Stieler, 1820'),
  'verdi': ('Giuseppe Verdi by Giovanni Boldini.jpg', 'Giovanni Boldini, 1886'),
  'cajkovskij': ('Tchaikovsky by Reutlinger (cropped).jpg', 'fotografie Émile Reutlinger, kolem 1888'),
  'smetana': ('Smetana-old-age.jpg', 'fotografie, kolem 1880'),
  'dvorak': ('Jan Langhans Antonin Dvorak 1904.jpg', 'fotografie Jan Langhans, 1904'),
  'janacek': ('Leoš Janáček.jpg', 'fotografie, začátek 20. století'),
  'puccini': ('GiacomoPuccini.jpg', 'fotografie, začátek 20. století'),
  'bizet': ('Georges bizet.jpg', 'fotografie Étienne Carjat, 1875'),
}
src, cil = sys.argv[1], sys.argv[2]
os.makedirs(cil, exist_ok=True)
seznam = {}
for sid, (soubor, autor) in ZDROJE.items():
    p = os.path.join(src, sid + '.jpg')
    try:
        im = Image.open(p).convert('RGB')
    except Exception:
        continue
    w, h = im.size
    # ořez 4:5 s obličejem v horní třetině
    if h / w > 1.25:
        nh = int(w * 1.25); top = int((h - nh) * 0.2); im = im.crop((0, top, w, top + nh))
    else:
        nw = int(h / 1.25); left = (w - nw) // 2; im = im.crop((left, 0, left + nw, h))
    im = im.resize((360, 450), Image.LANCZOS)
    jmeno = sid + '.webp'
    im.save(os.path.join(cil, jmeno), 'WEBP', quality=72, method=6)
    seznam[sid] = {'soubor': jmeno, 'autor': autor, 'licence': 'volné dílo (public domain)',
                   'zdroj': 'https://commons.wikimedia.org/wiki/File:' + soubor.replace(' ', '_')}
json.dump({'poznamka': 'Portréty skladatelů – volná díla z Wikimedia Commons, zmenšená a oříznutá (nastroje/muzikal-portrety.py).', 'portrety': seznam},
          open(os.path.join(cil, 'seznam.json'), 'w'), ensure_ascii=False, indent=1)
print(len(seznam), 'portrétů:', ', '.join(seznam))
