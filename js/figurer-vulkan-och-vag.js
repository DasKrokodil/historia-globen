// Provlägena 3D-figurer och Animationer (#4904): vulkaner som får utbrott. Samma regler som i figurer.js: +y upp, +z fram, basen i y = 0,
// bredden ungefär 1. Illustrationer, inga rekonstruktioner och inte skalenliga. Vad varje form bygger på och vad som är tillagt står i
// docs/beslut/2026-12-25-figurer-vulkaner-4904.md. Inga människor, inget som blinkar.
// Varje form ställer in fig.userData.rorelse(utbrott, efter, ms): utbrott 0–1 är hur långt askmolnet har stigit, efter 0–1 hur mycket av vulkanen
// som har rasat, och ms driver molnets lugna vridning. Allt är en ren funktion av talen. Som stilla figur står den mitt i utbrottet.
import { stenDel, lada, stolpe } from './figurer-delar.js';
import { THREE } from './globe.js';

/** Händelsens figur (fältet figure) och formen som visas i dess animation (js/animationer/figur.js). Askan vid Don står som jordlager på sin plats, men animationen börjar vid vulkanen. */
export const RORLIGA = new Map([...['krakatoa', 'thera', 'tambora', 'hunga-tonga', 'vesuvius', 'samalas', 'pinatubo'].map(n => [`eruption-${n}`, `eruption-${n}`]), ['ash-layer', 'eruption-campi-flegrei'],
  ...['quake-subsidence', 'tsunami-seabed', 'tsunami-seawall', 'undersea-slide', 'ruined-church', 'ghost-forest', 'ship-on-roof'].map(n => [n, n])]);

const kl = x => Math.min(1, Math.max(0, x)), mjuk = (a, b, x) => { const t = kl((x - a) / (b - a)); return t * t * (3 - 2 * t); };

