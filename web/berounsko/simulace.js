// Pevný krok simulace 30 Hz, nezávislý na snímkové frekvenci (30/60/72/90 FPS i Quest).
// Vstupy mají časové razítko v sekundách simulačních hodin. Krok k pokrývá interval <(k−1)/30, k/30) a vidí
// vstupy s časem ≤ (k−1)/30, takže držení od 0 do 0,5 s dá přesně 15 kroků.
// Díky tomu dá stejný průběh vstupů stejný výsledek při jakékoli frekvenci vykreslování.
export const KROK = 1 / 30;
const EPS = 1e-9;

export function novaSimulace() {
  return { cas: 0, kroky: 0, fronta: [] };
}

/** Zařadí vstup (např. {druh:'drz'}) s razítkem `t` sekund. */
export function vstup(sim, t, udalost) {
  sim.fronta.push({ t, ...udalost });
  sim.fronta.sort((a, b) => a.t - b.t);
}

/**
 * Posune simulační hodiny o `dt` (čas snímku) a provede všechny celé kroky, které se do nich vejdou.
 * `naVstup(u)` aplikuje vstup, `naKrok()` provede jeden 30Hz krok. Vrací počet provedených kroků.
 * Delší výpadek (přepnutí karty) se ořízne na 0,25 s, aby se po návratu nedohánělo stovky kroků.
 */
export function posun(sim, dt, naVstup, naKrok) {
  sim.cas += Math.min(Math.max(dt, 0), 0.25);
  let n = 0;
  while ((sim.kroky + 1) * KROK <= sim.cas + EPS) {
    const zacatek = sim.kroky * KROK;
    while (sim.fronta.length && sim.fronta[0].t <= zacatek + EPS) naVstup(sim.fronta.shift());
    naKrok();
    sim.kroky++; n++;
  }
  return n;
}
