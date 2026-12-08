// Příprava na talentovky (muzikál): jeden postup na telefonu, počítači i v Questu.
// Postup se ukládá pod kódem (8 znaků), který první zařízení dostane a další zařízení si ho opíšou.
// Server stav neinterpretuje, jen ho drží s číslem verze: když zařízení pošle starou verzi, dostane 409
// s aktuálním stavem, sloučí ho u sebe (jadro.js → sluc) a pošle znovu. Kód = přístup, proto je dlouhý.
//
//   POST /api/muzikal/novy           { stav? }               → { kod, verze }
//   GET  /api/muzikal/stav?kod=…                             → { kod, verze, stav, zmeneno }
//   PUT  /api/muzikal/stav           { kod, verze, stav }     → { verze } | 409 { verze, stav }
import { readFileSync, writeFileSync, renameSync, mkdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { randomBytes } from 'node:crypto';

const ZNAKY = 'ABCDEFHJKMNPRSTUVXYZ2345678';   // bez 0/O, 1/I/L, G/6, W
const KOD_RE = /^[ABCDEFHJKMNPRSTUVXYZ2345678]{8}$/;
const MAX_STAV = 512 * 1024;

export function muzikal({ dataDir, send }) {
  const DIR = join(dataDir, 'muzikal');
  mkdirSync(DIR, { recursive: true });
  const soubor = (kod) => join(DIR, kod + '.json');
  const cti = (kod) => { try { return JSON.parse(readFileSync(soubor(kod), 'utf8')); } catch { return null; } };
  const zapis = (kod, z) => { const f = soubor(kod); writeFileSync(f + '.tmp', JSON.stringify(z)); renameSync(f + '.tmp', f); };
  const novyKod = () => { let k; do { k = [...randomBytes(8)].map((b) => ZNAKY[b % ZNAKY.length]).join(''); } while (existsSync(soubor(k))); return k; };
  const cistyKod = (k) => { const s = String(k || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); return KOD_RE.test(s) ? s : null; };

  function telo(req) {
    return new Promise((ok, fail) => {
      let size = 0; const kusy = [];
      req.on('data', (c) => { size += c.length; if (size > MAX_STAV) { fail(new Error('moc velké')); req.destroy(); } else kusy.push(c); });
      req.on('end', () => { try { ok(JSON.parse(Buffer.concat(kusy).toString('utf8') || '{}')); } catch { fail(new Error('špatný JSON')); } });
      req.on('error', fail);
    });
  }
  const platnyStav = (s) => s && typeof s === 'object' && !Array.isArray(s) && s.verze === 1;

  // vrací true, když požadavek obsloužil
  async function obsluz(req, res, url, path) {
    if (!path.startsWith('/api/muzikal/')) return false;
    if (req.method === 'POST' && path === '/api/muzikal/novy') {
      const { stav } = await telo(req);
      const kod = novyKod(), z = { verze: 1, stav: platnyStav(stav) ? stav : null, zmeneno: Date.now(), zalozeno: Date.now() };
      zapis(kod, z);
      send(res, 200, { kod, verze: z.verze });
      return true;
    }
    if (path === '/api/muzikal/stav') {
      if (req.method === 'GET') {
        const kod = cistyKod(url.searchParams.get('kod')), z = kod && cti(kod);
        if (!z) { send(res, 404, { chyba: 'kód neznám – zkontroluj ho' }); return true; }
        send(res, 200, { kod, verze: z.verze, stav: z.stav, zmeneno: z.zmeneno });
        return true;
      }
      if (req.method === 'PUT') {
        const { kod: k, verze, stav } = await telo(req), kod = cistyKod(k), z = kod && cti(kod);
        if (!z) { send(res, 404, { chyba: 'kód neznám' }); return true; }
        if (!platnyStav(stav)) { send(res, 400, { chyba: 'chybí stav' }); return true; }
        if (Number(verze) !== z.verze) { send(res, 409, { verze: z.verze, stav: z.stav }); return true; }
        z.verze++; z.stav = stav; z.zmeneno = Date.now();
        zapis(kod, z);
        send(res, 200, { verze: z.verze });
        return true;
      }
    }
    send(res, 404, { chyba: 'nenalezeno' });
    return true;
  }
  return { obsluz };
}
