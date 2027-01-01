// 3D-figurer (#5654): omgång 10 av utökningen, maskiner och uppfinningar som saknar bild. Regler som i js/figurer-utokning-4.js:
// +y upp, +z fram, marken i y = 0, bredden ungefär 1, ingen sockel, dämpade färger, illustrationer och inga rekonstruktioner. Inga människor
// eller arbetare: maskinerna står för sig. Det som är valt utan källa sägs i händelsens figureNote. Källa och val per figur:
// docs/beslut/2027-01-01-figurer-omgang-10.md. Materialen och skuggorna kommer ur js/figurer-murverk.js.
import { THREE } from './globe.js';
import { Bygge, PUTS, KVADER, TRA, PLAT, BERG, GLAS, MORK } from './figurer-murverk.js';
import { skal, sten, kolonn } from './figurer-byggdelar.js';
import { brus3 } from './figurer-terrang.js';

const PI = Math.PI, TV = PI * 2;
const blanda = (a, b, t) => a + (b - a) * t;
const EK = 0x6d4d30, LJUSTRA = 0x9a7a4e, MORKTRA = 0x4a3522, JARN = 0x3d3b38, MASSING = 0xb08d45, KOPPAR = 0xa2603a, BRONS = 0x8f6a34,
  STEN = 0x9a9488, VITT = 0xddd6c4, REP = 0x8a7450, VATTEN = 0x5d848f;

/** Båda sidor av en tunn fyrhörning, så att den syns från båda håll. */
function blad(b, p, q, r, s, farg, yta = PUTS) { b.fyr(p, q, r, s, farg, yta); b.fyr(s, r, q, p, farg, yta); }
/** En bruten stång genom flera punkter (rör och linor). */
const ledning = (b, p, r, farg, yta = PLAT, n = 7) => { for (let k = 1; k < p.length; k++) b.stang(p[k - 1], p[k], r, farg, yta, n); };
/** Tunna linor och trådar, utan skugga i höjdkartan. */
const lina = (b, p, r = 0.003, farg = REP) => b.fritt(() => ledning(b, p, r, farg, PUTS, 4));
/** En platt ring eller trissa i xy-planet (axeln längs z). */
function ring(b, r0, r1, t, x, y, z, farg, yta = TRA, n = 36) {
  b.i(x, y, z, [PI / 2, 0, 0], () => b.svarv([[r0, -t / 2], [r1, -t / 2], [r1, t / 2], [r0, t / 2], [r0, -t / 2]], 0, 0, 0, farg, yta, { n, plan: false }));
}
/** En rund kropp längs en axel: fran → till. */
const trumma = (b, fran, till, r, farg, yta = PLAT, n = 18) => {
  const A = new THREE.Vector3(...fran), d = new THREE.Vector3(...till).sub(A), e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()));
  b.i(fran[0], fran[1], fran[2], [e.x, e.y, e.z], () => b.svarv([[0, 0], [r, 0], [r, d.length()], [0, d.length()]], 0, 0, 0, farg, yta, { n, plan: false }));
};
/** Ett kugghjul i xy-planet med nav och ekrar. */
function kugg(b, x, y, z, R, tander, t, farg, yta = TRA) {
  const kontur = [], hal = [];
  for (let i = 0; i < tander; i++) for (const [d, k] of [[0, 0.88], [0.25, 1], [0.55, 1], [0.8, 0.88]]) { const v = (i + d) / tander * TV; kontur.push([Math.cos(v) * R * k, Math.sin(v) * R * k]); }
  for (let i = 0; i < 24; i++) { const v = -i / 24 * TV; hal.push([Math.cos(v) * R * 0.68, Math.sin(v) * R * 0.68]); }
  b.i(x, y, z, 0, () => {
    b.skiva(kontur, t, -t / 2, farg, yta, [hal]);
    for (let k = 0; k < 3; k++) b.i(0, 0, 0, [0, 0, k * PI / 3 + 0.3], () => b.lada(R * 1.42, R * 0.13, t * 0.7, 0, -R * 0.065, 0, farg, yta, 0.002));
    trumma(b, [0, 0, -t], [0, 0, t], R * 0.18, farg, yta, 14);
  });
}

