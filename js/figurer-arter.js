// 3D-figurerna i arternas utbredning (#4965): en människoart eller ett utdött djur som går över kartan i scenen omraden. Skulpterade i kod med samma
// verktyg som krigarna och djuren (#4906). Varje form byggs med nosen eller ansiktet åt +z och fötterna i y = 0. Människan är 1,4 hög och djuret är 1
// vid manken; byggArt vänder den mot +x och krymper den så att det största måttet är 1. Figuren är en tolkning, inget porträtt av en
// känd individ: skallens och ansiktets form följer fossilen. Homo
// sapiens hud och hår följer DNA från istidens Europa och Sibirien; neandertalarens toner och allt annat är gissningar. Källorna står i beslutsfilen.
import { THREE } from './globe.js';
import { bland, brus, kedja } from './jordens-skulptur.js';
import { hex, plagg, skulpt } from './figurer-skulpt.js';

const hud = (farg, rod = 0.5) => q => { // hudens ton: varmare där blodet syns, mörkare i gropar, med små skiftningar
  const [r, g, b] = hex(farg), f = 0.95 + 0.1 * brus(q.x * 60, q.y * 60, q.z * 60), v = rod * 0.12 * brus(q.x * 22 + 5, q.y * 22, q.z * 22);
  return [r * f * (1 + v), g * f, b * f * (1 - v)];
};
/** Ögat: vitan och en mörk iris rakt fram. sid: ögats avstånd från mitten, R: halva huvudets bredd. */
const oga = (iris, sid, hojd, R, lock) => q => { // lock: ögonlockets färg, som tar vid ovanför och under en smal springa
  const y = q.y - (hojd + 0.01) * R;
  return lock && Math.abs(y) > 0.075 * R ? hex(lock) : Math.hypot(Math.abs(q.x) - sid * R, y) < (lock ? 0.085 : 0.095) * R ? hex(iris) : lock ? [0.42, 0.36, 0.31] : [0.56, 0.5, 0.44];
};
const har = farg => q => hex(farg).map(v => v * (0.62 + 0.75 * brus(q.x * 170, q.y * 26, q.z * 90)));
const skinn = (farg, styrka = 0.5) => q => hex(farg).map(v => v * (1 - styrka / 2 + styrka * (0.6 * brus(q.x * 34 + q.y * 6, q.y * 10 - q.x * 5, q.z * 34) + 0.4 * brus(q.x * 15, q.y * 19 + q.z * 9, q.z * 15 + 3))));

/**
 * Ett huvud med drag, vänt mot +z. R är halva bredden och mitten ligger mellan öronen. Måtten m är i R, [höjd, framåt, radie, bredd]: skalle och nacke (kedjor),
 * ansikte och käke, bryn (null: bara en svag kant), nasa { rot, spets, bred }, mun [höjd, framåt], haka (null: ingen), oga [sida, höjd, framåt], har (kedjor).
 */
