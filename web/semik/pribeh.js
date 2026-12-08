// Scénář pověsti o Šemíkovi a Horymírovi (podle Starých pověstí českých, převyprávěno pro devítileté děti).
// Každá kapitola si sama připraví scénu (místo, denní dobu, postavy), takže jde začít od kterékoli.
// Dítě je ve dvorci nejmladší pomocník ve stáji: krmí a češe Šemíka, sedí před Horymírem v sedle
// a prožije s ním celý příběh. Otázky na porozumění jsou dřevěné cedule přímo ve scéně.
import * as THREE from '../three.module.min.js';
import { clovek, kun } from './postavy.js';
import { VYSEHRAD, B } from './svet.js';
import { zvuk, hlasitost, ztisVse } from './zvuk.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
let H = null, scene = null;

export function vytvorHerce(sc) {
  scene = sc;
  const pridej = (o) => { o.visible = false; scene.add(o); return o; };
  H = {
    semik: pridej(kun({ jmeno: 'Šemík' })),
    horymir: pridej(clovek({ jmeno: 'Horymír', kosile: 0x2e5e8c, kalhoty: 0x4a3a2a, plast: 0x8a1c1c, vlasy: 0x4a2e18, vousy: 'kratke', mecUPasu: true, vyska: 1.08, pas: 0xb08a2a })),
    sedlak: pridej(clovek({ kosile: 0xb89a6a, kalhoty: 0x6b5a42, vlasy: 0x8a6a3a, vousy: 'kratke', cepice: 'klobouk', nastroj: 'motyka' })),
    selka: pridej(clovek({ kosile: 0xa8323a, kalhoty: 0x7a2228, vlasy: 0x6a4a2a, cepice: 'satek', satekBarva: 0xf2e6c8, nastroj: 'hrabe', vyska: 0.95 })),
    haviri: [0, 1, 2, 3].map((i) => pridej(clovek({ kosile: 0x2b2b2e, kalhoty: 0x232326, cepice: 'kapuce', kapuceBarva: 0xf0f0ec, vlasy: [0x3a2a1a, 0x7a5a3a, 0x1a1a1a, 0x5a4030][i], vousy: i % 2 ? 'kratke' : (i === 2 ? 'dlouhe' : false), nastroj: i === 1 ? 'lampa' : 'kumpac', vyska: 0.98 + i * 0.03 }))),
    knize: pridej(clovek({ kosile: 0x5b2a86, kalhoty: 0x3a1a56, plast: 0xb71c1c, cepice: 'koruna', vousy: 'dlouhe', vlasy: 0x8a7a6a, vousyBarva: 0x9a8a7a, vyska: 1.05, pas: 0xd4a017 })),
    strazci: [0, 1, 2, 3].map(() => pridej(clovek({ kosile: 0x5a6a7a, kalhoty: 0x3a3a3a, cepice: 'helma', nastroj: 'kopi', vlasy: 0x3a2a1a, vousy: 'kratke', vyska: 1.06 }))),
    posel: pridej(clovek({ kosile: 0xd4a017, kalhoty: 0x5a3a1a, plast: 0x2e7d32, cepice: 'klobouk', kloboukBarva: 0x2e7d32, vlasy: 0xa07040 })),
    lide: [0, 1, 2, 3].map((i) => pridej(clovek({ kosile: [0x8a6a3a, 0x6a7a3a, 0x9a4a3a, 0x5a6a8a][i], vlasy: [0x5a3a1a, 0xc09050, 0x2a1a0a, 0x8a5a2a][i], cepice: i === 1 ? 'satek' : i === 3 ? 'klobouk' : null, vousy: i === 2 ? 'kratke' : false, vyska: 0.92 + (i % 2) * 0.1 }))),
  };
  // neviditelné větší „terče“ na malé předměty, ať se na ně dá snadno trefit prstem i paprskem
  return H;
}

function herciVse() { return Object.values(H).flatMap((h) => (Array.isArray(h) ? h : [h])); }
function postav(o, pos, na = null, rezim = 'stoj') {
  o.visible = true; o.position.copy(pos);
  if (na) o.rotation.y = Math.atan2(-(na.x - pos.x), -(na.z - pos.z));
  o.userData.rezim = rezim; o.userData.predMluvou = null;
  return o;
}
function posadHorymira() {
  H.semik.add(H.horymir); H.horymir.visible = true;
  H.horymir.position.set(0, 0.98, 0.36); H.horymir.rotation.set(0, 0, 0); H.horymir.userData.rezim = 'sedi';
}
function sesadHorymira(pos, na) { scene.add(H.horymir); postav(H.horymir, pos, na); }

function reset(R) {
  const { S } = R;
  S.zhasniVse(); ztisVse();
  for (const h of herciVse()) { h.visible = false; h.userData.rezim = 'stoj'; h.userData.predMluvou = null; h.rotation.set(0, 0, 0); }
  if (H.horymir.parent !== scene) scene.add(H.horymir);
  S.spalStodolu(false); S.spalHavirum(false); S.zavriVrata(false); S.zavriBranu(false);
  S.obj.diry.forEach((d) => (d.visible = false));
  S.obj.hrob.visible = false; S.obj.kytice.visible = false; S.obj.kvitiKosik.visible = false;
  S.obj.truhla.visible = false; S.obj.truhlaVicko.rotation.x = 0; S.obj.poklad.visible = false;
  S.obj.jablka.forEach((j) => { j.visible = true; if (j.userData.domov) { S.obj.kosik.add(j); j.position.copy(j.userData.domov); } });
  S.obj.kartac.position.set(-9.45, 1.3, 5.6);
  if (zlataPodkova) zlataPodkova.visible = false;
  R.tunel(0);
}

async function zacni(R, n, nazev, priprav) {
  await R.prechod(async () => { reset(R); await priprav(); }, 0.5);
  await R.nadpis(n, nazev);
}

