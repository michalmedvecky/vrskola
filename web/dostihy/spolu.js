// Hraní spolu: profil holčičky na serveru, klub s kamarádkami, zprávy, dárky a společný dostih.
// Jen síť a stav, žádné DOM (panely jsou v hra.js). Server: server/dostihy.mjs, cesta /api/dostihy.
// Události (addEventListener): pripojeno, odpojeno, klub (změna členů), zprava, smazano, dar, dekuji, vyzva, zavod, pozice.
const KLIC = 'dostihy-spolu';

export class Spolu extends EventTarget {
  constructor(api = '/api/dostihy') {
    super();
    this.api = api;
    this.ulozene = (() => { try { return JSON.parse(localStorage.getItem(KLIC)) || {}; } catch { return {}; } })();
    this.klub = null; this.clenove = []; this.zpravy = []; this.dary = []; this.zavody = []; this.vyzva = null;
    this.odchylka = 0; // serverový čas − můj čas (ms), aby dostih začal na všech tabletech naráz
    this.pripojeno = false;
    this.es = null;
  }
  get id() { return this.ulozene.id || null; }
  get jmeno() { return this.ulozene.jmeno || ''; }
  get pas() { return this.ulozene.id ? `${this.ulozene.id}.${this.ulozene.token}` : null; }
  get prihlasena() { return !!this.ulozene.id; }
  uloz() { try { localStorage.setItem(KLIC, JSON.stringify(this.ulozene)); } catch { /* nevadí */ } }
  ted() { return Date.now() + this.odchylka; }
  clen(id) { return this.clenove.find((c) => c.id === id); }
  get neprectene() { return this.zpravy.filter((z) => z.n > (this.ulozene.precteno || 0) && z.od !== this.id).length; }
  precteno() { const n = Math.max(0, ...this.zpravy.map((z) => z.n)); if (n !== this.ulozene.precteno) { this.ulozene.precteno = n; this.uloz(); this.hlas('klub'); } }

  hlas(typ, detail) { this.dispatchEvent(new CustomEvent(typ, { detail })); }

  async volej(metoda, cesta, telo, pas = this.pas) {
    const r = await fetch(this.api + cesta, {
      method: metoda,
      headers: { ...(telo !== undefined ? { 'Content-Type': 'application/json' } : {}), ...(pas ? { 'X-Hrac': pas } : {}) },
      body: telo !== undefined ? JSON.stringify(telo) : undefined,
      cache: 'no-store',
    }).catch(() => { throw new Error('Server teď není dostupný. Je tablet na internetu?'); });
    if (r.status === 204) return null;
    const j = await r.json().catch(() => ({ chyba: `Server odpověděl ${r.status}.` }));
    if (!r.ok) { const e = new Error(j.chyba || `chyba ${r.status}`); e.status = r.status; throw e; }
    return j;
  }

  async registruj(jmeno) {
    const j = await this.volej('POST', '/hrac', { jmeno }, null);
    this.ulozene = { id: j.id, token: j.token, jmeno: j.jmeno };
    this.uloz();
    this.pripoj();
    return j;
  }
  // kód obnovy = id.token; na novém tabletu vrátí profil i zálohu postupu
  async obnov(kod) {
    const pas = String(kod || '').trim().replace(/\s+/g, '');
    const z = await this.volej('GET', '/zaloha', undefined, pas).catch((e) => { if (e.status === 404) return null; throw e; });
    const ja = await this.volej('GET', '/ja', undefined, pas);
    const [id, token] = pas.split('.');
    this.ulozene = { id, token, jmeno: ja.jmeno };
    this.uloz();
    this.pripoj();
    return z?.stav || null;
  }
  zapomen() { this.es?.close(); this.es = null; this.ulozene = {}; this.uloz(); this.klub = null; this.clenove = []; this.zpravy = []; this.pripojeno = false; this.hlas('klub'); }

  prevezmi(j) {
    if ('klub' in j) {
      this.klub = j.klub;
      this.clenove = j.clenove || [];
      this.zpravy = j.zpravy || [];
      this.dary = j.dary || [];
      this.zavody = j.zavody || [];
      this.vyzva = j.vyzva || null;
    }
    if (j.jmeno && j.jmeno !== this.ulozene.jmeno) { this.ulozene.jmeno = j.jmeno; this.uloz(); }
    this.hlas('klub');
    for (const d of this.dary) this.hlas('dar', d);
    for (const z of this.zavody) this.hlas('zavod', z);
  }

  async mereniCasu() {
    try {
      const t0 = Date.now(), { t } = await this.volej('GET', '/cas', undefined, null), t1 = Date.now();
      this.odchylka = t - (t0 + t1) / 2;
    } catch { /* necháme starou */ }
  }