function huvud([x, y, z], R, m) {
  const p = (a, b, c, r, w = 1) => [x + a * R, y + b * R, z + c * R, r * R, w];
  const led = (punkter, k, del = 'hud') => kedja(punkter, { k: k * R, del }), mitt = q => p(0, ...q), ut = [];
  for (const [k, punkter, del] of m.form) ut.push(led(punkter.map(mitt), k, del));
  for (const [k, punkter, del] of m.par) for (const t of [-1, 1]) ut.push(led(punkter.map(([a, ...q]) => p(t * a, ...q)), k, del));
  const [nh, nf] = m.nasa.spets, nb = m.nasa.bred;
  ut.push(led([p(0, ...m.nasa.rot, 0.1), p(0, (m.nasa.rot[0] + nh) / 2, m.nasa.rot[1] * 0.45 + nf * 0.55, 0.09 + nb * 0.24), p(0, nh, nf, 0.1 + nb * 0.2)], 0.14));
  const [oh, of] = m.oga.slice(1), [mh, mf] = m.mun;
  for (const t of [-1, 1]) {
    ut.push(led([p(t * nb, nh - 0.04, nf - 0.24, 0.08 + nb * 0.18), p(t * nb * 0.8, nh - 0.05, nf - 0.12, 0.07 + nb * 0.16)], 0.2)); // näsvingen
    ut.push(led([p(t * (m.oga[0] - 0.1), oh, of + 0.02, 0.1), p(t * (m.oga[0] + 0.1), oh, of - 0.03, 0.1)], 0.02, 'oga'));
    ut.push(led([p(t * (m.oga[0] - 0.2), oh + 0.07, of + 0.05, 0.05), p(t * m.oga[0], oh + 0.12, of + 0.08, 0.06), p(t * (m.oga[0] + 0.24), oh + 0.07, of - 0.04, 0.05)], 0.06)); // ögonlocket
    ut.push(led([p(t * (m.oga[0] - 0.17), oh - 0.13, of - 0.01, 0.05), p(t * (m.oga[0] + 0.18), oh - 0.12, of - 0.07, 0.05)], 0.1));
    ut.push(led([p(t * 0.98, 0.2, -0.16, 0.1, 0.6), p(t * 1.06, 0.08, -0.24, 0.13, 0.5), p(t * 0.98, -0.2, -0.12, 0.08, 0.6)], 0.08)); // örat
  }
  ut.push(led([p(-0.3, mh + 0.03, mf - 0.14, 0.05), p(-0.1, mh + 0.08, mf, 0.075), p(0.1, mh + 0.08, mf, 0.075), p(0.3, mh + 0.03, mf - 0.14, 0.05)], 0.05, 'lapp'));
  ut.push(led([p(-0.26, mh - 0.06, mf - 0.14, 0.05), p(0, mh - 0.12, mf - 0.02, 0.085), p(0.26, mh - 0.06, mf - 0.14, 0.05)], 0.05, 'lapp'));
  return ut;
}

// Neandertalarens huvud: lång, låg skalle med utbuktande bakhuvud, ögonbrynsvalkar, framskjutet mellanansikte, stor bred näsa och ingen benhaka
const NEANDERTAL = {
  form: [[0.25, [[0.36, -0.84, 0.84, 1.14], [0.42, -0.3, 0.86, 1.14], [0.3, 0.1, 0.78, 1.14]]], [0.3, [[0.2, -1.4, 0.42, 1.3], [0.26, -1.0, 0.6, 1.2]]],
    [0.3, [[-0.02, 0.3, 0.6, 1.15], [-0.5, 0.44, 0.52, 1.12], [-0.88, 0.36, 0.36, 1.35]]], [0.22, [[-0.4, 0.68, 0.34, 1.3], [-0.68, 0.7, 0.32, 1.3], [-0.98, 0.5, 0.24, 1.5]]],
    [0.12, [[0.5, -0.98, 0.86, 1.14], [0.66, -0.42, 0.84, 1.16], [0.62, -0.06, 0.74, 1.2]], 'har'], [0.15, [[0.22, -1.34, 0.56, 1.3], [-0.12, -1.06, 0.52, 1.35]], 'har']],
  par: [[0.2, [[0.06, 0.36, 0.96, 0.2], [0.4, 0.41, 0.96, 0.18], [0.76, 0.3, 0.66, 0.1]]], [0.3, [[0.62, -0.08, 0.5, 0.24], [0.48, -0.34, 0.6, 0.24]]], [0.3, [[0.8, -0.3, -0.05, 0.22], [0.62, -0.86, 0.16, 0.22]]],
    [0.05, [[0.15, 0.42, 1.12, 0.045], [0.42, 0.49, 1.11, 0.05], [0.72, 0.38, 0.8, 0.035]], 'har'], [0.15, [[0.66, 0.62, 0.02, 0.36], [0.8, 0.3, -0.6, 0.38], [0.7, 0.0, -0.86, 0.3]], 'har'], [0.1, [[0.92, 0.42, -0.02, 0.16], [0.98, 0.1, -0.02, 0.09]], 'har']],
  oga: [0.39, 0.1, 0.84], nasa: { rot: [0.22, 1.02], spets: [-0.22, 1.24], bred: 0.35 }, mun: [-0.66, 1.05],
};
// Homo sapiens: rund, hög skalle med brant panna, litet ansikte som ligger in under pannan, och haka
const SAPIENS = {
  form: [[0.25, [[0.5, -0.46, 0.88, 1.0], [0.62, -0.05, 0.86, 1.0], [0.42, 0.2, 0.76, 1.02]]], [0.3, [[0.0, 0.36, 0.62, 1.05], [-0.5, 0.46, 0.46, 1.08], [-0.9, 0.48, 0.3, 1.2]]],
    [0.18, [[-1.02, 0.68, 0.19, 1.3], [-0.94, 0.58, 0.21, 1.3]]],
    [0.1, [[0.6, -0.56, 0.92, 1.05], [0.84, -0.2, 0.84, 1.08], [0.92, 0.14, 0.62, 1.2]], 'har'], [0.12, [[0.3, -0.8, 0.7, 1.16], [-0.2, -0.76, 0.54, 1.25], [-0.5, -0.64, 0.36, 1.4]], 'har']],
  par: [[0.18, [[0.14, 0.34, 0.86, 0.1], [0.42, 0.38, 0.8, 0.1], [0.68, 0.3, 0.58, 0.1]]], [0.3, [[0.56, -0.08, 0.56, 0.22], [0.42, -0.3, 0.6, 0.2]]], [0.3, [[0.7, -0.3, -0.02, 0.18], [0.46, -0.86, 0.3, 0.17]]],
    [0.04, [[0.17, 0.46, 0.97, 0.03], [0.4, 0.5, 0.91, 0.034], [0.62, 0.42, 0.72, 0.026]], 'har'], [0.12, [[0.66, 0.74, -0.02, 0.32], [0.74, 0.36, -0.42, 0.32], [0.6, -0.12, -0.6, 0.3]], 'har'], [0.08, [[0.84, 0.5, 0.0, 0.14], [0.9, 0.16, 0.0, 0.07]], 'har']],
  oga: [0.36, 0.13, 0.83], nasa: { rot: [0.22, 0.88], spets: [-0.2, 1.12], bred: 0.19 }, mun: [-0.56, 0.92],
};

