#!/usr/bin/env python3
"""Pražská kotlina na obzoru Šemíka: z výškopisu ČÚZK DMR 5G (© ČÚZK, CC BY 4.0) udělá výškovou mřížku severně od Vyšehradu
web/semik/praha-teren.js (hodnoty 0–51 m po 0,2 m, base64; 0 = rovina pod úrovní země).

Mapování: vodorovně 1 : 11 (s = 0,09, víc než u Vyšehradu, aby se Hradčany, Petřín a Letná vešly před mlhu), svisle hladina
Vltavy 187,5 m → 0 a × 0,35. Vodorovně posunuté tak, aby Vltava pod Hradčany tekla v herní řece (x 108–140).
Kolem Vyšehradu (do ~120 m) a k okrajům se terén ztrácí do roviny. Na sever od Letné uhýbá skutečná Vltava na východ, herní
řeka teče dál rovně – v mlze na obzoru to nevadí.

Stažení (S-JTSK, ~10 m na pixel):
  curl -G https://ags.cuzk.gov.cz/arcgis2/rest/services/dmr5g/ImageServer/exportImage \
    --data-urlencode bbox=14.360,50.055,14.480,50.110 --data-urlencode bboxSR=4326 --data-urlencode imageSR=102067 \
    --data-urlencode size=900,900 --data-urlencode format=tiff --data-urlencode pixelType=F32 --data-urlencode f=json
  → stáhnout „href“ jako praha.tif;  python3 nastroje/semik-praha.py praha.tif
"""
import sys, os, json, base64
import numpy as np
from PIL import Image
from scipy import ndimage

XMIN, YMAX, PX = -747646.944, -1038875.438, 9341.785 / 900   # rozsah exportu (S-JTSK)
EV, NV = -743169.8, -1045721.8                                # střed vyšehradské plošiny
S, K, H_REKA = 0.09, 0.35, 187.5
X0, Z0, KROK, NX, NZ = -120.0, -540.0, 3.5, 171, 126          # x −120 … 475, z −540 … −102.5

a = np.array(Image.open(sys.argv[1]), dtype=np.float32); a[a < 100] = H_REKA
a = ndimage.gaussian_filter(a, 1.5)
def vzorek(E, N): return ndimage.map_coordinates(a, [(YMAX - N) / PX, (E - XMIN) / PX], order=1, mode='nearest')

# posun v x: řeka ve výšce Hradčan (ΔN 2000–3000 m) → x = 124
rows = []
for dN in range(2000, 3001, 100):
    E = EV + np.arange(-2500, 1500, 10.0); h = vzorek(E, np.full_like(E, NV + dN)); rows.append(E[np.argmin(h)] - EV)
DX = 124 - (178 + np.median(rows) * S)

xs = X0 + np.arange(NX) * KROK; zs = Z0 + np.arange(NZ) * KROK
X, Z = np.meshgrid(xs, zs)
E = EV + (X - 178 - DX) / S; N = NV - (Z + 40) / S
h = vzorek(E, N)
y = np.clip((h - H_REKA) * K, 0, 51)
def hladce(t): t = np.clip(t, 0, 1); return t * t * (3 - 2 * t)
f = hladce((-Z - 120) / 60) * hladce((np.hypot(X - 178, Z + 40) - 110) / 50) * hladce((X + 120) / 50) * hladce((475 - X) / 50)
y = y * f
q = np.clip(np.round(y * 5), 0, 255).astype(np.uint8)
cesta = os.path.join(os.path.dirname(__file__), '..', 'web', 'semik', 'praha-teren.js')
with open(cesta, 'w') as fo:
    fo.write('// Pražská kotlina severně od Vyšehradu, generuje nastroje/semik-praha.py z výškopisu ČÚZK DMR 5G (© ČÚZK, CC BY 4.0).\n')
    fo.write('// data: výšky v pětinách metru; řádky od severu (z0), sloupce od západu (x0).\n')
    fo.write('export const PRAHA = ' + json.dumps({'x0': X0, 'z0': Z0, 'krok': KROK, 'nx': NX, 'nz': NZ, 'dx': round(float(DX), 2),
             'data': base64.b64encode(q.tobytes()).decode()}) + ';\n')
print('DX', DX, 'max', y.max(), os.path.getsize(cesta), 'B')
np.save('/tmp/praha_y.npy', y)
# kde je hradčanský ostroh: nejvyšší bod v okolí skutečného Hradu (50.0905 N, 14.4005 E ≈ ΔE −1240, ΔN +2930)
EH, NH = EV - 1240, NV + 2930
print('Hrad v herních souřadnicích', 178 + DX + (EH - EV) * S, -40 - (NH - NV) * S, 'výška', (vzorek(np.array([EH]), np.array([NH]))[0] - H_REKA) * K)
