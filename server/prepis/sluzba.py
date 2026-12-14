"""HTTP služba pro přepis písniček (jen standardní knihovna Pythonu + prepis.py).

POST /api/prepis              tělo = zvukový soubor (Content-Type audio/* nebo video/*), hlavička X-Nazev = název (URL-encoded)
POST /api/prepis              {"url": "https://www.youtube.com/watch?v=…", "jazyk": "cs"}  (JSON)
GET  /api/prepis/<id>         stav úlohy: {id, stav: ceka|bezi|hotovo|chyba, krok, procenta, poradi, vysledek?, chyba?}
GET  /api/prepis              posledních 30 úloh (bez výsledků)
POST /api/prepis/pisne        {"pisne": [{id, text, zmeneno, smazano?}]} → sloučí s uloženými (novější vyhrává), vrátí všechny
GET  /api/prepis/text?q=…     najde text písničky (LRCLIB), vrací {vysledky: [{umelec, nazev, album, delka, text}]}
GET  /healthz

Vlastní písničky leží v PISNE_DIR/pisne.json (na disku serveru, ne v gitu).

Úlohy se zpracují jedna po druhé (přepis bere celé CPU). Výsledky leží v DATA_DIR/<id>/vysledek.json.
Volitelné heslo: PREPIS_HESLO → klient posílá hlavičku X-Heslo.
"""
import json
import os
import queue
import re
import secrets
import shutil
import threading
import time
import traceback
import urllib.parse
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

DATA = os.environ.get('DATA_DIR', '/data/prepisy')
PORT = int(os.environ.get('PORT', '8082'))
HESLO = os.environ.get('PREPIS_HESLO', '')
MAX_MB = int(os.environ.get('PREPIS_MAX_MB', '80'))
UCHOVAT_DNI = int(os.environ.get('PREPIS_UCHOVAT_DNI', '60'))
PISNE_DIR = os.environ.get('PISNE_DIR', os.path.join(os.path.dirname(DATA.rstrip('/')) or '.', 'pisne'))
TEXTY_URL = os.environ.get('TEXTY_URL', 'https://lrclib.net/api/search')
os.makedirs(DATA, exist_ok=True)
os.makedirs(PISNE_DIR, exist_ok=True)

ulohy = {}            # id → stav (v paměti; hotové se načtou z disku)
fronta = queue.Queue()
zamek = threading.Lock()


def uloz_stav(u):
    with open(os.path.join(DATA, u['id'], 'stav.json'), 'w') as f:
        json.dump({k: v for k, v in u.items() if k != 'vysledek'}, f, ensure_ascii=False)


def nacti_ulozene():
    for jm in os.listdir(DATA):
        p = os.path.join(DATA, jm, 'stav.json')
        if not os.path.exists(p):
            continue
        try:
            u = json.load(open(p))
        except Exception:
            continue
        if time.time() - u.get('vytvoreno', 0) > UCHOVAT_DNI * 86400:
            shutil.rmtree(os.path.join(DATA, jm), ignore_errors=True)
            continue
        if u['stav'] in ('ceka', 'bezi'):  # přerušeno restartem → znovu do fronty
            u['stav'] = 'ceka'
            fronta.put(u['id'])
        ulohy[u['id']] = u


def pracant():
    import prepis  # těžké knihovny až tady, ať server naběhne hned
    while True:
        uid = fronta.get()
        u = ulohy.get(uid)
        if not u:
            continue
        slozka = os.path.join(DATA, uid)

        def hlas(krok, procenta):
            u['krok'], u['procenta'] = krok, round(procenta)

        u['stav'] = 'bezi'
        u['zacatek'] = time.time()
        uloz_stav(u)
        try:
            soubor = u.get('soubor')
            if u.get('url'):
                hlas('stahuji', 0)
                soubor, nazev = prepis.stahni(u['url'], slozka, hlas)
                u['nazev'] = u.get('nazev') or nazev
            v = prepis.prepis(soubor, nazev=u.get('nazev', ''), jazyk=u.get('jazyk') or None, hlas=hlas)
            with open(os.path.join(slozka, 'vysledek.json'), 'w') as f:
                json.dump(v, f, ensure_ascii=False)
            u['stav'], u['krok'], u['procenta'] = 'hotovo', 'hotovo', 100
            # zdrojový zvuk nepotřebujeme, šetříme místo
            for jm in os.listdir(slozka):
                if jm.startswith('zdroj'):
                    os.remove(os.path.join(slozka, jm))
        except Exception as e:
            traceback.print_exc()
            u['stav'] = 'chyba'
            u['chyba'] = srozumitelna_chyba(e)
        u['konec'] = time.time()
        uloz_stav(u)