// Homo erectus: längst och lägst skalle, bredast långt ner, flack panna, en ögonbrynsvalk tvärs över med en fåra bakom, framskjutande överkäke, bred näsa och ingen haka
const ERECTUS = {
  form: [[0.25, [[0.16, -0.86, 0.72, 1.18], [0.24, -0.34, 0.72, 1.16], [0.14, 0.04, 0.66, 1.14]]], [0.25, [[0.0, -1.36, 0.36, 1.5], [0.02, -0.96, 0.62, 1.32]]],
    [0.3, [[-0.06, 0.34, 0.58, 1.14], [-0.5, 0.56, 0.5, 1.12], [-0.86, 0.5, 0.36, 1.3]]], [0.24, [[-0.44, 0.78, 0.33, 1.3], [-0.7, 0.86, 0.32, 1.3], [-0.96, 0.66, 0.24, 1.5]]],
    [0.1, [[0.28, -0.98, 0.74, 1.2], [0.42, -0.5, 0.73, 1.18], [0.4, -0.16, 0.66, 1.2]], 'har'], [0.14, [[0.04, -1.3, 0.48, 1.4], [-0.26, -1.02, 0.5, 1.36]], 'har']],
  par: [[0.26, [[0.0, 0.33, 0.93, 0.18], [0.4, 0.36, 0.9, 0.18], [0.77, 0.27, 0.64, 0.13]]], [0.3, [[0.64, -0.1, 0.52, 0.24], [0.48, -0.36, 0.66, 0.24]]], [0.3, [[0.8, -0.32, -0.05, 0.22], [0.6, -0.86, 0.22, 0.23]]],
    [0.05, [[0.16, 0.41, 1.07, 0.04], [0.42, 0.46, 1.05, 0.045], [0.72, 0.37, 0.8, 0.032]], 'har'], [0.14, [[0.62, 0.46, -0.04, 0.34], [0.82, 0.2, -0.6, 0.36], [0.72, -0.08, -0.86, 0.28]], 'har'], [0.09, [[0.9, 0.34, -0.04, 0.15], [0.97, 0.06, -0.04, 0.08]], 'har']],
  oga: [0.38, 0.08, 0.84], nasa: { rot: [0.16, 0.98], spets: [-0.22, 1.21], bred: 0.36 }, mun: [-0.66, 1.17],
};
/**
 * En människa i delar som kan röra sig: bålen, huvudet, överarmar, underarmar, lår och underben är egna ytor med vridpunkt i leden.
 * k: höjderna (hoft, kna, vrist, axel, bage, hand), bredder och tjocklekar i samma mått som gestalt (människan 1,4 hög). fig.userData.ga(fas, styrka) ställer kroppen i gången.
 */
