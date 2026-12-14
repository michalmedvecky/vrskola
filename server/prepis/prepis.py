"""Přepis písničky: (YouTube/soubor) → zvuk → [oddělení zpěvu] → text se slovy v čase + akordy → ChordPro.

Spuštění z příkazové řádky (pro zkoušení):  python prepis.py pisen.mp3 [--bez-demucs] [--model small]
"""
import json
import os
import re
import subprocess
import sys
import tempfile
import time

import numpy as np

import akordy as ak

WHISPER_MODEL = os.environ.get('PREPIS_WHISPER', 'small')
DEMUCS = os.environ.get('PREPIS_DEMUCS', '1') == '1'
VLAKNA = int(os.environ.get('PREPIS_VLAKNA', '0')) or os.cpu_count() or 2


def ffmpeg():
    try:
        import imageio_ffmpeg
        return imageio_ffmpeg.get_ffmpeg_exe()
    except Exception:
        return 'ffmpeg'


def stahni(url, slozka, hlas=print):
    """Stáhne zvuk z YouTube (nebo jiného webu, který yt-dlp umí). Vrátí (cesta, název)."""
    import yt_dlp
    vystup = {}

    def prubeh(d):
        if d.get('status') == 'downloading' and d.get('total_bytes'):
            hlas('stahuji', 100 * d.get('downloaded_bytes', 0) / d['total_bytes'])

    opts = {
        'format': 'bestaudio/best', 'outtmpl': os.path.join(slozka, 'zdroj.%(ext)s'), 'noplaylist': True,
        'quiet': True, 'no_warnings': True, 'progress_hooks': [prubeh], 'max_filesize': 200 * 1024 * 1024,
        'ffmpeg_location': ffmpeg(),
    }
    with yt_dlp.YoutubeDL(opts) as y:
        info = y.extract_info(url, download=True)
        vystup['nazev'] = info.get('title') or ''
        vystup['delka'] = info.get('duration')
        cesta = y.prepare_filename(info)
    return cesta, vystup['nazev']


def nacti(cesta, sr, kanaly=1):
    """Dekóduje libovolný zvuk přes ffmpeg na float32."""
    p = subprocess.run([ffmpeg(), '-v', 'error', '-i', cesta, '-ac', str(kanaly), '-ar', str(sr), '-f', 'f32le', '-'],
                       capture_output=True, check=True)
    x = np.frombuffer(p.stdout, dtype=np.float32)
    return x.reshape(-1, kanaly).T if kanaly > 1 else x


def oddel_zpev(cesta, hlas=print):
    """Demucs (htdemucs): vrátí (zpěv, doprovod) jako mono 44,1 kHz, nebo None, když demucs není."""
    try:
        import torch
        from demucs.pretrained import get_model
        from demucs.apply import apply_model
    except Exception:
        return None
    torch.set_num_threads(VLAKNA)
    model = get_model('htdemucs')
    model.eval()
    x = nacti(cesta, model.samplerate, 2)
    wav = torch.from_numpy(x.copy())
    ref = wav.mean(0)
    wav = (wav - ref.mean()) / (ref.std() + 1e-8)
    with torch.no_grad():
        zdroje = apply_model(model, wav[None], device='cpu', split=True, overlap=0.15, progress=False, num_workers=0)[0]
    zdroje = zdroje * (ref.std() + 1e-8) + ref.mean()
    jmena = model.sources  # ['drums', 'bass', 'other', 'vocals']
    zpev = zdroje[jmena.index('vocals')].mean(0).numpy()
    # doprovod bez bicích: basa + ostatní (kytara, klavír…) — bicí akordům jen škodí
    doprovod = (zdroje[jmena.index('bass')] + zdroje[jmena.index('other')]).mean(0).numpy()
    return zpev, doprovod, model.samplerate


