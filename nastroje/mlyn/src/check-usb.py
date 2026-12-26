"""Simulate adb locally, serving only the HTML on ephemeral loopback."""
import sys,os,time,pathlib,subprocess,signal,socket,urllib.request,urllib.error
from tempfile import TemporaryDirectory
from pathlib import Path
import contextlib
with TemporaryDirectory(dir='build') as d:
    p=Path(d).resolve()
    exe=p/'adb'
    exe.write_text('''#!/bin/bash
echo "$@" >> "$TRACE"
if [[ $2 = get-state ]]; then echo device; fi
if [[ $2 = shell ]]; then echo 'Quest 2'; fi
''')
    exe.chmod(0o755)
    trace=p/'trace'
    proc=subprocess.Popen(['bash','dist/Quest-USB.command'],env={**os.environ,'PATH':str(p)+':'+os.environ['PATH'],'TRACE':str(trace)})
    try:
        for i in range(70):
            if trace.exists() and 'reverse' in trace.read_text():break
            if proc.poll()!=None:raise RuntimeError('launcher failed')
            time.sleep(.05)
        log=trace.read_text()
        assert 'reverse --no-rebind tcp:8794' in log
        port=int(log.strip().split(':')[-1])
        root='http://127.0.0.1:'+str(port)
        client=urllib.request.build_opener(urllib.request.ProxyHandler({}))
        with client.open(root,timeout=4) as res:assert res.read()==Path('dist/index.html').read_bytes()
        for item in ['/Quest-USB.command','/../','/other']:
            try:client.open(root+item);assert False
            except urllib.error.HTTPError as e:assert e.code==404
    finally:
        if proc.poll()==None:proc.send_signal(signal.SIGINT)
        proc.wait(timeout=6)
    assert 'reverse --remove tcp:8794' in trace.read_text()
    print('Local viewer returned the full page, blocked other paths, and released simulated USB forwarding.')
