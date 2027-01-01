// 3D-figurer (#5654): omgång 5 av utökningen, istidsdjur och utbrott som saknar bild. Regler som i js/figurer-utokning-4.js: +y upp, +z fram,
// marken i y = 0, bredden ungefär 1, ingen sockel, dämpade färger, illustrationer och inga rekonstruktioner. Figuren är en typ (en art, ett utbrott)
// med de drag som den öppnade källan belägger: inga människor, offer eller byar, och det som är valt sägs i händelsens figureNote.
// Källa och val per figur: docs/beslut/2027-01-01-figurer-omgang-5.md. Djuren har nosen åt +x.
import { THREE } from './globe.js';
import { kedja, brus } from './jordens-skulptur.js'; // brus i tre led (x, y, z)
import { hex, skulpt } from './figurer-skulpt.js';
import { djur, ben, pals, par, prick, profil } from './figurer-djur.js';
import { istidsdjur } from './figurer-istidsdjur.js';
import { Bygge, BERG } from './figurer-murverk.js';
import { sten } from './figurer-byggdelar.js';
import { blanda, brus3, kl, mark, mix, mjuk, moln, vulkan } from './figurer-terrang.js';

const PI = Math.PI, TV = PI * 2, UPP = new THREE.Vector3(0, 1, 0);
const SKOG = 0x626a50, TORR = 0x857a5c, BERGF = 0x6f6152, ASKA = 0x4b443e, GRAASKA = 0x9b958b, GLOD = 0xb05a30, LAVA = 0x3a322e, VATTEN = 0x4d7488, GRAS = 0x727850;
const MORKT = { ljus: 0x8b837a, mork: 0x3b3632 }, GRATT = { ljus: 0xb5aea4, mork: 0x5d5750 }, LJUST = { ljus: 0xbdb7ab, mork: 0x6b655d };

/** Avståndet från (x, z) till en väg [x, z]... och hur långt längs vägen den närmaste punkten ligger (0–1). */
function vag(x, z, punkter) {
  let min = Infinity, langs = 0;
  for (let i = 0; i < punkter.length - 1; i++) {
    const [ax, az] = punkter[i], [bx, bz] = punkter[i + 1], dx = bx - ax, dz = bz - az, t = kl(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)), d = Math.hypot(x - ax - dx * t, z - az - dz * t);
    if (d < min) { min = d; langs = (i + t) / (punkter.length - 1); }
  }
  return [min, langs];
}
/** Bergets färger: skog nederst, sedan berg och aska mot toppen. */
const bergton = (c, x, z, y, { skog = 0.1, topp = 0.4, lag = SKOG, hog = ASKA } = {}) => { const b = brus3(x * 9 + 3, z * 9, 1) - 0.5; return blanda(c, lag, [TORR, mjuk(skog * 0.4, skog, y + b * 0.14)], [BERGF, mjuk(skog, skog + 0.12, y + b * 0.16)], [hog, mjuk(topp * 0.5, topp, y + b * 0.18)], [0x2f2a26, 0.5 * kl(0.5 - brus3(x * 22, z * 22, 5))]); };
const pelare = (r, y0, topp, bredd, tjock = 0.27) => [[r, y0], [r * 1.7, mix(y0, topp, 0.3)], [r * 2.4, mix(y0, topp, 0.6)], [r * 3.6, topp - tjock * 0.78], [bredd * 0.8, topp - tjock * 0.42], [bredd, topp - tjock * 0.05], [bredd * 0.72, topp + tjock * 0.38], [bredd * 0.3, topp + tjock * 0.58], [0.001, topp + tjock * 0.62]];
/** Lager mark som tonar ut, ritad en gång. */
const terrang = (fig, val) => mark(fig, { rader: 52, varv: 128, ...val })();
/** Vatten där nivån ligger över botten, med ljus kant mot land. */
const sjo = (fig, niva, botten, { r = 0.62, kant = 0.9, rader = 44, varv = 112 } = {}) => mark(fig, { r, kant, rader, varv, hojd: () => niva, ton: (c, x, z) => { const d = niva - botten(x, z); blanda(c, VATTEN, [0x8fb0ba, 1 - mjuk(0, 0.018, d)]); return 0.94 * mjuk(0, 0.004, d); } })();
const askmoln = (fig, val, fot) => moln(fig, val)(1, 0, fot);

/** Ett hårstrå-knippe på sidan d, från höjden y till spetsen h. */
const tofs = (d, x, y, z, h, r = 0.04) => kedja([[d * x, y, z, r], [d * (x + 0.01), (y + h) / 2, z - 0.01, r * 0.72], [d * (x - 0.005), h, z - 0.025, 0.007]], { k: 0.022 });

/**
 * En ullhårsmammut som inte är vuxen: rund rygg utan puckel och sluttning (dragen fanns inte hos unga djur), små öron och kort svans.
 * betar: små betar (en kalv på en månad har inga, mjölkbetarna kommer vid ett halvår). farg: pälsens färg.
 */