function* manniska(fig, { k, huvudform, R, klader, farger, ben = 'hud', fot = 'fot', arm = 'hud' }) {
  const led = (foralder, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); foralder.add(g); return g; };
  const yta = function* (g, former, steg) { yield* skulpt(g, { former, farger, steg, fri: true }); };
  const t = k.grov, bal = led(fig, 0, k.hoft, 0), H = k.hoft, bl = k.axel - H;
  const kr = (punkter, m, del) => kedja(punkter, { k: m, del });
  yield* yta(bal, [
    kr([[0, 0, 0, 0.085 * t, k.hoftbredd], [0, bl * 0.4, 0.01, 0.078 * t, k.hoftbredd * 0.98], [0, bl * 0.76, 0.012, 0.092 * t, k.brostbredd], [0, bl * 0.96, 0.004, 0.06 * t, k.brostbredd * 1.35]], 0.05, 'hud'),
    ...[-1, 1].map(s => kr([[s * 0.05, bl * 1.02, -0.01, 0.036 * t], [s * k.axelbredd, bl - k.axelfall, 0, (0.05 - k.axelfall) * t]], 0.05, arm)),
    kr([[0, bl * 0.98, -0.012, 0.05 * t, 1.15], [0, bl + k.hals, 0.014 + k.fram * 0.6, 0.043 * t, 1.05]], 0.04, 'hud'), ...klader(H),
  ], 0.0108);
  const hv = led(bal, 0, bl + k.hals + R * 1.02, 0.014 + k.fram);
  yield* yta(hv, huvud([0, 0, 0], R, huvudform), 0.004);
  const leder = { bal, huvud: hv, arm: [], underarm: [], ben: [], underben: [], fot: [] };
  // Vänster arm och ben är de högra spegelvända: samma ytor, halva arbetet
  const spegel = (till, fran) => { const g = led(till, 0, 0, 0); g.scale.x = -1; for (const m of fran.children) if (m.isMesh) g.add(m.clone()); };
  for (const s of [-1, 1]) {
    const forsta = s < 0, a = led(bal, s * (k.axelbredd + 0.012), bl - 0.006, 0), l1 = k.axel - k.bage, l2 = k.bage - k.hand;
    if (forsta) yield* yta(a, [kr([[0, 0, 0, 0.048 * t], [s * 0.012, -l1 * 0.45, 0.004, 0.043 * t], [s * 0.014, -l1, 0, 0.034 * t]], 0.02, arm)], 0.0085);
    const u = led(a, s * 0.014, -l1, 0);
    if (forsta) yield* yta(u, [kr([[0, 0, 0, 0.034 * t], [0, -l2 * 0.32, 0.002, 0.037 * t], [0, -l2 * 0.9, 0, 0.023 * t]], 0.012, arm),
      kr([[0, -l2 * 0.94, 0, 0.022 * t, 0.8], [0, -l2 * 1.1, 0.004, 0.031 * t, 0.62], [0, -l2 * 1.26, 0.012, 0.022 * t, 0.6]], 0.012, 'hud'), kr([[-s * 0.004, -l2 * 1.0, 0.02, 0.011 * t], [-s * 0.008, -l2 * 1.14, 0.036, 0.01 * t]], 0.01, 'hud')], 0.0075);
    const b = led(fig, s * 0.062 * k.hoftbredd / 1.3, H, 0), lar = H - k.kna, vad = k.kna - k.vrist;
    if (forsta) yield* yta(b, [kr([[0, 0, 0, 0.074 * t], [0, -lar * 0.45, 0.006, 0.066 * t], [0, -lar, 0, 0.047 * t]], 0.03, ben)], 0.0095);
    const f = led(b, 0, -lar, 0);
    if (forsta) yield* yta(f, [kr([[0, 0, 0, 0.047 * t], [0, -vad * 0.32, -0.014, 0.051 * t], [0, -vad, -0.006, 0.031 * t]], 0.014, ben)], 0.0085);
    const v = led(f, 0, -vad, 0);
    if (forsta) yield* yta(v, [kr([[0, 0.018, -0.008, 0.036 * t], [0, -0.012, -0.024, 0.037 * t], [0, -k.vrist * 0.45, 0.04, 0.034 * t, 1.15], [0, -k.vrist * 0.66, 0.112, 0.024 * t, 1.5]], 0.02, fot)], 0.0085);
    if (!forsta) for (const [g, n] of [[a, 'arm'], [u, 'underarm'], [b, 'ben'], [f, 'underben'], [v, 'fot']]) spegel(g, leder[n][0]);
    leder.arm.push(a); leder.underarm.push(u); leder.ben.push(b); leder.underben.push(f); leder.fot.push(v);
  }
  const { sin, cos, max, PI } = Math;
  // Gången: ben och motsatt arm svänger, knäet böjs när foten förs fram, höften sjunker en aning i varje steg och kroppen lutar lite framåt. styrka 0: står med tyngden på ett ben
  fig.userData.ga = (fas, styrka = 1) => {
    const st = 1 - styrka, vinkel = [];
    for (const i of [0, 1]) {
      const v = fas + i * PI, s = i ? 1 : -1;
      leder.ben[i].rotation.set(-0.4 * sin(v) * styrka - (i ? 0.12 * st : 0), 0, s * 0.02 + s * 0.05 * st * i);
      leder.underben[i].rotation.x = (0.12 + 0.78 * max(0, cos(v)) ** 1.6) * styrka + (i ? 0.2 * st : 0.02 * st);
      // Foten: hälen först i marken, sedan plant, och hälen lyfter när kroppen har passerat
      const lutning = leder.ben[i].rotation.x + leder.underben[i].rotation.x;
      vinkel[i] = (0.34 * max(0, -sin(v)) ** 3 - 0.2 * max(0, sin(v)) ** 3 + 0.5 * lutning * max(0, cos(v))) * styrka;
      leder.fot[i].rotation.x = vinkel[i] - lutning;
      leder.arm[i].rotation.set(0.42 * sin(v) * styrka + 0.05, 0, s * k.arm);
      leder.underarm[i].rotation.x = -(0.32 + 0.22 * max(0, -sin(v))) * styrka - 0.18 * st;
    }
    bal.rotation.set(0.07 * styrka + 0.02, 0.09 * sin(fas) * styrka, 0.02 * cos(fas) * styrka + 0.02 * st);
    leder.huvud.rotation.set(-0.05 * styrka, -0.08 * sin(fas) * styrka + 0.12 * st, 0);
    const lyft = max(...[0, 1].map(i => { // den fot som står längst ner ska vara på marken
      const a = leder.ben[i].rotation.x, b = a + leder.underben[i].rotation.x;
      return (H - k.kna) * cos(a) + (k.kna - k.vrist) * cos(b) + k.vrist * 0.97 * cos(vinkel[i]) + (vinkel[i] > 0 ? 0.115 : -0.045) * sin(vinkel[i]);
    }));
    for (const g of [bal, ...leder.ben]) g.position.y = lyft;
  };
  fig.userData.ga(0.9);
}

