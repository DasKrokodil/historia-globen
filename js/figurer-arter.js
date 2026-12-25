// 3D-figurerna i arternas utbredning (#4965): en människoart eller ett utdött djur som går över kartan i scenen omraden. Skulpterade i kod med samma
// verktyg som krigarna och djuren (#4906). Varje form byggs med nosen eller ansiktet åt +z och fötterna i y = 0. Människan är 1,4 hög och djuret är 1
// vid manken; byggArt vänder den mot +x och krymper den så att det största måttet är 1. Figuren är en tolkning, inget porträtt: ansiktet har inga drag,
// hållningen är rak som hos människor i dag, och kroppens ton är samma sten som hos alla andra figurer. Källorna står i beslutsfilen.
import { THREE } from './globe.js';
import { brus, kedja } from './jordens-skulptur.js';
import { hex, plagg, skulpt } from './figurer-skulpt.js';
import { gestalt } from './figurer-gestalt.js';

const HUD = 0x989590; // samma stenton som på krigarnas huvuden, ingen hudfärg
const skinn = (farg, styrka = 0.5) => q => hex(farg).map(v => v * (1 - styrka / 2 + styrka * brus(q.x * 34, q.y * 10, q.z * 34)));

/** Halsen och huvudet: samma form för alla människoarter, utan drag. s: storleken. */
const huvud = ([x, y, z], s) => {
  const p = (a, b, r, w = 1) => [x, y + a * s, z + b * s, r * s, w];
  return [kedja([p(-0.15, -0.055, 0.052, 1.1), p(-0.05, -0.02, 0.043)], { k: 0.04, del: 'huvud' }), kedja([p(0.036, -0.038, 0.06, 0.95), p(0.034, 0.012, 0.06, 0.95)], { k: 0.02, del: 'huvud' }),
    kedja([p(0.004, 0.026, 0.05, 0.98), p(-0.034, 0.034, 0.042, 1), p(-0.058, 0.04, 0.03, 1.05)], { k: 0.03, del: 'huvud' }), kedja([p(0.022, 0.066, 0.009), p(-0.014, 0.08, 0.013)], { k: 0.018, del: 'huvud' }), kedja([[x - 0.03 * s, y + 0.03 * s, z + 0.058 * s, 0.014 * s], [x + 0.03 * s, y + 0.03 * s, z + 0.058 * s, 0.014 * s]], { k: 0.026, del: 'huvud' })];
};