export const utokning10 = {
  // Al-Jazaris pump med två cylindrar: ett vattenhjul driver kugghjul som gungar en stång med slits; stången för två kolvar fram och tillbaka i två
  // liggande cylindrar mitt emot varandra, med sugrör ner i vattnet och tryckrör som förenas över mitten i ett utlopp. Mått och material är valda
  'twin-cylinder-pump'(fig) {
    const b = new Bygge();
    // Bassängen med vatten
    b.lada(1.08, 0.014, 0.62, 0, 0, -0.05, VATTEN, PUTS, 0.002);
    for (const z of [-0.37, 0.27]) b.lada(1.14, 0.075, 0.045, 0, 0, z, STEN, KVADER, 0.006);
    for (const x of [-0.55, 0.55]) b.lada(0.045, 0.075, 0.62, x, 0, -0.05, STEN, KVADER, 0.006);
    // Vattenhjulet bakom, med skovlar, och axeln fram till det lilla kugghjulet
    const H = [0, 0.32, -0.25], R = 0.27;
    for (const z of [-0.045, 0.045]) ring(b, R - 0.06, R - 0.035, 0.018, H[0], H[1], H[2] + z, EK);
    for (let k = 0; k < 8; k++) b.i(H[0], H[1], H[2], [0, 0, k / 8 * TV], () => { for (const z of [-0.045, 0.045]) b.stang([0, 0, z], [R - 0.04, 0, z], 0.011, MORKTRA, TRA, 6); });
    for (let k = 0; k < 18; k++) b.i(H[0], H[1], H[2], [0, 0, k / 18 * TV + 0.1], () => b.lada(0.07, 0.012, 0.12, R - 0.02, -0.006, 0, LJUSTRA, TRA, 0.002));
    trumma(b, [0, H[1], -0.34], [0, H[1], -0.07], 0.026, MORKTRA, TRA);
    for (const z of [-0.335, -0.14]) for (const s of [-1, 1]) b.stang([s * 0.1, 0.03, z], [0, H[1], z], 0.018, EK, TRA, 6);
    // Kugghjulen: det lilla på vattenhjulets axel, det stora med tappen som gungar stången
    kugg(b, 0, H[1], -0.085, 0.075, 12, 0.03, MASSING, PLAT);
    kugg(b, 0, H[1] + 0.2, -0.085, 0.13, 20, 0.03, LJUSTRA);
    b.stang([0, H[1] + 0.2, -0.17], [0, H[1] + 0.2, -0.085], 0.018, JARN, PLAT, 8);
    b.stang([0, 0.03, -0.17], [0, H[1] + 0.2, -0.17], 0.022, EK, TRA, 8);
    // Tappen och den slitsade stången, vriden kring sin led nere
    const tapp = [0.07, H[1] + 0.22];
    b.stang([tapp[0], tapp[1], -0.085], [tapp[0], tapp[1], 0.07], 0.012, JARN, PLAT, 8);
    b.i(0, 0.08, 0.05, [0, 0, -0.14], () => {
      for (const x of [-0.024, 0.024]) b.lada(0.016, 0.72, 0.026, x, 0, 0, EK, TRA, 0.003);
      for (const y of [0, 0.34, 0.7]) b.lada(0.066, 0.03, 0.03, 0, y, 0, MORKTRA, TRA, 0.003);
    });
    b.stang([0, 0.08, -0.06], [0, 0.08, 0.1], 0.014, JARN, PLAT, 8);
    for (const x of [-0.05, 0.05]) b.lada(0.03, 0.08, 0.05, x, 0.012, 0.05, STEN, KVADER, 0.004);
    // Kolvstängerna, cylindrarna, sugrören och tryckrören
    const y = 0.28, z = 0.05;
    for (const s of [-1, 1]) {
      b.stang([s * 0.03, y, z], [s * 0.22, y, z], 0.014, JARN, PLAT, 8);
      trumma(b, [s * 0.2, y, z], [s * 0.45, y, z], 0.062, KOPPAR);
      for (const x of [0.205, 0.445]) trumma(b, [s * (x - 0.012), y, z], [s * (x + 0.012), y, z], 0.077, BRONS);
      ledning(b, [[s * 0.41, y - 0.05, z], [s * 0.41, 0.015, z]], 0.026, BRONS);
      ledning(b, [[s * 0.41, y + 0.05, z], [s * 0.41, 0.82, z], [s * 0.34, 0.9, z], [0, 0.9, z]], 0.022, KOPPAR);
      trumma(b, [s * 0.41, y + 0.085, z], [s * 0.41, y + 0.125, z], 0.036, BRONS);
      for (const q of [-0.035, 0.035]) b.stam(0.018, 0.018, y - 0.055, s * 0.3 + q, 0.01, z, EK, TRA, 7);
      b.lada(0.13, 0.028, 0.14, s * 0.3, y - 0.08, z, EK, TRA, 0.004);
    }
    trumma(b, [0, 0.88, z], [0, 0.93, z], 0.038, BRONS);
    ledning(b, [[0, 0.9, z], [0, 0.96, z + 0.04], [0, 0.96, z + 0.17]], 0.022, KOPPAR);
    b.klar(fig, 0.3);
  },

  // Wang Zhens vridbara sättbord: två runda bord med lösa trätyper ordnade i fack, ett för den officiella rimbokens tecken och ett för de vanligaste,
  // och en ram där typerna sätts. Bordens form, mått, fackens antal och att de står på en fot i kors är valda
  'revolving-type-table'(fig) {
    const b = new Bygge(), TYP = 0xc4a06a, TECKEN = 0x2f241a;
    const typ = (x, y, z, v) => b.i(x, y, z, v, () => { b.lada(0.026, 0.028, 0.026, 0, 0, 0, TYP, TRA, 0.002); b.lada(0.014, 0.004, 0.014, 0, 0.027, 0, TECKEN, PUTS, 0); });
    for (const [x, z, R, hojd, fas] of [[-0.2, -0.06, 0.31, 0.27, 0], [0.34, 0.1, 0.22, 0.25, 0.2]]) b.i(x, 0, z, fas, () => {
      for (let k = 0; k < 2; k++) b.i(0, 0, 0, k * PI / 2 + PI / 4, () => b.lada(R * 1.7, 0.035, 0.05, 0, 0, 0, MORKTRA, TRA, 0.005));
      b.svarv([[0.05, 0.03], [0.03, 0.08], [0.045, hojd - 0.09], [0.028, hojd - 0.05], [0.06, hojd]], 0, 0, 0, EK, TRA, { n: 14, plan: false });
      b.svarv([[0, 0], [R - 0.02, 0], [R, 0.012], [R, 0.03], [0, 0.03]], 0, hojd, 0, LJUSTRA, TRA, { n: 40 });
      const topp = hojd + 0.03;
      b.svarv([[R - 0.018, 0], [R, 0], [R, 0.03], [R - 0.018, 0.03], [R - 0.018, 0]], 0, topp, 0, EK, TRA, { n: 40 });
      b.svarv([[R * 0.52 - 0.006, 0], [R * 0.52 + 0.006, 0], [R * 0.52 + 0.006, 0.026], [R * 0.52 - 0.006, 0.026], [R * 0.52 - 0.006, 0]], 0, topp, 0, EK, TRA, { n: 32 });
      for (let k = 0; k < 10; k++) b.i(0, topp, 0, k / 10 * TV, () => b.lada(0.008, 0.026, R - 0.07, 0, 0, (R + 0.05) / 2, EK, TRA, 0.002));
      b.svarv([[0.045, 0], [0.05, 0.035], [0.018, 0.05], [0.028, 0.08], [0, 0.092]], 0, topp, 0, MORKTRA, TRA, { n: 14, plan: false });
      for (let k = 0; k < 10; k++) {
        const v = (k + 0.5) / 10 * TV;
        for (const [q, n] of [[0.34, 1], [0.68, 2], [0.85, 3]]) for (let j = 0; j < n; j++) {
          const a = v + (j - (n - 1) / 2) * 0.042 / (R * q);
          typ(Math.sin(a) * R * q, topp, Math.cos(a) * R * q, a);
        }
      }
    });
    // Ramen på en låg bänk, med typerna i spalter
    b.i(0.02, 0, 0.36, -0.12, () => {
      for (const x of [-0.16, 0.16]) for (const z of [-0.07, 0.07]) b.stam(0.012, 0.012, 0.09, x, 0, z, MORKTRA, TRA, 6);
      b.lada(0.38, 0.022, 0.2, 0, 0.09, 0, EK, TRA, 0.004);
      for (const z of [-0.086, 0.086]) b.lada(0.34, 0.024, 0.016, 0, 0.112, z, MORKTRA, TRA, 0.002);
      for (let k = 0; k < 8; k++) {
        const x = -0.147 + k * 0.042;
        b.lada(0.006, 0.02, 0.16, x - 0.021, 0.112, 0, MORKTRA, TRA, 0);
        for (let j = 0; j < (k < 6 ? 5 : k === 6 ? 2 : 0); j++) typ(x, 0.112, -0.062 + j * 0.031, 0);
      }
      b.lada(0.006, 0.02, 0.16, 0.168, 0.112, 0, MORKTRA, TRA, 0);
    });
    b.klar(fig, 0.4);
  },

  // Gottorpgloben: 3,1 m i diameter, kopparklädd och målad som en jordglob, på en järnaxel lutad 54,5 grader med foten i en kvarnsten, i en
  // tolvsidig horisontalring av trä som bärs av omväxlande pelare. Vapensköld på luckan. Hermerna (byster) och de målade figurerna visas inte, och
  // kustlinjerna är ungefärliga
  'walk-in-globe'(fig) {
    const b = new Bygge(), HAV = 0xaebdb6, LAND = 0xc6a566, KANT = 0x8e5238, M = [0, 0.56, 0], R = 0.36, LUT = 54.5 * PI / 180;
    const LANDER = [[8, 20, 30], [28, 5, 20], [-22, 25, 16], [52, 20, 17], [52, 65, 32], [45, 105, 30], [22, 80, 14], [25, 47, 13], [55, -105, 30], [40, -90, 20], [12, -85, 9], [-8, -62, 22], [-32, -64, 14]];
    const avst = (lat, lon, [a, o, r]) => Math.acos(Math.min(1, Math.sin(lat) * Math.sin(a * PI / 180) + Math.cos(lat) * Math.cos(a * PI / 180) * Math.cos(lon - o * PI / 180))) * 180 / PI / r;
    const farg = p => {
      const lat = Math.asin(Math.max(-1, Math.min(1, p[1] / R))), lon = Math.atan2(p[0], p[2]) + 0.35, brus = (brus3(p[0] * 11 + 3, p[1] * 11, p[2] * 11) - 0.5) * 0.75;
      const d = Math.min(...LANDER.map(l => avst(lat, lon, l))) + brus;
      return d < 0.9 ? LAND : d < 1.06 ? KANT : HAV;
    };
    const vrid = [0, 0, -(PI / 2 - LUT)];
    b.i(...M, vrid, () => skal(b, (u, v) => { const a = u * TV, e = (v - 0.5) * PI; return [Math.sin(a) * Math.cos(e) * R, Math.sin(e) * R, Math.cos(a) * Math.cos(e) * R]; }, 96, 60, farg, PUTS));
    // Järnaxeln och kvarnstenen under, lagret upptill
    const d = [Math.cos(LUT), Math.sin(LUT)], ned = -(M[1] - 0.06) / d[1], upp = R + 0.14;
    b.stang([M[0] + d[0] * ned, M[1] + d[1] * ned, 0], [M[0] + d[0] * upp, M[1] + d[1] * upp, 0], 0.014, JARN, PLAT, 8);
    b.stam(0.1, 0.092, 0.07, d[0] * ned, 0, 0, STEN, BERG, 24);
    b.lada(0.06, 0.035, 0.06, d[0] * upp, M[1] + d[1] * upp - 0.018, 0, MORKTRA, TRA, 0.005);
    // Luckan med vapensköld fram, under ringen
    const yta = (x, y, ut = 0.004) => [x, M[1] + y, Math.sqrt(Math.max(0, (R + ut) ** 2 - x * x - y * y))];
    const H = [[-0.12, -0.25], [0.12, -0.25], [0.12, -0.035], [-0.12, -0.035], [-0.12, -0.25]];
    for (let k = 1; k < H.length; k++) for (let i = 0; i < 8; i++) { const P = t => yta(blanda(H[k - 1][0], H[k][0], t), blanda(H[k - 1][1], H[k][1], t)); b.stang(P(i / 8), P((i + 1) / 8), 0.005, MORKTRA, TRA, 5); }
    b.i(...M, [0.4, 0, 0], () => {
      b.skiva([[-0.055, 0.035], [0.055, 0.035], [0.05, -0.03], [0, -0.07], [-0.05, -0.03]], 0.014, R - 0.004, 0x9c3b2c, PUTS);
      b.skiva([[-0.018, 0.018], [0.018, 0.018], [0.016, -0.02], [0, -0.04], [-0.016, -0.02]], 0.006, R + 0.008, 0xd9b55a, PLAT);
      b.skiva([[-0.05, 0.042], [0.05, 0.042], [0.056, 0.078], [0.025, 0.06], [0, 0.085], [-0.025, 0.06], [-0.056, 0.078]], 0.014, R - 0.003, 0xd9b55a, PLAT);
    });
    // Den tolvsidiga horisontalringen och de tolv stöden
    const y = M[1];
    b.svarv([[R + 0.015, -0.015], [R + 0.065, -0.015], [R + 0.065, 0.015], [R + 0.015, 0.015], [R + 0.015, -0.015]], 0, y, 0, EK, TRA, { n: 12, plan: true });
    b.runt(12, k => {
      if (k % 2) { b.stam(0.022, 0.016, y - 0.07, 0, 0.025, R + 0.045, MORKTRA, TRA, 4); b.lada(0.055, 0.028, 0.055, 0, 0, R + 0.045, MORKTRA, TRA, 0.005); b.lada(0.05, 0.028, 0.05, 0, y - 0.048, R + 0.045, MORKTRA, TRA, 0.005); }
      else { kolonn(b, 0, 0, R + 0.045, y - 0.02, 0.02, VITT, 'korintisk', 10); }
    }, PI / 12);
    b.klar(fig, 0.35);
  },

  // Diviš ”meteorologiska maskin” efter en teckning från 1878: en hög träpåle med en järnstång, en vindflöjel och spets överst och en fyrarmad
  // ställning med tolv plåtlådor fulla av metallspetsar, tre på varje arm, och järnkedjor ner till marken. Förlagan uppges ha haft 400 spetsar och
  // stått på en 40 m hög påle; figuren är starkt förkortad
  'spike-mast'(fig) {
    const b = new Bygge(), Y = 1.04, ARM = 0.34, TVAR = 0.14;
    b.svarv([[0.04, 0], [0.028, 0.66]], 0, 0, 0, 0x6b4a32, TRA, { n: 4, plan: true });
    b.lada(0.044, 0.07, 0.044, 0, 0.62, 0, MORKTRA, TRA, 0.004);
    b.stang([0, 0.66, 0], [0, 1.3, 0], 0.013, JARN, PLAT, 8);
    for (let k = 0; k < 7; k++) { const a = k * 2.4; sten(b, 0.07, 0.04, 0.062, Math.sin(a) * 0.06, 0, Math.cos(a) * 0.06, STEN, { fro: k + 1, nu: 8, nv: 4 }); }
    // Vindflöjeln och spetsen överst
    b.svarv([[0.026, 0], [0.012, 0.03], [0, 0.1]], 0, 1.3, 0, JARN, PLAT, { n: 10, plan: false });
    b.runt(3, () => b.i(0, 1.29, 0, [0.5, 0, 0], () => b.lada(0.04, 0.012, 0.13, 0, -0.006, 0.085, 0x7f827f, PLAT, 0.003)), 0.4);
    // Fyra armar från en kula, var och en med en tvärstång: tre lådor med spetsar på varje arm
    b.svarv([[0, -0.036], [0.028, -0.025], [0.037, 0], [0.028, 0.025], [0, 0.036]], 0, Y, 0, JARN, PLAT, { n: 14, plan: false });
    const lada = (x, z) => {
      b.stang([x, Y, z], [x, Y + 0.075, z], 0.006, JARN, PLAT, 5);
      b.lada(0.094, 0.032, 0.062, x, Y + 0.075, z, 0x8b8f8c, PLAT, 0.004);
      for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) b.fritt(() => b.svarv([[0.0048, 0], [0, 0.036]], x + (i - 2) * 0.018, Y + 0.106, z + (j - 1) * 0.019, 0x55534f, PLAT, { n: 5, plan: false }));
    };
    b.runt(4, () => {
      b.stang([0, Y, 0], [0, Y, ARM], 0.009, JARN, PLAT, 6);
      ring(b, 0.01, 0.02, 0.012, 0, Y, ARM, JARN, PLAT, 12);
      b.stang([-TVAR, Y, ARM * 0.68], [TVAR, Y, ARM * 0.68], 0.007, JARN, PLAT, 5);
      lada(0, ARM); lada(-TVAR, ARM * 0.68); lada(TVAR, ARM * 0.68);
    }, 0.35);
    // Tre järnkedjor från stångens fot till pålar i marken, länk för länk
    for (let k = 0; k < 3; k++) {
      const a = k / 3 * TV + 0.5, fot = [Math.sin(a) * 0.4, 0.04, Math.cos(a) * 0.4], topp = [0, 0.68, 0], n = 28;
      const P = t => [blanda(topp[0], fot[0], t), blanda(topp[1], fot[1], t) - 0.05 * Math.sin(PI * t), blanda(topp[2], fot[2], t)];
      for (let i = 0; i < n; i++) b.fritt(() => b.stang(P(i / n), P((i + 0.9) / n), i % 2 ? 0.0085 : 0.0045, JARN, PLAT, 5));
      b.stam(0.018, 0.014, 0.06, fot[0], 0, fot[2], MORKTRA, TRA, 7);
    }
    b.klar(fig, 0.5);
  },

  // Polzunovs ångmaskin, efter en modell av maskinen: en kupig kopparpanna, fyra svarvade träpelare, två stående mässingscylindrar på träbjälkar,
  // kopparrör, kugghjul och kedjor upp till en balk med trissa. Luftpumparna den drev visas inte, och modellen är inte skalenlig
  'twin-cylinder-engine'(fig) {
    const b = new Bygge();
    b.lada(0.78, 0.045, 0.56, 0, 0, 0, 0x6e6a62, KVADER, 0.008);
    b.svarv([[0.245, 0], [0.245, 0.03], [0.232, 0.08], [0.205, 0.17], [0.15, 0.25], [0.08, 0.29], [0, 0.305]], 0, 0.045, 0, KOPPAR, PLAT, { n: 36, plan: false });
    for (let k = 0; k < 24; k++) { const a = k / 24 * TV; b.lada(0.018, 0.014, 0.018, Math.sin(a) * 0.255, 0.048, Math.cos(a) * 0.255, JARN, PLAT, 0.003); }
    for (const x of [-0.31, 0.31]) for (const z of [-0.2, 0.2]) {
      b.svarv([[0.045, 0], [0.045, 0.03], [0.03, 0.05], [0.036, 0.2], [0.028, 0.46], [0.04, 0.48], [0.04, 0.52]], x, 0.045, z, EK, TRA, { n: 14, plan: false });
    }
    for (const x of [-0.31, 0.31]) b.lada(0.07, 0.055, 0.54, x, 0.56, 0, MORKTRA, TRA, 0.006);
    for (const s of [-1, 1]) {
      const x = s * 0.17;
      b.lada(0.22, 0.05, 0.11, s * 0.23, 0.565, 0, EK, TRA, 0.006);
      trumma(b, [x, 0.46, 0], [x, 0.84, 0], 0.066, MASSING);
      for (const y of [0.47, 0.64, 0.83]) trumma(b, [x, y - 0.012, 0], [x, y + 0.012, 0], 0.085, MASSING);
      b.svarv([[0.03, 0], [0.04, 0.012], [0.09, 0.05], [0.092, 0.062], [0.075, 0.062]], x, 0.842, 0, BRONS, PLAT, { n: 24, plan: false });
      b.stang([x, 0.89, 0], [x, 0.98, 0], 0.012, JARN, PLAT, 7);
      // Kedjan upp till balken, och röret från pannan
      for (let i = 0; i < 9; i++) b.fritt(() => b.i(x, 0.985 + i * 0.022, 0, i % 2 * PI / 2, () => ring(b, 0.006, 0.013, 0.006, 0, 0, 0, JARN, PLAT, 10)));
      ledning(b, [[0, 0.36, 0.02], [s * 0.08, 0.37, 0.03], [x - s * 0.02, 0.4, 0.02], [x, 0.46, 0]], 0.022, KOPPAR);
      // Smala rör på sidorna, som på modellen
      ledning(b, [[s * 0.1, 0.31, 0.11], [s * 0.36, 0.33, 0.2], [s * 0.36, 0.86, 0.06], [x + s * 0.08, 0.875, 0]], 0.009, KOPPAR, PLAT, 6);
      b.stam(0.026, 0.022, 1.18, s * 0.31, 0.045, -0.24, MORKTRA, TRA, 8);
    }
    ledning(b, [[0, 0.34, 0], [0, 0.72, 0.03], [0, 1.0, 0.03]], 0.013, KOPPAR);
    b.stang([-0.17, 0.52, 0.07], [0.17, 0.52, 0.07], 0.01, BRONS, PLAT, 7);
    kugg(b, 0, 0.62, -0.1, 0.12, 22, 0.022, MASSING, PLAT);
    kugg(b, 0, 0.46, -0.07, 0.055, 12, 0.022, BRONS, PLAT);
    // Balken med trissan överst
    b.lada(0.72, 0.055, 0.06, 0, 1.2, -0.24, EK, TRA, 0.008);
    for (const s of [-1, 1]) b.stang([s * 0.17, 1.21, -0.24], [s * 0.17, 1.19, 0], 0.014, MORKTRA, TRA, 6);
    ring(b, 0.15, 0.175, 0.04, 0, 1.21, 0, EK, TRA);
    for (let k = 0; k < 3; k++) b.i(0, 1.21, 0, [0, 0, k * PI / 3], () => b.stang([-0.155, 0, 0], [0.155, 0, 0], 0.009, MORKTRA, TRA, 5));
    trumma(b, [0, 1.21, -0.25], [0, 1.21, 0.04], 0.022, JARN);
    b.klar(fig, 0.3);
  },

  // Den stora teodoliten som Lambton mätte Indien med: en mässingscirkel på tre fot (91 cm) med tio koniska rör som ekrar till en hög, konisk
  // pelare, mikroskop som läser av cirkeln, och en kikare som kan vändas, med en lodrät halvcirkel. Träställningen och mikroskopens antal är valda
  'great-theodolite'(fig) {
    const b = new Bygge(), R = 0.43, Y = 0.34;
    for (let k = 0; k < 3; k++) { const a = k / 3 * TV + PI / 3; b.stang([Math.sin(a) * 0.44, 0.022, Math.cos(a) * 0.44], [Math.sin(a) * 0.18, 0.24, Math.cos(a) * 0.18], 0.032, EK, TRA, 8); b.stam(0.042, 0.035, 0.025, Math.sin(a) * 0.44, 0, Math.cos(a) * 0.44, JARN, PLAT, 10); }
    for (let k = 0; k < 3; k++) { const a = k / 3 * TV + PI / 3, c = a + TV / 3; b.stang([Math.sin(a) * 0.32, 0.094, Math.cos(a) * 0.32], [Math.sin(c) * 0.32, 0.094, Math.cos(c) * 0.32], 0.014, MORKTRA, TRA, 6); }
    b.svarv([[0, 0], [0.24, 0], [0.24, 0.05], [0, 0.05]], 0, 0.22, 0, MORKTRA, TRA, { n: 8 });
    // Cirkeln och de tio koniska ekrarna
    b.svarv([[R - 0.04, -0.016], [R, -0.016], [R, 0.016], [R - 0.04, 0.016], [R - 0.04, -0.016]], 0, Y, 0, MASSING, PLAT, { n: 60, plan: false });
    b.runt(10, () => b.i(0, Y - 0.01, 0, [PI / 2, 0, 0], () => b.svarv([[0.03, 0], [0.012, R - 0.035]], 0, 0, 0, BRONS, PLAT, { n: 10, plan: false })));
    for (let k = 0; k < 72; k++) { const a = k / 72 * TV; b.i(Math.sin(a) * (R - 0.018), Y + 0.016, Math.cos(a) * (R - 0.018), a, () => b.lada(0.003, 0.002, k % 6 ? 0.016 : 0.03, 0, 0, 0, MORK, PUTS, 0)); }
    // Den koniska pelaren och plattan på den
    b.svarv([[0.14, 0], [0.135, 0.04], [0.07, 0.4], [0.09, 0.42], [0.09, 0.45]], 0, 0.27, 0, MASSING, PLAT, { n: 28, plan: false });
    b.lada(0.34, 0.03, 0.14, 0, 0.72, 0, BRONS, PLAT, 0.006);
    // Mikroskop på armar ned mot cirkeln
    b.runt(3, () => {
      b.stang([0, 0.33, 0.12], [0, 0.44, R - 0.04], 0.012, BRONS, PLAT, 7);
      trumma(b, [0, 0.365, R - 0.018], [0, 0.5, R - 0.018], 0.022, MASSING);
      trumma(b, [0, 0.5, R - 0.018], [0, 0.525, R - 0.018], 0.03, JARN);
    }, 0.4);
    // Lagerbockarna, den vändbara kikaren och den lodräta halvcirkeln
    const A = [0, 0.93, 0];
    for (const z of [-0.085, 0.085]) { for (const x of [-0.13, 0.13]) b.stang([x, 0.75, z], [0, A[1], z], 0.016, MASSING, PLAT, 7); trumma(b, [0, A[1], z - 0.018], [0, A[1], z + 0.018], 0.03, BRONS); }
    trumma(b, [0, A[1], -0.12], [0, A[1], 0.12], 0.017, JARN);
    b.i(...A, [0, 0, 0.24], () => {
      trumma(b, [-0.4, 0, 0], [0, 0, 0], 0.038, MASSING); trumma(b, [0, 0, 0], [0.4, 0, 0], 0.044, MASSING);
      trumma(b, [0.4, 0, 0], [0.46, 0, 0], 0.056, BRONS); trumma(b, [-0.46, 0, 0], [-0.4, 0, 0], 0.022, JARN); trumma(b, [-0.035, 0, 0], [0.035, 0, 0], 0.056, BRONS);
      const halv = Array.from({ length: 21 }, (_, i) => { const v = PI + i / 20 * PI; return [Math.cos(v) * 0.17, Math.sin(v) * 0.17]; });
      b.skiva([...halv, ...halv.slice().reverse().map(([x, y]) => [x * 0.84, y * 0.84])], 0.012, 0.052, MASSING, PLAT);
      for (const v of [1.15, 1.5, 1.85]) b.stang([0, 0, 0.058], [Math.cos(PI * v) * 0.16, Math.sin(PI * v) * 0.16, 0.058], 0.006, BRONS, PLAT, 5);
    });
    b.klar(fig, 0.35);
  },

  // Wang Zhenyis försök: ett runt bord som jorden, en kristallampa hängd i ett snöre från takbjälkarna som solen och en rund spegel vid bordet som
  // månen. Lusthuset visas utan tak så att försöket syns; stolpar, bjälkar, färger och mått är valda
  'eclipse-table'(fig) {
    const b = new Bygge(), ROD = 0x8d3a2b, GLOD = 0xf4d488, TOPP = 0.92;
    for (const x of [-0.45, 0.45]) for (const z of [-0.3, 0.3]) { b.stam(0.028, 0.025, TOPP - 0.03, x, 0.03, z, ROD, TRA, 12); b.svarv([[0.052, 0], [0.04, 0.035], [0, 0.035]], x, 0, z, STEN, KVADER, { n: 12, plan: false }); }
    for (const z of [-0.3, 0.3]) b.lada(1.02, 0.045, 0.045, 0, TOPP, z, ROD, TRA, 0.006);
    // Stenplattor på golvet och ett lågt räcke bakom
    for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) b.lada(0.146, 0.008, 0.146, -0.375 + i * 0.15, 0, -0.225 + j * 0.15, (i + j) % 2 ? 0x8f897c : 0x9d978a, KVADER, 0.003);
    b.lada(0.9, 0.022, 0.022, 0, 0.17, -0.3, ROD, TRA, 0.004);
    for (let k = 1; k < 12; k++) b.stang([-0.45 + k * 0.075, 0.02, -0.3], [-0.45 + k * 0.075, 0.18, -0.3], 0.007, ROD, TRA, 5);
    for (const x of [-0.45, 0, 0.45]) b.lada(0.045, 0.04, 0.68, x, TOPP + 0.045, 0, MORKTRA, TRA, 0.006);
    for (const z of [-0.3, 0.3]) for (const x of [-0.45, 0.45]) b.stang([x, TOPP - 0.11, z], [x * 0.72, TOPP, z], 0.012, ROD, TRA, 6);
    // Jorden: det runda bordet
    b.i(-0.04, 0, 0, 0, () => {
      for (let k = 0; k < 4; k++) { const a = k / 4 * TV + PI / 4; b.stang([Math.sin(a) * 0.16, 0, Math.cos(a) * 0.16], [Math.sin(a) * 0.11, 0.28, Math.cos(a) * 0.11], 0.018, MORKTRA, TRA, 8); }
      b.svarv([[0, 0], [0.18, 0], [0.2, 0.015], [0.2, 0.035], [0, 0.035]], 0, 0.275, 0, EK, TRA, { n: 36 });
    });
    // Solen: kristallampan i sitt snöre
    const lx = -0.27, ly = 0.46;
    lina(b, [[lx, TOPP + 0.045, 0], [lx, ly + 0.16, 0]], 0.004, 0x5c4630);
    b.svarv([[0, 0], [0.035, 0.01], [0.08, 0.06], [0.078, 0.1], [0.035, 0.14], [0.012, 0.16]], lx, ly, 0, [GLOD, 0xf7e3aa, GLOD, 0xe9dcb8, BRONS], GLAS, { n: 8, plan: true });
    for (let k = 0; k < 8; k++) { const a = k / 8 * TV + PI / 8; ledning(b, [[lx + Math.sin(a) * 0.084, ly + 0.06, Math.cos(a) * 0.084], [lx + Math.sin(a) * 0.082, ly + 0.1, Math.cos(a) * 0.082], [lx + Math.sin(a) * 0.014, ly + 0.165, Math.cos(a) * 0.014]], 0.004, BRONS); }
    // Månen: den runda spegeln på sitt ställ, vänd mot bordet
    const mx = 0.3, my = 0.42;
    b.i(mx, my, 0, -PI / 2 + 0.45, () => {
      ring(b, 0.095, 0.12, 0.026, 0, 0, 0, BRONS, PLAT, 40);
      trumma(b, [0, 0, -0.008], [0, 0, 0.008], 0.096, 0xc6cfcd, GLAS, 40);
    });
    b.stam(0.016, 0.014, my - 0.12, mx, 0.025, 0, MORKTRA, TRA, 8);
    b.lada(0.16, 0.028, 0.16, mx, 0, 0, MORKTRA, TRA, 0.008);
    b.klar(fig, 0.2);
  },

  // Boses mikrovågsutrustning: en sändare med gnistinduktor och ett kort vågledarrör, en mottagare med hornantenn och galvanometer, och en klocka
  // som skulle ringa. Förlagan är apparaterna han visade och ritade; bordet, läget och måtten är valda och utrustningen 1895 kan ha sett annorlunda ut
  'horn-wave-apparatus'(fig) {
    const b = new Bygge(), MAHOGNY = 0x6e3f2a, EBONIT = 0x2b2623;
    for (const x of [-0.5, 0.5]) for (const z of [-0.15, 0.15]) b.stam(0.018, 0.024, 0.28, x, 0, z, MORKTRA, TRA, 10);
    b.lada(1.12, 0.035, 0.4, 0, 0.28, 0, EK, TRA, 0.006);
    const Y = 0.315;
    // Sändaren: låda med rör och mynning åt höger, induktionsspolen bredvid
    b.lada(0.17, 0.17, 0.16, -0.3, Y, -0.02, MAHOGNY, TRA, 0.008);
    trumma(b, [-0.22, Y + 0.1, -0.02], [-0.11, Y + 0.1, -0.02], 0.038, MASSING);
    for (const x of [-0.5, -0.38]) b.lada(0.02, 0.1, 0.1, x - 0.015, Y, 0.08, MAHOGNY, TRA, 0.004);
    trumma(b, [-0.5, Y + 0.052, 0.08], [-0.41, Y + 0.052, 0.08], 0.042, 0x7d4a33, PUTS);
    for (const x of [-0.49, -0.42]) { b.stam(0.008, 0.007, 0.06, x, Y + 0.09, 0.08, MASSING, PLAT, 7); b.svarv([[0, 0], [0.014, 0.008], [0, 0.018]], x, Y + 0.15, 0.08, MASSING, PLAT, { n: 10, plan: false }); }
    lina(b, [[-0.49, Y + 0.16, 0.08], [-0.46, Y + 0.24, 0.02], [-0.34, Y + 0.17, -0.02]], 0.004, KOPPAR);
    // Lindningens varv, sändarlådans knoppar och mynning
    for (let k = 0; k < 9; k++) trumma(b, [-0.497 + k * 0.01, Y + 0.052, 0.08], [-0.492 + k * 0.01, Y + 0.052, 0.08], 0.046, 0x9a5a3c, PLAT, 20);
    for (const z of [-0.06, 0.02]) { b.stam(0.008, 0.007, 0.02, -0.32, Y + 0.17, z, MASSING, PLAT, 8); b.svarv([[0, 0], [0.016, 0.009], [0, 0.02]], -0.32, Y + 0.188, z, MASSING, PLAT, { n: 14, plan: false }); }
    trumma(b, [-0.115, Y + 0.1, -0.02], [-0.095, Y + 0.1, -0.02], 0.052, BRONS, PLAT, 24);
    // Mottagaren: fyrkantigt horn mot sändaren, en låda bakom på ett ställ
    const H = [0.11, Y + 0.12, -0.02], hals = 0.05, mun = 0.115, ax = 0.17;
    const hr = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    for (let k = 0; k < 4; k++) {
      const [a, c] = hr[k], [d, e] = hr[(k + 1) % 4];
      blad(b, [H[0] - 0.05, H[1] + c * mun, H[2] + a * mun], [H[0] - 0.05, H[1] + e * mun, H[2] + d * mun], [H[0] + ax, H[1] + e * hals * 0.7, H[2] + d * hals * 0.7], [H[0] + ax, H[1] + c * hals * 0.7, H[2] + a * hals * 0.7], MASSING, PLAT);
      b.stang([H[0] - 0.05, H[1] + c * mun, H[2] + a * mun], [H[0] - 0.05, H[1] + e * mun, H[2] + d * mun], 0.006, BRONS, PLAT, 5);
    }
    b.lada(0.09, 0.09, 0.09, H[0] + ax + 0.035, H[1] - 0.045, H[2], MAHOGNY, TRA, 0.006);
    b.stam(0.014, 0.012, H[1] - 0.045 - Y, H[0] + ax + 0.035, Y, H[2], BRONS, PLAT, 8);
    trumma(b, [H[0] + ax + 0.035, Y, H[2]], [H[0] + ax + 0.035, Y + 0.012, H[2]], 0.052, BRONS);
    // Galvanometern: en rund dosa med tavla
    b.lada(0.1, 0.025, 0.09, 0.44, Y, 0.1, EBONIT, PUTS, 0.005);
    trumma(b, [0.44, Y + 0.09, 0.07], [0.44, Y + 0.09, 0.13], 0.066, MASSING);
    trumma(b, [0.44, Y + 0.09, 0.13], [0.44, Y + 0.09, 0.134], 0.052, VITT, PUTS);
    b.stang([0.44, Y + 0.065, 0.137], [0.46, Y + 0.125, 0.137], 0.0035, MORK, PUTS, 4);
    lina(b, [[0.37, Y + 0.12, -0.02], [0.45, Y + 0.2, 0.03], [0.44, Y + 0.155, 0.1]], 0.004, KOPPAR);
    // Klockan längst bort på bordet
    b.stam(0.008, 0.008, 0.15, 0.48, Y, -0.1, JARN, PLAT, 7);
    b.svarv([[0.062, 0], [0.055, 0.028], [0.035, 0.052], [0.012, 0.062], [0, 0.064]], 0.48, Y + 0.13, -0.1, MASSING, PLAT, { n: 24, plan: false });
    b.lada(0.08, 0.02, 0.07, 0.48, Y, -0.1, MAHOGNY, TRA, 0.004);
    b.klar(fig, 0.2);
  },

  // O’Reillys tatueringsmaskin efter patentritningen: en motor med två spolar och ett svänghjul överst, ett rör med en utskjutande låda där en
  // länk vänder rörelsen, en krage med skruvar och en spetsig färgbehållare med nålar. Maskinen ligger lutad på två träklossar, mycket förstorad
  'tattoo-machine'(fig) {
    const b = new Bygge(), NICKEL = 0xa9a8a2, LINDNING = 0x8a4f34;
    b.i(-0.48, 0.135, 0, [0, 0, -1.25], () => {
      // y längs maskinen från nålspetsen
      for (const x of [-0.008, 0, 0.008]) b.stang([x, 0, 0], [x * 0.6, 0.07, 0], 0.0028, JARN, PLAT, 5);
      b.svarv([[0.014, 0], [0.022, 0.012], [0.044, 0.08], [0.05, 0.13]], 0, 0.045, 0, NICKEL, PLAT, { n: 20, plan: false });
      trumma(b, [0, 0.175, 0], [0, 0.195, 0], 0.075, NICKEL);
      trumma(b, [0, 0.195, 0], [0, 0.3, 0], 0.062, BRONS);
      for (const a of [0, 2.1, 4.2]) trumma(b, [Math.sin(a) * 0.058, 0.275, Math.cos(a) * 0.058], [Math.sin(a) * 0.082, 0.275, Math.cos(a) * 0.082], 0.012, JARN);
      trumma(b, [0, 0.3, 0], [0, 0.44, 0], 0.028, NICKEL);
      b.lada(0.21, 0.08, 0.075, -0.045, 0.43, 0, NICKEL, PLAT, 0.026);
      b.stang([0, 0.47, 0.044], [-0.09, 0.47, 0.044], 0.009, JARN, PLAT, 6);
      for (const x of [0, -0.045, -0.09]) trumma(b, [x, 0.47, 0.03], [x, 0.47, 0.052], 0.017, MASSING);
      trumma(b, [-0.09, 0.5, 0], [-0.09, 0.66, 0], 0.028, NICKEL);
      trumma(b, [-0.09, 0.565, 0], [-0.09, 0.583, 0], 0.046, MASSING);
      // Motorns ram, de två spolarna, axeln och svänghjulet
      const x = -0.09;
      b.lada(0.2, 0.03, 0.14, x, 0.655, 0, BRONS, PLAT, 0.007);
      for (const s of [-1, 1]) b.lada(0.022, 0.31, 0.045, x + s * 0.09, 0.67, -0.06, BRONS, PLAT, 0.005);
      for (const y of [0.74, 0.91]) {
        trumma(b, [x - 0.035, y, -0.012], [x + 0.035, y, -0.012], 0.062, LINDNING, PUTS);
        for (const s of [-1, 1]) trumma(b, [x + s * 0.036, y, -0.012], [x + s * 0.046, y, -0.012], 0.072, 0x2b2623);
      }
      ring(b, 0.12, 0.17, 0.03, x, 0.825, 0.07, NICKEL, PLAT, 44);
      for (let k = 0; k < 3; k++) b.i(x, 0.825, 0.07, [0, 0, k / 3 * TV + 0.4], () => b.lada(0.125, 0.022, 0.018, 0.062, -0.011, 0, NICKEL, PLAT, 0.003));
      trumma(b, [x, 0.825, -0.09], [x, 0.825, 0.11], 0.017, JARN);
      trumma(b, [x, 0.825, 0.095], [x, 0.825, 0.12], 0.038, MASSING);
      b.stang([x, 0.655, 0.05], [x, 0.81, 0.05], 0.008, JARN, PLAT, 6);
    });
    // Två klossar med urtag
    for (const [x, h] of [[-0.24, 0.17], [0.16, 0.29]]) {
      b.lada(0.1, h - 0.03, 0.2, x, 0, 0, EK, TRA, 0.01);
      for (const z of [-0.075, 0.075]) b.lada(0.08, 0.05, 0.04, x, h - 0.035, z, MORKTRA, TRA, 0.007);
    }
    b.lada(0.74, 0.025, 0.26, -0.06, 0, 0, MORKTRA, TRA, 0.006);
    b.klar(fig, 0.2);
  },

  // Radioteleskopet i Arecibo som det såg ut 1974: en skål på 305 m i en sänka i kalkstenslandet, tre betongtorn, kablar till en trekantig
  // plattform över skålen och under den en vridbar båge med en lång matarantenn. Gregorianska kupolen kom först 1997 och visas inte
  'sinkhole-dish'(fig) {
    const b = new Bygge(), GRONT = 0x66733f, MORKGRONT = 0x4f5c33, BETONG = 0xb9b4a6, PANEL = 0xbdc0bb, R = 0.46;
    const skalY = r => 0.05 + 0.19 * (r / R) ** 2;
    // Marken runt: en kant av gröna kullar ner mot slätten
    skal(b, (u, v) => {
      const a = u * TV, q = blanda(0.68, R, v), topp = 0.245 + 0.07 * (brus3(Math.sin(a) * 3.4 + 2, 1, Math.cos(a) * 3.4) - 0.5) * 2.4;
      const y = v >= 1 ? skalY(R) : topp * Math.sin(Math.min(1, v * 1.25) * PI / 2) + (v > 0.8 ? (skalY(R) - topp) * (v - 0.8) / 0.2 : 0) + 0.03 * (brus3(Math.sin(a) * q * 14, v * 5, Math.cos(a) * q * 14) - 0.5) * Math.sin(v * PI);
      return [Math.sin(a) * q, Math.max(0, y), Math.cos(a) * q];
    }, 90, 12, p => (brus3(p[0] * 13, p[1] * 13, p[2] * 13) > 0.52 ? MORKGRONT : GRONT), BERG);
    // Skålen med sina paneler
    const N = 48, M = 9;
    for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) {
      const P = (k, l) => { const a = k / N * TV, r = R * l / M; return [Math.sin(a) * r, skalY(r), Math.cos(a) * r]; };
      b.fyr(P(i, j), P(i, j + 1), P(i + 1, j + 1), P(i + 1, j), (i * 7 + j * 5) % 4 ? PANEL : 0xb2b6b2, PUTS);
    }
    b.svarv([[R, 0], [R + 0.012, 0], [R + 0.012, 0.016], [R, 0.016], [R, 0]], 0, skalY(R) - 0.006, 0, BETONG, PLAT, { n: 48, plan: false });
    // Tre torn, det ena högre, med huvudkablar till plattformen och bakstag ner i marken
    const PY = 0.56, horn = [];
    for (let k = 0; k < 3; k++) {
      const a = k / 3 * TV + PI / 3, T = [Math.sin(a) * 0.59, k === 2 ? 0.86 : 0.74, Math.cos(a) * 0.59], H = [Math.sin(a) * 0.14, PY, Math.cos(a) * 0.14];
      horn.push(H);
      b.svarv([[0.04, 0], [0.018, T[1] - 0.18]], T[0], 0.18, T[2], BETONG, PUTS, { n: 3, plan: true });
      b.lada(0.04, 0.02, 0.04, T[0], T[1], T[2], BETONG, PUTS, 0.004);
      for (const q of [-0.02, 0.02]) lina(b, [[T[0], T[1] + 0.01, T[2]], [H[0] + q * Math.cos(a), H[1] + 0.02, H[2] - q * Math.sin(a)]], 0.0035, 0x4c4a46);
      lina(b, [[T[0], T[1] + 0.01, T[2]], [Math.sin(a) * 0.69, 0.02, Math.cos(a) * 0.69]], 0.0035, 0x4c4a46);
    }
    b.fritt(() => {
      for (let k = 0; k < 3; k++) {
        const A = horn[k], B = horn[(k + 1) % 3];
        for (const dy of [0, 0.035]) b.stang([A[0], A[1] + dy, A[2]], [B[0], B[1] + dy, B[2]], 0.007, 0x8d8b84, PLAT, 5);
        for (let i = 0; i < 6; i++) { const P = (t, dy) => [blanda(A[0], B[0], t), PY + dy, blanda(A[2], B[2], t)]; b.stang(P(i / 6, 0), P((i + 0.5) / 6, 0.035), 0.004, 0x8d8b84, PLAT, 4); b.stang(P((i + 0.5) / 6, 0.035), P((i + 1) / 6, 0), 0.004, 0x8d8b84, PLAT, 4); }
        b.stang(A, [0, PY, 0], 0.008, 0x8d8b84, PLAT, 5);
      }
      // Ringen, den vridbara bågen och matarantennen
      b.svarv([[0.065, 0], [0.085, 0], [0.085, 0.018], [0.065, 0.018], [0.065, 0]], 0, PY - 0.035, 0, 0x6f6d68, PLAT, { n: 32, plan: false });
      const bage = Array.from({ length: 13 }, (_, i) => { const u = i / 12 * 2 - 1; return [u * 0.19, PY - 0.115 + 0.06 * u * u, 0]; });
      b.i(0, 0, 0, 0.5, () => {
        ledning(b, bage, 0.011, 0xcfccc0);
        for (const p of [bage[2], bage[6], bage[10]]) b.stang(p, [p[0] * 0.4, PY - 0.035, 0], 0.005, 0x8d8b84, PLAT, 4);
        b.stang(bage[9], [bage[9][0], bage[9][1] - 0.13, 0], 0.006, 0xd8d5ca, PLAT, 6);
        b.lada(0.05, 0.03, 0.04, bage[9][0], bage[9][1] - 0.02, 0, 0xcfccc0, PLAT, 0.005);
        b.lada(0.04, 0.035, 0.035, bage[3][0], bage[3][1] - 0.03, 0, 0xcfccc0, PLAT, 0.005);
      });
    });
    b.klar(fig, 0.5);
  },

  // L0-tåget som satte rekordet 2015: en ändvagn 28 m lång med en 15 m lång, platt nos, vit med blå rand, i en betongränna med spolar i
  // väggarna. Nosens kurva, färgfältens form och rännans mått är valda efter foto
  'maglev-nose'(fig) {
    const b = new Bygge(), VIT = 0xdcdedb, BLA = 0x2e4f8e, BETONG = 0xaeaa9e, SPOLE = 0x8a5a3a;
    // Rännan
    b.lada(1.3, 0.035, 0.38, 0, 0, 0, BETONG, KVADER, 0.004);
    for (const s of [-1, 1]) {
      b.lada(1.3, 0.09, 0.035, 0, 0.035, s * 0.175, BETONG, PUTS, 0.006);
      for (let k = 0; k < 20; k++) b.lada(0.042, 0.06, 0.006, -0.61 + k * 0.064, 0.055, s * 0.155, k % 2 ? SPOLE : 0x6f4a34, PLAT, 0.002);
    }
    // Vagnen: bakre delen rak, nosen sjunker mot en platt spets åt +x
    const yta = (u, t) => { // u 0 bak, 1 spetsen; t 0–1 runt tvärsnittet
      const x = -0.6 + 1.2 * u, n = Math.max(0, (u - 0.36) / 0.64), h = 0.23 * (1 - n ** 1.35) + 0.018, w = 0.125 * (1 - 0.72 * n ** 3) + 0.004, a = t * TV;
      const c = Math.cos(a), s = Math.sin(a), ex = v => Math.sign(v) * Math.abs(v) ** 0.5, fot = 0.07;
      const skuldra = 1 - 0.34 * Math.sin(PI * Math.min(1, n * 1.05)) * Math.max(0, c);
      return [x, fot + h * (0.5 + 0.5 * ex(c)), ex(s) * w * (c > 0 ? skuldra : 1)];
    };
    const farg = p => {
      const u = (p[0] + 0.6) / 1.2, n = Math.max(0, (u - 0.36) / 0.64), h = 0.23 * (1 - n ** 1.35) + 0.018, t = (p[1] - 0.07) / h;
      const rand = 0.46 - 0.22 * n;
      return Math.abs(t - rand) < 0.085 || (n > 0.16 && n < 0.9 && t > 0.9 - 0.25 * n && Math.abs(p[2]) < 0.05 * (1 - n * 0.6)) ? BLA : VIT;
    };
    skal(b, (v, u) => yta(u, v), 56, 70, farg, PUTS);
    // Bakre gaveln
    for (let k = 0; k < 28; k++) b.tri([-0.6, 0.18, 0], yta(0, k / 28), yta(0, (k + 1) / 28), 0x8a8d8c, PLAT);
    // Fönsterraden på den raka delen, förarens fönster på nosen
    for (const s of [-1, 1]) for (let k = 0; k < 9; k++) b.lada(0.026, 0.028, 0.006, -0.55 + k * 0.052, 0.213, s * 0.129, 0x2c333a, GLAS, 0.002);
    b.klar(fig, -0.55);
  },

  // Mi Teleférico: linbanan mellan La Paz och El Alto, med mast, bärhjul, lina och gondoler för tio personer i rött, gult och grönt, färgerna på de
  // tre första linjerna. Att de tre hänger på samma lina, masternas form och lutningen är valda
  'gondola-line'(fig) {
    const b = new Bygge(), STAL = 0x9ea3a4, FONSTER = 0x35424a, Z = 0.17;
    const A = [-0.46, 0.56], B = [0.46, 1.0], linaY = x => A[1] + (B[1] - A[1]) * (x - A[0]) / (B[0] - A[0]);
    for (const [x, h] of [A, B]) {
      b.lada(0.12, 0.035, 0.12, x, 0, 0, 0x8c877b, KVADER, 0.006);
      b.svarv([[0.04, 0], [0.026, h + 0.02]], x, 0.03, 0, STAL, PLAT, { n: 14, plan: false });
      b.lada(0.055, 0.04, 2 * Z + 0.08, x, h + 0.04, 0, STAL, PLAT, 0.008);
      for (const s of [-1, 1]) { b.lada(0.2, 0.022, 0.018, x, h + 0.028, s * (Z + 0.025), 0x6d7274, PLAT, 0.004); for (let k = -2; k <= 2; k++) ring(b, 0.008, 0.021, 0.018, x + k * 0.043, h + 0.02, s * Z, JARN, PLAT, 14); }
      b.lada(0.08, 0.012, 2 * Z, x, h + 0.08, 0, STAL, PLAT, 0.003);
    }
    for (const s of [-1, 1]) lina(b, [[-0.62, linaY(-0.62), s * Z], [0.62, linaY(0.62), s * Z]], 0.006, 0x33363a);
    for (const [x, s, farg] of [[-0.2, 1, 0xb23b2e], [0.12, -1, 0xd7a52c], [0.27, 1, 0x3f7a4a]]) {
      const y = linaY(x), botten = y - 0.31;
      b.lada(0.06, 0.028, 0.035, x, y - 0.012, s * Z, JARN, PLAT, 0.006);
      ledning(b, [[x, y, s * Z], [x - 0.035, y - 0.06, s * (Z + 0.035)], [x - 0.02, y - 0.13, s * Z], [x, y - 0.15, s * Z]], 0.01, JARN);
      // Gondolen: rundat tak och golv, stora fönster och stolpar
      b.lada(0.19, 0.05, 0.14, x, botten, s * Z, farg, PUTS, 0.022);
      b.lada(0.172, 0.078, 0.122, x, botten + 0.048, s * Z, FONSTER, GLAS, 0.014);
      b.lada(0.19, 0.04, 0.14, x, botten + 0.122, s * Z, farg, PUTS, 0.018);
      for (const dx of [-0.083, -0.03, 0.03, 0.083]) for (const dz of [-0.062, 0.062]) b.lada(0.01, 0.08, 0.006, x + dx, botten + 0.048, s * Z + dz, farg, PUTS, 0.001);
      for (const dx of [-0.088, 0.088]) for (const dz of [-0.03, 0.03]) b.lada(0.006, 0.08, 0.01, x + dx, botten + 0.048, s * Z + dz, farg, PUTS, 0.001);
    }
    b.klar(fig, 0.4);
  },
};