function ung(fig, { betar, farg }) {
  return skulpt(profil(fig), {
    former: [
      kedja([[0, 0.46, -0.3, 0.15, 0.95], [0, 0.545, -0.09, 0.195, 0.9], [0, 0.52, 0.13, 0.17, 0.9]], { k: 0.07 }),
      kedja([[0, 0.57, 0.2, 0.12, 0.95], [0, 0.66, 0.32, 0.135, 1], [0, 0.6, 0.41, 0.1, 0.95]], { k: 0.05 }),
      kedja([[0, 0.58, 0.46, 0.058], [0, 0.42, 0.52, 0.038], [0, 0.26, 0.53, 0.028], [0, 0.18, 0.565, 0.022], [0, 0.18, 0.61, 0.017]], { k: 0.028 }),
      ...par(d => [
        ...ben(d * 0.1, [[0.43, 0.12, 0.1], [0.24, 0.13, 0.066], [0.06, 0.13, 0.064]], 'kropp', 'kropp', 0.064),
        ...ben(d * 0.1, [[0.4, -0.27, 0.112], [0.23, -0.27, 0.066], [0.06, -0.28, 0.062]], 'kropp', 'kropp', 0.062),
        kedja([[d * 0.11, 0.71, 0.3, 0.035, 0.5], [d * 0.142, 0.63, 0.28, 0.046, 0.4], [d * 0.138, 0.57, 0.29, 0.022, 0.4]], { k: 0.012, del: 'ora' }),
        prick(d * 0.108, 0.65, 0.43, 0.012),
        ...(betar ? [kedja([[d * 0.056, 0.52, 0.45, 0.02], [d * 0.082, 0.43, 0.53, 0.015], [d * 0.08, 0.43, 0.61, 0.004]], { k: 0.007, del: 'bete' })] : []),
        ...Array.from({ length: 7 }, (_, i) => tofs(d, 0.125 + 0.012 * Math.sin(i * 1.9), 0.44, -0.33 + i * 0.078, 0.3 + 0.04 * Math.sin(i * 2.3), 0.038)),
      ]),
      kedja([[0, 0.76, 0.3, 0.05], [0, 0.8, 0.34, 0.022]], { k: 0.035 }), // en tofs på hjässan
      kedja([[0, 0.5, -0.44, 0.03], [0, 0.34, -0.49, 0.018], [0, 0.26, -0.49, 0.008]], { k: 0.02 }),
    ],
    farger: { kropp: q => hex(farg).map(v => v * (0.74 + 0.48 * brus(q.x * 36, q.y * 10, q.z * 36))), ora: 0x5a4030, bete: 0xd8ccb0, mork: 0x2c2520 },
  });
}

/**
 * En egen grupp för ett djur, så att det kan flyttas och skalas bredvid sin mark. steg är nätets maskvidd: den ärvs av undergrupperna (profil),
 * så att också de djurformer som lånas ur js/figurer-djur.js blir lätta nog för en mobil.
 */
function grupp(fig, x, y, z, skala, steg) {
  const g = new THREE.Group();
  g.position.set(x, y, z); g.scale.setScalar(skala); g.userData.steg = steg;
  g.add = barn => { barn.userData.steg ??= steg; return THREE.Group.prototype.add.call(g, barn); };
  fig.add(g);
  return g;
}