  pripoj() {
    if (!this.prihlasena || typeof EventSource === 'undefined') return;
    this.es?.close();
    this.mereniCasu();
    const es = (this.es = new EventSource(`${this.api}/proud?hrac=${encodeURIComponent(this.pas)}`));
    const json = (f) => (e) => { try { f(JSON.parse(e.data)); } catch (err) { console.warn('spolu:', err); } };
    es.addEventListener('ahoj', json((j) => { this.pripojeno = true; this.hlas('pripojeno'); this.prevezmi(j); }));
    es.addEventListener('clen', json((c) => {
      if (c.odesel) this.clenove = this.clenove.filter((x) => x.id !== c.odesel);
      else { const i = this.clenove.findIndex((x) => x.id === c.id); if (i >= 0) this.clenove[i] = c; else this.clenove.push(c); }
      this.hlas('klub');
    }));
    es.addEventListener('zprava', json((z) => { if (!this.zpravy.some((x) => x.n === z.n)) this.zpravy.push(z); this.hlas('zprava', z); this.hlas('klub'); }));
    es.addEventListener('smazano', () => { this.zpravy = []; this.hlas('smazano'); this.hlas('klub'); });
    es.addEventListener('dar', json((d) => { if (!this.dary.some((x) => x.id === d.id)) this.dary.push(d); this.hlas('dar', d); }));
    es.addEventListener('vyzva', json((v) => { this.vyzva = v; this.hlas('vyzva', v); this.hlas('klub'); }));
    es.addEventListener('dekuji', json((d) => this.hlas('dekuji', d)));
    es.addEventListener('zavod', json((z) => {
      const i = this.zavody.findIndex((x) => x.id === z.id);
      if (z.stav === 'konec') { if (i >= 0) this.zavody.splice(i, 1); } else if (i >= 0) this.zavody[i] = z; else this.zavody.push(z);
      this.hlas('zavod', z);
    }));
    es.addEventListener('pozice', json((p) => this.hlas('pozice', p)));
    es.onerror = () => {
      if (this.pripojeno) { this.pripojeno = false; this.hlas('odpojeno'); }
      // neznámý hráč (např. smazaný profil): EventSource to pozná jen tak, že se spojení hned zavře
      if (es.readyState === EventSource.CLOSED) setTimeout(() => { if (this.es === es) this.pripoj(); }, 5000);
    };
  }

  async zalohuj(stav, vizitka) { if (this.prihlasena) await this.volej('PUT', '/zaloha', { stav, vizitka }); }
  async zalozKlub() { this.prevezmi(await this.volej('POST', '/klub/novy', {})); }
  async vstup(kod) { this.prevezmi(await this.volej('POST', '/klub/vstup', { kod })); }
  async opust() { await this.volej('POST', '/klub/opustit', {}); this.prevezmi({ klub: null }); }
  async napis(text) { const z = await this.volej('POST', '/zpravy', { text }); if (!this.zpravy.some((x) => x.n === z.n)) this.zpravy.push(z); this.hlas('klub'); return z; }
  async smazZpravy() { await this.volej('DELETE', '/zpravy'); this.zpravy = []; this.hlas('klub'); }
  async daruj(komu, dukaty, vzkaz = '') { return this.volej('POST', '/dar', { komu, dukaty, vzkaz }); }
  async vyzvedni(dar) {
    this.dary = this.dary.filter((d) => d.id !== dar.id);
    try { return (await this.volej('POST', '/dar/vyzvednout', { id: dar.id })).dukaty; }
    catch (e) { if (e.status === 404 || e.status === 409) return 0; this.dary.push(dar); throw e; }
  }
  async zapocitej(obtiznost, pocet = 1) { const v = await this.volej('POST', '/vyzva', { obtiznost, pocet }); this.vyzva = v; this.hlas('klub'); return v; }
  async odmenaVyzvy() { const j = await this.volej('POST', '/vyzva/odmena', {}); this.vyzva = j.vyzva; this.hlas('klub'); return j; }
  async prejmenuj(jmeno) { const j = await this.volej('POST', '/jmeno', { jmeno }); this.ulozene.jmeno = j.jmeno; this.uloz(); return j; }

  // společný dostih
  zalozZavod(liga, nazev, souperi, kun) { return this.volej('POST', '/zavod/novy', { liga, nazev, souperi, kun }); }
  pridejSe(id, kun) { return this.volej('POST', `/zavod/${id}/pridat`, { kun }); }
  odejdi(id) { return this.volej('POST', `/zavod/${id}/odejit`, {}).catch(() => null); }
  odstartuj(id) { return this.volej('POST', `/zavod/${id}/start`, {}); }
  cil(id, cas, misto) { return this.volej('POST', `/zavod/${id}/cil`, { cas, misto }).catch(() => null); }
  pozice(id, vzorek) {
    // posílá se často → bez čekání na odpověď, chyby nevadí (další poloha přijde za chvilku)
    fetch(`${this.api}/zavod/${id}/pozice`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Hrac': this.pas }, body: JSON.stringify(vzorek), keepalive: true }).catch(() => {});
  }
}
