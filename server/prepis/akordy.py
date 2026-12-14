"""Akordy z celé nahrávky: beaty → chroma (harmonická složka, CQT) + basy → šablony akordů → Viterbi přes celou píseň.

Na rozdíl od živého poznávání v prohlížeči tu máme celou nahrávku najednou, takže:
- akord se určuje po dobách (beat), ne po okénkách, a mění se jen na dobách,
- Viterbi vybere nejpravděpodobnější sled akordů přes celou píseň (žádné skoky na jednu dobu),
- odhadnutá tónina zvýhodní akordy, které do ní patří.
"""
import numpy as np
import librosa

NOTY_CZ = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'B', 'H']
# (id, intervaly, přípona v českém zápisu, apriorní bonus)
DRUHY = [
    ('dur', (0, 4, 7), '', 0.0),
    ('moll', (0, 3, 7), 'mi', 0.0),
    ('7', (0, 4, 7, 10), '7', -0.03),
    ('mi7', (0, 3, 7, 10), 'mi7', -0.05),
]
HARM = (0, 12, 19, 24, 28)
UTLUM = 0.6


def nazev(zaklad, druh):
    return NOTY_CZ[zaklad % 12] + dict((d[0], d[2]) for d in DRUHY)[druh]


def _sablony():
    sab, popis = [], []
    for druh, tony, _, prior in DRUHY:
        for z in range(12):
            v = np.zeros(12)
            for i, iv in enumerate(tony):
                for k, h in enumerate(HARM):
                    v[(z + iv + h) % 12] += (1.15 if i == 0 else 1.0) * UTLUM ** k
            sab.append(v / np.linalg.norm(v))
            popis.append((z, druh, prior))
    return np.array(sab), popis


SABLONY, POPIS = _sablony()

# Krumhansl–Kessler profily tónin
DUR_PROFIL = np.array([6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88])
MOLL_PROFIL = np.array([6.33, 2.68, 3.52, 5.38, 2.60, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17])


def odhad_toniny(chroma_celkem):
    nej = (-2, 0, 'dur')
    for z in range(12):
        for druh, prof in (('dur', DUR_PROFIL), ('moll', MOLL_PROFIL)):
            r = np.corrcoef(chroma_celkem, np.roll(prof, z))[0, 1]
            if r > nej[0]:
                nej = (r, z, druh)
    return nej[1], nej[2]


def diatonicke(tonika, druh):
    """Akordy, které do tóniny patří (dur: I ii iii IV V vi + V7, moll: i iv v VI VII III + V/V7)."""
    if druh == 'moll':
        tonika = (tonika + 3) % 12  # paralelní dur
        extra = {((tonika + 4) % 12, 'dur'), ((tonika + 4) % 12, '7')}  # E/E7 v a moll
    else:
        extra = set()
    s = {(tonika, 'dur'), ((tonika + 2) % 12, 'moll'), ((tonika + 4) % 12, 'moll'), ((tonika + 5) % 12, 'dur'),
         ((tonika + 7) % 12, 'dur'), ((tonika + 9) % 12, 'moll'), ((tonika + 7) % 12, '7'),
         ((tonika + 2) % 12, 'mi7'), ((tonika + 9) % 12, 'mi7'), ((tonika + 2) % 12, 'dur'), ((tonika + 2) % 12, '7')}
    return s | extra


