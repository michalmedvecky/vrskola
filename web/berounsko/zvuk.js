// Zvuk syntetizovaný ve Web Audio (žádné nahrávky): ruch města, vlak, pec (prostorově), foukání, brus,
// cinknutí skla a zvon. Zvuk se zapne až po prvním gestu hráče; jde ztlumit.
import * as THREE from '/three.module.min.js';

export class Zvuk {
  constructor(kamera) {
    this.listener = null;
    this.kamera = kamera;
    this.ztlumeno = localStorage.getItem('berounsko-ztlumeno') === '1';
    this.ambient = null;
    this.foukani = null;
    this.pec = null;
  }

  get ctx() { return this.listener?.context; }

  /** Volat z gesta (klik, dotyk, spoušť). */
  start() {
    if (!this.listener) {
      try { this.listener = new THREE.AudioListener(); this.kamera.add(this.listener); } catch { return; }
      this.listener.setMasterVolume(this.ztlumeno ? 0 : 1);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
  }

  prepniZtlumeni() {
    this.ztlumeno = !this.ztlumeno;
    try { localStorage.setItem('berounsko-ztlumeno', this.ztlumeno ? '1' : '0'); } catch { /* bez úložiště */ }
    this.listener?.setMasterVolume(this.ztlumeno ? 0 : 1);
    return this.ztlumeno;
  }

  sum(sekund = 2, barva = 'bila') {
    const c = this.ctx, n = Math.floor(c.sampleRate * sekund);
    const b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
    let last = 0;
    for (let i = 0; i < n; i++) {
      const w = Math.random() * 2 - 1;
      if (barva === 'hneda') { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; } else d[i] = w;
    }
    return b;
  }

  smycka(buffer, filtr, frekvence, hlasitost, cil) {
    const c = this.ctx;
    const src = c.createBufferSource(); src.buffer = buffer; src.loop = true;
    const f = c.createBiquadFilter(); f.type = filtr; f.frequency.value = frekvence;
    const g = c.createGain(); g.gain.value = hlasitost;
    src.connect(f).connect(g).connect(cil || this.listener.getInput());
    src.start();
    return { src, f, g };
  }

  /** Ambient podle lokace: 'mesto', 'vlak', 'nizbor', 'hut'. */
  nastavAmbient(druh, scena) {
    if (!this.ctx) return;
    this.zastavAmbient();
    const c = this.ctx, casti = [];
    if (druh === 'mesto' || druh === 'nizbor') {
      casti.push(this.smycka(this.sum(3, 'hneda'), 'lowpass', 500, 0.12));
      if (druh === 'nizbor') casti.push(this.smycka(this.sum(3), 'bandpass', 1400, 0.025)); // řeka
      const ptaci = setInterval(() => { if (!this.ztlumeno) this.ptak(); }, 2600);
      casti.push({ stop: () => clearInterval(ptaci) });
    } else if (druh === 'vlak') {
      const r = this.smycka(this.sum(3, 'hneda'), 'lowpass', 220, 0.35);
      casti.push(r);
      this.vlakHukot = r;
      let faze = 0;
      const klapot = setInterval(() => { if (this.vlakRychlost > 0.15) { faze++; this.klap(0.12 * this.vlakRychlost, faze % 2 ? 70 : 90); } }, 520);
      casti.push({ stop: () => clearInterval(klapot) });
    } else if (druh === 'hut') {
      casti.push(this.smycka(this.sum(3, 'hneda'), 'lowpass', 300, 0.06));
      if (scena) {
        // pec: prostorový zdroj hučení
        const pa = new THREE.PositionalAudio(this.listener);
        const src = c.createBufferSource(); src.buffer = this.sum(3, 'hneda'); src.loop = true;
        const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 380;
        src.connect(f); pa.setNodeSource(f); pa.setRefDistance(1.5); pa.setRolloffFactor(1.4); pa.setVolume(1.8);
        src.start();
        scena.pec.add(pa); pa.position.set(0, 1.4, 0.9);
        casti.push({ stop: () => { try { src.stop(); } catch { /* už stojí */ } pa.parent?.remove(pa); pa.disconnect(); } });
      }
    }
    this.ambient = casti;
    this.vlakRychlost = 0;
  }

  zastavAmbient() {
    for (const c of this.ambient || []) { try { c.stop ? c.stop() : c.src.stop(); } catch { /* nic */ } }
    this.ambient = null; this.vlakHukot = null;
    this.foukej(0);
  }

  nastavVlak(rychlost) {
    this.vlakRychlost = rychlost;
    if (this.vlakHukot) { this.vlakHukot.f.frequency.value = 120 + rychlost * 260; this.vlakHukot.g.gain.value = 0.12 + rychlost * 0.35; }
  }

  ton(frekvence, trvani, hlasitost = 0.2, typ = 'sine', zpozdeni = 0) {
    const c = this.ctx; if (!c) return;
    const t = c.currentTime + zpozdeni;
    const o = c.createOscillator(); o.type = typ; o.frequency.value = frekvence;
    const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(hlasitost, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + trvani);
    o.connect(g).connect(this.listener.getInput()); o.start(t); o.stop(t + trvani + 0.05);
  }

  klap(hl, f) { this.ton(f, 0.12, hl, 'triangle'); }
  ptak() { const f = 2400 + Math.random() * 1600; this.ton(f, 0.08, 0.03); this.ton(f * 1.2, 0.08, 0.025, 'sine', 0.1); }
  klik() { this.ton(880, 0.06, 0.05, 'square'); }
  chyba() { this.ton(220, 0.25, 0.08, 'sawtooth'); this.ton(180, 0.3, 0.06, 'sawtooth', 0.12); }
  mince() { this.ton(1318, 0.12, 0.08, 'triangle'); this.ton(1760, 0.2, 0.07, 'triangle', 0.08); }

  /** Cinknutí skla: tón podle formy (toneId). */
  cink(toneId = 'kulata-c6') {
    const f = toneId.startsWith('kapka') ? 1318.5 : 1046.5;
    for (const [k, hl] of [[1, 0.18], [2.76, 0.06], [5.4, 0.03]]) this.ton(f * k, 2.2 / k, hl);
  }

  /** Zvon brány: nízké neharmonické částečné tóny. */
  zvon() {
    for (const [k, hl, d] of [[1, 0.22, 5], [2.0, 0.1, 4], [2.4, 0.08, 3.5], [3.0, 0.05, 3], [4.2, 0.03, 2]]) this.ton(196 * k, d, hl);
  }

  /** Foukání: šum, jehož síla odpovídá tlaku (0 = ticho). */
  foukej(sila) {
    if (!this.ctx) return;
    if (!this.foukani && sila > 0) this.foukani = this.smycka(this.sum(2), 'bandpass', 600, 0);
    if (this.foukani) {
      this.foukani.g.gain.setTargetAtTime(sila * 0.18, this.ctx.currentTime, 0.04);
      this.foukani.f.frequency.setTargetAtTime(400 + sila * 900, this.ctx.currentTime, 0.05);
    }
  }

  brus() {
    const c = this.ctx; if (!c) return;
    const r = this.smycka(this.sum(1), 'bandpass', 3200, 0.12);
    r.f.Q.value = 6;
    setTimeout(() => { try { r.src.stop(); } catch { /* nic */ } }, 450);
    this.ton(2600, 0.4, 0.04, 'sawtooth');
  }
}