export const utokning5 = {
  // Mammutarna på Saint Paul: en vuxen ullhårsmammut vid en sötvattenssjö som krympt, med bred torr strand och gamla strandlinjer. Enligt studien
  // dog beståndet ut när ön krympte och sötvattnet tröt; sjöns form och strandlinjernas antal är valda
  *'mammoth-at-lake'(fig) {
    const djupet = (x, z) => Math.hypot((x - 0.27) / 0.3, (z - 0.05) / 0.25) + 0.16 * (brus3(x * 7, z * 7, 3) - 0.5);
    const botten = (x, z) => { const d = djupet(x, z); return 0.05 - 0.045 * (1 - mjuk(0.35, 1.05, d)) + 0.008 * brus3(x * 14, z * 14, 2) * mjuk(1, 1.3, d); };
    terrang(fig, { r: 0.68, kant: 0.76, rader: 40, varv: 100, hojd: botten, ton: (c, x, z) => {
      const d = djupet(x, z), linje = Math.max(0, 1 - Math.abs(d - 0.76) / 0.035, 1 - Math.abs(d - 0.95) / 0.035, 1 - Math.abs(d - 1.13) / 0.03);
      blanda(c, GRAS, [TORR, 1.6 * (brus3(x * 6, z * 6, 4) - 0.3)], [0xa89a7c, mjuk(1.22, 1.05, d)], [0x8c7a5e, mjuk(0.85, 0.65, d)], [0x6a5a44, 0.75 * linje], [0x4e4334, 0.6 * mjuk(0.16, 0.04, Math.hypot(x + 0.22, (z - 0.02) * 1.6))]);
    } });
    sjo(fig, 0.02, botten, { rader: 30, varv: 72 });
    yield* djur['woolly-mammoth'](grupp(fig, -0.24, 0.038, 0.03, 0.66, 0.0175));
  },

  // Yuka: en ung hona, 6–8 år, med korta betar. Ungdjur hade rund rygg utan puckel. Pälsens färg är vald
  *'young-mammoth'(fig) { yield* ung(grupp(fig, 0, 0.043, 0, 1, 0.0115), { betar: true, farg: 0x80593a }); },

  // Ljuba: en kalv, 30–35 dagar gammal, i lera vid en flodbädd, utan betar. Hon tros ha fastnat i djup lera när flocken gick över floden
  *'mammoth-calf-in-mud'(fig) {
    const fara = (x, z) => Math.abs(z - 0.27 - 0.07 * Math.sin(x * 5)) + 0.04 * (brus3(x * 9, z * 9, 5) - 0.5);
    const botten = (x, z) => 0.075 - 0.06 * (1 - mjuk(0.04, 0.15, fara(x, z))) + 0.014 * (brus3(x * 11, z * 11, 1) - 0.5);
    terrang(fig, { r: 0.64, kant: 0.72, rader: 40, varv: 100, hojd: botten, ton: (c, x, z) => {
      const d = fara(x, z), vid = Math.hypot(x * 0.8, z + 0.02);
      blanda(c, 0x77705a, [0x6b5540, 1 - mjuk(0.32, 0.55, vid)], [0x574330, 1 - mjuk(0.18, 0.34, vid)], [0x4a392a, mjuk(0.18, 0.06, d)], [0x8a7556, 0.5 * kl(brus3(x * 18, z * 18, 7) - 0.45)]);
    } });
    sjo(fig, 0.04, botten, { rader: 30, varv: 72 });
    yield* ung(grupp(fig, 0, 0.032, -0.03, 0.78, 0.015), { betar: false, farg: 0x745038 });
  },

  // Ullhårig noshörning: två horn (ett långt på nosen, ett kortare mellan ögonen), puckel över bogen, lång lågt burna skalle, korta ben, små öron,
  // kort svans med tofs och lång brun päls, längst på manken och halsen
  'woolly-rhino': fig => skulpt(profil(grupp(fig, 0, 0.043, 0, 1, 0.012)), {
    former: [
      kedja([[0, 0.45, -0.38, 0.185, 0.95], [0, 0.47, -0.15, 0.22, 0.92], [0, 0.5, 0.08, 0.235, 0.88], [0, 0.52, 0.2, 0.2, 0.88]], { k: 0.06 }),
      kedja([[0, 0.65, 0.04, 0.1, 0.95], [0, 0.72, 0.17, 0.125, 0.9], [0, 0.64, 0.31, 0.085, 0.95]], { k: 0.08 }), // puckeln
      kedja([[0, 0.53, 0.28, 0.165, 0.85], [0, 0.46, 0.43, 0.118, 0.9]], { k: 0.06 }),
      kedja([[0, 0.46, 0.47, 0.108, 0.92], [0, 0.36, 0.6, 0.08, 0.9], [0, 0.265, 0.69, 0.064, 0.98]], { k: 0.04, del: 'nos' }),
      kedja([[-0.018, 0.235, 0.715, 0.048], [0.018, 0.235, 0.715, 0.048]], { k: 0.03, del: 'nos' }), // bred överläpp
      kedja([[0, 0.31, 0.72, 0.05, 0.8], [0, 0.37, 0.84, 0.037, 0.7], [0, 0.49, 0.93, 0.024, 0.65], [0, 0.63, 0.96, 0.005, 0.7]], { k: 0.012, del: 'horn' }),
      kedja([[0, 0.43, 0.6, 0.036, 0.85], [0, 0.515, 0.645, 0.021, 0.8], [0, 0.575, 0.66, 0.004]], { k: 0.01, del: 'horn' }),
      ...par(d => [
        kedja([[d * 0.072, 0.54, 0.41, 0.03, 0.85], [d * 0.092, 0.615, 0.385, 0.02, 0.8], [d * 0.096, 0.645, 0.378, 0.006]], { k: 0.012 }),
        prick(d * 0.092, 0.425, 0.545, 0.012),
        ...ben(d * 0.13, [[0.4, 0.14, 0.11], [0.22, 0.15, 0.072], [0.06, 0.15, 0.064]], 'kropp', 'hov', 0.064),
        ...ben(d * 0.125, [[0.38, -0.34, 0.118], [0.23, -0.37, 0.072], [0.06, -0.35, 0.062]], 'kropp', 'hov', 0.062),
        ...Array.from({ length: 9 }, (_, i) => tofs(d, 0.165 + 0.012 * Math.sin(i * 1.7), 0.44, -0.4 + i * 0.075, 0.24 + 0.04 * Math.sin(i * 2.1), 0.045)),
        ...Array.from({ length: 4 }, (_, i) => tofs(d, 0.075 + i * 0.012, 0.66 - i * 0.03, 0.34 - i * 0.07, 0.42 - i * 0.015, 0.042)), // längre hår på manken och halsen
      ]),
      kedja([[0, 0.5, -0.55, 0.035], [0, 0.39, -0.6, 0.017], [0, 0.32, -0.605, 0.034], [0, 0.25, -0.6, 0.008]], { k: 0.02 }),
    ],
    farger: { kropp: pals(0x674731, 0.44, 34), nos: pals(0x705441, 0.22, 30), horn: q => hex(0x9a8a6c).map(v => v * (0.8 + 0.38 * brus(q.x * 20, q.y * 40, q.z * 20))), hov: 0x3a322b, mork: 0x2c2520 },
  }),

  // Jättehjorten och den stående grottbjörnen är samma former som i animationerna om arternas utbredning (#4965)
  'giant-deer': fig => istidsdjur['giant-deer'](grupp(fig, 0, 0.006, 0, 1, 0.012)),
  'cave-bear': fig => istidsdjur['cave-bear'](grupp(fig, 0, 0.013, 0, 1, 0.012)),

  // Prokosjevgrottan: en grottbjörn som sover hoprullad i en grotta, eftersom forskarna tolkar fyndet som björnar som dog under vinterdvalan.
  // Grottans och bergets form är valda
  *'hibernating-bear'(fig) {
    const b = new Bygge(), GRA = [0x8a8274, 0x7b7366, 0x958c7c, 0x6e675c], IN = [0x453d35, 0x3a332d, 0x4e453b];
    const blk = (w, h, d, x, y, z, f, fro, extra) => sten(b, w, h, d, x, y, z, f, { fro, kant: 0.72, ojamn: 0.3, nu: 22, nv: 12, yta: BERG, ...extra });
    // Bakväggen i grottans mörker, och golvet
    for (let k = 0; k < 5; k++) blk(0.34, 0.54 - 0.05 * Math.abs(k - 2), 0.16, -0.36 + k * 0.18, 0.0, -0.28 + 0.02 * Math.abs(k - 2), IN[k % 3], 11 + k);
    blk(0.92, 0.06, 0.56, 0, -0.004, 0.02, 0x5b5044, 5, { ojamn: 0.1 });
    // Väggarna och valvet runt öppningen
    for (const s of [-1, 1]) {
      blk(0.27, 0.42, 0.46, s * 0.49, 0.0, -0.06, GRA[s < 0 ? 0 : 1], 2 + s);
      blk(0.25, 0.3, 0.38, s * 0.43, 0.3, -0.09, GRA[s < 0 ? 2 : 3], 7 + s);
      blk(0.2, 0.17, 0.2, s * 0.62, 0.002, 0.14, GRA[s < 0 ? 3 : 2], 21 + s);
    }
    blk(0.44, 0.24, 0.4, -0.2, 0.47, -0.1, GRA[1], 4); blk(0.48, 0.26, 0.4, 0.17, 0.48, -0.11, GRA[0], 9); blk(0.36, 0.2, 0.34, 0.0, 0.62, -0.16, GRA[2], 14);
    b.klar(fig, 0.3);
    const bjorn = grupp(fig, 0, 0.05, 0.04, 1, 0.0095);
    yield* skulpt(bjorn, {
      former: [
        kedja([[-0.17, 0.125, -0.03, 0.125], [0.0, 0.16, -0.07, 0.165], [0.15, 0.14, -0.02, 0.13]], { k: 0.06 }),
        kedja([[0.17, 0.145, 0.04, 0.095], [0.15, 0.11, 0.12, 0.085]], { k: 0.04 }),
        kedja([[0.14, 0.095, 0.15, 0.062], [0.05, 0.065, 0.19, 0.042], [0.005, 0.058, 0.2, 0.034]], { k: 0.025, del: 'nos' }),
        prick(-0.022, 0.066, 0.205, 0.017),
        ...[[0.215, 0.215, 0.08], [0.115, 0.205, 0.135]].map(([x, y, z]) => kedja([[x, y - 0.035, z - 0.01, 0.034], [x + 0.006, y, z - 0.012, 0.024]], { k: 0.012 })),
        kedja([[0.075, 0.118, 0.194, 0.007], [0.115, 0.125, 0.205, 0.007]], { k: 0.002, del: 'mork' }), // ett slutet öga
        kedja([[0.2, 0.08, 0.06, 0.06], [0.12, 0.042, 0.15, 0.044], [-0.02, 0.035, 0.17, 0.038]], { k: 0.025 }), // framtassen under nosen
        kedja([[-0.18, 0.12, 0.03, 0.11], [-0.2, 0.06, 0.14, 0.06], [-0.07, 0.035, 0.18, 0.04]], { k: 0.03 }), // bakbenet indraget
        prick(-0.29, 0.13, -0.03, 0.035, 'kropp'),
      ],
      farger: { kropp: pals(0x6a503a, 0.44, 40), nos: pals(0x8a6e52, 0.25, 34), mork: 0x2c2520 },
    });
  },

  // Mount St. Helens 1980: norra sidan rasar, och utbrottet går åt sidan genom öppningen medan en askpelare stiger. Träden ligger fällda från kratern.
  // Öppningen är vänd snett mot betraktaren så att den syns
  'flank-collapse-eruption'(fig) {
    const V = 0.95, ds = Math.sin(V), dc = Math.cos(V), sektor = (x, z) => Math.abs(Math.atan2(Math.sin(Math.atan2(x, z) - V), Math.cos(Math.atan2(x, z) - V)));
    const hojd = (x, z) => {
      const d = Math.hypot(x, z), kon = vulkan(x, z, { r: 0.56, h: 0.58, krater: 0.02, djup: 0.01, brant: 1.5, fro: 71, ravin: 0.16 }), sv = sektor(x, z);
      let y = Math.min(kon, mix(0.17, 0.36, mjuk(0.04, 0.13, d)) + 0.02 * brus3(x * 20, z * 20, 2));
      const oppning = (1 - mjuk(0.42, 0.72, sv)) * mjuk(0.015, 0.06, d);
      y = mix(y, Math.min(y, 0.16 * (1 - mjuk(0.1, 0.44, d)) + 0.035), oppning);
      // Rasmassorna: en knölig solfjäder ut från öppningen
      const ras = (1 - mjuk(0.3, 0.75, sv)) * mjuk(0.14, 0.24, d) * (1 - mjuk(0.5, 0.66, d));
      return y + ras * 0.06 * kl(brus3(x * 17, z * 17, 9) * 1.7 - 0.45);
    };
    terrang(fig, { r: 0.68, kant: 0.76, hojd, ton: (c, x, z, y) => {
      const d = Math.hypot(x, z), sv = sektor(x, z), blast = (1 - mjuk(0.9, 1.5, sv)) * mjuk(0.1, 0.2, d);
      bergton(c, x, z, y, { skog: 0.17, topp: 0.5, lag: 0x58654a });
      blanda(c, c.getHex(), [0x8d877c, 0.92 * blast], [0x6d655b, blast * kl(brus3(x * 22, z * 22, 4) * 2 - 0.9)], [0x4a4038, (1 - mjuk(0.5, 0.75, sv)) * (1 - mjuk(0.13, 0.2, d))]);
      if (d < 0.07 && y < 0.24) c.lerp(new THREE.Color(GLOD), 0.6);
    } });
    // Fällda träd, sida vid sida i samma riktning ut från kratern
    const stam = new THREE.CylinderGeometry(0.0035, 0.006, 0.075, 5), n = 130, trad = new THREE.InstancedMesh(stam, new THREE.MeshLambertMaterial({ color: 0xb8ad9a }), n), m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3();
    for (let i = 0; i < n; i++) {
      const v = V + (brus3(i * 7.31, 2.5) - 0.5) * 2.6, d = 0.27 + 0.33 * brus3(i * 3.17, 9.5), x = Math.sin(v) * d, z = Math.cos(v) * d, x2 = x * 1.1, z2 = z * 1.1;
      q.setFromUnitVectors(UPP, new THREE.Vector3(x2 - x, hojd(x2, z2) - hojd(x, z), z2 - z).normalize());
      m.compose(p.set(x, Math.max(0.03, hojd(x, z)) + 0.007, z), q, s.setScalar(0.7 + 0.6 * brus3(i * 1.9, 4)));
      trad.setMatrixAt(i, m);
    }
    fig.add(trad);
    askmoln(fig, { profil: pelare(0.032, 0.2, 1.0, 0.26, 0.26), ...GRATT }, 0.2);
    // Det sidoriktade utbrottet: ett lågt, platt moln längs marken ut från öppningen
    const yttre = new THREE.Group(), ligg = new THREE.Group();
    yttre.position.set(ds * 0.2, 0.128, dc * 0.2); yttre.rotation.y = V; ligg.rotation.x = PI / 2 + 0.09; ligg.scale.z = 0.4;
    yttre.add(ligg); fig.add(yttre);
    askmoln(ligg, { profil: [[0.03, 0], [0.065, 0.1], [0.12, 0.2], [0.17, 0.3], [0.165, 0.4], [0.1, 0.47], [0.001, 0.5]], ...MORKT, vind: 0, rader: 48, varv: 72 }, 0);
  },

  // Monte Nuovo 1538: en ny, låg och bred tuffkon med stor krater, som växte upp vid Lucrinosjön. Byn Tripergole som begravdes visas inte
  'tuff-cone-birth'(fig) {
    const kon = (x, z) => vulkan(x - 0.08, z + 0.05, { r: 0.52, h: 0.4, krater: 0.15, djup: 0.17, brant: 1.25, fro: 15, ravin: 0.1 });
    const strand = (x, z) => Math.hypot((x + 0.36) / 0.27, (z - 0.25) / 0.2) + 0.2 * (brus3(x * 7, z * 7, 4) - 0.5);
    const hojd = (x, z) => Math.max(kon(x, z), 0.028 - 0.026 * (1 - mjuk(0.7, 1.15, strand(x, z))));
    terrang(fig, { r: 0.66, kant: 0.76, hojd, ton: (c, x, z, y) => {
      const d = Math.hypot(x - 0.08, z + 0.05), b = brus3(x * 15, z * 15, 3);
      blanda(c, 0x6f7449, [TORR, 1.5 * (brus3(x * 6, z * 6, 2) - 0.3)], [0x8a7c66, 1 - mjuk(0.34, 0.5, d + 0.1 * (b - 0.5))], [0x9b8e78, mjuk(0.06, 0.16, y)], [0x6d6253, mjuk(0.55, 0.7, b) * mjuk(0.04, 0.1, y)], [0x453d35, 1 - mjuk(0.1, 0.16, d)]);
      if (d < 0.05) c.lerp(new THREE.Color(GLOD), 0.75);
    } });
    sjo(fig, 0.018, hojd, { r: 0.66, kant: 0.78 });
    askmoln(fig, { x: 0.08, z: -0.05, profil: pelare(0.045, 0.1, 0.76, 0.24, 0.22), ...GRATT }, 0.1);
  },

  // Jorullo 1759–1774: en ny askkägla med fyra mindre käglor på sidorna, i en rad från nordöst till sydväst, i en rik jordbruksbygd
  'cinder-cones'(fig) {
    const sma = [[-0.43, 0.33], [-0.27, 0.21], [0.27, -0.21], [0.43, -0.33]];
    const kon = (x, z) => Math.max(vulkan(x, z, { r: 0.4, h: 0.42, krater: 0.065, djup: 0.07, brant: 1.15, fro: 33, ravin: 0.08 }), ...sma.map(([a, b], i) => vulkan(x, z, { x: a, z: b, r: 0.1, h: 0.13 - 0.012 * (i % 2), krater: 0.024, djup: 0.03, brant: 1.15, fro: 5 + i, ravin: 0.05 })));
    const lava = (x, z) => Math.min(vag(x, z, [[0.02, 0.07], [0.09, 0.22], [0.05, 0.34], [0.16, 0.48]])[0], vag(x, z, [[0.06, 0.04], [0.25, 0.13], [0.42, 0.13], [0.52, 0.24]])[0]) + 0.05 * (brus3(x * 13, z * 13, 2) - 0.5);
    const hojd = (x, z) => kon(x, z) + 0.014 * mjuk(0.075, 0.03, lava(x, z)) * (0.6 + brus3(x * 30, z * 30, 1)) + 0.004;
    terrang(fig, { r: 0.68, kant: 0.76, hojd, ton: (c, x, z, y) => {
      const ruta = brus3(Math.floor(x * 11 + z * 3) * 7.7, Math.floor(z * 11 - x * 3) * 3.3), fog = Math.min(Math.abs(((x * 11 + z * 3) % 1 + 1) % 1 - 0.5), Math.abs(((z * 11 - x * 3) % 1 + 1) % 1 - 0.5));
      blanda(c, ruta > 0.62 ? 0x9c9254 : ruta > 0.38 ? 0x6f7c44 : 0x8a7048, [0x585c3c, 0.6 * mjuk(0.4, 0.5, fog)]);
      blanda(c, c.getHex(), [0x8b857b, 1 - mjuk(0.3, 0.52, Math.hypot(x, z) + 0.12 * (brus3(x * 8, z * 8, 6) - 0.5))], [0x4a423c, mjuk(0.012, 0.05, y)], [0x6a4a3a, 0.7 * mjuk(0.28, 0.4, y)], [LAVA, mjuk(0.07, 0.045, lava(x, z))], [GLOD, 0.85 * mjuk(0.014, 0.004, lava(x, z))]);
      if (Math.hypot(x, z) < 0.035) c.lerp(new THREE.Color(GLOD), 0.8);
    } });
    askmoln(fig, { profil: pelare(0.036, 0.34, 0.9, 0.22, 0.2), ...MORKT }, 0.34);
  },

  // Fuji 864: lava från en öppning i nordvästra sidan rinner ned i en sjö och delar den, så att tre sjöar blir till. Berget visas bara som natur;
  // det vänds så att nordvästra sidan ligger mot betraktaren
  'lava-into-lake'(fig) {
    const berg = (x, z) => vulkan(x, z, { z: -0.2, r: 0.62, h: 0.62, krater: 0.045, djup: 0.035, brant: 1.75, fro: 86, ravin: 0.1 });
    const sjon = (x, z) => Math.hypot(x / 0.56, (z - 0.38 + 0.28 * x * x) / 0.21) + 0.2 * (brus3(x * 6, z * 6, 8) - 0.5);
    const strommar = [[[-0.03, -0.01], [-0.08, 0.12], [-0.16, 0.23], [-0.17, 0.4], [-0.2, 0.58]], [[-0.03, -0.01], [0.04, 0.13], [0.15, 0.24], [0.18, 0.4], [0.2, 0.58]]];
    const lava = (x, z) => Math.min(...strommar.map(s => { const [d, t] = vag(x, z, s); return d - 0.018 - 0.034 * mjuk(0.1, 0.55, t); })) + 0.035 * (brus3(x * 14, z * 14, 3) - 0.5);
    const botten = (x, z) => { const l = lava(x, z), grund = Math.max(berg(x, z), 0.032 - 0.028 * (1 - mjuk(0.8, 1.1, sjon(x, z)))); return grund + mjuk(0.012, -0.012, l) * (0.022 + 0.012 * brus3(x * 34, z * 34, 2)); };
    terrang(fig, { r: 0.7, kant: 0.76, hojd: botten, ton: (c, x, z, y) => {
      const l = lava(x, z);
      bergton(c, x, z, y, { skog: 0.2, topp: 0.52, lag: 0x4f6145, hog: 0x5b524c });
      blanda(c, c.getHex(), [LAVA, mjuk(0.012, -0.008, l)], [0x57302a, 0.8 * mjuk(0.012, -0.008, l) * mjuk(0.55, 0.7, brus3(x * 20, z * 20, 5))], [GLOD, 0.85 * mjuk(-0.008, -0.022, l) * mjuk(0.16, 0.04, z)]);
      if (Math.hypot(x + 0.03, z + 0.01) < 0.03) c.lerp(new THREE.Color(0xd0703a), 0.85);
    } });
    sjo(fig, 0.02, botten, { r: 0.7, kant: 0.76 });
    askmoln(fig, { x: -0.03, z: -0.01, profil: pelare(0.022, 0.15, 0.6, 0.12, 0.13), ...GRATT, rader: 48, varv: 72 }, 0.15);
  },

  // Quilotoa omkring 1280: berget rasar samman till en vid kaldera; heta askströmmar (grå) och slamströmmar (bruna) går nedför dalarna och långt ut,
  // och aska stiger. Bergets form före utbrottet har ingen källa
  'caldera-flows'(fig) {
    const askstrommar = [0.5, 2.05, -1.25, -2.6].map((v, i) => [0.14, 0.24, 0.34, 0.43].map((d, k) => [Math.sin(v + 0.13 * Math.sin(k * 2.1 + i)) * d, Math.cos(v + 0.13 * Math.sin(k * 2.1 + i)) * d]));
    const slam = [-0.55, 1.2, -1.95].map((v, i) => [0.18, 0.28, 0.38, 0.48, 0.58, 0.68].map((d, k) => [Math.sin(v + 0.14 * Math.sin(k * 1.9 + i * 2)) * d, Math.cos(v + 0.14 * Math.sin(k * 1.9 + i * 2)) * d]));
    const aska = (x, z) => Math.min(...askstrommar.map(s => { const [d, t] = vag(x, z, s); return d - 0.012 - 0.038 * t; })) + 0.05 * (brus3(x * 12, z * 12, 6) - 0.5);
    const gytt = (x, z) => Math.min(...slam.map(s => vag(x, z, s)[0])) + 0.025 * (brus3(x * 15, z * 15, 8) - 0.5);
    const hojd = (x, z) => {
      const d = Math.hypot(x, z) * (1 + 0.08 * (brus3(x * 9, z * 9, 2) - 0.5)), h = vulkan(x, z, { r: 0.62, h: 0.46, krater: 0.01, djup: 0.01, brant: 1.35, fro: 91, ravin: 0.26 });
      return Math.min(h, mix(0.16, 0.34 + 0.05 * (brus3(x * 13, z * 13, 4) - 0.5), mjuk(0.12, 0.17, d))) + 0.01 * mjuk(0.01, -0.01, aska(x, z));
    };
    terrang(fig, { r: 0.7, kant: 0.8, hojd, ton: (c, x, z, y) => {
      const d = Math.hypot(x, z);
      bergton(c, x, z, y, { skog: 0.16, topp: 0.5, lag: 0x68704b, hog: 0x5d544b });
      blanda(c, c.getHex(), [0x7a5b3e, mjuk(0.036, 0.018, gytt(x, z)) * mjuk(0.12, 0.2, d)], [0x948d84, mjuk(0.012, -0.012, aska(x, z)) * mjuk(0.12, 0.17, d)], [0x3f3a34, 1 - mjuk(0.12, 0.17, d)]);
      if (d < 0.06) c.lerp(new THREE.Color(GLOD), 0.7);
    } });
    askmoln(fig, { profil: pelare(0.055, 0.18, 1.0, 0.36, 0.3), ...LJUST }, 0.18);
  },

  // Nyiragongo 2002: en brant vulkan med en vid krater med lavasjö; en spricka öppnar sig i södra sidan och lavan rinner ned mot Kivusjön.
  // Staden Goma och människorna visas inte
  'lava-lake-fissure'(fig) {
    const berg = (x, z) => vulkan(x, z, { z: -0.1, r: 0.54, h: 0.62, krater: 0.11, djup: 0.08, brant: 1.35, fro: 64, ravin: 0.14 });
    const strommar = [[[0.0, 0.03], [-0.02, 0.11], [-0.07, 0.21], [-0.06, 0.31], [-0.1, 0.41]], [[-0.02, 0.11], [0.06, 0.2], [0.1, 0.31], [0.17, 0.41]], [[-0.07, 0.21], [-0.17, 0.28], [-0.23, 0.41]]];
    const lava = (x, z) => Math.min(...strommar.map(s => { const [d, t] = vag(x, z, s); return d - 0.006 - 0.022 * t; })) + 0.022 * (brus3(x * 18, z * 18, 3) - 0.5);
    const strand = (x, z) => 0.41 - 0.1 * x * x + 0.05 * (brus3(x * 7, 3, z * 2) - 0.5) - z; // positivt på land
    const hojd = (x, z) => Math.max(berg(x, z), 0.028 * mjuk(-0.03, 0.06, strand(x, z))) + 0.004 * mjuk(0.012, -0.01, lava(x, z));
    terrang(fig, { r: 0.68, kant: 0.76, hojd, ton: (c, x, z, y) => {
      const l = lava(x, z), krater = Math.hypot(x, z + 0.1);
      bergton(c, x, z, y, { skog: 0.22, topp: 0.55, lag: 0x52643f });
      blanda(c, c.getHex(), [LAVA, mjuk(0.035, 0.012, l) * mjuk(-0.02, 0.02, strand(x, z))], [0xe07a2c, mjuk(0.006, -0.006, l) * mjuk(-0.03, 0.0, strand(x, z))], [0x2d2826, 1 - mjuk(0.11, 0.14, krater)], [0xe8862f, mjuk(0.075, 0.055, krater + 0.025 * (brus3(x * 25, z * 25, 1) - 0.5))], [0x3a2622, mjuk(0.075, 0.05, krater) * mjuk(0.52, 0.62, brus3(x * 34, z * 34, 6))]);
    } });
    sjo(fig, 0.016, hojd, { r: 0.68, kant: 0.76 });
    askmoln(fig, { z: -0.1, profil: [[0.03, 0.54], [0.05, 0.68], [0.085, 0.8], [0.1, 0.9], [0.07, 0.97], [0.001, 1.0]], ...LJUST, vind: 0.14, rader: 48, varv: 72 }, 0.54);
  },

  // Ambrym omkring år 50: en stor, låg och ungefär trekantig basaltvulkan med en 12 km bred kaldera och ett högt askmoln. Dagens koner i kalderan
  // (Marum och Benbow) visas inte
  'basalt-caldera'(fig) {
    const oen = (x, z) => { const v = Math.atan2(x, z), d = Math.hypot(x, z); return d / (0.5 * (1 + 0.24 * Math.cos(3 * (v - 1.6)))) + 0.13 * (brus3(x * 6, z * 6, 2) - 0.5); };
    const hojd = (x, z) => {
      const t = oen(x, z), d = Math.hypot(x, z) * (1 + 0.1 * (brus3(x * 9, z * 9, 5) - 0.5));
      if (t >= 1.02) return -0.01;
      const skold = 0.2 * Math.max(0, 1 - t) ** 0.8 * (1 - 0.18 * brus3(x * 16, z * 16, 3)) + 0.01;
      return Math.min(skold, mix(0.062 + 0.006 * brus3(x * 20, z * 20, 7), 0.13 + 0.03 * brus3(x * 11, z * 11, 1), mjuk(0.185, 0.235, d))) - 0.002;
    };
    terrang(fig, { r: 0.66, kant: 0.96, hav: true, hojd, ton: (c, x, z, y) => {
      const d = Math.hypot(x, z);
      blanda(c, 0x536a45, [0x6d7650, 1.4 * (brus3(x * 9, z * 9, 2) - 0.3)], [0x8d7f66, 1 - mjuk(0.008, 0.022, y)], [0x6d6358, mjuk(0.1, 0.14, y)], [0x57504a, 1 - mjuk(0.19, 0.235, d)], [0x3a3431, mjuk(0.6, 0.72, brus3(x * 18, z * 18, 9)) * (1 - mjuk(0.17, 0.21, d))]);
      if (d < 0.045) c.lerp(new THREE.Color(GLOD), 0.75);
    } });
    askmoln(fig, { profil: pelare(0.05, 0.06, 0.9, 0.34, 0.27), ...GRATT }, 0.06);
  },
};