// hlava koně ve světě (kam letí jablko)
function hlavaKone() { const p = new THREE.Vector3(); H.semik.userData.hlava.getWorldPosition(p); return p; }

// body kruhu po nádvoří Vyšehradu
function kruh(stred, r, od, kolik = 12, plny = 1) {
  const b = [];
  for (let i = 1; i <= kolik * plny; i++) { const a = od + (i / kolik) * Math.PI * 2; b.push(V(stred.x + Math.cos(a) * r, stred.y, stred.z + Math.sin(a) * r)); }
  return b;
}

// cákance při dopadu do vody
async function cakanec(R, kde) {
  const g = new THREE.Group(); g.position.copy(kde); scene.add(g);
  const m = new THREE.MeshBasicMaterial({ color: 0xe8f6ff, transparent: true, opacity: 0.9 });
  const kapky = [];
  for (let i = 0; i < 26; i++) { const k = new THREE.Mesh(new THREE.SphereGeometry(0.18 + Math.random() * 0.2, 6, 4), m); const a = Math.random() * 6.3, v = 2 + Math.random() * 4; k.userData.v = V(Math.cos(a) * v, 5 + Math.random() * 6, Math.sin(a) * v); g.add(k); kapky.push(k); }
  await R.tween(1.4, (k) => { for (const c of kapky) { const t = k * 1.4; c.position.set(c.userData.v.x * t, c.userData.v.y * t - 9.8 * t * t / 2, c.userData.v.z * t); } m.opacity = 0.9 * (1 - k); });
  scene.remove(g);
}

let zlataPodkova = null;