def prepis_textu(zvuk16k, jazyk=None, hlas=print, delka=None):
    from faster_whisper import WhisperModel
    model = WhisperModel(WHISPER_MODEL, device='cpu', compute_type='int8', cpu_threads=VLAKNA,
                         download_root=os.environ.get('PREPIS_MODELY'))
    segmenty, info = model.transcribe(zvuk16k, language=jazyk, word_timestamps=True, vad_filter=True,
                                      beam_size=5, condition_on_previous_text=False)
    radky = []
    for s in segmenty:
        slova = [{'od': round(w.start, 2), 'do': round(w.end, 2), 'slovo': w.word} for w in (s.words or []) if w.word.strip()]
        if slova:
            radky.append(slova)
        if delka:
            hlas('text', min(99, 100 * s.end / delka))
    return radky, info.language


def rozdel_radky(radky, max_slov=9, pauza=0.9):
    """Whisper dává segmenty různé délky. Dlouhé rozdělíme v pauzách / za interpunkcí, ať řádek odpovídá verši."""
    vysl = []
    for slova in radky:
        akt = []
        for i, w in enumerate(slova):
            akt.append(w)
            dalsi = slova[i + 1] if i + 1 < len(slova) else None
            konec_vety = re.search(r'[,.!?;:]$', w['slovo'].strip())
            if dalsi and (dalsi['od'] - w['do'] > pauza or (len(akt) >= max_slov and konec_vety) or len(akt) >= max_slov + 5):
                vysl.append(akt)
                akt = []
        if akt:
            vysl.append(akt)
    # velmi krátké řádky („Yeah,“) připojíme k následujícímu, když na něj plynule navazují
    slouceno = []
    for r in vysl:
        if slouceno and len(slouceno[-1]) < 3 and r[0]['od'] - slouceno[-1][-1]['do'] < 1.5:
            slouceno[-1] = slouceno[-1] + r
        else:
            slouceno.append(r)
    return slouceno


def chordpro(nazev, radky, useky, info, capo=0):
    """Vloží akordy nad slova: změna akordu se přiřadí slovu, které začíná nejblíž po ní.
    Na začátku každého řádku je vždy akord, který tam zní. Změny mezi řádky (mezihra) jdou na samostatný řádek."""
    def akord_v(t):
        for u in useky:
            if u['od'] <= t < u['do']:
                return u
        return None

    def jmeno(u):
        return ak.nazev((u['zaklad'] - capo) % 12, u['druh'])

    out = []
    if nazev:
        out.append('{title: %s}' % nazev)
    pozn = f"tónina {info.get('tonina', '?')}, tempo ~{info.get('tempo', '?')}"
    if capo:
        out.append('{capo: %d}' % capo)
        pozn += f', kapodastr na {capo}. pražci'
    out.append('{c: Přepsáno automaticky (%s) — zkontroluj text i akordy}' % pozn)
    out.append('')
    zmeny = useky
    posl_konec = 0.0
    posledni = None  # poslední zapsaný akord
    for r, slova in enumerate(radky):
        zac, kon = slova[0]['od'], slova[-1]['do']
        # mezihra před řádkem: akordy, které začnou mezi koncem minulého řádku a začátkem tohoto
        mezi = [u for u in zmeny if posl_konec + 0.3 < u['od'] < zac - 0.6]
        if len(mezi) >= 2 or (mezi and zac - posl_konec > 6):
            if r > 0:
                out.append('')
            for k in range(0, len(mezi), 8):  # dlouhá mezihra po 8 akordech na řádek
                out.append(' '.join('[%s]' % jmeno(u) for u in mezi[k:k + 8]))
            posledni = mezi[-1]
        elif r > 0 and zac - posl_konec > 3.5:
            out.append('')  # delší pauza = nová sloka
            posledni = None
        # kam vložit akordy v řádku
        vlozit = {}
        u0 = akord_v(zac - 0.05) or akord_v(zac)
        if u0 and u0 is not posledni:  # akord na začátku řádku jen když je nový (nebo začíná sloka)
            vlozit[0] = u0
        for u in zmeny:
            if zac + 0.15 < u['od'] < kon:
                # nejbližší slovo, které začíná po změně (s malou tolerancí před ní)
                i = min(range(len(slova)), key=lambda k: abs(slova[k]['od'] - u['od']) + (0.4 if slova[k]['od'] < u['od'] - 0.25 else 0))
                vlozit[i] = u
        text = ''
        for i, w in enumerate(slova):
            s = w['slovo']
            if i == 0:
                s = s.lstrip()
            if i in vlozit:
                lead = ' ' if s.startswith(' ') else ''
                s = lead + '[%s]' % jmeno(vlozit[i]) + s.lstrip()
            text += s
        out.append(text.strip())
        posl_konec = kon
        if vlozit:
            posledni = vlozit[max(vlozit)]
    dohra = [u for u in zmeny if u['od'] > posl_konec + 0.5]
    if dohra:
        out.append('')
        out.append(' '.join('[%s]' % jmeno(u) for u in dohra[:16]))
    return '\n'.join(out) + '\n'


