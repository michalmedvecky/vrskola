#!/bin/bash
# Spustí pouze lokální prohlídku. Přesměrování zanikne po ukončení.
set -e
cd "$(dirname "$0")"
export PATH="$PATH:/opt/homebrew/bin:/usr/local/bin"
exec python3 -u - <<'PY'
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
import pathlib,shutil,signal,subprocess,sys
from urllib.parse import urlsplit
page=pathlib.Path('index.html').read_bytes()
adb=shutil.which('adb')
print('Závršský mlýn  ·  Prohlídka přes USB')
if not adb:
    sys.exit('Chybí nástroj adb z Android SDK Platform-Tools. Prohlídku na počítači otevřete přímo ze souboru index.html.')
class Viewer(BaseHTTPRequestHandler):
    def do_GET(self):
        if urlsplit(self.path).path not in ('/', '/index.html'):
            self.send_error(404)
            return
        self.send_response(200)
        self.send_header('Content-Type','text/html; charset=utf-8')
        self.send_header('Content-Length',str(len(page)))
        self.send_header('Cache-Control','no-store')
        self.end_headers()
        if self.command!='HEAD':
            try:
                self.wfile.write(page)
            except (BrokenPipeError,ConnectionResetError):
                return
    do_HEAD=do_GET
    def log_message(self,*args):pass
def stop(*args):
    raise KeyboardInterrupt
def run(*a,timeout=10):
    return subprocess.run([adb,'-d',*a],capture_output=True,timeout=timeout,text=True)
try:
    state=run('get-state')
    if state.stdout.strip()!='device':
        sys.exit('Připojte jeden Quest datovým kabelem, v headsetu potvrďte ladění USB a spusťte soubor znovu.\n'+state.stderr.strip())
    model=run('shell','getprop','ro.product.model').stdout.strip()
    if 'quest' not in model.lower():
        sys.exit('Připojené zařízení nebylo rozpoznáno jako Quest. Přenos jsem nespustil.')
    with ThreadingHTTPServer(('127.0.0.1',0),Viewer) as server:
        port=server.server_port
        target='tcp:'+str(port)
        result=run('reverse','--no-rebind','tcp:8794',target)
        if result.returncode:
            sys.exit('USB přesměrování se nezdařilo. Zkontrolujte, jestli už prohlídka neběží.\n'+result.stderr)
        try:
            signal.signal(signal.SIGTERM,stop)
            signal.signal(signal.SIGHUP,stop)
            print('V prohlížeči headsetu otevřete http://localhost:8794 a zvolte Vstoupit do VR.')
            print('Po načtení scény můžete stisknout Ctrl+C a odpojit kabel. Pro obnovení stránky spusťte přenos znovu.')
            server.serve_forever()
        except KeyboardInterrupt:
            pass
        finally:
            run('reverse','--remove','tcp:8794',timeout=4)
            print('Přenos skončil.')
except subprocess.TimeoutExpired:
    sys.exit('Quest neodpovídá. Zkontrolujte připojení USB a oprávnění k ladění v headsetu.')
PY