// Moans fjädrar: ljusbruna vid basen och mörka i spetsen, i strimmor bakåt, med enstaka vita spetsar (Rawlence m.fl. 2009). Hur tätt de vita satt är okänt
const fjadrar = ljus => q => {
  const s = 0.65 * brus(q.x * 110, q.y * 90 + q.z * 40, q.z * 24) + 0.35 * brus(q.x * 26, q.y * 20, q.z * 9), c = bland(hex(0x3a2b20), hex(ljus), Math.min(1, Math.max(0, (s - 0.25) * 1.6)));
  return bland(c, hex(0xb5a88f), 0.6 * Math.min(1, Math.max(0, (brus(q.x * 105 + 9, q.y * 105, q.z * 84 + 4) - 0.84) * 14)));
};
/** Bergsmoan (Megalapteryx didinus): ryggen 1 hög, inga vingar, huvudet i höjd med ryggen och fjädrar ner på fötterna. Benen har leder och går som spåren vid Kyeburn: tre tår och korta steg. */
function* moa(fig) {
  const led = (foralder, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); foralder.add(g); return g; };
  const farger = { dun: fjadrar(0x8d6c4c), hals: fjadrar(0x7d5f44), ben: fjadrar(0x8a6b4d), nabb: 0x4a4036, oga: 0x120d0a, ta: 0x5b4d3f, klo: 0x2b241e };
  const yta = function* (g, former, steg) { yield* skulpt(g, { former, farger, steg, fri: true }); };
  const H = 0.66, bal = led(fig, 0, H, 0), tofs = (x, y, z, l, w) => kedja([[x, y, z, w], [x * 1.05, y - l * 0.5, z - l * 0.32, w * 0.8], [x * 0.98, y - l, z - l * 0.7, w * 0.45]], { k: 0.05, del: 'dun' });
  yield* yta(bal, [
    kedja([[0, -0.05, -0.42, 0.09, 1.1], [0, 0.04, -0.26, 0.2, 1.0], [0, 0.065, -0.02, 0.236, 0.96], [0, 0.05, 0.2, 0.19, 0.94], [0, 0.03, 0.34, 0.12, 0.95]], { k: 0.06, del: 'dun' }),
    ...[-1, 1].flatMap(t => [kedja([[t * 0.12, 0.0, 0.02, 0.15], [t * 0.135, -0.13, 0.05, 0.115], [t * 0.13, -0.24, 0.04, 0.075]], { k: 0.06, del: 'dun' }), // låren göms i fjäderdräkten
      ...Array.from({ length: 11 }, (_, i) => tofs(t * (0.166 + 0.012 * Math.sin(i * 1.9) - 0.006 * Math.max(0, i - 6)), -0.05, 0.16 - i * 0.05, 0.1 + 0.018 * Math.sin(i * 2.7), 0.056)),
      ...Array.from({ length: 6 }, (_, i) => tofs(t * (0.135 + 0.018 * Math.sin(i * 2.3)), 0.145 - 0.012 * i, 0.14 - i * 0.095, 0.17, 0.042))]),
    ...Array.from({ length: 7 }, (_, i) => tofs((i - 3) * 0.042, -0.02, -0.41 + 0.008 * (i - 3) ** 2, 0.12 + 0.015 * (i % 2), 0.055)),
  ], 0.0125);
  const hals = led(bal, 0, 0.05, 0.32);
  yield* yta(hals, [kedja([[0, 0, -0.04, 0.13, 0.9], [0, 0.0, 0.1, 0.088, 0.92], [0, 0.05, 0.2, 0.062, 0.92], [0, 0.15, 0.26, 0.049, 0.94], [0, 0.235, 0.29, 0.045, 0.96]], { k: 0.04, del: 'hals' }),
    kedja([[0, 0.262, 0.285, 0.05, 0.92], [0, 0.268, 0.33, 0.054, 0.9], [0, 0.256, 0.38, 0.037, 0.9]], { k: 0.03, del: 'hals' }),
    kedja([[0, 0.255, 0.4, 0.026, 1.0], [0, 0.246, 0.45, 0.019, 1.05], [0, 0.228, 0.49, 0.009, 1]], { k: 0.012, del: 'nabb' }),
    ...[-1, 1].map(t => kedja([[t * 0.043, 0.276, 0.352, 0.0085], [t * 0.044, 0.276, 0.357, 0.0085]], { k: 0.002, del: 'oga' }))], 0.0065);
  const L1 = [-0.27, -0.085], L2 = [-0.262, 0.03], leder = { ben: [], tars: [], fot: [] };
  for (const t of [-1, 1]) {
    const b = led(fig, t * 0.125, H - 0.12, 0.05), u = led(b, 0, ...L1), f = led(u, 0, ...L2);
    if (t < 0) {
      yield* yta(b, [kedja([[0, 0, 0, 0.088], [0, -0.13, -0.036, 0.072], [0, ...L1, 0.05]], { k: 0.03, del: 'ben' })], 0.0105);
      yield* yta(u, [kedja([[0, 0, 0, 0.05], [0, -0.13, 0.013, 0.044], [0, L2[0] + 0.02, L2[1], 0.046]], { k: 0.02, del: 'ben' }), ...Array.from({ length: 5 }, (_, i) => kedja([[Math.sin(i * 1.26) * 0.03, -0.12, 0.02 + Math.cos(i * 1.26) * 0.03, 0.026], [Math.sin(i * 1.26) * 0.052, -0.235, 0.03 + Math.cos(i * 1.26) * 0.048, 0.008]], { k: 0.02, del: 'ben' }))], 0.009);
      yield* yta(f, [kedja([[0, 0.02, -0.005, 0.04], [0, -0.004, 0.01, 0.036, 1.2]], { k: 0.02, del: 'ben' }), ...[[-0.42, 0.165], [0, 0.215], [0.42, 0.17]].flatMap(([v, l]) => { const p = (d, y, q) => [Math.sin(v) * d, y, Math.cos(v) * d, q]; return [kedja([p(0.02, -0.004, 0.026), p(l * 0.55, -0.013, 0.019), p(l, -0.017, 0.014)], { k: 0.014, del: 'ta' }), kedja([p(l, -0.012, 0.014), p(l + 0.038, -0.02, 0.005)], { k: 0.004, del: 'klo' })]; })], 0.0075);
    } else for (const [g, n] of [[b, 'ben'], [u, 'tars'], [f, 'fot']]) { const sp = led(g, 0, 0, 0); sp.scale.x = -1; for (const m of leder[n][0].children) if (m.isMesh) sp.add(m.clone()); }
    leder.ben.push(b); leder.tars.push(u); leder.fot.push(f);
  }
  const { sin, cos, max, PI } = Math, hojd = ([y, z], v) => y * cos(v) - z * sin(v);
  fig.userData.ga = (fas, styrka = 1) => {
    for (const i of [0, 1]) {
      const v = fas + i * PI, lyft = max(0, cos(v)) ** 1.5 * styrka;
      const a = -0.34 * sin(v) * styrka - 0.12 * lyft, b = -0.62 * lyft;
      leder.ben[i].rotation.x = a; leder.tars[i].rotation.x = b;
      leder.fot[i].rotation.x = -(a + b) + 0.5 * lyft + 0.22 * max(0, -sin(v)) ** 3 * styrka; // tårna hänger när foten förs fram
    }
    bal.rotation.set(0.02 + 0.015 * sin(2 * fas) * styrka, 0, 0.03 * cos(fas) * styrka);
    hals.rotation.set(0.05 * sin(2 * fas + 0.6) * styrka + (1 - styrka) * 0.12, 0.05 * sin(fas) * styrka + 0.18 * (1 - styrka), 0); // huvudet gungar i takt med stegen
    const ner = max(...[0, 1].map(i => { const a = leder.ben[i].rotation.x; const b = a + leder.tars[i].rotation.x, ta = b + leder.fot[i].rotation.x;
      return -hojd(L1, a) - hojd(L2, b) + max(0.032 * cos(ta), 0.03 * cos(ta) + 0.235 * sin(ta)); }));
    for (const g of leder.ben) g.position.y = ner;
    bal.position.y = ner + 0.12;
  };
  fig.userData.ga(0.9);
}

