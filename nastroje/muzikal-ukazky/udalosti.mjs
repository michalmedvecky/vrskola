// Vypíše noty všech ukázek (stejný rozpis jako v prohlížeči) jako JSON pro render.py.
import { readFileSync } from 'node:fs';
import { rozpis } from '../../web/muzikal/ukazky.js';
const d = JSON.parse(readFileSync(new URL('../../web/muzikal/data/ukazky.json', import.meta.url), 'utf8'));
const out = d.ukazky.map((u) => { const r = rozpis(u); return { id: u.id, tempo: u.tempo, styl: u.doprovod?.styl, delka: r.delka, noty: r.noty }; });
process.stdout.write(JSON.stringify(out));