def prepis(cesta, *, nazev='', jazyk=None, demucs=DEMUCS, hlas=print):
    """Celý přepis jednoho souboru. hlas(krok, procenta) hlásí průběh."""
    cas = {}
    t = time.time()
    hlas('nacitam', 0)
    mix22 = nacti(cesta, 22050)
    delka = len(mix22) / 22050
    zpev16 = None
    doprovod, sr_dopr = mix22, 22050
    if demucs:
        hlas('oddeluji', 0)
        r = oddel_zpev(cesta, hlas)
        if r:
            zpev, dopr, sr = r
            import librosa
            zpev16 = librosa.resample(zpev, orig_sr=sr, target_sr=16000).astype(np.float32)
            doprovod, sr_dopr = dopr, sr
        cas['oddeleni'] = round(time.time() - t)
    if zpev16 is None:
        zpev16 = nacti(cesta, 16000)
    t = time.time()
    hlas('akordy', 0)
    useky, info = ak.akordy(doprovod, sr_dopr)
    cas['akordy'] = round(time.time() - t)
    t = time.time()
    hlas('text', 0)
    radky, jazyk = prepis_textu(zpev16, jazyk, hlas, delka)
    cas['text'] = round(time.time() - t)
    surove = radky
    radky = rozdel_radky(radky)
    capo = ak.navrh_kapodastru(useky)
    info.update({'jazyk': jazyk, 'delka': round(delka), 'casy': cas, 'kapodastr': capo, 'demucs': zpev16 is not None and demucs})
    return {
        'chordpro': chordpro(nazev, radky, useky, info, capo),
        'akordy': useky, 'radky': radky, 'radky_surove': surove, 'info': info,
    }


if __name__ == '__main__':
    args = [a for i, a in enumerate(sys.argv[1:], 1) if not a.startswith('--') and sys.argv[i - 1] not in ('--json', '--model')]
    if '--model' in sys.argv:
        WHISPER_MODEL = sys.argv[sys.argv.index('--model') + 1]
    zdroj = args[0]
    with tempfile.TemporaryDirectory() as d:
        nazev = os.path.splitext(os.path.basename(zdroj))[0].replace('_', ' ').strip()
        if re.match(r'https?://', zdroj):
            zdroj, nazev = stahni(zdroj, d)
        v = prepis(zdroj, nazev=nazev, demucs='--bez-demucs' not in sys.argv,
                   hlas=lambda k, p: print(f'  {k} {p:.0f} %', file=sys.stderr))
    print(v['chordpro'])
    if '--json' in sys.argv:
        with open(sys.argv[sys.argv.index('--json') + 1], 'w') as f:
            json.dump(v, f, ensure_ascii=False)
    print(json.dumps(v['info'], ensure_ascii=False), file=sys.stderr)
