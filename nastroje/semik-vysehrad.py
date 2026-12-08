#!/usr/bin/env python3
"""Skutečný tvar Vyšehradu pro Šemíka: z výškopisu ČÚZK DMR 5G (© ČÚZK, CC BY 4.0) udělá výškovou mřížku
web/semik/vysehrad-teren.js (hodnoty 0–25,5 m po 0,1 m, base64).

Mapování do hry: střed vyšehradské plošiny → (178, −40), vodorovně 1 : 8 (s = 0,125), svisle hladina Vltavy 187,5 m → 0
a průměr plošiny → 24 m (převýšení zvětšené, jinak by skála ve zmenšeném světě vypadala placatě); okolní terén se snižuje na 60 %,
aby skála vynikla (Pankrác je ve skutečnosti o něco výš než Vyšehrad). Barokní bastiony se
vyhladí (za Křesomysla tu stálo hradiště s valem), temeno se srovná na 24 m (stojí tam síň, val a domy), západně od x = 141
je řeka (0), pod rampou od východu je násep ve výšce rampy a k okrajům se terén ztrácí do roviny.

Stažení (bbox ve WGS84, výstup v S-JTSK, ~5 m na pixel):
  curl -G https://ags.cuzk.gov.cz/arcgis2/rest/services/dmr5g/ImageServer/exportImage \
    --data-urlencode bbox=14.400,50.055,14.432,50.072 --data-urlencode bboxSR=4326 --data-urlencode imageSR=102067 \
    --data-urlencode size=500,500 --data-urlencode format=tiff --data-urlencode pixelType=F32 --data-urlencode f=json
  → stáhnout soubor z „href“ jako dmr.tif;  pip install numpy pillow scipy;  python3 nastroje/semik-vysehrad.py dmr.tif
"""
import sys, base64, json, os
import numpy as np
from PIL import Image
from scipy import ndimage

PX = 2527.5 / 500            # m na pixel exportu
S = 0.125                    # herní m na skutečný m
H_REKA, CIL = 187.5, 24.0
VX, VZ = 178.0, -40.0
X0, Z0, KROK, N = 130.0, -120.0, 1.25, 129

a = np.array(Image.open(sys.argv[1]), dtype=np.float32)
a[a < 100] = H_REKA
sub = np.zeros_like(a, bool); sub[180:330, 230:380] = True
lab, n = ndimage.label((a > 228) & sub)
plo = lab == (np.argmax(ndimage.sum(lab > 0, lab, range(1, n + 1))) + 1)
cy, cx = ndimage.center_of_mass(plo)
K = CIL / (a[plo].mean() - H_REKA)
a = ndimage.gaussian_filter(a, 4)                     # ~20 m: pryč s bastiony a domy

xs = X0 + np.arange(N) * KROK; zs = Z0 + np.arange(N) * KROK
X, Z = np.meshgrid(xs, zs)
col = cx + (X - VX) / S / PX; row = cy + (Z - VZ) / S / PX
y = (ndimage.map_coordinates(a, [row, col], order=1, mode='nearest') - H_REKA) * K
y = np.clip(y, 0, CIL)

def hladce(t): t = np.clip(t, 0, 1); return t * t * (3 - 2 * t)
r = np.hypot(X - VX, Z - VZ)
# temeno: skutečný obrys plošiny (do 44 m od středu), uvnitř kruhu 33 m vždy rovina (val, síň, domy)
temeno = np.maximum(hladce((y - 17) / 5) * (1 - hladce((r - 40) / 5)), 1 - hladce((r - 33) / 3))
y = 0.6 * y * (1 - hladce((r - 48) / 30))             # okolí nižší než hradiště, k okrajům do roviny
y = np.maximum(y, CIL * temeno)
y = np.where(r < 33, CIL, y)
# násep pod rampou od východu (x 214 → 262, výška 24 → 0, šířka 10 m)
ramp = CIL * np.clip((262 - X) / 48, 0, 1)
v_kor = hladce(1 - (np.abs(Z - VZ) - 5) / 6) * (X > 205) * (X < 266)
y = np.maximum(y * (1 - v_kor) + np.minimum(ramp, CIL) * v_kor - 0.15 * v_kor, 0)
y = y * hladce((X - 141) / 3)                          # řeka na západě
q = np.clip(np.round(y * 10), 0, 255).astype(np.uint8)
cesta = os.path.join(os.path.dirname(__file__), '..', 'web', 'semik', 'vysehrad-teren.js')
with open(cesta, 'w') as f:
    f.write('// Výšková mřížka Vyšehradu, generuje nastroje/semik-vysehrad.py z výškopisu ČÚZK DMR 5G (© ČÚZK, CC BY 4.0).\n')
    f.write('// Hodnoty v desetinách metru, řádky od severu (z0) k jihu, sloupce od západu (x0) k východu.\n')
    f.write('export const TEREN = ' + json.dumps({'x0': X0, 'z0': Z0, 'krok': KROK, 'n': N, 'data': base64.b64encode(q.tobytes()).decode()}) + ';\n')
print('K =', round(K, 3), 'max', y.max(), 'soubor', os.path.getsize(cesta), 'B')
np.save('/tmp/teren.npy', y)