// ---------------------------------------------------------------------------------------------
export const KAPITOLY = [
  // 1 ─────────────────────────────────────────────────────────────────────────────────────────
  {
    nazev: 'Horymír a Šemík',
    async hraj(R, n) {
      const { S } = R;
      await zacni(R, n, 'Horymír a Šemík', () => {
        S.cas('den');
        postav(H.semik, S.body.stajKun, V(-5, 0, 2));
        postav(H.horymir, V(-8.6, 0, 0.6), V(-6.2, 0, 2.6));
        R.stuj(S.body.stajHrac, V(-10.4, 1.7, 2));
        hlasitost('ptaci', 0.6);
      });
      await R.rekni('', 'Před dávnými časy, kdy v Čechách vládl kníže Křesomysl, stál ve vsi Neumětely dvorec vladyky Horymíra.');
      await R.rekni('', 'Pomáháš tady ve stáji. A ten bílý kůň před tebou je Horymírův Šemík.');
      zvuk.frkne();
      await R.rekni('Horymír', 'Vítej! Tohle je můj Šemík. Není to obyčejný kůň. Rozumí každému slovu, které mu řekneš.', H.horymir);
      await R.rekni('Horymír', 'Šemík má rád jablka. Vezmi jedno z košíku a dej mu ho.', H.horymir);
      await R.klikni(S.obj.kosik, 'Vezmi jablko z košíku na sudu a dej ho Šemíkovi.');
      {
        const j = S.obj.jablka.find((x) => x.visible);
        j.userData.domov ??= j.position.clone();
        scene.attach(j); const z0 = j.position.clone(), cil = hlavaKone();
        H.semik.userData.rezim = 'stoj';
        await R.tween(0.9, (k) => { j.position.lerpVectors(z0, cil, R.hladce(k)); j.position.y += Math.sin(k * Math.PI) * 0.5; });
        j.visible = false; H.semik.userData.rezim = 'kyvne'; zvuk.chrupani();
        await R.cekej(1.2); H.semik.userData.rezim = 'stoj'; zvuk.frkne();
      }
      await R.rekni('Horymír', 'Chutnalo mu! Teď ho učeš kartáčem. Visí na sloupku u stáje.', H.horymir);
      await R.klikni(S.obj.kartac, 'Vezmi kartáč a učeš Šemíka.');
      {
        const k = S.obj.kartac, z0 = k.position.clone();
        await R.tween(0.5, (t) => k.position.lerpVectors(z0, V(-11.4, 1.55, 2.62), R.hladce(t)));
        for (let i = 0; i < 3; i++) { zvuk.sustot(); await R.tween(0.55, (t) => k.position.set(-11.4 + t * 1.3, 1.55 - Math.sin(t * Math.PI) * 0.12, 2.62)); }
        await R.tween(0.4, (t) => k.position.lerpVectors(V(-10.1, 1.55, 2.62), z0, R.hladce(t)));
        zvuk.rehtani();
      }
      await R.rekni('Horymír', 'Vidíš, jak je spokojený. Šemíku, ukaž, že mi rozumíš. Pokloň se!', H.horymir);
      H.semik.userData.rezim = 'poklona'; zvuk.frkne();
      await R.cekej(2.2);
      H.semik.userData.rezim = 'stoj';
      await R.rekni('', 'Šemík se opravdu poklonil! Rozuměl lidské řeči. A běhal tak rychle, že ho žádný jiný kůň nedohonil.');
      await R.otazka('Čím byl Šemík zvláštní?', [
        { t: 'Rozuměl lidské řeči', ikona: '👂', ok: true, proc: 'Šemík rozuměl všemu, co mu Horymír řekl. A byl rychlý jako vítr.' },
        { t: 'Uměl létat jako pták', ikona: '🕊️', proc: 'Létat neuměl. Ale co udělal, když mu Horymír řekl „Pokloň se“?' },
        { t: 'Měl hřívu ze zlata', ikona: '✨', proc: 'Šemík byl bílý kůň s obyčejnou hřívou. Zvláštní byl něčím jiným.' },
      ]);
    },
  },
  // 2 ─────────────────────────────────────────────────────────────────────────────────────────
  {
    nazev: 'Zlato a stříbro',
    async hraj(R, n) {
      const { S } = R;
      const diry = [[36, -10], [44, -13], [38, 10]];
      await zacni(R, n, 'Zlato a stříbro', () => {
        S.cas('den');
        R.stuj(V(27, 0, -2), V(45, 1.2, -2));
        postav(H.sedlak, V(30.5, 0, -4.6), V(27, 0, -2));
        postav(H.selka, V(30, 0, 1.6), V(27, 0, -2));
        diry.forEach(([x, z], i) => { S.obj.diry[[0, 1, 2][i]].visible = true; postav(H.haviri[i], V(x - 1.3, 0, z + 0.6), V(x, 0, z), 'kopej'); });
        hlasitost('ptaci', 0.4);
      });
      await R.rekni('', 'V té době lidé objevili v horách zlato a stříbro. U Březových Hor kopali havíři hluboké šachty.');
      await R.rekni('', 'A mnoho lidí nechávalo pole a pluhy a šlo kopat do hor. Každý chtěl rychle zbohatnout.');
      H.sedlak.userData.rezim = 'zlobi';
      await R.rekni('Sedlák', 'Podívej, co se tu děje! Havíři kopou díry rovnou v našem obilí!', null);
      H.sedlak.userData.rezim = 'ukazuj';
      const repliky = [
        'Tady pod zemí bude stříbro! Obilí? To nás nezajímá.',
        'Proč orat a sít? Zlato je lepší než chleba!',
        'Kníže nám dovolil kopat, kde chceme!',
      ];
      const zbyva = [0, 1, 2];
      while (zbyva.length) {
        const cile = zbyva.map((i) => H.haviri[i]);
        const kdo = await R.klikni(cile, zbyva.length === 3 ? 'Klepni na havíře, který kope díru v poli.' : 'Klepni na dalšího havíře v poli.');
        const i = H.haviri.indexOf(kdo); zbyva.splice(zbyva.indexOf(i), 1);
        kdo.userData.rezim = 'stoj'; zvuk.krupani();
        await R.rekni('Havíř', repliky[2 - zbyva.length], kdo);
        kdo.userData.rezim = 'kopej';
      }
      H.sedlak.userData.rezim = 'stoj';
      await R.rekni('Selka', 'Když nikdo nebude orat a sít, nebude obilí. A bez obilí nebude chleba. Přijde hlad!', H.selka);
      postav(H.horymir, V(18, 0, 10), V(27, 0, -1), 'stoj');
      await R.jed(H.horymir, [V(24, 0, 3), V(26.5, 0, 1.2)], { rychlost: 2.2 });
      R.otoc(H.horymir, V(30, 0, -1));
      await R.rekni('Horymír', 'Máte pravdu, sousedé. Pojedu na Vyšehrad za knížetem Křesomyslem. Poprosím ho, ať pošle lidi zpátky na pole.', H.horymir);
      await R.otazka('Proč se sedláci zlobili?', [
        { t: 'Lidé kopali zlato místo práce na poli – hrozil hlad', ikona: '🌾', ok: true, proc: 'Havíři rozkopávali pole a lidé přestali orat a sít. Bez obilí by nebyl chleba.' },
        { t: 'Šemík jim spásl všechno obilí', ikona: '🐴', proc: 'Šemík byl hodný kůň ve stáji. Kdo kopal díry v poli?' },
        { t: 'Celé léto pršelo', ikona: '🌧️', proc: 'Počasí za to nemohlo. Podívej se, kdo řádí v obilí.' },
      ]);
    },
  },
  // 3 ─────────────────────────────────────────────────────────────────────────────────────────
  {
    nazev: 'U knížete na Vyšehradě',
    async hraj(R, n) {
      const { S } = R;
      await zacni(R, n, 'U knížete na Vyšehradě', () => {
        S.cas('den');
        postav(H.semik, V(0, 0, 8), V(0, 0, 20));
        postav(H.horymir, V(1.6, 0, 9.2), V(2.5, 0, 5.5));
        R.stuj(V(2.6, 0, 5.2), V(0.4, 1.6, 8));
        hlasitost('ptaci', 0.4);
      });
      await R.rekni('Horymír', 'Pojeď se mnou na Vyšehrad. Sedni si přede mě, Šemík unese nás oba. A drž se pevně hřívy!', H.horymir);
      await R.klikni(H.semik, 'Klepni na Šemíka a nasedni.');
      await R.prechod(() => { posadHorymira(); R.nasedni(H.semik); }, 0.3);
      zvuk.rehtani();
      R.titulek('', 'Šemík vyrazil. Vítr ti fouká do tváře a kopyta duní po cestě.', 6);
      await R.jed(H.semik, [V(0, 0, 14), V(0, 0, 22), V(2, 0, 32), V(25, 0, 52), V(70, 0, 78), V(96, 0, 100)], { rychlost: 9 });
      hlasitost('voda', 0.5);
      R.titulek('', 'Přes řeku Vltavu se jezdilo brodem – tam, kde je voda mělká.', 6);
      await R.jed(H.semik, [V(106, 0, 104), V(124, 0, 104), V(142, 0, 104), V(152, 0, 102)], { rychlost: 3.2, zrychleni: false });
      hlasitost('voda', 0, 1.5);
      await R.prechod(() => { postav(H.semik, V(262, 0, 20), V(262, 0, 0), 'stoj'); posadHorymira(); R.nasedni(H.semik); }, 0.5);
      R.titulek('', 'Na skále nad Vltavou stál knížecí hrad Vyšehrad.', 6);
      await R.jed(H.semik, [V(262, 0, -18), V(259, 0, -35), V(250, 6, -40), V(238, 12, -40), V(226, 18, -40), V(214, 24, -40), V(205, 24, -40), V(190, 24, -38)], { rychlost: 5 });
      await R.prechod(() => {
        sesadHorymira(V(178, 24, -49), V(178, 25, -62));
        postav(H.semik, V(188, 24, -37), V(188, 24, -50));
        postav(H.knize, V(178, 24.5, -62.4), V(178, 24, -40), 'trun');
        postav(H.strazci[0], V(173, 24.5, -57), V(178, 24, -45)); postav(H.strazci[1], V(183, 24.5, -57), V(178, 24, -45));
        postav(H.strazci[2], V(205, 24, -35.5), V(190, 24, -40)); postav(H.strazci[3], V(205, 24, -44.5), V(190, 24, -40));
        postav(H.haviri[0], V(170.5, 24, -48.5), V(178, 24, -60)); postav(H.haviri[1], V(168.6, 24, -47), V(178, 24, -60));
        S.obj.truhla.visible = true; S.obj.truhla.position.set(172.5, 24, -51); S.obj.truhla.rotation.y = 0.4;
        R.stuj(V(181, 24, -36), V(178, 25.8, -60));
      }, 0.5);
      await R.rekni('', 'Na trůnu seděl kníže Křesomysl. Horymír před něj předstoupil.');
      await R.rekni('Horymír', 'Kníže, lidé opouštějí pole a kopou zlato a stříbro. Pole zarůstají a brzy přijde hlad. Pošli je zpátky k pluhům!', H.horymir);
      await R.rekni('Havíř', 'Kníže, nevěř mu! Podívej, jaký dar jsme ti přinesli z Březových Hor.', H.haviri[0]);
      await R.klikni(S.obj.truhla, 'Otevři truhlu, kterou havíři přinesli knížeti.');
      S.obj.poklad.visible = true; zvuk.zvon();
      await R.tween(0.8, (k) => { S.obj.truhlaVicko.rotation.x = -1.9 * R.hladce(k); });
      await R.rekni('Kníže Křesomysl', 'Stříbro a zlato! To je mi milejší než obilí. Havíři ať kopou dál. Horymíre, jdi domů.', H.knize);
      H.horymir.userData.rezim = 'zalost';
      await R.rekni('', 'Kníže dal za pravdu havířům, protože mu nosili poklady. Horymír odešel smutný.');
      H.haviri[0].userData.rezim = 'zlobi'; R.otoc(H.haviri[0], V(178, 24, -49));
      await R.rekni('Havíř', 'Ten Horymír by nás nejradši poslal k pluhu! To mu nedarujeme...', H.haviri[0]);
      await R.otazka('Proč kníže Horymíra neposlechl?', [
        { t: 'Havíři mu nosili stříbro a zlato', ikona: '💰', ok: true, proc: 'Kníže měl radši poklady než obilí, a tak dal za pravdu havířům.' },
        { t: 'Horymír na něj byl zlý', ikona: '😠', proc: 'Horymír prosil slušně. Co knížeti přinesli havíři?' },
        { t: 'Kníže spal a neslyšel ho', ikona: '💤', proc: 'Kníže slyšel dobře. Jenže měl radši truhlu plnou pokladů.' },
      ]);
    },
  },
  // 4 ─────────────────────────────────────────────────────────────────────────────────────────
  {
    nazev: 'Požár v Neumětelích',
    async hraj(R, n) {
      const { S } = R;
      await zacni(R, n, 'Požár v Neumětelích', () => {
        S.cas('noc');
        postav(H.semik, S.body.stajKun, V(-5, 0, 2));
        postav(H.horymir, V(-1, 0, -4.4), V(0, 0, 5));
        R.stuj(V(-4, 0, 8), V(8, 2, 0));
        hlasitost('cvrcci', 0.5);
        H.haviri.forEach((h, i) => postav(h, V(-3 + i * 2, 0, 34 + (i % 2)), V(0, 0, 0)));
      });
      await R.rekni('', 'Jednou v noci, když všichni spali, se k Neumětelům připlížili rozzlobení havíři.');
      await R.rekni('', 'Nesli hořící louče...');
      for (const h of H.haviri) { h.userData.nastroj.visible = false; }
      const louce = H.haviri.map((h) => { const s = new THREE.Mesh(new THREE.SphereGeometry(0.12, 6, 4), new THREE.MeshBasicMaterial({ color: 0xffa040 })); s.position.set(0, -0.5, 0); h.userData.ruce[1].add(s); return s; });
      await Promise.all(H.haviri.map((h, i) => R.jed(h, [V(-1 + i * 0.8, 0, 22), V(0 + i, 0, 14), V(5 + i * 0.7, 0, 5 + i * 0.4)], { rychlost: 3.4 })));
      H.haviri.forEach((h) => { R.otoc(h, V(10, 0, -1)); h.userData.rezim = 'ukazuj'; });
      await R.rekni('Havíř', 'Tohle máš za to, Horymíre!', H.haviri[0]);
      const o1 = S.ohen(V(10, 0, -1), 2.2), o2 = S.ohen(V(12, 0, 3), 1.1); void o1; void o2;
      hlasitost('ohen', 0.7, 2);
      await Promise.all(H.haviri.map((h, i) => R.jed(h, [V(2 + i, 0, 12), V(i - 1, 0, 24), V(i * 3 - 6, 0, 50)], { rychlost: 4.5 })));
      H.haviri.forEach((h) => (h.visible = false)); louce.forEach((l) => l.removeFromParent());
      await R.rekni('', 'Stodola vzplála jako pochodeň! Oheň se šířil po celém dvorci.');
      S.spalStodolu(true);
      postav(H.horymir, V(-1, 0, -4.4), V(-4, 0, 8), 'zlobi');
      await R.jed(H.horymir, [V(-3, 0, 2), V(-6.5, 0, 1.4)], { rychlost: 3.5, rezim: 'beh' });
      R.otoc(H.horymir, V(-4, 0, 8)); H.horymir.userData.rezim = 'zlobi';
      await R.rekni('Horymír', 'Rychle! Musíme pryč! Šemíku, k nám!', H.horymir);
      zvuk.rehtani(1.1);
      await R.klikni(H.semik, 'Rychle, nasedni na Šemíka!');
      await R.prechod(() => { postav(H.semik, V(0, 0, 6), V(0, 0, 20)); posadHorymira(); R.nasedni(H.semik); }, 0.3);
      await R.jed(H.semik, [V(0, 0, 14), V(0, 0, 22), V(-2, 0, 34), V(-8, 0, 44), V(-12, 0, 47)], { rychlost: 8 });
      await R.otocPlynule(H.semik, V(0, 0, 0), 1.2);
      H.semik.userData.rezim = 'vzpina'; zvuk.rehtani(1.1);
      await R.cekej(1.4); H.semik.userData.rezim = 'stoj';
      await R.rekni('Horymír', 'Zapálili mi dvorec... Přísahám, že jim to oplatím!', H.horymir);
      await R.otazka('Co udělali rozzlobení havíři?', [
        { t: 'V noci zapálili Horymírův dvorec', ikona: '🔥', ok: true, proc: 'Havíři se mstili, protože Horymír chtěl, aby se vrátili k práci na poli.' },
        { t: 'Ukradli Šemíka', ikona: '🐴', proc: 'Šemík je pořád s vámi – právě vás odnesl z hořícího dvorce.' },
        { t: 'Přinesli Horymírovi dárek', ikona: '🎁', proc: 'Dárek to nebyl. Co se stalo se stodolou?' },
      ]);
    },
  },
  // 5 ─────────────────────────────────────────────────────────────────────────────────────────
  {
    nazev: 'Noční jízda',
    async hraj(R, n) {
      const { S } = R;
      await zacni(R, n, 'Noční jízda', () => {
        S.cas('noc'); S.spalStodolu(true); S.ohen(V(10, 0, -1), 0.6);
        postav(H.semik, V(-12, 0, 47), V(-40, 0, 42)); posadHorymira(); R.nasedni(H.semik);
        hlasitost('cvrcci', 0.4);
      });
      await R.rekni('Horymír', 'Drž se pevně! Jedeme do Březových Hor. Šemíku, leť!', H.horymir);
      zvuk.rehtani();
      R.titulek('', 'Šemík letěl nocí jako vítr. Stromy jen míhaly kolem.', 6);
      await R.jed(H.semik, [V(-35, 0, 42), V(-60, 0, 36), V(-92, 0, 22)], { rychlost: 12 });
      await R.prechod(() => {
        postav(H.semik, V(-118, 0, -14), V(-128, 0, -36)); posadHorymira(); R.nasedni(H.semik); S.zhasniVse();
      }, 0.5);
      await R.jed(H.semik, [V(-127, 0, -34), V(-131, 0, -48)], { rychlost: 9 });
      await R.otocPlynule(H.semik, V(B.x, 0, B.z), 1);
      await R.rekni('', 'V Březových Horách bylo ticho. Havíři tvrdě spali ve svých chalupách.');
      await R.rekni('Horymír', 'Vy jste mi zapálili dvorec. Teď shoří vaše chalupy a šachty!', H.horymir);
      hlasitost('ohen', 0.6, 3);
      const p = new THREE.Vector3();
      for (const ch of S.obj.chalupy) { ch.getWorldPosition(p); S.ohen(p.clone(), 1.5); await R.cekej(0.4); }
      for (const s of S.obj.sachty) { s.getWorldPosition(p); S.ohen(p.clone().add(V(0, 0.5, 0)), 1); }
      // havíři vybíhají z chalup
      const ch = S.obj.chalupy.map((c) => c.getWorldPosition(new THREE.Vector3()));
      H.haviri.forEach((h, i) => { postav(h, ch[i].clone().add(V(0, 0, 2)), null); R.jed(h, [ch[i].clone().add(V((i - 1.5) * 6, 0, -20))], { rychlost: 4, rezim: 'beh' }); });
      R.titulek('Havíři', 'Hoří! Hoří! Vstávejte!', 3);
      await R.cekej(2.5);
      S.spalHavirum(true);
      await R.rekni('Horymír', 'A teď zpátky domů, Šemíku, než se rozední! Ať nikdo neví, že jsme tu byli.', H.horymir);
      await R.jed(H.semik, [V(-127, 0, -34), V(-118, 0, -14)], { rychlost: 10 });
      await R.prechod(() => {
        S.zhasniVse(); hlasitost('ohen', 0, 0.5); S.cas('usvit'); S.ohen(V(10, 0, -1), 0.4);
        postav(H.semik, V(-60, 0, 36), V(-35, 0, 42)); posadHorymira(); R.nasedni(H.semik);
        hlasitost('cvrcci', 0, 1); hlasitost('ptaci', 0.3, 4);
      }, 0.7);
      await R.jed(H.semik, [V(-35, 0, 42), V(-12, 0, 44), V(-1, 0, 36), V(0, 0, 27)], { rychlost: 9 });
      await R.rekni('', 'Než kohout zakokrhal, byl Horymír zpátky doma. Šemík urazil celou dalekou cestu tam i zpátky za jedinou noc!');
      await R.otazka('Jak Horymír stihl za jedinou noc dojet do Březových Hor a zpátky?', [
        { t: 'Šemík byl rychlý jako vítr', ikona: '💨', ok: true, proc: 'Žádný jiný kůň by to nedokázal. Jen kouzelně rychlý Šemík.' },
        { t: 'Jel kočárem se čtyřmi koňmi', ikona: '🛞', proc: 'Žádný kočár – jel jen na jednom koni. Na kterém?' },
        { t: 'Březové Hory byly hned za plotem', ikona: '🏔️', proc: 'Byly daleko. Kdo ho tam tak rychle donesl?' },
      ]);
    },
  },
  // 6 ─────────────────────────────────────────────────────────────────────────────────────────
  {
    nazev: 'Soud',
    async hraj(R, n) {
      const { S } = R;
      await zacni(R, n, 'Soud na Vyšehradě', () => {
        S.cas('den');
        postav(H.knize, V(178, 24.5, -62.4), V(178, 24, -40), 'trun');
        postav(H.strazci[0], V(173, 24.5, -57), V(178, 24, -45)); postav(H.strazci[1], V(183, 24.5, -57), V(178, 24, -45));
        postav(H.horymir, V(178, 24, -48), V(178, 25, -62));
        postav(H.strazci[2], V(176.4, 24, -46.6), V(178, 25, -62)); postav(H.strazci[3], V(179.8, 24, -46.4), V(178, 25, -62));
        postav(H.haviri[0], V(171, 24, -48.5), V(178, 24, -60)); postav(H.haviri[1], V(169.4, 24, -46.8), V(178, 24, -60)); postav(H.haviri[2], V(171.6, 24, -45.4), V(178, 24, -60));
        postav(H.lide[0], V(186, 24, -33.5), V(178, 24, -50)); postav(H.lide[1], V(174.5, 24, -33), V(178, 24, -50)); postav(H.lide[2], V(189, 24, -37.5), V(178, 24, -50)); postav(H.lide[3], V(172, 24, -36), V(178, 24, -50));
        postav(H.semik, V(196, 24, -38.5), V(190, 24, -40));
        R.stuj(V(181.5, 24, -35), V(178, 25.8, -60));
      });
      await R.rekni('', 'Havíři šli na Vyšehrad a žalovali na Horymíra u knížete.');
      H.haviri[0].userData.rezim = 'zlobi';
      await R.rekni('Havíř', 'Kníže! Horymír nám v noci spálil chalupy i šachty!', H.haviri[0]);
      H.haviri[0].userData.rezim = 'stoj';
      await R.rekni('Horymír', 'Vy jste první zapálili můj dvorec. Já jsem vám to jen oplatil.', H.horymir);
      await R.rekni('Kníže Křesomysl', 'Havíři mi nosí stříbro a zlato, a ty jsi jim ublížil. Horymíre, za to tě čeká smrt.', H.knize);
      zvuk.zvon();
      H.lide.forEach((l) => (l.userData.rezim = 'zalost'));
      await R.rekni('', 'Na nádvoří bylo najednou úplné ticho.');
      await R.rekni('Horymír', 'Kníže, splň mi jedno poslední přání. Dovol mi, abych se ještě jednou projel na svém Šemíkovi.', H.horymir);
      await R.rekni('Kníže Křesomysl', 'Ha! To ti rád dovolím. Zavřete bránu! Hradby jsou vysoké, nikam neutečeš.', H.knize);
      S.zavriBranu(true); zvuk.kopnuti();
      R.otoc(H.horymir, V(181.5, 24, -35));
      await R.rekni('Horymír', 'Přiveď mi prosím Šemíka. Stojí tamhle u brány.', H.horymir);
      await R.klikni(H.semik, 'Přiveď Šemíka k Horymírovi.');
      await R.jed(H.semik, [V(190, 24, -42), V(182, 24, -45.5)], { rychlost: 1.8 });
      R.otoc(H.semik, V(170, 24, -45)); zvuk.frkne();
      await R.otazka('Co si Horymír přál jako poslední přání?', [
        { t: 'Ještě jednou se projet na Šemíkovi', ikona: '🐎', ok: true, proc: 'Kníže se smál – myslel si, že z nádvoří se utéct nedá.' },
        { t: 'Pořádnou hostinu', ikona: '🍗', proc: 'Na jídlo nemyslel. Myslel na svého věrného koně.' },
        { t: 'Vrátit se domů', ikona: '🏠', proc: 'Domů by ho kníže nepustil. Co mu kníže dovolil?' },
      ]);
    },
  },
  // 7 ─────────────────────────────────────────────────────────────────────────────────────────
  {
    nazev: 'Šemíku, hop!',
    async hraj(R, n) {
      const { S } = R;
      const C = V(VYSEHRAD.x + 2, 24, VYSEHRAD.z + 1);
      await zacni(R, n, 'Šemíku, hop!', () => {
        S.cas('den'); S.zavriBranu(true);
        postav(H.knize, V(178, 24.5, -62.4), V(178, 24, -40), 'trun');
        postav(H.strazci[0], V(173, 24.5, -57), V(178, 24, -45)); postav(H.strazci[1], V(183, 24.5, -57), V(178, 24, -45));
        postav(H.strazci[2], V(198, 24, -46), V(178, 24, -40)); postav(H.strazci[3], V(198, 24, -32), V(178, 24, -40));
        postav(H.haviri[0], V(168, 24, -54), V(178, 24, -40)); postav(H.haviri[1], V(166.5, 24, -52), V(178, 24, -40));
        postav(H.lide[0], V(190, 24, -26), C); postav(H.lide[1], V(176, 24, -22), C); postav(H.lide[2], V(194, 24, -30), C); postav(H.lide[3], V(165, 24, -27), C);
        postav(H.semik, V(182, 24, -45.5), V(170, 24, -45));
        postav(H.horymir, V(183, 24, -47), V(182, 24, -45.5));
        R.stuj(V(184.5, 24, -42.5), V(182, 25.5, -45.5));
      });
      await R.rekni('Horymír', 'Sedni si přede mě. Ať se stane cokoli, drž se pevně hřívy. Šemík ví, co má dělat.', H.horymir);
      await R.klikni(H.semik, 'Nasedni na Šemíka.');
      await R.prechod(() => { posadHorymira(); R.nasedni(H.semik); }, 0.3);
      const uhel = () => Math.atan2(H.semik.position.z - C.z, H.semik.position.x - C.x);
      R.titulek('', 'Šemík jde krokem kolem nádvoří. Stráže se smějí.', 6);
      await R.jed(H.semik, kruh(C, 11, uhel(), 12, 0.6), { rychlost: 3, zrychleni: false });
      R.titulek('Strážce', 'Jen ať se projede. Stejně nikam neuteče!', 4);
      // ve VR kratší a pomalejší kroužení (točení dokola dělá nejvíc zle)
      const vr = R.veVR();
      await R.jed(H.semik, kruh(C, 11, uhel(), 12, vr ? 0.5 : 1), { rychlost: vr ? 3.5 : 5.5, zrychleni: false });
      R.titulek('Horymír', 'Šemíku, rychleji!', 3);
      await R.jed(H.semik, kruh(C, 11, uhel(), 12, 0.6), { rychlost: vr ? 5 : 8, zrychleni: false });
      // na západní straně nádvoří, čelem k hradbám nad Vltavou
      await R.jed(H.semik, [V(C.x - 11, 24, C.z + 1), V(164, 24, -35)], { rychlost: 6 });
      await R.otocPlynule(H.semik, V(100, 24, -35), 0.6);
      H.semik.userData.rezim = 'tlapa'; zvuk.frkne();
      await R.rekni('Horymír', 'Šemík hrabe kopytem a čeká. Teď! Zavolej se mnou...', H.horymir);
      await R.hop();
      zvuk.rehtani(1.15); R.vibruj();
      await R.jed(H.semik, [V(158, 24, -35), V(152, 24, -35)], { rychlost: 10, zrychleni: false });
      // skok přes hradby dolů do Vltavy
      hlasitost('vitr', 0.8, 0.4);
      H.semik.userData.rezim = 'skok';
      R.titulek('', 'Šemík skočil přes hradby! Letíte dolů k Vltavě!', 4);
      await R.drah(2.8, (k) => {
        const x = 152 - 28 * k, y = 24 - 24.9 * k + 68 * k * (1 - k);
        H.semik.position.set(x, y, -35);
        R.pohled(k < 0.25 ? 0.05 - k * 0.4 : -0.05 - Math.sin(Math.min(1, (k - 0.25) / 0.6) * Math.PI / 2) * 0.55);
        if (k > 0.72) H.semik.userData.rezim = 'dopad';
      });
      hlasitost('vitr', 0, 0.3);
      zvuk.splouch(); R.vibruj();
      cakanec(R, V(124, 0, -35)).catch(() => {});
      H.semik.userData.rezim = 'plave';
      await R.drah(0.8, (k) => { H.semik.position.y = -0.9 - Math.sin(k * Math.PI) * 0.8; R.pohled(-0.6 + k * 0.5); });
      hlasitost('voda', 0.6, 0.5);
      R.titulek('', 'Šemík plave přes řeku na druhý břeh. Za vámi na hradbách křičí stráže.', 5);
      await R.jed(H.semik, [V(118, -0.9, -35), V(111, -0.9, -35), V(107, -0.5, -35)], { rychlost: 2.4, rezim: 'plave', zrychleni: false });
      hlasitost('voda', 0, 1.5);
      R.titulek('Strážce', 'Utekl! Skočil do Vltavy!', 3);
      await R.jed(H.semik, [V(103, 0, -35), V(96, 0, -36), V(80, 0, -36), V(60, 0, -27), V(44, 0, -17)], { rychlost: 9 });
      await R.prechod(() => {
        S.cas('vecer'); S.spalStodolu(true);
        postav(H.semik, V(30, 0, 12), V(14, 0, 28)); posadHorymira(); R.nasedni(H.semik);
        hlasitost('ptaci', 0.2, 2);
      }, 0.7);
      R.titulek('', 'Šemík běžel a běžel, až doběhl domů do Neumětel.', 5);
      await R.jed(H.semik, [V(14, 0, 28), V(1, 0, 31), V(0, 0, 18), V(0, 0, 9)], { rychlost: 6 });
      await R.otazka('Kam Šemík s Horymírem skočil?', [
        { t: 'Z hradeb Vyšehradu dolů do Vltavy', ikona: '🌊', ok: true, proc: 'Byl to obrovský skok z vysoké skály. Pak Šemík přeplaval řeku a běžel domů.' },
        { t: 'Přes plot k sousedům', ikona: '🪵', proc: 'Byl to mnohem větší skok – přes hradby z vysoké skály!' },
        { t: 'Do studny na nádvoří', ikona: '🪣', proc: 'Kdepak. Skočil přes hradby a pak plaval přes řeku.' },
      ]);
    },
  },
  // 8 ─────────────────────────────────────────────────────────────────────────────────────────
  {
    nazev: 'Věrný Šemík',
    async hraj(R, n) {
      const { S } = R;
      await zacni(R, n, 'Věrný Šemík', () => {
        S.cas('vecer'); S.spalStodolu(true);
        postav(H.semik, V(0, 0, 8), V(0, 0, 0), 'stoj');
        postav(H.horymir, V(-1.8, 0, 7.6), V(0, 0, 8));
        R.stuj(V(2.4, 0, 6), V(0, 1.2, 8.2));
      });
      await R.rekni('', 'Doma Šemík zavrávoral. Ten obrovský skok ho stál všechny síly.');
      H.semik.userData.rezim = 'lezi';
      await R.cekej(1.5);
      H.horymir.userData.rezim = 'klec';
      await R.rekni('Šemík', 'Můj milý pane, při tom skoku jsem se těžce zranil. Brzy umřu.', H.semik);
      await R.rekni('Šemík', 'Až umřu, nenechávej mě ležet v poli. Pochovej mě tady před vraty dvorce, ať jsem ti nablízku.', H.semik);
      await R.rekni('Horymír', 'Můj věrný Šemíku... Zachránil jsi mi život. Splním ti to.', H.horymir);
      await R.klikni(H.semik, 'Pohlaď Šemíka na rozloučenou.');
      zvuk.frkne();
      await R.cekej(1);
      zvuk.zivot();
      H.semik.userData.rezim = 'umira';
      await R.cekej(3);
      await R.prechod(async () => {
        S.cas('den'); H.semik.visible = false;
        S.obj.hrob.visible = true; S.obj.kvitiKosik.visible = true;
        postav(H.horymir, V(3.2, 0, 27.4), V(6, 0, 23), 'zalost');
        R.stuj(V(7.5, 0, 31), V(6, 1, 22.6));
        hlasitost('ptaci', 0.4, 2);
      }, 1.2);
      await R.rekni('', 'Horymír splnil Šemíkovo přání. Pochoval ho před vraty dvorce a na hrob postavil kámen s koňskou hlavou.');
      await R.klikni(S.obj.kvitiKosik, 'Vezmi kvítí z košíku a polož ho Šemíkovi na hrob.');
      S.obj.kvitiKosik.visible = false; S.obj.kytice.visible = true; zvuk.dobre();
      await R.cekej(0.8);
      postav(H.posel, V(22, 0, 50), V(6, 0, 31));
      await R.jed(H.posel, [V(10, 0, 38), V(8.6, 0, 33.4)], { rychlost: 3.4, rezim: 'beh' });
      R.otoc(H.posel, V(3.2, 0, 27.4)); R.otoc(H.horymir, V(8.6, 0, 33.4)); H.horymir.userData.rezim = 'stoj';
      await R.rekni('Posel', 'Horymíre! Kníže Křesomysl vzkazuje: viděl ten zázračný skok a odpouští ti!', H.posel);
      await R.rekni('Horymír', 'Děkuji knížeti. Ale mého věrného Šemíka mi už nikdo nevrátí.', H.horymir);
      await R.otazka('Kde Horymír Šemíka pochoval?', [
        { t: 'Před vraty svého dvorce v Neumětelích', ikona: '🪦', ok: true, proc: 'Tak si to Šemík přál – aby byl svému pánovi nablízku.' },
        { t: 'Na Vyšehradě vedle trůnu', ikona: '👑', proc: 'Šemík doběhl až domů. Co si přál?' },
        { t: 'Na dně řeky Vltavy', ikona: '🌊', proc: 'Vltavou jen proplaval. Kde chtěl Šemík zůstat?' },
      ]);
      await R.otazka('Proč kníže Horymírovi nakonec odpustil?', [
        { t: 'Ohromil ho Šemíkův zázračný skok', ikona: '✨', ok: true, proc: 'Takový skok ještě nikdo neviděl. Kníže pochopil, že Horymír a Šemík jsou výjimeční.' },
        { t: 'Horymír mu poslal truhlu zlata', ikona: '💰', proc: 'Horymír zlato nesbíral. Co kníže viděl na Vyšehradě?' },
        { t: 'Havíři ho o to poprosili', ikona: '⛏️', proc: 'Havíři se na Horymíra pořád zlobili. Kníže změnil názor kvůli něčemu jinému.' },
      ]);
    },
  },
  // 9 ─────────────────────────────────────────────────────────────────────────────────────────
  {
    nazev: 'Celý příběh',
    async hraj(R, n) {
      const { S } = R;
      await zacni(R, n, 'Celý příběh', () => {
        S.cas('den'); S.obj.hrob.visible = true; S.obj.kytice.visible = true;
        R.stuj(V(7.5, 0, 31), V(6, 1.2, 24));
        hlasitost('ptaci', 0.4, 2);
      });
      await R.rekni('', 'Teď si celou pověst zopakuj. Seřaď obrázky tak, jak šly v příběhu po sobě.');
      await R.serad([
        { t: 'Havíři rozkopávají pole', ikona: '⛏️' },
        { t: 'Horymír prosí knížete', ikona: '👑' },
        { t: 'Havíři zapálí Neumětely', ikona: '🔥' },
        { t: 'Šemík skočí z Vyšehradu', ikona: '🌊' },
        { t: 'Šemíkův hrob před vraty', ikona: '🪦' },
      ]);
      await R.rekni('', 'Šemíkův hrob najdeš v Neumětelích dodnes – je na něm kámen s koňskou hlavou. A na Vyšehradě ti ukážou místo, odkud prý Šemík skočil.');
      await R.rekni('', 'Pověst o Šemíkovi nám připomíná, že věrnost a přátelství jsou cennější než zlato a stříbro.');
      if (!zlataPodkova) {
        zlataPodkova = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.08, 8, 24, Math.PI * 1.45), new THREE.MeshStandardMaterial({ color: 0xffc93c, metalness: 0.9, roughness: 0.25, emissive: 0x664400 }));
        zlataPodkova.rotation.z = Math.PI / 2 + Math.PI * 0.275; scene.add(zlataPodkova);
      }
      zlataPodkova.visible = true;
      zvuk.fanfara();
      const st = R.stat;
      await R.tween(1.4, (k) => { zlataPodkova.position.set(6.9, 1.0 + k * 1.3, 27.6); zlataPodkova.rotation.y = k * Math.PI * 4; zlataPodkova.scale.setScalar(0.3 + k * 0.7); });
      if (!zlataPodkova.userData.toci) { zlataPodkova.userData.toci = true; R.S.animace.push((dt) => { if (zlataPodkova.visible) zlataPodkova.rotation.y += dt; }); }
      const konec = 'Máš za sebou celou pověst o Šemíkovi!', vysledek = `Na ${st.spravne} z ${st.celkem} otázek byla tvoje odpověď správná hned napoprvé.`;
      await R.rekni('🏅 Zlatá podkova', st.celkem > 1 ? `${konec} ${vysledek}` : konec, null, { styl: 'dobre', hlas: st.celkem > 1 ? [konec, vysledek] : null });
      await R.rekni('', 'Tady pověst končí. Šemík a Horymír ti děkují za společnou cestu.');
    },
  },
];