# ---------- vlastní písničky (synchronizace mezi zařízeními) ----------
zamek_pisni = threading.Lock()
SOUBOR_PISNI = os.path.join(PISNE_DIR, 'pisne.json')


def nacti_pisne():
    try:
        return {p['id']: p for p in json.load(open(SOUBOR_PISNI))}
    except Exception:
        return {}


def sluc_pisne(prichozi):
    with zamek_pisni:
        ulozene = nacti_pisne()
        zmena = False
        for p in prichozi if isinstance(prichozi, list) else []:
            if not isinstance(p, dict):
                continue
            pid = str(p.get('id', ''))[:60]
            if not re.fullmatch(r'[\w-]+', pid):
                continue
            try:
                kdy = float(p.get('zmeneno') or 0)
            except (TypeError, ValueError):
                kdy = 0
            nova = {'id': pid, 'zmeneno': kdy}
            if p.get('smazano'):
                nova['smazano'] = True
            else:
                nova['text'] = str(p.get('text', ''))[:200000]
            if pid not in ulozene or kdy > float(ulozene[pid].get('zmeneno') or 0):
                ulozene[pid] = nova
                zmena = True
        if zmena:
            docasny = SOUBOR_PISNI + '.tmp'
            with open(docasny, 'w') as f:
                json.dump(list(ulozene.values()), f, ensure_ascii=False)
            os.replace(docasny, SOUBOR_PISNI)
        return list(ulozene.values())


def najdi_text(q):
    import urllib.request
    url = TEXTY_URL + '?' + urllib.parse.urlencode({'q': q})
    req = urllib.request.Request(url, headers={'User-Agent': 'vrskola-akordy/1.0'})
    with urllib.request.urlopen(req, timeout=15) as r:
        data = json.load(r)
    vysledky = []
    for d in data if isinstance(data, list) else []:
        text = d.get('plainLyrics') or ''
        if not text and d.get('syncedLyrics'):  # jen časovaný text → odstraníme časy [mm:ss.xx]
            text = re.sub(r'^\[[\d:.]+\]\s?', '', d['syncedLyrics'], flags=re.M)
        if not text.strip():
            continue
        vysledky.append({'umelec': d.get('artistName', ''), 'nazev': d.get('trackName', ''), 'album': d.get('albumName', ''),
                         'delka': d.get('duration'), 'text': text.strip()})
        if len(vysledky) >= 8:
            break
    return vysledky


def srozumitelna_chyba(e):
    t = str(e)
    if 'Sign in to confirm' in t or 'bot' in t.lower():
        return 'YouTube stahování odmítl (chce přihlášení). Zkus to později, nebo nahraj zvukový soubor.'
    if 'Unsupported URL' in t:
        return 'Tenhle odkaz neumím stáhnout.'
    if 'Video unavailable' in t or 'Private video' in t:
        return 'Video není dostupné.'
    return t[:300]


def poradi_ve_fronte(uid):
    cekajici = [u['id'] for u in sorted(ulohy.values(), key=lambda x: x['vytvoreno']) if u['stav'] == 'ceka']
    return cekajici.index(uid) + 1 if uid in cekajici else 0


def nova_uloha(**kw):
    uid = time.strftime('%Y%m%d-%H%M%S-') + secrets.token_hex(3)
    os.makedirs(os.path.join(DATA, uid))
    u = {'id': uid, 'stav': 'ceka', 'krok': 've frontě', 'procenta': 0, 'vytvoreno': time.time(), **kw}
    return u