export function vulkanOchVag() {
  const HAV = 0x2c6e94, BERG = 0x6b5747, MORKT = 0x4c4038, GRONT = 0x66804a, GLOD = 0xd9642c, SVARTASK = 0x57504b, GRAASK = 0x8f8a83, VITANGA = 0xd9d5cc;
  const hav = (fig, r = 0.6) => stenDel(fig, stolpe(r, r, 0.05, 28), HAV, 0, 0.025, 0, false);
  const boll = (fig, r, farg) => stenDel(fig, new THREE.IcosahedronGeometry(r, 1), farg, 0, 0, 0, false);
  /** Ett berg med avhuggen topp och en matt glöd i kratern. */
  const kagla = (fig, rTopp, rBas, h, farg, x, z, y = 0.04) => {
    const g = new THREE.Group(); g.position.set(x, y, z); fig.add(g);
    stenDel(g, stolpe(rTopp, rBas, h, 11), farg, 0, h / 2, 0);
    stenDel(g, stolpe(rTopp * 0.75, rTopp * 0.75, 0.012, 11), GLOD, 0, h + 0.004, 0, false);
    return g;
  };
  /** Askmolnet: en pelare av tussar från (x, y0, z) och ett eller flera paraplyer: [höjd, radie, tjocklek]. Ger en funktion som ställer in det. */
  function moln(fig, { fran: [x, y0, z], topp, tjock = 0.075, farg, paraply, fler = [] }) {
    const N = 9, pelare = Array.from({ length: N }, (_, i) => ({ i, del: i / (N - 1), m: boll(fig, 1, farg) }));
    const kronor = paraply.map(([h, r, t]) => ({ h, r, t, m: [boll(fig, 1, farg), ...Array.from({ length: 9 }, () => boll(fig, 1, farg))] }));
    const sido = fler.map(([sx, sy, sz]) => Array.from({ length: 4 }, (_, i) => ({ a: [sx, sy, sz], del: i / 4, m: boll(fig, 1, farg) }))).flat(); // pelare som går ihop med den första
    return (u, ms) => {
      const hojd = y0 + (topp - y0) * mjuk(0, 0.75, u);
      for (const { i, del, m } of pelare) {
        const y = y0 + (hojd - y0) * del, vrid = i * 2.4 + ms * 0.00025;
        m.visible = u > 0.02;
        m.position.set(x + Math.sin(vrid) * 0.022, y, z + Math.cos(vrid) * 0.022);
        m.scale.setScalar(Math.max(0.001, tjock * (0.8 + 0.7 * del) * mjuk(0, 0.25, u)));
      }
      for (const { a, del, m } of sido) {
        const mal = y0 + 0.3; // där pelarna möts
        m.visible = u > 0.02;
        m.position.set(a[0] + (x - a[0]) * del, a[1] + (mal - a[1]) * del * mjuk(0, 0.4, u), a[2] + (z - a[2]) * del);
        m.scale.setScalar(Math.max(0.001, tjock * (0.65 + 0.3 * del) * mjuk(0, 0.25, u)));
      }
      for (const k of kronor) {
        const b = mjuk(0.75 * (k.h - y0) / (topp - y0) * 0.8, 1, u); // paraplyet breder ut sig när pelaren har nått dit
        k.m.forEach((m, i) => {
          const v = i / 9 * Math.PI * 2 + ms * 0.00012, r = i ? k.r * 0.66 * b : 0, s = Math.max(0.001, (i ? 0.42 : 0.62) * k.r * b);
          m.visible = b > 0.01;
          m.position.set(x + Math.sin(v) * r, k.h + (i % 2 ? 0.012 : -0.008), z + Math.cos(v) * r);
          m.scale.set(s, Math.max(0.001, k.t * b), s);
        });
      }
    };
  }
  // Skalv och vågor: ett genomskuret stycke hav och botten, sett från sidan. Höjderna är kraftigt överdrivna
  const DJUP = 0.5, VATTEN = 0x3d85ad, SAND = 0xb39a6b, BOTTEN = 0x7a6146, UNDER = 0x54483d;
  /** Ett stycke mark med profilen [x, y]..., från vänster till höger. */
  const mark = (fig, profil, farg, z = 0, djup = DJUP) => { const m = stenDel(fig, new THREE.ExtrudeGeometry(new THREE.Shape(profil.map(([a, b]) => new THREE.Vector2(a, b))), { depth: djup, bevelEnabled: false }), farg, 0, 0, z - djup / 2); return m; };
  /** Vattnet mellan x0 och x1. Ger en funktion som ställer in ytan yta(x) och bottnen botten(x); där ytan ligger under bottnen är det torrt. */
  function vatten(fig, x0, x1, botten, djup = DJUP - 0.02) {
    const N = 48, geo = new THREE.BufferGeometry(), pos = new Float32Array((N + 1) * 12), index = [];
    for (let i = 0; i < N; i++) { const a = i * 4, b = a + 4; index.push(a, b, a + 1, a + 1, b, b + 1, a + 2, b + 2, a, a, b + 2, b, a + 1, b + 1, a + 3, a + 3, b + 1, b + 3); } // ovansida, framsida, baksida
    index.push(0, 1, 2, 2, 1, 3, N * 4, N * 4 + 2, N * 4 + 1, N * 4 + 1, N * 4 + 2, N * 4 + 3);
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setIndex(index);
    const m = stenDel(fig, geo, VATTEN, 0, 0, 0, false);
    m.material.side = THREE.DoubleSide; m.material.transparent = true; m.material.opacity = 0.82; m.frustumCulled = false;
    return yta => {
      for (let i = 0; i <= N; i++) {
        const x = x0 + (x1 - x0) * i / N, b = botten(x) - 0.012, y = Math.max(b, yta(x)); // torrt: ytan ligger strax under marken
        for (const [j, h, z] of [[0, y, djup / 2], [1, y, -djup / 2], [2, b, djup / 2], [3, b, -djup / 2]]) pos.set([x, h, z], (i * 4 + j) * 3);
      }
      geo.attributes.position.needsUpdate = true;
    };
  }
  /** Höjden vid x på en profil [x, y]... */
  const langs = profil => x => { const n = profil.findIndex(q => q[0] >= x), i = n < 0 ? profil.length - 1 : Math.max(1, n), [a, b] = [profil[i - 1], profil[i]]; return a[1] + (b[1] - a[1]) * kl((x - a[0]) / (b[0] - a[0] || 1)); };
  const topp = (x, mitt, bredd) => Math.exp(-(((x - mitt) / bredd) ** 2));
  const hus = (fig, x, y, z, farg, b = 0.1, h = 0.07) => { const g = new THREE.Group(); g.position.set(x, y, z); fig.add(g); stenDel(g, lada(b, h, b * 0.8), farg, 0, h / 2, 0); const tak = stenDel(g, stolpe(0.001, b * 0.78, h * 0.75, 4), 0x7a4a38, 0, h * 1.37, 0); tak.rotation.y = Math.PI / 4; return g; };
  const klar = (fig, rorelse) => { fig.userData.rorelse = rorelse; rorelse(1, 0, 0); };

  return {
    // Krakatau 1883: en ö med tre vulkankäglor och svart askmoln. Efteråt är bara den södra tredjedelen kvar, med en brant där resten av kägeln fanns
    'eruption-krakatoa'(fig) {
      hav(fig);
      const norra = [kagla(fig, 0.05, 0.2, 0.17, MORKT, -0.3, 0.04), kagla(fig, 0.055, 0.22, 0.24, MORKT, -0.05, -0.02)];
      const sodra = kagla(fig, 0.05, 0.26, 0.42, BERG, 0.24, 0);
      const brant = stenDel(fig, new THREE.CylinderGeometry(0.05, 0.26, 0.42, 11, 1, false, 0, Math.PI), BERG, 0.24, 0.25, 0); // halva kägeln, med branten åt norr
      const vagg = new THREE.Shape([[-0.26, 0], [0.26, 0], [0.05, 0.42], [-0.05, 0.42]].map(([a, b]) => new THREE.Vector2(a, b)));
      const snitt = stenDel(fig, new THREE.ShapeGeometry(vagg), 0x8a6e58, 0.24, 0.04, 0);
      snitt.material.side = THREE.DoubleSide; snitt.rotation.y = -Math.PI / 2;
      const rita = moln(fig, { fran: [-0.05, 0.3, -0.02], topp: 1.1, farg: SVARTASK, paraply: [[1.1, 0.42, 0.1]] });
      klar(fig, (u, efter, ms) => {
        rita(u, ms);
        for (const g of norra) { g.position.y = 0.04 - 0.3 * efter; g.visible = efter < 0.98; }
        sodra.visible = efter < 0.5; brant.visible = snitt.visible = !sodra.visible;
      });
    },
    // Thera: en ö som en nästan sluten ring runt en lagun, öppen mot norr (bakåt), med en ö i mitten. Efteråt är mittön borta och ringen bruten
    'eruption-thera'(fig) {
      hav(fig, 0.64);
      const n = 17, sjunker = [];
      for (let i = 0; i < n; i++) {
        const v = Math.PI + 0.35 + i / (n - 1) * (Math.PI * 2 - 0.7), h = 0.13 + 0.05 * Math.sin(i * 1.9);
        const bit = stenDel(fig, stolpe(0.07, 0.115, h, 7), i % 3 ? 0x8a6a50 : 0xa08468, Math.sin(v) * 0.45, 0.04 + h / 2, Math.cos(v) * 0.45, false);
        bit.scale.set(1.15, 1, 1.15);
        if ([4, 5, 7].includes(i)) sjunker.push([bit, bit.position.y]); // ringen bröts i väster och sydväst
      }
      const mitten = kagla(fig, 0.05, 0.17, 0.13, MORKT, 0, 0);
      const rita = moln(fig, { fran: [0, 0.2, 0], topp: 1.1, farg: GRAASK, paraply: [[1.1, 0.42, 0.1]] });
      klar(fig, (u, efter, ms) => { rita(u, ms); mitten.position.y = 0.04 - 0.18 * efter; mitten.visible = efter < 0.98; for (const [b, y] of sjunker) { b.position.y = y - 0.25 * efter; b.visible = efter < 0.98; } });
    },
    // Tambora 1815: ett högt berg där tre pelare steg och gick ihop. Efteråt är toppen, en tredjedel av höjden, borta
    'eruption-tambora'(fig) {
      stenDel(fig, stolpe(0.58, 0.62, 0.05, 18), GRONT, 0, 0.025, 0);
      stenDel(fig, stolpe(0.19, 0.54, 0.38, 13), BERG, 0, 0.24, 0);
      stenDel(fig, stolpe(0.165, 0.165, 0.012, 13), GLOD, 0, 0.434, 0, false); // kalderans botten, dold tills toppen har rasat
      const topp = stenDel(fig, stolpe(0.06, 0.19, 0.19, 13), MORKT, 0, 0.525, 0);
      const rita = moln(fig, { fran: [0, 0.62, 0], topp: 1.22, tjock: 0.065, farg: SVARTASK, paraply: [[1.22, 0.45, 0.1]], fler: [[-0.13, 0.54, 0.06], [0.13, 0.54, 0.06]] });
      klar(fig, (u, efter, ms) => { rita(u, ms); topp.position.y = 0.525 - 0.2 * efter; topp.visible = efter < 0.98; });
    },
    // Hunga Tonga 2022: två smala öar som en låg vulkankägla hade fogat ihop, och ett moln med två paraplyer på olika höjd. Efteråt är käglan borta och öarna mindre
    'eruption-hunga-tonga'(fig) {
      hav(fig, 0.62);
      const oar = [];
      for (const [x, z, v, l] of [[-0.27, -0.12, 1.25, 1], [0.22, -0.2, -0.35, 0.85]]) { const o = stenDel(fig, stolpe(0.045, 0.085, 0.09, 7), 0x7d7a5a, x, 0.09, z); o.scale.set(0.85, 1, 2.3 * l); o.rotation.y = v; oar.push([o, l]); }
      const mitten = kagla(fig, 0.06, 0.24, 0.11, MORKT, 0, 0.02);
      const rita = moln(fig, { fran: [0, 0.18, 0.02], topp: 1.15, tjock: 0.085, farg: VITANGA, paraply: [[0.68, 0.3, 0.07], [1.02, 0.46, 0.09]] });
      klar(fig, (u, efter, ms) => { rita(u, ms); mitten.position.y = 0.04 - 0.16 * efter; mitten.visible = efter < 0.98; for (const [o, l] of oar) o.scale.set(0.85 - 0.25 * efter, 1, 2.3 * l * (1 - 0.45 * efter)); });
    },
    // Vesuvius 79: ett brett berg med en öppen kaldera i toppen (hur det såg ut före är osäkert), och ett moln som en pinje: en hög stam som grenar ut sig. Sedan rasar delar av molnet nedför sidorna
    'eruption-vesuvius'(fig) {
      stenDel(fig, stolpe(0.6, 0.64, 0.05, 18), GRONT, 0, 0.025, 0);
      stenDel(fig, stolpe(0.2, 0.56, 0.27, 13), 0x6f6350, 0, 0.18, 0);
      stenDel(fig, stolpe(0.13, 0.13, 0.012, 13), GLOD, 0, 0.32, 0, false);
      for (let i = 0; i < 8; i++) { const v = Math.PI - 1.35 + i / 7 * 2.7; stenDel(fig, stolpe(0.03, 0.065, 0.09 + 0.02 * Math.sin(i * 2), 6), BERG, Math.sin(v) * 0.17, 0.35, Math.cos(v) * 0.17, false); } // kalderans högre kant i norr
      const rita = moln(fig, { fran: [0, 0.32, 0], topp: 1.25, tjock: 0.06, farg: GRAASK, paraply: [[1.12, 0.34, 0.08], [1.25, 0.46, 0.09]] });
      fig.userData.efterVid = 2775; // det första raset kom kl. 18.45, knappt sex timmar in (data/animationer/vesuvius-79.json)
      const strommar = Array.from({ length: 18 }, (_, i) => ({ v: i * 2.4, del: (i % 6 + 1) / 6, m: boll(fig, 1, 0xa39a8e) }));
      klar(fig, (u, efter, ms) => {
        rita(u, ms);
        for (const { v, del, m } of strommar) {
          const ut = 0.16 + 0.4 * del * efter; // följer bergets sida ned
          m.visible = efter > 0.02;
          m.position.set(Math.sin(v) * ut, 0.345 - 0.27 * (ut - 0.16) / 0.36, Math.cos(v) * ut); m.scale.set(0.085, 0.045, 0.085).multiplyScalar(Math.max(0.001, mjuk(0, 0.4, efter)));
        }
      });
    },
    // Samalas 1257: det högre av två berg intill varandra. Efteråt är Samalas borta, med en vid kaldera i stället, och Rinjani står kvar i öster
    'eruption-samalas'(fig) {
      stenDel(fig, stolpe(0.6, 0.64, 0.05, 18), GRONT, 0, 0.025, 0);
      stenDel(fig, stolpe(0.27, 0.46, 0.19, 13), BERG, -0.12, 0.14, 0);
      stenDel(fig, stolpe(0.21, 0.21, 0.012, 13), 0x8a6e58, -0.12, 0.237, 0, false); // kalderans botten, dold tills berget har rasat
      const rinjani = kagla(fig, 0.035, 0.26, 0.46, MORKT, 0.3, 0.02), samalas = stenDel(fig, stolpe(0.055, 0.27, 0.35, 13), BERG, -0.12, 0.41, 0);
      rinjani.children[1].visible = false; // bara Samalas har utbrott
      const rita = moln(fig, { fran: [-0.12, 0.56, 0], topp: 1.25, tjock: 0.075, farg: VITANGA, paraply: [[1.25, 0.46, 0.1]] });
      klar(fig, (u, efter, ms) => { rita(u, ms); samalas.position.y = 0.41 - 0.38 * efter; samalas.visible = efter < 0.98; });
    },
    // Pinatubo 1991: ett grönt berg vars topp rasar ihop till en kaldera medan heta strömmar fyller dalarna med aska, så att sidorna blir grå
    'eruption-pinatubo'(fig) {
      stenDel(fig, stolpe(0.6, 0.64, 0.05, 18), GRONT, 0, 0.025, 0);
      const berg = stenDel(fig, stolpe(0.2, 0.54, 0.3, 11), GRONT, 0, 0.2, 0), gron = berg.material.color.clone(), gra = new THREE.Color(0xa9a297);
      for (let i = 0; i < 5; i++) stenDel(fig, stolpe(0.03, 0.1, 0.16, 6), 0x5c7043, Math.sin(i * 1.26 + 0.5) * 0.4, 0.12, Math.cos(i * 1.26 + 0.5) * 0.4, false); // åsar mellan dalarna
      stenDel(fig, stolpe(0.17, 0.17, 0.012, 11), 0x6f665d, 0, 0.352, 0, false);
      const topp = stenDel(fig, stolpe(0.07, 0.2, 0.13, 11), 0x5c7043, 0, 0.415, 0);
      const rita = moln(fig, { fran: [0, 0.46, 0], topp: 1.15, tjock: 0.1, farg: VITANGA, paraply: [[1.15, 0.52, 0.11]] });
      klar(fig, (u, efter, ms) => { rita(u, ms); berg.material.color.copy(gron).lerp(gra, efter); topp.position.y = 0.415 - 0.15 * efter; topp.visible = efter < 0.98; });
    },
    // Campi Flegrei för cirka 40 000 år sedan: vi har ingen källa för hur området såg ut före, så marken är platt. Efteråt har den sjunkit till en vid, avlång kaldera
    'eruption-campi-flegrei'(fig) {
      stenDel(fig, stolpe(0.62, 0.64, 0.04, 24), 0x4c4038, 0, 0.02, 0);
      const kant = new THREE.Shape(); kant.absellipse(0, 0, 0.62, 0.62, 0, Math.PI * 2);
      const hal = new THREE.Path(); hal.absellipse(0, 0, 0.4, 0.32, 0, Math.PI * 2); kant.holes.push(hal);
      const mark = stenDel(fig, new THREE.ExtrudeGeometry(kant, { depth: 0.12, bevelEnabled: false, curveSegments: 20 }), GRONT, 0, 0.04, 0); mark.rotation.x = -Math.PI / 2;
      const lock = stenDel(fig, stolpe(1, 1, 0.12, 28), GRONT, 0, 0.1, 0, false), oppning = stenDel(fig, stolpe(0.1, 0.1, 0.012, 14), GLOD, 0, 0.166, 0, false);
      lock.scale.set(0.4, 1, 0.32);
      const rita = moln(fig, { fran: [0, 0.17, 0], topp: 1.15, tjock: 0.1, farg: GRAASK, paraply: [[1.15, 0.52, 0.11]] });
      const gron = lock.material.color.clone(), gra = new THREE.Color(0x8f8a83);
      klar(fig, (u, efter, ms) => { rita(u, ms); lock.position.y = 0.1 - 0.09 * efter; oppning.position.y = 0.166 - 0.09 * efter; oppning.visible = efter < 0.98; lock.material.color.copy(gron).lerp(gra, efter); });
    },
    // Askan vid Don: ett uppskuret stycke jord med vulkanaskan som ett ljust lager, och bitar av slagen sten under det. Står stilla
    'ash-layer'(fig) {
      let y = 0;
      for (const [h, farg] of [[0.24, 0x5a4532], [0.09, 0x6d543c], [0.08, 0xd8d2c4], [0.17, 0x7a6146], [0.09, 0x4a3a2a]]) { stenDel(fig, new THREE.BoxGeometry(0.95, h, 0.5), farg, 0, y + h / 2, 0); y += h; }
      stenDel(fig, new THREE.BoxGeometry(0.97, 0.035, 0.52), GRONT, 0, y + 0.0175, 0, false);
      for (const [x, h, v] of [[-0.3, 0.2, 0.4], [-0.02, 0.13, -0.5], [0.27, 0.22, 1.1]]) { const flisa = stenDel(fig, new THREE.OctahedronGeometry(0.05), 0xb9b4a8, x, h, 0.25); flisa.scale.set(0.7, 1.3, 0.4); flisa.rotation.z = v; }
    },
    // Valdivia 1960: marken sjönk vid jordbävningen, och låga områden vid floden blev våtmark. Husen står kvar, i vatten
    'quake-subsidence'(fig) {
      const profil = [[-0.5, 0.26], [-0.12, 0.27], [-0.06, 0.17], [0.1, 0.17], [0.16, 0.26], [0.5, 0.34]];
      const land = new THREE.Group(); fig.add(land);
      mark(land, [[-0.5, 0], ...profil, [0.5, 0]].reverse(), BOTTEN);
      for (const [a, b, y, l] of [[-0.5, -0.13, 0.268, 0], [0.17, 0.5, 0.305, 0.235]]) stenDel(land, lada(Math.hypot(b - a, (b - a) * l), 0.02, DJUP), GRONT, (a + b) / 2, y, 0, false).rotation.z = Math.atan(l);
      hus(land, -0.38, 0.275, -0.1, 0xb98d5a); hus(land, -0.22, 0.275, 0.1, 0xa9764a); hus(land, 0.38, 0.32, 0, 0xb98d5a);
      for (const [x, y, z] of [[-0.42, 0.275, 0.15], [-0.2, 0.275, -0.16], [0.24, 0.29, 0.14], [0.27, 0.295, -0.14]]) { stenDel(land, stolpe(0.02, 0.026, 0.1, 5), 0x6e5238, x, y + 0.04, z, false); stenDel(land, stolpe(0.001, 0.055, 0.17, 7), 0x48603a, x, y + 0.15, z, false); }
      const ner = 0.085, b = langs(profil), stall = vatten(fig, -0.5, 0.5, x => b(x) + land.position.y, DJUP + 0.012);
      klar(fig, (u, efter, ms) => {
        land.position.y = ner * (1 - mjuk(0.15, 0.85, u));
        stall(x => ner + 0.222 + 0.003 * Math.sin(x * 22 + ms * 0.0012));
      });
    },
    // Indiska oceanen 2004: havsbottnen reser sig vid förkastningen, vattnet ovanför lyfts och två vågor går åt var sitt håll
    'tsunami-seabed'(fig) {
      stenDel(fig, lada(1, 0.04, DJUP), UNDER, 0, 0.02, 0, false);
      mark(fig, [[-0.5, 0.03], [-0.5, 0.17], [-0.06, 0.17], [0.5, 0.11], [0.5, 0.03]].reverse(), 0x5e5247); // plattan som glider in under
      const platta = mark(fig, [[-0.05, 0.17], [0.03, 0.2], [0.5, 0.25], [0.5, 0.05]].reverse(), SAND, 0, DJUP - 0.004);
      const lyft = u => 0.08 * mjuk(0.05, 0.35, u), stall = vatten(fig, -0.5, 0.5, x => 0.165);
      const y0 = 0.44;
      klar(fig, (u, efter, ms) => {
        const l = lyft(u), t = mjuk(0.05, 0.3, u), bort = 0.62 * kl((u - 0.3) / 0.7) + 0.4 * efter;
        platta.position.y = l;
        stall(x => y0 + 0.13 * t * (1 - efter) * (topp(x, 0.08 - bort, 0.13) + topp(x, 0.08 + bort, 0.13)) / (1 + topp(bort, 0, 0.1)) + 0.004 * Math.sin(x * 20 + ms * 0.0014));
      });
    },
    // Tōhoku 2011: vågen går över en havsmur. En förenklad mur och ett tomt hus, inte en bestämd plats
    'tsunami-seawall'(fig) {
      const profil = [[-0.5, 0.05], [-0.12, 0.13], [0.02, 0.19], [0.5, 0.22]];
      mark(fig, [[-0.5, 0], ...profil, [0.5, 0]].reverse(), BOTTEN);
      stenDel(fig, lada(0.33, 0.018, DJUP), GRONT, 0.33, 0.215, 0, false).rotation.z = 0.06;
      mark(fig, [[0, 0.16], [0.035, 0.37], [0.075, 0.37], [0.12, 0.16]].reverse(), 0xb9b5ab);
      const h = stenDel(fig, lada(0.15, 0.17, 0.2), 0xd6cdb8, 0.35, 0.3, -0.06); h.rotation.y = 0; stenDel(fig, lada(0.17, 0.02, 0.22), 0x59616a, 0.35, 0.39, -0.06);
      const havet = vatten(fig, -0.5, 0.055, langs(profil)), inne = vatten(fig, 0.055, 0.5, langs(profil), DJUP - 0.022);
      klar(fig, (u, efter, ms) => {
        const upp = mjuk(0.1, 0.7, u) * (1 - efter), over = mjuk(0.55, 1, u) * (1 - 0.85 * efter), vag = x => 0.004 * Math.sin(x * 20 - ms * 0.0014);
        havet(x => 0.25 + 0.17 * upp * (0.75 + 0.25 * mjuk(-0.5, 0.05, x)) + vag(x));
        inne(x => (over < 0.01 ? 0 : Math.max(0.19 + 0.09 * over + vag(x), 0.42 * upp * mjuk(0.16, 0.055, x)) - (x > 0.055 + 0.6 * over ? 1 : 0)));
      });
    },
    // Storegga: kanten av kontinentalsockeln brister och massorna glider ned mot djuphavet. Vattnet sjunker först över ärret och reser sig sedan
    'undersea-slide'(fig) {
      const fore = [[-0.5, 0.4], [-0.14, 0.38], [0.22, 0.1], [0.5, 0.07]], efterat = [[-0.5, 0.4], [-0.3, 0.39], [-0.26, 0.29], [0.1, 0.1], [0.5, 0.07]];
      mark(fig, [[-0.5, 0], ...efterat, [0.5, 0]].reverse(), BOTTEN);
      const fran = langs(fore), till = langs(efterat), N = 7;
      const block = Array.from({ length: N }, (_, i) => { const a = -0.28 + i / N * 0.46, b = a + 0.46 / N, h = Math.max(0.03, (fran((a + b) / 2) - till((a + b) / 2))); return { x: (a + b) / 2, h, b: b - a, i, m: stenDel(fig, lada(b - a, 1, DJUP + 0.01), i % 2 ? 0xe0c78c : 0xc9ab6e, 0, 0, 0) }; });
      const stall = vatten(fig, -0.5, 0.5, x => Math.min(till(x), 0.4));
      klar(fig, (u, efter, ms) => {
        const g = mjuk(0.1, 1, u);
        for (const { x, h, b, i, m } of block) {
          const nu = x + g * (0.24 + 0.02 * i), platt = 1 - 0.55 * g, hojd = h * platt; // massorna breder ut sig nedför sluttningen
          m.position.set(Math.min(0.45, nu), till(nu) + hojd / 2, 0); m.scale.set(1 + 0.25 * g, hojd, 1);
          m.rotation.z = -0.25 * Math.sin(Math.PI * g);
        }
        const sank = topp(u, 0.45, 0.25) * (1 - efter), ut = mjuk(0.15, 0.7, u) * (1 - efter), res = mjuk(0.5, 1, u) * (1 - efter); // vågen utåt börjar medan havet sjunker vid kusten
        stall(x => 0.55 - 0.08 * sank * topp(x, -0.22, 0.16) + 0.1 * (ut * topp(x, 0.12 + 0.18 * u, 0.13) + 0.7 * res * topp(x, -0.4, 0.1)) + 0.004 * Math.sin(x * 20 + ms * 0.0014));
      });
    },
    // Lissabon 1755: karmelitkyrkan. Taket över mittskeppet rasade och byggdes aldrig upp igen. Källorna skiljer sig om bågarna stod kvar eller byggdes efter skalvet
    'ruined-church'(fig) {
      const STEN = 0xcdbf9f, LJUS = 0xdfd3b8, TAK = 0xa8674a;
      stenDel(fig, lada(1, 0.05, 0.56), 0x9a8d73, 0, 0.025, 0);
      const bage = (bredd, hojd) => { const f = new THREE.Shape(); f.moveTo(-bredd / 2, 0); f.lineTo(-bredd / 2, hojd * 0.55); f.quadraticCurveTo(-bredd / 2, hojd * 0.85, 0, hojd); f.quadraticCurveTo(bredd / 2, hojd * 0.85, bredd / 2, hojd * 0.55); f.lineTo(bredd / 2, 0); return f; };
      const fasad = new THREE.Shape([[-0.24, 0], [0.24, 0], [0.24, 0.42], [0, 0.58], [-0.24, 0.42]].map(([a, b]) => new THREE.Vector2(a, b))); fasad.holes.push(bage(0.13, 0.24));
      const front = stenDel(fig, new THREE.ExtrudeGeometry(fasad, { depth: 0.05, bevelEnabled: false }), LJUS, 0.42, 0.05, 0); front.rotation.y = Math.PI / 2;
      stenDel(fig, lada(0.05, 0.4, 0.48), STEN, -0.45, 0.25, 0);
      for (const x of [-0.27, -0.09, 0.09, 0.27]) { // bågarna tvärs över mittskeppet
        const f = bage(0.46, 0.45), h = bage(0.36, 0.39); f.holes.push(h);
        stenDel(fig, new THREE.ExtrudeGeometry(f, { depth: 0.045, bevelEnabled: false }), LJUS, x, 0.05, 0).rotation.y = Math.PI / 2;
      }
      for (const z of [-0.23, 0.23]) stenDel(fig, lada(0.88, 0.14, 0.03), STEN, -0.01, 0.12, z);
      const tak = [-1, 1].map(sida => { const t = stenDel(fig, lada(0.86, 0.03, 0.32), TAK, 0, 0.53, sida * 0.125); t.rotation.x = sida * 0.55; return { sida, t }; });
      const sten = Array.from({ length: 12 }, (_, i) => { const m = stenDel(fig, new THREE.IcosahedronGeometry(0.035 + 0.012 * (i % 3), 0), i % 2 ? STEN : TAK, -0.36 + (i * 0.37 % 0.74), 0.07, -0.13 + (i * 0.17 % 0.27), false); return m; });
      klar(fig, u => {
        const ner = mjuk(0.35, 0.9, u);
        for (const { sida, t } of tak) { t.position.y = 0.53 - 0.42 * ner; t.rotation.x = sida * 0.55 * (1 - ner); t.visible = ner < 0.97; }
        for (const m of sten) { m.visible = ner > 0.9; }
      });
    },
    // Kaskadiazonen 1700: kustskogen sjönk ned i tidvattnet och dog. De döda, grå stammarna står kvar som en spökskog
    'ghost-forest'(fig) {
      const profil = [[-0.5, 0.06], [-0.34, 0.2], [0.3, 0.25], [0.5, 0.4]], land = new THREE.Group(); fig.add(land);
      mark(land, [[-0.5, 0], ...profil, [0.5, 0]].reverse(), BOTTEN);
      const b = langs(profil), GRA = new THREE.Color(0xc4beb2), BARK = new THREE.Color(0x6b4a34);
      stenDel(land, lada(0.64, 0.018, DJUP), GRONT, -0.02, 0.228, 0, false).rotation.z = 0.078;
      stenDel(land, lada(0.25, 0.018, DJUP), GRONT, 0.4, 0.328, 0, false).rotation.z = 0.64;
      const trad = [[-0.27, 0.13, 1], [-0.2, -0.13, 1.15], [-0.07, 0.05, 1.25], [0.05, -0.16, 1], [0.08, 0.17, 1.1], [0.2, 0, 1.2], [0.4, 0.14, 0.9], [0.43, -0.1, 1]].map(([x, z, k], i) => {
        const y = b(x), dor = i < 6;
        const stam = stenDel(land, stolpe(0.009, 0.024, 0.42 * k, 6), 0x6b4a34, x, y + 0.21 * k, z, false);
        const kronor = [0, 1, 2].map(n => stenDel(land, stolpe(0.001, (0.085 - 0.02 * n) * k, 0.17 * k, 7), 0x3f5f3c, x, y + (0.17 + 0.11 * n) * k, z, false));
        const grenar = dor ? [0, 1, 2].map(n => { const g = stenDel(land, stolpe(0.004, 0.006, 0.09, 4), 0xc4beb2, x, y + (0.2 + 0.07 * n) * k, z, false); g.rotation.set(0, n * 2.1, 1.2); return g; }) : [];
        return { dor, stam, kronor, grenar };
      });
      const stall = vatten(fig, -0.5, 0.5, x => b(x) + land.position.y, DJUP + 0.012);
      klar(fig, (u, efter, ms) => {
        const ner = mjuk(0.15, 0.55, u), dod = mjuk(0.6, 0.95, u);
        land.position.y = 0.11 * (1 - ner);
        for (const t of trad) if (t.dor) {
          t.stam.material.color.copy(BARK).lerp(GRA, dod);
          for (const k of t.kronor) { k.visible = dod < 0.95; k.scale.setScalar(1 - 0.8 * dod); }
          for (const g of t.grenar) g.visible = dod > 0.5;
        }
        stall(x => 0.285 + 0.003 * Math.sin(x * 22 + ms * 0.0012));
      });
    },
    // Alexandria 365: havet drar sig tillbaka och återvänder, och ett stort fartyg blir stående på ett hustak, som Ammianus Marcellinus skriver
    'ship-on-roof'(fig) {
      const profil = [[-0.5, 0.05], [-0.12, 0.1], [0, 0.17], [0.5, 0.19]];
      mark(fig, [[-0.5, 0], ...profil, [0.5, 0]].reverse(), SAND);
      const VAGG = 0xd9c9a4;
      for (const [x, z, w, h, d] of [[0.24, 0.03, 0.34, 0.2, 0.3], [0.41, -0.17, 0.15, 0.12, 0.14]]) { stenDel(fig, lada(w, h, d), VAGG, x, 0.17 + h / 2, z); stenDel(fig, lada(w + 0.02, 0.018, d + 0.02), 0xb98f66, x, 0.18 + h, z); }
      stenDel(fig, lada(0.05, 0.1, 0.005), 0x4a3a2a, 0.2, 0.23, 0.182, false); for (const x of [0.12, 0.32]) stenDel(fig, lada(0.035, 0.035, 0.005), 0x4a3a2a, x, 0.29, 0.182, false);
      // Skrovet: en skål med spetsig för och högre akter, en mast och ett hoprullat segel
      const skepp = new THREE.Group(); fig.add(skepp);
      const sida = new THREE.Shape(); sida.moveTo(-0.2, 0.1); sida.quadraticCurveTo(-0.17, 0, -0.08, 0); sida.lineTo(0.09, 0); sida.quadraticCurveTo(0.18, 0.01, 0.22, 0.13); sida.quadraticCurveTo(0, 0.06, -0.2, 0.1);
      const skrov = stenDel(skepp, new THREE.ExtrudeGeometry(sida, { depth: 0.09, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.025, bevelSegments: 2 }), 0x7a5232, 0, 0, -0.045);
      skrov.castShadow = false;
      stenDel(skepp, stolpe(0.008, 0.011, 0.3, 6), 0x5a3c24, 0, 0.21, 0, false);
      const ra = stenDel(skepp, stolpe(0.014, 0.014, 0.26, 6), 0xe5dcc4, 0, 0.32, 0, false); ra.rotation.x = Math.PI / 2; ra.rotation.z = 0.5;
      const havet = vatten(fig, -0.5, 0.5, langs(profil));
      klar(fig, (u, efter, ms) => {
        const ut = mjuk(0.05, 0.3, u) * (1 - mjuk(0.4, 0.55, u)), in_ = mjuk(0.45, 0.75, u) * (1 - Math.max(mjuk(0.86, 1, u), efter)), vag = x => 0.004 * Math.sin(x * 20 - ms * 0.0014);
        const yta = 0.155 - 0.095 * ut + 0.275 * in_;
        havet(x => yta + vag(x));
        const resa = mjuk(0.55, 0.82, u); // vattnet bär fartyget in över taket och lämnar det där
        skepp.position.set(-0.3 + 0.53 * resa, Math.max(0.07, resa > 0.95 ? 0.4 : Math.max(yta - 0.035, 0)), 0.03);
        skepp.rotation.z = -0.1 * ut + 0.09 * mjuk(0.82, 0.95, u);
      });
    },
  };
}