/** px: höjden eller längden i bildpunkter på bred och smal skärm. bygg: en generator som fyller gruppen. Källa för varje drag: docs/beslut/2026-12-25-levande-manniskor-4965.md. */
export const ARTER = {
  // Neandertalare: bred bål (Gómez-Olivencia m.fl. 2018), tung kropp, korta underben och underarmar (Holliday m.fl. 2025), i ett osytt skinn (Wales 2012, en modell)
  neanderthal: { px: [124, 96], bygg: fig => manniska(fig, {
    k: { hoft: 0.69, kna: 0.35, vrist: 0.075, axel: 1.1, bage: 0.835, hand: 0.625, axelbredd: 0.152, axelfall: 0.012, hoftbredd: 1.62, brostbredd: 1.7, grov: 1.16, hals: 0.105, fram: 0.022, arm: 0.16 },
    R: 0.07, huvudform: NEANDERTAL,
    // Skinnet: ett enda osytt stycke som hänger från axlarna, med en vikt kant över bröstet
    klader: H => [plagg([[0.42 - H, 0.222, 0.272, 0.012, 0.012], [0.56 - H, 0.208, 0.226, 0, 0.01], [0.7 - H, 0.192, 0.165, 0, 0.01], [0.86 - H, 0.182, 0.138, 0, 0.014], [0.98 - H, 0.186, 0.132, 0, 0.016], [1.09 - H, 0.17, 0.1, 0, 0.01], [1.145 - H, 0.09, 0.076, 0, 0.004]], { veck: { n: 7, djup: 0.02 }, del: 'skinn', k: 0.03 }),
      plagg([[0.84 - H, 0.206, 0.158, 0, 0.008], [0.95 - H, 0.206, 0.152, 0, 0.012], [1.06 - H, 0.212, 0.13, 0, 0.01], [1.115 - H, 0.198, 0.106, 0, 0.006], [1.155 - H, 0.12, 0.084, 0, 0.004]], { veck: { n: 5, djup: 0.02, fas: 2 }, rot: [0, 0, 0.1], pos: [0.03, 0.005, 0], del: 'over', k: 0.02 })],
    farger: { hud: hud(0xaa7b59), lapp: hud(0x935f4c), oga: oga(0x2c1a10, 0.39, 0.1, 0.07), har: har(0x6b4426), skinn: skinn(0x6f5439, 0.6), over: skinn(0x8a6d4a, 0.75), fot: skinn(0x59442f, 0.4) },
  }) },
  // Homo erectus: långa ben, bred och djup bröstkorg (Bastir m.fl. 2020 och 2022). Hud, hår och höftskynket har ingen källa: allt är en gissning
  erectus: { px: [126, 97], bygg: fig => manniska(fig, {
    k: { hoft: 0.77, kna: 0.405, vrist: 0.075, axel: 1.15, bage: 0.865, hand: 0.625, axelbredd: 0.146, axelfall: 0, hoftbredd: 1.42, brostbredd: 1.62, grov: 1.02, hals: 0.092, fram: -0.018, arm: 0.13 },
    R: 0.063, huvudform: ERECTUS,
    klader: H => [plagg([[0.56 - H, 0.182, 0.2, 0, 0.008], [0.68 - H, 0.172, 0.164, 0, 0.006], [0.8 - H, 0.16, 0.128, 0, 0.004], [0.86 - H, 0.146, 0.112, 0, 0.006]], { veck: { n: 6, djup: 0.018, fas: 1 }, del: 'skinn', k: 0.012 })],
    farger: { hud: hud(0x7d5237), lapp: hud(0x6f4334), oga: oga(0x1c110b, 0.38, 0.08, 0.063, 0x5f3c29), har: har(0x2b1d15), skinn: skinn(0x7b6146, 0.55), fot: hud(0x7d5237) },
  }) },
  // Homo sapiens: smalare bål och längre underben (Holliday m.fl. 2025), i sydda skinnkläder. Sylar och nålar visar att kläder syddes (Gilligan m.fl. 2024), snittet är en gissning
  sapiens: { px: [130, 100], bygg: fig => manniska(fig, {
    k: { hoft: 0.77, kna: 0.41, vrist: 0.075, axel: 1.165, bage: 0.88, hand: 0.635, axelbredd: 0.138, axelfall: 0, hoftbredd: 1.28, brostbredd: 1.42, grov: 0.96, hals: 0.075, fram: 0.012, arm: 0.1 },
    R: 0.067, huvudform: SAPIENS, ben: 'ben', arm: 'skinn',
    klader: H => [plagg([[0.58 - H, 0.17, 0.2, 0.004, 0.004], [0.7 - H, 0.152, 0.138, 0, 0.004], [0.86 - H, 0.128, 0.1, 0, 0.004], [0.92 - H, 0.127, 0.098, 0, 0.008], [1.05 - H, 0.146, 0.106, 0, 0.012], [1.15 - H, 0.136, 0.082, 0, 0.004], [1.205 - H, 0.066, 0.06, 0, 0]], { veck: { n: 6, djup: 0.009 }, del: 'skinn', k: 0.02 })],
    farger: { hud: hud(0x6e4329), lapp: hud(0x6a3b30), oga: oga(0x140c08, 0.36, 0.13, 0.067), har: har(0x1f1713), skinn: skinn(0x9a7750, 0.45), ben: skinn(0x7a5d40, 0.4), fot: skinn(0x4d3a28, 0.4) },
  }) },
};

// Bergsmoan: figuren och källan för varje drag står i docs/beslut/2026-12-25-utbredning-arter-4965.md
ARTER.moa = { px: [112, 66], bygg: moa };
// Djuren finns redan i js/figurer-djur.js: fram är +x, och de hämtas först när de behövs
ARTER.mammoth = { px: [96, 74], djur: 'woolly-mammoth' };
ARTER['giant-deer'] = { px: [116, 74], istid: 'giant-deer' };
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
  const ut = new THREE.Group(); ut.add(inre); if (vand) ut.rotation.y = Math.PI / 2; ut.scale.setScalar(k); ut.userData.ga = inre.userData.ga;
  return ut;
}