class Obsluha(BaseHTTPRequestHandler):
    server_version = 'vrskola-prepis'

    def log_message(self, fmt, *args):
        if '/healthz' not in (args[0] if args else ''):
            super().log_message(fmt, *args)

    def odpoved(self, kod, data):
        b = json.dumps(data, ensure_ascii=False).encode()
        self.send_response(kod)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(b)))
        self.send_header('Cache-Control', 'no-store')
        self.end_headers()
        self.wfile.write(b)

    def povoleno(self):
        if HESLO and not secrets.compare_digest(self.headers.get('X-Heslo', ''), HESLO):
            self.odpoved(401, {'chyba': 'Špatné heslo.', 'heslo': True})
            return False
        return True

    def do_GET(self):
        cesta = urllib.parse.urlparse(self.path).path.rstrip('/')
        if cesta == '/healthz':
            return self.odpoved(200, {'ok': True})
        if not self.povoleno():
            return
        if cesta == '/api/prepis/text':
            q = (urllib.parse.parse_qs(urllib.parse.urlparse(self.path).query).get('q') or [''])[0].strip()[:200]
            if not q:
                return self.odpoved(400, {'chyba': 'Napiš interpreta a název písničky.'})
            try:
                return self.odpoved(200, {'vysledky': najdi_text(q)})
            except Exception as e:
                return self.odpoved(502, {'chyba': 'Hledání textu se nepovedlo: ' + str(e)[:200]})
        if cesta == '/api/prepis/pisne':
            return self.odpoved(200, {'pisne': sluc_pisne([])})
        if cesta == '/api/prepis':
            seznam = sorted(ulohy.values(), key=lambda x: -x['vytvoreno'])[:30]
            return self.odpoved(200, {'ulohy': [{k: u.get(k) for k in ('id', 'stav', 'nazev', 'krok', 'procenta', 'vytvoreno')} for u in seznam],
                                      'heslo': bool(HESLO)})
        m = re.fullmatch(r'/api/prepis/([\w-]+)', cesta)
        if m and m.group(1) in ulohy:
            u = dict(ulohy[m.group(1)])
            u.pop('soubor', None)
            u['poradi'] = poradi_ve_fronte(u['id'])
            if u['stav'] == 'hotovo':
                try:
                    u['vysledek'] = json.load(open(os.path.join(DATA, u['id'], 'vysledek.json')))
                except Exception:
                    pass
            return self.odpoved(200, u)
        self.odpoved(404, {'chyba': 'Nenalezeno.'})

    def do_POST(self):
        cesta = urllib.parse.urlparse(self.path).path.rstrip('/')
        if cesta not in ('/api/prepis', '/api/prepis/pisne'):
            return self.odpoved(404, {'chyba': 'Nenalezeno.'})
        if not self.povoleno():
            return
        if cesta == '/api/prepis/pisne':
            delka = int(self.headers.get('Content-Length') or 0)
            if delka > 20 * 1024 * 1024:
                return self.odpoved(413, {'chyba': 'Moc velké.'})
            try:
                d = json.loads(self.rfile.read(delka) or b'{}')
            except Exception:
                return self.odpoved(400, {'chyba': 'Neplatný JSON.'})
            return self.odpoved(200, {'pisne': sluc_pisne(d.get('pisne'))})
        delka = int(self.headers.get('Content-Length') or 0)
        if delka <= 0:
            return self.odpoved(400, {'chyba': 'Chybí soubor nebo odkaz.'})
        if delka > MAX_MB * 1024 * 1024:
            return self.odpoved(413, {'chyba': f'Soubor je moc velký (max {MAX_MB} MB).'})
        typ = (self.headers.get('Content-Type') or '').split(';')[0].strip()
        if typ == 'application/json':
            try:
                d = json.loads(self.rfile.read(delka))
            except Exception:
                return self.odpoved(400, {'chyba': 'Neplatný JSON.'})
            url = str(d.get('url', '')).strip()
            if not re.match(r'https?://[^\s/]+\.[^\s]+$', url):
                return self.odpoved(400, {'chyba': 'Neplatný odkaz.'})
            u = nova_uloha(url=url, nazev=str(d.get('nazev', ''))[:120], jazyk=str(d.get('jazyk', ''))[:5])
        else:
            nazev = urllib.parse.unquote(self.headers.get('X-Nazev', ''))[:120]
            u = nova_uloha(nazev=re.sub(r'\.\w{2,4}$', '', nazev), jazyk=(self.headers.get('X-Jazyk') or '')[:5])
            soubor = os.path.join(DATA, u['id'], 'zdroj')
            zbyva = delka
            with open(soubor, 'wb') as f:
                while zbyva > 0:
                    kus = self.rfile.read(min(zbyva, 1 << 20))
                    if not kus:
                        break
                    f.write(kus)
                    zbyva -= len(kus)
            if zbyva:
                shutil.rmtree(os.path.join(DATA, u['id']), ignore_errors=True)
                return self.odpoved(400, {'chyba': 'Nahrávání se přerušilo.'})
            u['soubor'] = soubor
        with zamek:
            ulohy[u['id']] = u
            uloz_stav(u)
            fronta.put(u['id'])
        self.odpoved(202, {'id': u['id'], 'poradi': poradi_ve_fronte(u['id'])})


if __name__ == '__main__':
    nacti_ulozene()
    threading.Thread(target=pracant, daemon=True).start()
    print(f'prepis: port {PORT}, data {DATA}', flush=True)
    ThreadingHTTPServer(('', PORT), Obsluha).serve_forever()