def akordy(y, sr, *, dob_minimalne=2, bonus_toniny=0.04):
    """y = mono signál (ideálně doprovod bez zpěvu). Vrátí (seznam úseků {od, do, zaklad, druh, nazev}, info)."""
    if sr != 22050:
        y = librosa.resample(y, orig_sr=sr, target_sr=22050)
        sr = 22050
    hop = 512
    harm = librosa.effects.harmonic(y, margin=2.0)
    tempo, beaty = librosa.beat.beat_track(y=y, sr=sr, hop_length=hop, trim=False)
    tempo = float(np.atleast_1d(tempo)[0])
    # CQT od C2, 6 oktáv, 3 koše na půltón kvůli ladění
    C = np.abs(librosa.cqt(harm, sr=sr, hop_length=hop, fmin=librosa.note_to_hz('C2'), n_bins=72 * 3, bins_per_octave=36))
    ladeni = librosa.estimate_tuning(y=harm, sr=sr)
    chroma = librosa.feature.chroma_cqt(C=C, sr=sr, hop_length=hop, bins_per_octave=36, n_chroma=12, tuning=ladeni)
    chroma = np.maximum(chroma, 0)
    # basy: spodní dvě oktávy (C2–H3), log komprese
    Cb = np.log1p(10 * C[:72].reshape(24, 3, -1).sum(1))
    basy = np.zeros((12, Cb.shape[1]))
    for i in range(24):
        basy[i % 12] += Cb[i] * (1.5 if i < 12 else 1.0)
    n = chroma.shape[1]
    hranice = librosa.util.fix_frames(beaty, x_min=0, x_max=n)
    if len(hranice) < 4:  # bez rytmu: po půl sekundách
        hranice = np.arange(0, n, int(0.5 * sr / hop))
    cb = librosa.util.sync(chroma, hranice, aggregate=np.median)
    bb = librosa.util.sync(basy, hranice, aggregate=np.median)
    casy = librosa.frames_to_time(hranice, sr=sr, hop_length=hop)
    energie = librosa.util.sync(librosa.feature.rms(y=y, hop_length=hop), hranice, aggregate=np.mean)[0]

    tonika, druh_t = odhad_toniny(cb.sum(1))
    diat = diatonicke(tonika, druh_t)

    m = cb.shape[1]
    S = len(POPIS)
    skore = np.zeros((S + 1, m))  # poslední stav = bez akordu
    cbn = cb / (np.linalg.norm(cb, axis=0, keepdims=True) + 1e-9)
    bbn = bb / (bb.max(0, keepdims=True) + 1e-9)
    kos = SABLONY @ cbn
    for s, (z, druh, prior) in enumerate(POPIS):
        skore[s] = kos[s] + 0.12 * bbn[z] + prior + (bonus_toniny if (z, druh) in diat else 0)
    ticho = energie < max(1e-4, np.percentile(energie, 95) * 0.03)
    skore[S] = np.where(ticho, 1.2, 0.3)

    # Viterbi: emise ~ exp(skore / teplota), přechod: zůstat je mnohem pravděpodobnější než změnit
    log_e = skore / 0.05
    zustat = np.log(0.85)
    zmena = np.log(0.15 / S)
    V = log_e[:, 0].copy()
    zpet = np.zeros((S + 1, m), dtype=np.int32)
    for t in range(1, m):
        nej = int(V.argmax())
        moznost_zmena = V[nej] + zmena
        zustani = V + zustat
        pouzij_zmenu = moznost_zmena > zustani
        zpet[:, t] = np.where(pouzij_zmenu, nej, np.arange(S + 1))
        V = np.where(pouzij_zmenu, moznost_zmena, zustani) + log_e[:, t]
    cesta = np.zeros(m, dtype=np.int32)
    cesta[-1] = int(V.argmax())
    for t in range(m - 1, 0, -1):
        cesta[t - 1] = zpet[cesta[t], t]

    # úseky; velmi krátké (méně než dob_minimalne dob) přilepíme k sousedovi
    useky = []
    for t, s in enumerate(cesta):
        od = float(casy[t])
        do = float(casy[t + 1]) if t + 1 < len(casy) else float(len(y) / sr)
        if useky and useky[-1]['s'] == s:
            useky[-1]['do'] = do
            useky[-1]['dob'] += 1
        else:
            useky.append({'s': int(s), 'od': od, 'do': do, 'dob': 1})
    zmeneno = True
    while zmeneno and len(useky) > 1:
        zmeneno = False
        for i, u in enumerate(useky):
            if u['dob'] < dob_minimalne and u['s'] != S:
                j = i - 1 if i > 0 else i + 1
                useky[j]['od'] = min(useky[j]['od'], u['od'])
                useky[j]['do'] = max(useky[j]['do'], u['do'])
                useky[j]['dob'] += u['dob']
                del useky[i]
                zmeneno = True
                break
        # sloučit sousedy se stejným akordem
        i = 1
        while i < len(useky):
            if useky[i]['s'] == useky[i - 1]['s']:
                useky[i - 1]['do'] = useky[i]['do']
                useky[i - 1]['dob'] += useky[i]['dob']
                del useky[i]
            else:
                i += 1
    vysl = []
    for u in useky:
        if u['s'] == S:
            continue
        z, druh, _ = POPIS[u['s']]
        vysl.append({'od': round(u['od'], 2), 'do': round(u['do'], 2), 'zaklad': z, 'druh': druh, 'nazev': nazev(z, druh)})
    info = {'tempo': round(tempo), 'tonina': NOTY_CZ[tonika] + ('' if druh_t == 'dur' else 'mi'), 'ladeni_centu': round(float(ladeni) * 100)}
    return vysl, info


# ---------- kapodastr ----------
LEHKE = {(0, 'dur'), (2, 'dur'), (4, 'dur'), (7, 'dur'), (9, 'dur'), (9, 'moll'), (4, 'moll'), (2, 'moll'),
         (0, '7'), (2, '7'), (4, '7'), (7, '7'), (9, '7'), (11, '7'), (9, 'mi7'), (4, 'mi7'), (2, 'mi7')}


def navrh_kapodastru(useky):
    """Najde kapodastr 0–7, se kterým jde co nejvíc akordů (váženo délkou) hrát otevřenými hmaty."""
    def skore(c):
        s = 0
        for u in useky:
            if ((u['zaklad'] - c) % 12, u['druh']) in LEHKE:
                s += u['do'] - u['od']
        return s - c * 0.04 * celkem  # každý pražec musí ušetřit aspoň 4 % písně s těžkým hmatem
    celkem = sum(u['do'] - u['od'] for u in useky) or 1
    return max(range(8), key=skore)
