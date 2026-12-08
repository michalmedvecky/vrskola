#!/usr/bin/env python3
"""Hudební ukázky pro Zákulisí nahranými nástroji: noty z udalosti.mjs, vzorky FluidR3 GM (MIT) z midi-js-soundfonts,
mix s dozvukem sálu → web/muzikal/ukazky/<id>.mp3.
Použití: node udalosti.mjs > /tmp/ud.json && python3 render.py /tmp/ud.json <cache vzorků> <cílová složka>"""
import json, os, subprocess, sys, urllib.request
import numpy as np
from scipy.signal import fftconvolve

SR = 44100
URL = 'https://raw.githubusercontent.com/gleitz/midi-js-soundfonts/gh-pages/FluidR3_GM/{}-mp3/{}.mp3'
JMENA = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B']
MELODIE = {'smycce': 'violin', 'dech': 'oboe', 'fletna': 'flute', 'klarinet': 'clarinet', 'varhany': 'church_organ',
           'cembalo': 'harpsichord', 'trubka': 'trumpet', 'klavir': 'acoustic_grand_piano'}
DOPROVOD = {'smycce': 'string_ensemble_1', 'klavir': 'acoustic_grand_piano', 'cembalo': 'harpsichord', 'varhany': 'church_organ',
            'dech': 'oboe', 'fletna': 'flute', 'klarinet': 'clarinet', 'trubka': 'trumpet'}
ZVLAST = {'largo': {'m': 'english_horn'}, 'osudova': {'m': 'violin'}, 'labuti': {'m': 'oboe'}}
DRNKACI = {'acoustic_grand_piano', 'harpsichord', 'pizzicato_strings', 'acoustic_bass'}

ud, cache, cil = sys.argv[1], sys.argv[2], sys.argv[3]
os.makedirs(cache, exist_ok=True); os.makedirs(cil, exist_ok=True)
_vz = {}
def vzorek(nastroj, m):
    k = (nastroj, m)
    if k in _vz: return _vz[k]
    nazev = f'{JMENA[m % 12]}{m // 12 - 1}'
    mp3 = os.path.join(cache, f'{nastroj}-{nazev}.mp3')
    if not os.path.exists(mp3):
        urllib.request.urlretrieve(URL.format(nastroj, nazev), mp3)
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', mp3, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    a = np.frombuffer(raw, dtype=np.float32).copy()
    # ořízne ticho na začátku
    prah = np.max(np.abs(a)) * 0.02
    zac = int(np.argmax(np.abs(a) > prah)); a = a[max(0, zac - 40):]
    _vz[k] = a
    return a

def nota(nastroj, m, delka_s):
    a = vzorek(nastroj, m)
    n = int(delka_s * SR)
    drnk = nastroj in DRNKACI
    rel = int((0.35 if drnk else 0.18) * SR)
    if not drnk and n + rel > len(a):  # držený tón delší než vzorek: smyčka středu s prolínáním
        zac, kon = int(0.5 * SR), max(int(0.5 * SR) + 2000, len(a) - int(0.4 * SR))
        seg = a[zac:kon]; x = int(0.08 * SR); out = a[:kon].copy()
        while len(out) < n + rel:
            f = np.linspace(0, 1, x, dtype=np.float32)
            out[-x:] = out[-x:] * (1 - f) + seg[:x] * f
            out = np.concatenate([out, seg[x:]])
        a = out
    konec = min(len(a), n + rel) if not drnk else min(len(a), max(n, int(0.25 * SR)) + rel)
    y = a[:konec].copy()
    hrana = min(rel, len(y))
    y[-hrana:] *= np.linspace(1, 0, hrana, dtype=np.float32) ** 2
    return y

def dozvuk(delka=2.2):
    n = int(delka * SR); rng = np.random.default_rng(7)
    ir = np.zeros((2, n), dtype=np.float32)
    t = np.arange(n) / SR
    for k in range(2):
        ir[k] = rng.standard_normal(n).astype(np.float32) * np.exp(-t * 3.2)
    ir[:, :int(0.012 * SR)] = 0
    return ir / np.sqrt(np.sum(ir[0] ** 2))

IR = dozvuk()
seznam = json.load(open(ud))
for u in seznam:
    doba = 60 / u['tempo']
    celkem = int((u['delka'] * doba + 3.0) * SR)
    suchy = np.zeros(celkem, dtype=np.float32)
    zv = ZVLAST.get(u['id'], {})
    for x in u['noty']:
        if x.get('r') == 'm':
            nas = zv.get('m', MELODIE.get(x['n'], 'acoustic_grand_piano')); hl = 1.0
        elif x['n'] == 'basa':
            nas = 'contrabass' if u['styl'] in ('drzene', 'arpeggio', 'tremolo', 'osminy') else 'pizzicato_strings'; hl = 0.8
        else:
            nas = DOPROVOD.get(x['n'], 'acoustic_grand_piano'); hl = 0.55
        y = nota(nas, int(x['m']), x['d'] * doba * 0.97) * x['s'] * hl
        z = int((x['t'] * doba + 0.15) * SR)
        k = min(celkem, z + len(y)); suchy[z:k] += y[:k - z]
    mokry = np.stack([fftconvolve(suchy, IR[0])[:celkem], fftconvolve(suchy, IR[1])[:celkem]])
    mix = np.stack([suchy, suchy]) * 0.85 + mokry * 0.28
    # konec: doznění a oříznutí ticha
    obalka = np.max(np.abs(mix), axis=0); posl = int(np.nonzero(obalka > 0.003 * obalka.max())[0][-1]) + int(0.2 * SR)
    mix = mix[:, :min(celkem, posl)]
    f = int(0.4 * SR); mix[:, -f:] *= np.linspace(1, 0, f)
    mix *= 0.89 / np.max(np.abs(mix))
    vystup = os.path.join(cil, u['id'] + '.mp3')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-i', '-', '-codec:a', 'libmp3lame', '-q:a', '6', '-ar', '44100', vystup],
                   input=mix.T.astype(np.float32).tobytes(), check=True)
    print(u['id'], f'{mix.shape[1] / SR:.1f} s', os.path.getsize(vystup) // 1024, 'kB')