/** px: höjden eller längden i bildpunkter på bred och smal skärm. bygg: en generator som fyller gruppen. */
export const ARTER = {
  // Neandertalare: bred nedre bröstkorg och höft (Gómez-Olivencia m.fl. 2018) och korta lemmar (Weaver 2009), i ett osytt skinn (Wales 2012, en modell).
  // Inget hår och inga ansiktsdrag: det säger ingen källa något om
  neanderthal: { px: [84, 64], bygg: fig => skulpt(fig, {
    former: [
      ...gestalt({ hoft: [0, 0.68, 0], brost: [0, 1.05, 0.03], grov: 1.14, delar: { bal: 'skinn', fot: 'fot' },
        ben: [[[-0.085, 0.385, 0.13], [-0.085, 0.085, 0.165]], [[0.085, 0.38, 0.02], [0.085, 0.125, -0.17], [0.085, 0.03, -0.07]]],
        arm: [[[-0.225, 0.82, -0.09], [-0.225, 0.655, 0.03]], [[0.225, 0.82, 0.1], [0.19, 0.7, 0.24]]] }),
      ...huvud([0, 1.265, 0.08], 1.14),
      // Skinnet: ett enda osytt stycke som hänger från axlarna, längre bak än fram, med en vikt kant över bröstet
      plagg([[0.4, 0.19, 0.25, 0.012, 0.03], [0.54, 0.2, 0.225, 0, 0.03], [0.7, 0.198, 0.172, 0, 0.016], [0.84, 0.195, 0.148, 0, 0.022], [0.98, 0.18, 0.132, 0, 0.022], [1.1, 0.145, 0.1, 0, 0.03], [1.16, 0.075, 0.072, 0, 0.032]], { veck: { n: 7, djup: 0.022 }, del: 'skinn', k: 0.03 }),
      plagg([[0.8, 0.262, 0.172, 0, -0.012], [0.92, 0.25, 0.168, 0, 0.004], [1.04, 0.226, 0.146, 0, 0.014], [1.12, 0.178, 0.112, 0, 0.024], [1.175, 0.082, 0.078, 0, 0.034]], { veck: { n: 5, djup: 0.024, fas: 2 }, rot: [0, 0, 0.1], pos: [0.1, 0.005, 0], del: 'over', k: 0.02 }),
    ],
    farger: { kropp: HUD, huvud: HUD, skinn: skinn(0x6f5439, 0.6), over: skinn(0x8a6d4a, 0.75), fot: skinn(0x59442f, 0.4) },
  }) },
  // Homo sapiens: smalare bål och längre lemmar än neandertalaren (Weaver 2009), i sydda skinnkläder. Sylar och nålar visar att kläder syddes (Gilligan m.fl. 2024), snittet är en gissning
  sapiens: { px: [88, 66], bygg: fig => skulpt(fig, {
    former: [
      ...gestalt({ hoft: [0, 0.76, 0], brost: [0, 1.13, 0.03], grov: 0.98, delar: { bal: 'skinn', ben: 'ben', arm: 'skinn', fot: 'fot' },
        ben: [[[-0.07, 0.43, 0.14], [-0.07, 0.09, 0.175]], [[0.07, 0.42, 0.01], [0.07, 0.13, -0.19], [0.07, 0.03, -0.08]]],
        arm: [[[-0.2, 0.89, -0.1], [-0.2, 0.7, 0.03]], [[0.2, 0.89, 0.1], [0.17, 0.75, 0.26]]] }),
      ...huvud([0, 1.335, 0.07], 1.06),
      plagg([[0.56, 0.158, 0.165, 0.01, 0.012], [0.68, 0.158, 0.142, 0, 0.004], [0.84, 0.132, 0.106, 0, 0.004], [0.9, 0.13, 0.102, 0, 0.008], [1.04, 0.148, 0.108, 0, 0.022], [1.15, 0.128, 0.084, 0, 0.03], [1.205, 0.064, 0.06, 0, 0.034]], { veck: { n: 6, djup: 0.01 }, del: 'skinn', k: 0.02 }),
    ],
    farger: { kropp: HUD, huvud: HUD, skinn: skinn(0x8c6a45, 0.45), ben: skinn(0x6b5138, 0.4), fot: skinn(0x4d3a28, 0.4) },
  }) },
};

// Djuren finns redan i js/figurer-djur.js: fram är +x, och de hämtas först när de behövs
ARTER.mammoth = { px: [96, 74], djur: 'woolly-mammoth' };
ARTER['giant-deer'] = { px: [116, 88], istid: 'giant-deer' };
ARTER['cave-bear'] = { px: [92, 70], istid: 'cave-bear' };

/** Bygger figuren i steg om 9 ms, längre när varje bild tar lång tid att rita, så att den hinner bli klar också på en långsam telefon. klar(grupp) får den färdiga gruppen: framåt är +x, fötterna i y = 0 och största måttet 1. lever: false när scenen är stängd. */
export async function byggArt(form, klar, lever = () => true) {
  const { bygg, djur, istid } = ARTER[form], inre = new THREE.Group();
  const steg = (bygg ?? (djur ? (await import('./figurer-djur.js')).djur[djur] : (await import('./figurer-istidsdjur.js')).istidsdjur[istid]))(inre);
  let forra = performance.now();
  const arbeta = () => {
    if (!lever()) return;
    const nu = performance.now(), slut = nu + Math.min(60, Math.max(9, (nu - forra) * 0.5));
    for (; performance.now() < slut;) if (steg.next().done) { klar(iMatt(inre, !!bygg)); return; }
    forra = performance.now(); setTimeout(arbeta);
  };
  setTimeout(arbeta);
}
/** Vänder figuren mot +x, ställer den på marken mitt över platsen och gör det största måttet till 1. */
function iMatt(inre, vand) {
  const { min, max } = new THREE.Box3().setFromObject(inre), k = 1 / Math.max(max.y - min.y, vand ? max.z - min.z : max.x - min.x);
  inre.position.set(vand ? 0 : -(min.x + max.x) / 2, -min.y, vand ? -(min.z + max.z) / 2 : 0);
  const ut = new THREE.Group(); ut.add(inre); if (vand) ut.rotation.y = Math.PI / 2; ut.scale.setScalar(k);
  return ut;
}
