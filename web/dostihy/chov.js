// Chov koní: hříbě po vlastním koni a partnerovi z hřebčína (bez DOM, testuje se v Node).
//
// Co se dědí:
//  - talent ve třech závodních vlastnostech (0–2): zvedá strop vlastnosti z 8 až na 10. Záleží na talentu
//    partnera, talentu vlastního koně a na tom, jestli má vlastní kůň vlastnost vytrénovanou na maximum.
//    Plný talent 2 se tak dá vychovat nejdřív ve druhé generaci.
//  - kresba srsti (lysina, ponožky, strakáč, jablíčka, tygřík) od jednoho z rodičů, výjimečně nová.
//  - vzácná barva (zlatá, stříbrná, perleťová): od rodiče se vzácnou barvou asi ve třetině případů,
//    jinak jen zřídka jako zázrak.
// Hříbě dostane po rodičích dva první stupně zdraví, síly a obratnosti (a je vykoupané) a pak musí vyrůst (otevřít truhly).

export const ZAVODNI = ['rychlost', 'kondice', 'skok'];
export const VZORY_BEZNE = ['lysina', 'ponozky'];
export const VZORY_VZACNE = ['strakac', 'jablka', 'tecky'];
export const VZACNE_BARVY = ['zlata', 'stribrna', 'perlova'];

// Talent hříběte v jedné vlastnosti (s rozpětím pro nápovědu v hřebčínu)
export function zakladTalentu(kun, partner, id, st) {
  const skore = (partner.talent?.[id] || 0) + (kun.talent?.[id] || 0) + ((st?.[id] || 0) >= 8 ? 1 : 0);
  return skore >= 4 ? 2 : skore >= 2 ? 1 : 0;
}
// pravděpodobnosti talentu 0/1/2 (zvýšení 20 %, snížení 15 %)
export function moznyTalent(kun, partner, id, st) {
  const z = zakladTalentu(kun, partner, id, st);
  const p = [0, 0, 0];
  p[Math.min(2, z + 1)] += 0.2; p[Math.max(0, z - 1)] += 0.15; p[z] += 0.65;
  return p;
}

// Šance na kresbu a vzácnou barvu (pro nápovědu i pro narození)
export function sanceVzhledu(kun, partner) {
  const vzory = {};
  const pridej = (v, p) => { if (v) vzory[v] = (vzory[v] || 0) + p; };
  pridej(kun.vzor, 0.45); pridej(partner.vzor, 0.45);
  const zbyva = 1 - Object.values(vzory).reduce((a, b) => a + b, 0);
  // zbytek: většinou bez kresby, něco běžná kresba, výjimečně vzácná
  for (const v of VZORY_BEZNE) pridej(v, zbyva * 0.07);
  for (const v of VZORY_VZACNE) pridej(v, zbyva * 0.02);
  const barvy = {};
  for (const b of [kun.vzacna, partner.vzacna]) if (b) barvy[b] = (barvy[b] || 0) + 0.33;
  const zazrak = 0.02;
  for (const b of VZACNE_BARVY) barvy[b] = (barvy[b] || 0) + zazrak / VZACNE_BARVY.length;
  return { vzory, barvy };
}

function vyber(sance, r) {
  let x = r();
  for (const [k, p] of Object.entries(sance)) { if (x < p) return k; x -= p; }
  return null;
}

export const JMENA_HRIBAT = ['Jiskra', 'Kapka', 'Ťapka', 'Pírko', 'Kakao', 'Lentilka', 'Bambule', 'Šipka', 'Mandle', 'Bonbon', 'Sněženka', 'Vločka', 'Oříšek', 'Rozinka', 'Hopsa', 'Fidorka', 'Medvídek', 'Datel', 'Rarášek', 'Mráček'];

// Narodí hříbě. kun = vlastní kůň (rodič), st = jeho stupně, partner z data/chov.json, obchod = data/obchod.json
export function narodHribe(kun, partner, st, obchod, r = Math.random) {
  const talent = {};
  for (const id of ZAVODNI) {
    const p = moznyTalent(kun, partner, id, st);
    const x = r();
    talent[id] = x < p[0] ? 0 : x < p[0] + p[1] ? 1 : 2;
  }
  const { vzory, barvy } = sanceVzhledu(kun, partner);
  const vzor = vyber(vzory, r);
  const vzacna = vyber(barvy, r);
  // dva první stupně závodních vlastností má po rodičích zadarmo, a první koupel (ať není zablácené)
  const koupeno = [];
  for (const v of obchod.vlastnosti) koupeno.push(...v.veci.slice(0, ZAVODNI.includes(v.id) ? 2 : 1).map((x) => x.id));
  return {
    id: 'k' + Math.floor(r() * 1e9).toString(36),
    jmeno: JMENA_HRIBAT[Math.floor(r() * JMENA_HRIBAT.length)],
    pohlavi: r() < 0.5 ? 'klisna' : 'hrebec',
    srst: r() < 0.5 ? (kun.srst ?? 0) : (partner.srst ?? 0),
    hriva: r() < 0.5 ? (kun.hriva ?? 0) : (partner.hriva ?? 0),
    doplnek: Math.floor(r() * 6),
    koupeno, talent, vzor, vzacna,
    hribe: true, rust: 0, odpocinek: 0,
    rodice: [kun.jmeno, partner.jmeno],
    narozen: Date.now(),
    dostihy: { zavodu: 0, vyher: 0 },
  };
}

// Kteří partneři jsou v hřebčínu dnes (mění se každý den, vždycky aspoň jeden levný a jeden partner opačného pohlaví)
export function partneriDne(chov, kun, den = Math.floor(Date.now() / 86400000)) {
  let a = (den * 2654435761) >>> 0;
  const r = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const opacni = chov.partneri.filter((p) => p.pohlavi !== kun.pohlavi);
  const zamichane = opacni.map((p) => [r(), p]).sort((x, y) => x[0] - y[0]).map((x) => x[1]);
  const vyber = zamichane.slice(0, chov.naDen || 4);
  const nejlevnejsi = opacni.reduce((m, p) => (p.cena < m.cena ? p : m), opacni[0]);
  if (nejlevnejsi && !vyber.includes(nejlevnejsi)) vyber[vyber.length - 1] = nejlevnejsi;
  return vyber.sort((x, y) => x.cena - y.cena);
}

// Kolik truhel musí hříbě „vyrůst“, než může závodit a trénovat
export const RUST = 10;
