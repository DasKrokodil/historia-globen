// Provläget 3D-figurer (#4494, ?prova=figurer): figurer som objekt ovanpå klotet. Kartbilden är oförändrad (beslut 1 och 4).
// (1) små skepp på resor vars etapp har ett källbelagt färdsätt mode "ship" (#2598, #2600), (2) en puls där en etapp slutar,
// (3) knappen Följ skeppet, (4) en pärla som glider längs Samtidigt-bågarna en gång när de tänds. Skeppen är egna enkla former
// byggda i koden, alltså illustrationer och inga rekonstruktioner. Utan provläget hämtas inte ens modulen.
// Läget räknas ur vägen och året (linjelagret), inte ur en egen klocka. Lugn rörelse och prefers-reduced-motion: skeppet står
// stilla, ingen puls och ingen pärla, och kameran hoppar direkt.
// (5) Spela resan (#4679): följer resan, så att tiden räknas i dagar, och ger varje sjöetapp LEG_SECONDS sekunder.
// (6) Det platta skeppstecknet döljs för de skepp som ritas i 3D (inte i Platt karta, där inga 3D-skepp finns).
// (7) Stilla figurer (#4681, #4695): händelser med fältet figure får en figur i markörens ställe, högst MAX_STILLA samtidigt.
// Hur de står på marken (lutning och skugga) ligger i js/figurer-mark.js (#4906).
import { THREE, R, latLonToVec3 } from './globe.js';
import { CAT, edtfHasDays, loadEventDetails } from './model.js';
import { ui } from './i18n.js';
import { FARDER } from './figurer-farder.js';
import { stenDel, lada, stolpe, halvklot } from './figurer-delar.js';
import { uppfinningar } from './figurer-uppfinningar.js';
import { skulpturer } from './figurer-skulpturer.js';
import { uppfinningarA } from './figurer-uppf-a.js';
import { restRymd } from './figurer-rest-rymd.js';
import { restBygg } from './figurer-rest-bygg.js';
import { restOvrigt } from './figurer-rest-ovrigt.js';
import { restSaknade } from './figurer-rest-saknade.js';
import { kanda } from './figurer-kanda.js';
import { restUnder } from './figurer-rest-under.js';
import { himmel } from './figurer-himmel.js';
import { uppfinningarB } from './figurer-uppf-b.js';
import { uppfinningarC } from './figurer-uppf-c.js';
import { rymdOchTeknik } from './figurer-rymd-och-teknik.js';
import { krigare } from './figurer-krigare.js';
import { karnkraftverk } from './figurer-kraftverk.js';
import { stortbombplanIFlykt } from './figurer-sjoslag.js';
import { serierA } from './figurer-serier-a.js';
import { vandraren } from './figurer-vandrare.js';
import { MARK, markskugga, stallPaMarken } from './figurer-mark.js';

const SHIP_PX = 42;        // skeppets längd på skärmen
const MAX_SHIPS = 8, MAX_SHIPS_NARROW = 4;
const PULSE_MS = 1400, BEAD_MS = 1800;
const LEG_SECONDS = 7;     // Spela resan (#4679): så lång tid tar en sjöetapp, oberoende av vald fart
const GAP_SECONDS = 1;     // liggetiden i hamn mellan två etapper
const TILT_DEG = 16;       // följekameran siktar så här långt söder om skeppet, så att det ses lite snett
const TONA_MS = 400;       // en krigare tonar in i full höjd: en människa ska inte dras ut från platt (#4906)
const RISE_MS = 3000;      // en stilla figur reser sig så länge när dess händelse kommer i bild (#4681)
const TRYCK_MIN = 44;      // px: minsta tryckyta för en figur
const FIGUR_ANDEL = 0.075; // en stilla figurs bredd som andel av klotets radie på skärmen
const narrow = matchMedia('(max-width: 760px)');
const reducerad = matchMedia('(prefers-reduced-motion: reduce)');
const UP = new THREE.Vector3(0, 1, 0);

/** Skeppets delar. +z är fören, +y masterna, längden är 1. */
function byggSkepp(farg) {
  const skepp = new THREE.Group();
  const lambert = (color, extra) => new THREE.MeshLambertMaterial({ color, side: THREE.DoubleSide, ...extra });
  const del = (geo, mat, x = 0, y = 0, z = 0) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    skepp.add(m);
    return m;
  };
  const skrov = new THREE.Shape();
  skrov.moveTo(-0.16, -0.46); skrov.lineTo(0.16, -0.46); skrov.quadraticCurveTo(0.24, 0.1, 0, 0.54); skrov.quadraticCurveTo(-0.24, 0.1, -0.16, -0.46);
  const geo = new THREE.ExtrudeGeometry(skrov, { depth: 0.16, bevelEnabled: false });
  geo.rotateX(Math.PI / 2); // formens y blir z (framåt) och djupet går nedåt
  del(geo, lambert(0x5a3b1e), 0, 0.16, 0);
  del(new THREE.BoxGeometry(0.3, 0.09, 0.2), lambert(0x6e4a26), 0, 0.2, -0.34); // akterkastellet
  const mastMat = lambert(0x3b2813), segelMat = lambert(0xf1e3c0, { emissive: 0x3a3426 });
  for (const [z, hojd, bredd] of [[0.1, 0.78, 0.5], [-0.24, 0.6, 0.36]]) {
    del(new THREE.CylinderGeometry(0.018, 0.022, hojd, 6), mastMat, 0, 0.16 + hojd / 2, z);
    const segel = new THREE.PlaneGeometry(bredd, hojd * 0.55, 8, 1);
    const p = segel.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, 0.11 * (1 - (2 * p.getX(i) / bredd) ** 2)); // seglet buktar framåt
    segel.computeVertexNormals();
    del(segel, segelMat, 0, 0.16 + hojd * 0.62, z);
  }
  const vimpel = new THREE.BufferGeometry();
  vimpel.setAttribute('position', new THREE.Float32BufferAttribute([0, 0.96, 0.1, 0, 0.87, 0.1, 0, 0.915, -0.18], 3));
  vimpel.computeVertexNormals();
  del(vimpel, lambert(farg));
  // Kölvattnet: två tunna streck bakåt, bara medan uppspelningen går
  const vatten = new THREE.BufferGeometry();
  vatten.setAttribute('position', new THREE.Float32BufferAttribute([-0.1, 0.02, -0.46, -0.34, 0.02, -1.05, -0.06, 0.02, -0.5, 0.1, 0.02, -0.46, 0.34, 0.02, -1.05, 0.06, 0.02, -0.5], 3));
  const kol = del(vatten, new THREE.MeshBasicMaterial({ color: 0xecdfc2, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false }));
  skepp.userData.kol = kol;
  return skepp;
}

/**
 * Stilla figurer (#4681, #4695): händelsens fält figure väljer formen. +y är upp, +z fram, basen ligger i y = 0 och bredden är
 * ungefär 1. Formerna är förenklade efter händelsernas egna foton och är illustrationer, inga rekonstruktioner.
 */
export const FORMER = {
  // Åttondelsnot (#4723): snett ovalt nothuvud, skaft och flagga
  'music-note'(fig) {
    const mork = 0x33261a;
    const huvud = stenDel(fig, new THREE.SphereGeometry(0.24, 16, 10), mork, -0.12, 0.2, 0, false);
    huvud.scale.set(1.25, 0.8, 0.6);
    huvud.rotation.z = 0.35;
    stenDel(fig, stolpe(0.035, 0.035, 0.95, 8), mork, 0.14, 0.7, 0, false);
    const flagga = new THREE.Shape();
    flagga.moveTo(0, 0); flagga.quadraticCurveTo(0.06, -0.22, 0.3, -0.34); flagga.quadraticCurveTo(0.42, -0.5, 0.28, -0.7);
    flagga.quadraticCurveTo(0.32, -0.5, 0.18, -0.42); flagga.quadraticCurveTo(0.06, -0.34, 0, -0.32);
    const geo = new THREE.ExtrudeGeometry(flagga, { depth: 0.06, bevelEnabled: false });
    geo.translate(0, 0, -0.03);
    stenDel(fig, geo, mork, 0.15, 1.17, 0, false);
  },
  // Flygel (#4723): svängd kropp med uppfällt lock, klaviatur framtill och tre ben
  'grand-piano'(fig) {
    const lack = 0x3a2a1c;
    const form = new THREE.Shape(); // sedd uppifrån, klaviaturen vid y = 0
    form.moveTo(-0.5, 0); form.lineTo(0.5, 0); form.lineTo(0.5, 0.35); form.quadraticCurveTo(0.42, 0.62, 0.12, 0.72);
    form.quadraticCurveTo(-0.04, 0.98, -0.28, 1.0); form.quadraticCurveTo(-0.5, 0.98, -0.5, 0.8);
    const skiva = h => { const g = new THREE.ExtrudeGeometry(form, { depth: h, bevelEnabled: false }); g.rotateX(-Math.PI / 2); return g; };
    stenDel(fig, skiva(0.16), lack, 0, 0.34, 0.35);
    const lock = stenDel(fig, skiva(0.03), 0x5a3f28, 0.02, 0.52, 0.35); // uppfällt från den raka långsidan till vänster
    lock.geometry.translate(0.5, 0, 0); lock.children[0].geometry.translate(0.5, 0, 0);
    lock.position.x = -0.5; lock.rotation.z = 0.6;
    stenDel(fig, lada(0.94, 0.06, 0.16), 0xf6f0e2, 0, 0.42, 0.43);
    for (let i = 0; i < 9; i++) stenDel(fig, lada(0.04, 0.03, 0.09), 0x1d150e, -0.4 + i * 0.1, 0.46, 0.4, false);
    for (const [x, z] of [[-0.42, 0.28], [0.42, 0.28], [-0.28, -0.5]]) stenDel(fig, stolpe(0.045, 0.03, 0.34, 8), lack, x, 0.17, z, false);
  },
  pyramid(fig) {
    const geo = new THREE.ConeGeometry(Math.SQRT1_2, 0.64, 4, 1);
    geo.rotateY(Math.PI / 4);
    geo.translate(0, 0.32, 0);
    stenDel(fig, geo, 0xd9bd82);
  },
  // Stenring med liggande överstenar
  'stone-circle'(fig) {
    for (let i = 0; i < 10; i++) {
      const v = i / 10 * Math.PI * 2, r = 0.42;
      stenDel(fig, lada(0.13, 0.34, 0.09), 0xb9b4a6, Math.sin(v) * r, 0.17, Math.cos(v) * r).rotation.y = v;
      if (i % 3 !== 2) {
        const m = v + Math.PI / 10;
        stenDel(fig, lada(0.28, 0.08, 0.1), 0xa9a496, Math.sin(m) * r * 0.97, 0.38, Math.cos(m) * r * 0.97).rotation.y = m;
      }
    }
  },
  // Fem tempeltorn på en terrass, det högsta i mitten
  'temple-towers'(fig) {
    stenDel(fig, lada(1.1, 0.14, 0.8), 0x9c8566, 0, 0.07, 0);
    for (const [x, z, h] of [[0, 0, 0.66], [-0.33, 0.22, 0.42], [0.33, 0.22, 0.42], [-0.33, -0.22, 0.42], [0.33, -0.22, 0.42]]) {
      stenDel(fig, stolpe(0.1, 0.11, h * 0.35, 8), 0xa89070, x, 0.14 + h * 0.175, z);
      stenDel(fig, stolpe(0.015, 0.11, h * 0.65, 8), 0xb59c78, x, 0.14 + h * 0.675, z);
    }
  },
  // Kupolbyggnad utan minareter (händelsen gäller bygget på 500-talet)
  'domed-church'(fig) {
    stenDel(fig, lada(0.95, 0.3, 0.7), 0xd39a7c, 0, 0.15, 0);
    stenDel(fig, stolpe(0.3, 0.3, 0.14, 16), 0xc98f72, 0, 0.37, 0);
    stenDel(fig, halvklot(0.31), 0x9aa6ad, 0, 0.44, 0, false).scale.y = 0.75;
    for (const x of [-0.34, 0.34]) stenDel(fig, halvklot(0.15), 0x9aa6ad, x, 0.3, 0.14, false);
    stenDel(fig, stolpe(0.008, 0.015, 0.16, 5), 0xd6b06a, 0, 0.74, 0, false);
  },
  // Vit kupol på en sockel med fyra smala torn
  'white-dome'(fig) {
    stenDel(fig, lada(1.05, 0.1, 1.05), 0xe4ddd0, 0, 0.05, 0);
    stenDel(fig, lada(0.55, 0.32, 0.55), 0xf4efe4, 0, 0.26, 0);
    stenDel(fig, lada(0.18, 0.22, 0.02), 0x8d8478, 0, 0.21, 0.285, false);
    stenDel(fig, stolpe(0.17, 0.17, 0.1, 14), 0xf4efe4, 0, 0.47, 0);
    stenDel(fig, new THREE.SphereGeometry(0.21, 14, 10), 0xfbf7ee, 0, 0.66, 0, false);
    stenDel(fig, stolpe(0.005, 0.03, 0.18, 6), 0xd6b06a, 0, 0.93, 0, false);
    for (const [x, z] of [[-0.46, -0.46], [0.46, -0.46], [-0.46, 0.46], [0.46, 0.46]]) {
      stenDel(fig, stolpe(0.035, 0.05, 0.62, 8), 0xf4efe4, x, 0.41, z);
      stenDel(fig, halvklot(0.055), 0xfbf7ee, x, 0.72, z, false);
    }
  },
  // Moai: en hög stenfigur med framskjutande panna, näsa och haka, på en plattform
  moai(fig) {
    stenDel(fig, lada(0.8, 0.1, 0.45), 0x7f7568, 0, 0.05, 0);
    stenDel(fig, stolpe(0.19, 0.26, 0.38, 6), 0x8f8270, 0, 0.29, 0);
    stenDel(fig, lada(0.32, 0.46, 0.26), 0x9d8f7b, 0, 0.71, 0);
    stenDel(fig, lada(0.36, 0.08, 0.12), 0x8a7d6a, 0, 0.86, 0.13);
    stenDel(fig, lada(0.08, 0.22, 0.12), 0xa89a85, 0, 0.71, 0.16);
    stenDel(fig, lada(0.22, 0.07, 0.08), 0x8a7d6a, 0, 0.53, 0.14);
  },
  // Stora Zimbabwe: koniskt stentorn innanför en böjd mur
  'conical-tower'(fig) {
    stenDel(fig, stolpe(0.13, 0.22, 0.7, 12), 0x9a917f, 0, 0.35, 0);
    for (let i = 0; i < 11; i++) {
      const v = Math.PI * 0.55 + i / 11 * Math.PI * 1.75; // muren går nästan runt, öppen snett framåt
      stenDel(fig, lada(0.24, 0.26, 0.09), 0x877e6c, Math.sin(v) * 0.47, 0.13, Math.cos(v) * 0.47).rotation.y = v;
    }
  },
  // Aksum: hög, smal stele med rundad topp och falsk dörr nertill
  stele(fig) {
    stenDel(fig, lada(0.66, 0.1, 0.42), 0x8d8478, 0, 0.05, 0);
    stenDel(fig, lada(0.26, 1.18, 0.14), 0xc9c2b2, 0, 0.69, 0);
    const topp = stenDel(fig, new THREE.CylinderGeometry(0.13, 0.13, 0.14, 14, 1, false, -Math.PI / 2, Math.PI), 0xc9c2b2, 0, 1.28, 0);
    topp.rotation.x = -Math.PI / 2;
    stenDel(fig, lada(0.12, 0.2, 0.02), 0x6f665a, 0, 0.2, 0.075, false);
    for (const y of [0.5, 0.72, 0.94]) stenDel(fig, lada(0.2, 0.05, 0.02), 0x8d8478, 0, y, 0.075, false);
  },
  // Teotihuacan: bred trappstegspyramid med platt topp och en trappa framtill
  'step-pyramid'(fig) {
    for (const [i, b] of [1.1, 0.86, 0.64, 0.44].entries()) stenDel(fig, lada(b, 0.14, b), i % 2 ? 0xa48a68 : 0x8f7656, 0, 0.07 + i * 0.14, 0);
    for (let i = 0; i < 8; i++) stenDel(fig, lada(0.18, 0.07, 0.07), 0xd8c39a, 0, 0.035 + i * 0.07, 0.57 - i * 0.048, false);
  },
  // Machu Picchu: terrasser med små hus framför en brant, grön bergstopp
  'mountain-terraces'(fig) {
    stenDel(fig, new THREE.ConeGeometry(0.3, 0.95, 7), 0x5f7a45, 0.1, 0.475, -0.22);
    stenDel(fig, new THREE.ConeGeometry(0.22, 0.55, 6), 0x6d8850, -0.32, 0.275, -0.16);
    for (let i = 0; i < 3; i++) stenDel(fig, lada(1.05 - i * 0.2, 0.09, 0.62 - i * 0.16), 0xb7a380, 0, 0.045 + i * 0.09, 0.16 - i * 0.07);
    for (const x of [-0.24, 0.02, 0.26]) {
      stenDel(fig, lada(0.17, 0.11, 0.13), 0xcfc4ac, x, 0.325, 0.02);
      stenDel(fig, new THREE.ConeGeometry(0.12, 0.09, 4), 0x8a6a42, x, 0.425, 0.02).rotation.y = Math.PI / 4;
    }
  },
  // Dubbeldäckat plan: en förenklad, klassisk form (inte en rekonstruktion av Wright Flyer), så att den läses som ett flygplan
  // (DasKrokodil 2026-12-24). Två vingpar, kropp, stjärt, hjul och propeller i nosen, på en smal stolpe.
  biplane(fig) {
    const duk = 0xf6ead0, kropp = 0xa9432f, tra = 0x3b2813;
    stenDel(fig, stolpe(0.014, 0.02, 0.3, 6), tra, 0, 0.15, 0, false);
    const plan = new THREE.Group();
    plan.position.y = 0.48;
    plan.rotation.set(0.28, 0, -0.12, 'YXZ'); // nosen lite nedåt och en svag lutning, så att vingarna syns uppifrån
    fig.add(plan);
    const vinge = () => { // rundade vingspetsar
      const form = new THREE.Shape();
      form.moveTo(-0.52, -0.13); form.lineTo(0.52, -0.13); form.absarc(0.52, 0, 0.13, -Math.PI / 2, Math.PI / 2);
      form.lineTo(-0.52, 0.13); form.absarc(-0.52, 0, 0.13, Math.PI / 2, Math.PI * 1.5);
      const geo = new THREE.ExtrudeGeometry(form, { depth: 0.035, bevelEnabled: false, curveSegments: 6 });
      geo.rotateX(Math.PI / 2);
      return geo;
    };
    stenDel(plan, vinge(), duk, 0, 0.2, 0.1);
    stenDel(plan, vinge(), duk, 0, -0.07, 0.07);
    for (const x of [-0.42, 0.42]) stenDel(plan, stolpe(0.014, 0.014, 0.26, 5), tra, x, 0.05, 0.09, false);
    const skrov = stenDel(plan, stolpe(0.11, 0.035, 0.98, 10), kropp, 0, 0, -0.16); // bred fram, smal bak
    skrov.rotation.x = Math.PI / 2;
    stenDel(plan, stolpe(0.095, 0.11, 0.08, 10), 0x8d8478, 0, 0, 0.36).rotation.x = Math.PI / 2; // motorhuven
    stenDel(plan, lada(0.04, 0.46, 0.025), tra, 0, 0, 0.42, false).rotation.z = 0.6;             // propellern
    stenDel(plan, lada(0.52, 0.025, 0.17), duk, 0, 0.02, -0.6);                                  // stabilisatorn
    stenDel(plan, lada(0.025, 0.26, 0.17), kropp, 0, 0.14, -0.62);                               // fenan
    for (const x of [-0.14, 0.14]) {
      stenDel(plan, stolpe(0.012, 0.012, 0.16, 4), tra, x * 0.7, -0.14, 0.16, false);
      stenDel(plan, stolpe(0.075, 0.075, 0.04, 12), tra, x, -0.22, 0.16, false).rotation.z = Math.PI / 2;
    }
  },
  // Målning (DasKrokodil 2026-12-24): händelsens egen fria bild i en förgylld ram på en liten fot. Bilden är 4:3.
  painting(fig, e, klar) {
    const guld = 0xc79a4b, b = 1.3, h = b * 0.75, y = 0.12 + h / 2;
    stenDel(fig, lada(0.5, 0.06, 0.2), 0x5a3b1e, 0, 0.03, 0);
    stenDel(fig, lada(0.08, 0.1, 0.06), 0x5a3b1e, 0, 0.09, 0, false);
    for (const dy of [-1, 1]) stenDel(fig, lada(b + 0.16, 0.08, 0.1), guld, 0, y + dy * (h / 2 + 0.04), 0);
    for (const dx of [-1, 1]) stenDel(fig, lada(0.08, h, 0.1), guld, dx * (b / 2 + 0.04), y, 0);
    const duk = new THREE.Mesh(new THREE.PlaneGeometry(b, h), new THREE.MeshBasicMaterial({ color: 0x3b2813 }));
    duk.position.set(0, y, 0.02);
    fig.add(duk);
    // Utan fri bild än: en enkel landskapsskiss, så att ramen inte ser tom ut
    const skiss = [[0x8fb4d6, b, h, 0, y], [0x6d8850, b, h * 0.36, 0, y - h * 0.32], [0xf2d58a, h * 0.18, h * 0.18, b * 0.25, y + h * 0.22]]
      .map(([farg, bx, by, x, py], i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(bx, by), new THREE.MeshBasicMaterial({ color: farg })); m.position.set(x, py, 0.021 + i * 0.001); fig.add(m); return m; });
    // Bildens fil hör till händelsens långa fält, som hämtas per period när den behövs
    loadEventDetails([e]).then(() => e.image && new THREE.TextureLoader().load(e.image.file, bild => {
      bild.colorSpace = THREE.SRGBColorSpace;
      const del = BESKARNING[e.id]; // bilder med tomma kanter visas med mitten inzoomad
      if (del) { bild.repeat.set(del, del); bild.offset.set((1 - del) / 2, (1 - del) / 2); }
      duk.material.map = bild; duk.material.color.set(0xffffff); duk.material.needsUpdate = true;
      for (const s of skiss) s.visible = false;
      klar();
    })).catch(() => {}); // utan bild står ramen med mörk duk
  },
  // Latte: pelare med halvklotformad toppsten, i två rader
  'latte-stones'(fig) {
    for (const z of [-0.22, 0.22]) {
      for (const x of [-0.36, 0.04, 0.44]) {
        stenDel(fig, stolpe(0.065, 0.1, 0.42, 6), 0x8f887a, x, 0.21, z);
        stenDel(fig, halvklot(0.16), 0xb4ad9c, x, 0.56, z).rotation.x = Math.PI;
      }
    }
  },
  // Borobudur: trappade fyrkantiga plattformar, runda plattformar med små stupor och en stor kupol överst
  stupa(fig) {
    for (const [i, b] of [1.15, 0.94, 0.76].entries()) stenDel(fig, lada(b, 0.11, b), i % 2 ? 0x84807a : 0x6f6c66, 0, 0.055 + i * 0.11, 0);
    for (const [r, y, n] of [[0.3, 0.37, 10], [0.21, 0.45, 7]]) {
      stenDel(fig, stolpe(r, r, 0.08, 18), 0x8d8982, 0, y, 0);
      for (let i = 0; i < n; i++) stenDel(fig, new THREE.ConeGeometry(0.045, 0.11, 8), 0xa8a39a, Math.sin(i / n * Math.PI * 2) * (r - 0.045), y + 0.095, Math.cos(i / n * Math.PI * 2) * (r - 0.045), false);
    }
    stenDel(fig, halvklot(0.13), 0xbbb5aa, 0, 0.49, 0, false).scale.y = 1.2;
    stenDel(fig, stolpe(0.008, 0.035, 0.22, 8), 0xbbb5aa, 0, 0.73, 0, false);
  },
  // Colosseum som det står i dag: oval med rader av bågöppningar, ena sidan högre
  amphitheatre(fig) {
    const n = 22, rx = 0.56, rz = 0.44;
    for (let i = 0; i < n; i++) {
      const v = i / n * Math.PI * 2, x = Math.sin(v) * rx, z = Math.cos(v) * rz;
      const vinkel = Math.atan2(Math.sin(v) / rx, Math.cos(v) / rz), bit = new THREE.Group();
      const vaningar = i >= 9 && i <= 19 ? 3 : 2; // den höga yttermuren står bara kvar på ena sidan
      const h = vaningar * 0.15 + 0.04;
      stenDel(bit, lada(0.15, h, 0.07), 0xd8b98c, 0, h / 2, 0);
      for (let k = 0; k < vaningar; k++) stenDel(bit, lada(0.06, 0.09, 0.012), 0x4a3320, 0, 0.08 + k * 0.15, 0.037, false);
      bit.position.set(x, 0, z);
      bit.rotation.y = vinkel;
      fig.add(bit);
    }
    stenDel(fig, stolpe(0.3, 0.3, 0.03, 20), 0x9c8566, 0, 0.015, 0, false).scale.set(1.25, 1, 0.95);
  },
  // Osebergsskeppet: öppet skrov med höga stävar som rullar in sig, mast utan segel, på en sockel
  'viking-ship'(fig) {
    const tra = 0x4d3018;
    stenDel(fig, lada(0.5, 0.08, 0.3), 0x8d8478, 0, 0.04, 0);
    const skrov = new THREE.Shape();
    skrov.moveTo(-0.6, 0.34); skrov.quadraticCurveTo(0, -0.02, 0.6, 0.34); skrov.quadraticCurveTo(0, 0.2, -0.6, 0.34);
    const geo = new THREE.ExtrudeGeometry(skrov, { depth: 0.2, bevelEnabled: false });
    geo.translate(0, 0, -0.1);
    stenDel(fig, geo, tra, 0, 0.02, 0);
    for (const s of [-1, 1]) {
      const stav = new THREE.CatmullRomCurve3([[0.56, 0.34], [0.66, 0.46], [0.67, 0.62], [0.6, 0.68], [0.54, 0.64], [0.57, 0.59]].map(([x, y]) => new THREE.Vector3(s * x, y, 0)));
      stenDel(fig, new THREE.TubeGeometry(stav, 20, 0.032, 6), 0x6e4a26, 0, 0, 0, false);
    }
    stenDel(fig, stolpe(0.015, 0.02, 0.62, 6), 0x3b2813, 0, 0.5, 0, false);
    stenDel(fig, lada(0.4, 0.035, 0.035), 0xf1e3c0, 0, 0.72, 0);
  },
  // Akropolis: pelartempel med gavel på en hög klippa
  'column-temple'(fig) {
    stenDel(fig, stolpe(0.56, 0.66, 0.24, 9), 0x9c8a68, 0, 0.12, 0);
    stenDel(fig, lada(0.86, 0.06, 0.5), 0xe4d9be, 0, 0.27, 0);
    for (const z of [-0.2, 0.2]) for (let i = 0; i < 6; i++) stenDel(fig, stolpe(0.028, 0.032, 0.28, 8), 0xf1e8d2, -0.35 + i * 0.14, 0.44, z);
    stenDel(fig, lada(0.84, 0.06, 0.48), 0xe4d9be, 0, 0.61, 0);
    const gavel = new THREE.Shape(); gavel.moveTo(-0.42, 0); gavel.lineTo(0.42, 0); gavel.lineTo(0, 0.15);
    const geo = new THREE.ExtrudeGeometry(gavel, { depth: 0.46, bevelEnabled: false }); geo.translate(0, 0, -0.23);
    stenDel(fig, geo, 0xd9c9a4, 0, 0.64, 0);
  },
  // Förbjudna staden: hörntorn med dubbla svängda gula tak på en röd mur
  'palace-roofs'(fig) {
    stenDel(fig, lada(1.0, 0.18, 0.62), 0xa8988a, 0, 0.09, 0);
    const tak = (b, y) => {
      stenDel(fig, stolpe(b * 0.3, b * 0.75, 0.13, 4), 0xd99a2b, 0, y, 0).rotation.y = Math.PI / 4;
      for (const x of [-1, 1]) for (const z of [-1, 1]) stenDel(fig, new THREE.ConeGeometry(0.03, 0.09, 4), 0xd99a2b, x * b * 0.53, y - 0.02, z * b * 0.53, false);
    };
    stenDel(fig, lada(0.56, 0.2, 0.46), 0xa8382a, 0, 0.28, 0); tak(0.62, 0.45);
    stenDel(fig, lada(0.36, 0.15, 0.3), 0xa8382a, 0, 0.58, 0); tak(0.44, 0.72);
    stenDel(fig, stolpe(0.01, 0.025, 0.14, 6), 0xd6b06a, 0, 0.85, 0, false);
  },
  // Lalibela: kyrka huggen som ett kors, sedd snett uppifrån i sitt schakt
  'rock-church'(fig) {
    const tegel = 0x9a5a42;
    for (const [x, z, b, d] of [[0, -0.52, 1.14, 0.1], [-0.52, 0, 0.1, 0.94], [0.52, 0, 0.1, 0.94]]) stenDel(fig, lada(b, 0.34, d), 0x7a6450, x, 0.17, z);
    const kors = new THREE.Shape();
    const k = [[-0.13, -0.42], [0.13, -0.42], [0.13, -0.13], [0.42, -0.13], [0.42, 0.13], [0.13, 0.13], [0.13, 0.42], [-0.13, 0.42], [-0.13, 0.13], [-0.42, 0.13], [-0.42, -0.13], [-0.13, -0.13]];
    k.forEach(([x, y], i) => kors[i ? 'lineTo' : 'moveTo'](x, y));
    const geo = new THREE.ExtrudeGeometry(kors, { depth: 0.46, bevelEnabled: false }); geo.rotateX(-Math.PI / 2);
    stenDel(fig, geo, tegel);
    for (const b of [[0.5, 0.06], [0.06, 0.5]]) stenDel(fig, lada(b[0], 0.03, b[1]), 0xd9a07a, 0, 0.475, 0, false);
  },
  // Sydneyoperan: vita skalformade tak i två rader på en sockel
  'opera-shells'(fig) {
    stenDel(fig, lada(1.3, 0.12, 0.56), 0xb7957a, 0, 0.06, 0);
    for (const [x, z, s, r] of [[-0.36, 0.1, 0.62, 1], [-0.08, 0.1, 0.5, 1], [0.16, 0.1, 0.36, 1], [-0.18, -0.14, 0.5, 1], [0.42, 0, 0.34, -1]]) {
      const form = new THREE.Shape(); form.moveTo(-0.36, 0); form.quadraticCurveTo(-0.22, 0.75, 0.3, 1.0); form.quadraticCurveTo(0.14, 0.5, 0.24, 0);
      const geo = new THREE.ExtrudeGeometry(form, { depth: 0.22, bevelEnabled: false }); geo.translate(0, 0, -0.11); geo.scale(s * r, s, 1);
      stenDel(fig, geo, 0xfbf8f0, x, 0.12, z);
    }
  },
  // Saturn V: hög vit raket i steg med svarta band och fenor, på en platta
  rocket(fig) {
    stenDel(fig, lada(0.6, 0.06, 0.4), 0x8d8478, 0, 0.03, 0);
    for (const [r1, r2, h, y] of [[0.13, 0.13, 0.55, 0.36], [0.095, 0.13, 0.08, 0.675], [0.095, 0.095, 0.32, 0.875], [0.05, 0.095, 0.12, 1.095], [0.05, 0.05, 0.1, 1.205], [0, 0.05, 0.11, 1.31]]) stenDel(fig, stolpe(r1, r2, h, 12), 0xf6f3ea, 0, y, 0);
    for (const y of [0.16, 0.56, 0.74]) stenDel(fig, stolpe(y > 0.7 ? 0.098 : 0.133, y > 0.7 ? 0.098 : 0.133, 0.07, 12), 0x26221d, 0, y, 0, false);
    stenDel(fig, stolpe(0.006, 0.012, 0.18, 5), 0x8a2f1f, 0, 1.45, 0, false);
    for (let i = 0; i < 4; i++) { const v = i * Math.PI / 2 + Math.PI / 4; stenDel(fig, lada(0.12, 0.18, 0.02), 0x26221d, Math.cos(v) * 0.17, 0.15, Math.sin(v) * 0.17, false).rotation.y = -v; }
  },
  // Tidigt ånglok (Rocket): liggande gul panna, hög skorsten, stora drivhjul fram och små bak, på räls
  locomotive(fig) {
    const gul = 0xe0a92e, svart = 0x26221d;
    for (const z of [-0.14, 0.14]) stenDel(fig, lada(1.2, 0.035, 0.03), 0x6f665a, 0, 0.018, z, false);
    stenDel(fig, lada(0.9, 0.07, 0.24), 0x5a3b1e, -0.02, 0.3, 0);
    stenDel(fig, stolpe(0.17, 0.17, 0.52, 14), gul, 0.08, 0.49, 0).rotation.z = Math.PI / 2;
    stenDel(fig, stolpe(0.05, 0.06, 0.55, 10), 0xf6f3ea, 0.4, 0.86, 0);
    stenDel(fig, stolpe(0.075, 0.055, 0.08, 10), svart, 0.4, 1.17, 0);
    stenDel(fig, lada(0.2, 0.3, 0.24), 0x8a2f1f, -0.3, 0.48, 0);
    for (const z of [-0.16, 0.16]) for (const [x, r] of [[0.27, 0.23], [-0.33, 0.14]]) {
      stenDel(fig, new THREE.TorusGeometry(r - 0.03, 0.03, 6, 18), gul, x, r + 0.02, z, false);
      for (let i = 0; i < 4; i++) stenDel(fig, lada(2 * r - 0.08, 0.022, 0.02), gul, x, r + 0.02, z, false).rotation.z = i * Math.PI / 4;
    }
  },
  // Hadrianus mur: en stenmur med krön som slingrar sig över kullar, med ett torn
  'long-wall'(fig) {
    stenDel(fig, stolpe(0.6, 0.68, 0.08, 10), 0x6d8850, 0, 0.04, 0).scale.z = 0.7;
    const p = [[-0.6, 0.06], [-0.36, 0.2], [-0.12, -0.06], [0.14, -0.14], [0.36, 0.1], [0.6, 0.02]], h = [0.1, 0.2, 0.14, 0.24, 0.16, 0.1];
    for (let i = 0; i < p.length - 1; i++) {
      const [x0, z0] = p[i], [x1, z1] = p[i + 1], l = Math.hypot(x1 - x0, z1 - z0), y = (h[i] + h[i + 1]) / 2;
      const bit = new THREE.Group(); bit.position.set((x0 + x1) / 2, 0, (z0 + z1) / 2); bit.rotation.y = -Math.atan2(z1 - z0, x1 - x0); fig.add(bit);
      stenDel(bit, lada(l + 0.04, y + 0.12, 0.1), 0xc4bba6, 0, (y + 0.12) / 2 + 0.04, 0);
      for (const dx of [-l / 4, l / 4]) stenDel(bit, lada(0.07, 0.06, 0.11), 0xc4bba6, dx, y + 0.19, 0);
    }
    stenDel(fig, lada(0.18, 0.46, 0.18), 0xb3a98f, 0.14, 0.27, -0.14);
  },
  // Persepolis som ruinen står: höga kolonner och en port på en terrass
  columns(fig) {
    stenDel(fig, lada(1.15, 0.14, 0.6), 0xa88a62, 0, 0.07, 0);
    for (const [x, z, h] of [[-0.4, 0.1, 0.72], [-0.17, -0.1, 0.86], [0.05, 0.1, 0.8]]) {
      stenDel(fig, stolpe(0.038, 0.048, h, 8), 0xdcc39a, x, 0.14 + h / 2, z);
      stenDel(fig, lada(0.15, 0.08, 0.08), 0xc9ad82, x, 0.18 + h, z);
    }
    for (const x of [0.27, 0.51]) stenDel(fig, lada(0.11, 0.55, 0.2), 0xc9ad82, x, 0.415, 0);
    stenDel(fig, lada(0.38, 0.09, 0.22), 0xc9ad82, 0.39, 0.735, 0);
  },
  // Shwezigon: förgylld klockformad stupa på avsatser med spetsig topp och små hörnstupor
  'golden-stupa'(fig) {
    const guld = 0xe6b73c;
    for (const [i, b] of [1.05, 0.84, 0.66].entries()) stenDel(fig, lada(b, 0.1, b), 0xd7a632, 0, 0.05 + i * 0.1, 0);
    const profil = [[0.3, 0], [0.27, 0.08], [0.18, 0.18], [0.15, 0.3], [0.08, 0.4], [0.07, 0.48], [0.03, 0.62], [0.008, 0.86]];
    stenDel(fig, new THREE.LatheGeometry(profil.map(([r, y]) => new THREE.Vector2(r, y)), 16), guld, 0, 0.3, 0);
    for (const x of [-0.42, 0.42]) for (const z of [-0.42, 0.42]) stenDel(fig, new THREE.ConeGeometry(0.075, 0.24, 8), guld, x, 0.22, z);
  },
  // Haʻamonga: två höga kalkstensblock med en överligger
  trilithon(fig) {
    stenDel(fig, lada(0.86, 0.04, 0.4), 0x6d8850, 0, 0.02, 0);
    for (const x of [-0.27, 0.27]) stenDel(fig, lada(0.2, 0.8, 0.24), 0x9b978c, x, 0.44, 0);
    stenDel(fig, lada(0.82, 0.17, 0.2), 0x8a867c, 0, 0.82, 0);
  },
  // Göbekli Tepe: T-formade pelare i en ring med två höga i mitten
  't-pillars'(fig) {
    stenDel(fig, stolpe(0.6, 0.64, 0.07, 14), 0x9c8566, 0, 0.035, 0);
    const pelare = (x, z, h, v) => {
      const g = new THREE.Group(); g.position.set(x, 0.07, z); g.rotation.y = v; fig.add(g);
      stenDel(g, lada(0.09, h, 0.07), 0xe0d3b4, 0, h / 2, 0);
      stenDel(g, lada(0.24, 0.09, 0.08), 0xe0d3b4, 0, h + 0.045, 0);
    };
    for (let i = 0; i < 6; i++) { const v = i / 6 * Math.PI * 2 + 0.5; pelare(Math.sin(v) * 0.45, Math.cos(v) * 0.45, 0.27, v); }
    for (const x of [-0.14, 0.14]) pelare(x, 0, 0.55, 0.3);
  },
  // Vasa: högt örlogsskepp med hög akter, tre master och segel, på en sockel
  galleon(fig) {
    const tra = 0x6e4a26, duk = 0xf1e3c0;
    stenDel(fig, lada(0.6, 0.08, 0.3), 0x2f5d78, 0, 0.04, 0);
    const skrov = new THREE.Shape();
    [[-0.55, 0.52], [-0.34, 0.5], [-0.3, 0.34], [0.3, 0.32], [0.62, 0.44], [0.4, 0.1], [-0.4, 0.1]].forEach(([x, y], i) => skrov[i ? 'lineTo' : 'moveTo'](x, y));
    const geo = new THREE.ExtrudeGeometry(skrov, { depth: 0.22, bevelEnabled: false }); geo.translate(0, 0, -0.11);
    stenDel(fig, geo, tra);
    for (let i = 0; i < 6; i++) stenDel(fig, lada(0.045, 0.045, 0.235), 0xd6b06a, -0.26 + i * 0.1, 0.23, 0, false);
    for (const [x, h] of [[-0.3, 0.62], [0.02, 0.92], [0.33, 0.74]]) {
      stenDel(fig, stolpe(0.012, 0.016, h, 6), 0x3b2813, x, 0.3 + h / 2, 0, false);
      for (const [y, b, hs] of [[0.5, 0.23, 0.22], [0.82, 0.17, 0.17]]) stenDel(fig, lada(b, h * hs, 0.02), duk, x, 0.3 + h * y, 0.02);
    }
  },
  // Jellingestenen: stor rundad sten med runrader som streck (ingen påhittad text och ingen Kristusbild)
  runestone(fig) {
    stenDel(fig, stolpe(0.45, 0.5, 0.07, 10), 0x6d8850, 0, 0.035, 0);
    const form = new THREE.Shape();
    [[-0.36, 0], [0.4, 0], [0.38, 0.5], [0.2, 0.8], [-0.04, 0.92], [-0.28, 0.7], [-0.4, 0.34]].forEach(([x, y], i) => form[i ? 'lineTo' : 'moveTo'](x, y));
    const geo = new THREE.ExtrudeGeometry(form, { depth: 0.22, bevelEnabled: false }); geo.translate(0, 0, -0.11);
    stenDel(fig, geo, 0xa7a196, 0, 0.06, 0);
    for (const [y, b] of [[0.2, 0.62], [0.34, 0.62], [0.48, 0.6], [0.62, 0.48]]) stenDel(fig, lada(b, 0.045, 0.012), 0x8a3a2a, 0, y, 0.118, false);
  },
  // Sputnik 1: blankt klot med fyra långa bakåtriktade antenner, på en smal stolpe
  satellite(fig) {
    stenDel(fig, stolpe(0.014, 0.02, 0.3, 6), 0x3b2813, 0, 0.15, 0, false);
    stenDel(fig, new THREE.SphereGeometry(0.27, 16, 12), 0xdfe4e8, 0.2, 0.55, 0, false);
    for (const [dy, dz] of [[0.3, 0.3], [-0.3, 0.3], [0.3, -0.3], [-0.3, -0.3]]) {
      const bas = new THREE.Vector3(0.1, 0.55 + dy * 0.5, dz * 0.5), spets = new THREE.Vector3(-0.75, 0.55 + dy * 1.25, dz * 1.25), d = spets.clone().sub(bas);
      const a = stenDel(fig, stolpe(0.012, 0.012, d.length(), 5), 0xf1e3c0, 0, 0, 0, false);
      a.position.copy(bas).addScaledVector(d, 0.5);
      a.quaternion.setFromUnitVectors(UP, d.normalize());
    }
  },
  // Frihetsgudinnan: grön staty på hög sockel, facklan i höjd arm, taggig krona. Inget ansikte.
  'torch-statue'(fig) {
    const gron = 0x6fae9a;
    stenDel(fig, lada(0.62, 0.12, 0.5), 0xb7ad9a, 0, 0.06, 0);
    stenDel(fig, stolpe(0.2, 0.27, 0.42, 4), 0xc9bfa8, 0, 0.33, 0).rotation.y = Math.PI / 4;
    stenDel(fig, stolpe(0.09, 0.17, 0.52, 8), gron, 0, 0.8, 0);
    stenDel(fig, new THREE.SphereGeometry(0.085, 10, 8), gron, 0, 1.13, 0, false);
    for (let i = -2; i <= 2; i++) stenDel(fig, new THREE.ConeGeometry(0.02, 0.1, 4), gron, Math.sin(i * 0.55) * 0.12, 1.13 + Math.cos(i * 0.55) * 0.12, 0, false).rotation.z = -i * 0.55;
    stenDel(fig, stolpe(0.033, 0.045, 0.46, 6), gron, 0.18, 1.19, 0).rotation.z = -0.35;
    stenDel(fig, stolpe(0.065, 0.03, 0.09, 8), gron, 0.265, 1.43, 0);
    stenDel(fig, new THREE.ConeGeometry(0.05, 0.14, 8), 0xf2b632, 0.265, 1.54, 0, false);
    stenDel(fig, lada(0.11, 0.17, 0.05), gron, -0.14, 0.9, 0.08).rotation.z = 0.3;
  },
  // Faros fyr efter en senare teckning: tre våningar (fyrkantig, åttakantig, rund) på en muromgärdad grund, med eld
  lighthouse(fig) {
    const sten = 0xe4d9be;
    stenDel(fig, lada(0.95, 0.14, 0.7), 0xb7a380, 0, 0.07, 0);
    stenDel(fig, stolpe(0.22, 0.29, 0.66, 4), sten, 0, 0.47, 0).rotation.y = Math.PI / 4;
    stenDel(fig, lada(0.38, 0.05, 0.38), 0xc9ad82, 0, 0.82, 0);
    stenDel(fig, stolpe(0.1, 0.13, 0.36, 8), sten, 0, 1.02, 0);
    stenDel(fig, stolpe(0.055, 0.07, 0.2, 10), sten, 0, 1.3, 0);
    stenDel(fig, new THREE.ConeGeometry(0.07, 0.16, 8), 0xf2872a, 0, 1.48, 0, false);
  },
  // Burj Khalifa: smalt torn i avsatser som går runt i en spiral, med en lång spira
  skyscraper(fig) {
    stenDel(fig, lada(0.5, 0.05, 0.5), 0x8d8478, 0, 0.025, 0);
    for (let i = 0; i < 12; i++) {
      const v = i * Math.PI * 2 / 3, r = 0.14 * (1 - i / 12), h = 0.28 + i * 0.095;
      stenDel(fig, stolpe(0.045, 0.055, h, 8), 0xc3d3dc, Math.sin(v) * r, 0.05 + h / 2, Math.cos(v) * r);
    }
    stenDel(fig, stolpe(0.02, 0.04, 0.3, 8), 0xc3d3dc, 0, 1.45, 0);
    stenDel(fig, stolpe(0.004, 0.018, 0.36, 6), 0xdfe4e8, 0, 1.76, 0, false);
  },
  // Järntorn: fyra böjda ben med valv emellan, två avsatser och ett smalnande torn med fackverk (omgjord efter DasKrokodils prov)
  'iron-tower'(fig) {
    const farg = 0x7a5c41;
    // [höjd, halv bredd]: silhuetten kröker inåt mot toppen
    const profil = [[0, 0.4], [0.12, 0.31], [0.26, 0.235], [0.42, 0.175], [0.58, 0.128], [0.76, 0.092], [1.02, 0.06], [1.32, 0.036], [1.46, 0.03]];
    for (const [sx, sz] of [[1, 1], [-1, 1], [-1, -1], [1, -1]]) {
      const punkter = [], index = [];
      for (const [i, [y, w]] of profil.slice(0, 4).entries()) {
        const t = 0.14 - 0.022 * i; // benets tjocklek
        for (const [dx, dz] of [[0, 0], [t, 0], [t, t], [0, t]]) punkter.push(sx * (w - dx), y, sz * (w - dz));
        if (!i) continue;
        for (let k = 0; k < 4; k++) {
          const a = (i - 1) * 4 + k, b = (i - 1) * 4 + (k + 1) % 4;
          index.push(a, b, b + 4, a, b + 4, a + 4);
        }
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(punkter, 3));
      geo.setIndex(index);
      geo.computeVertexNormals();
      stenDel(fig, geo, farg).material.side = THREE.DoubleSide;
    }
    for (let i = 0; i < 4; i++) { // valven mellan benen
      const v = i * Math.PI / 2;
      const valv = stenDel(fig, new THREE.TorusGeometry(0.2, 0.025, 5, 14, Math.PI), farg, Math.sin(v) * 0.29, 0.07, Math.cos(v) * 0.29, false);
      valv.rotation.y = v;
    }
    // Tornet ovanför första avsatsen: kvadratiskt tvärsnitt efter samma profil
    const skaft = new THREE.LatheGeometry(profil.slice(3).map(([y, w]) => new THREE.Vector2(w * Math.SQRT2, y)), 4);
    skaft.rotateY(Math.PI / 4);
    stenDel(fig, skaft, farg);
    const streck = [];
    for (let i = 4; i < profil.length - 1; i++) { // kryss på alla fyra sidorna
      const [y0, w0] = profil[i - 1], [y1, w1] = profil[i];
      for (const [ax, az, bx, bz] of [[-1, 1, 1, 1], [1, 1, 1, -1], [1, -1, -1, -1], [-1, -1, -1, 1]]) {
        streck.push(ax * w0, y0, az * w0, bx * w1, y1, bz * w1, bx * w0, y0, bz * w0, ax * w1, y1, az * w1);
      }
    }
    const fackverk = new THREE.BufferGeometry();
    fackverk.setAttribute('position', new THREE.Float32BufferAttribute(streck, 3));
    fig.add(new THREE.LineSegments(fackverk, new THREE.LineBasicMaterial({ color: 0x2c1e10 })));
    stenDel(fig, lada(0.46, 0.06, 0.46), farg, 0, 0.43, 0);
    stenDel(fig, lada(0.24, 0.045, 0.24), farg, 0, 0.77, 0);
    stenDel(fig, lada(0.1, 0.06, 0.1), farg, 0, 1.47, 0);
    stenDel(fig, stolpe(0.006, 0.016, 0.2, 6), farg, 0, 1.6, 0, false);
  },
};

Object.assign(FORMER, FARDER); // det som färdas i resorna och animationerna
for (const f of [
  uppfinningar,
  uppfinningarA,
  uppfinningarB,
  uppfinningarC,
  skulpturer,
  restRymd,
  restBygg,
  restOvrigt,
  restUnder,
  restSaknade,
  kanda,
  rymdOchTeknik,
  serierA,
]) Object.assign(FORMER, f({ stenDel, lada, stolpe, halvklot })); // uppfinningar och teknik
const KRIGARE = krigare(); // krigartyper: raden i provmärkningen säger vad figuren visar
Object.assign(FORMER, KRIGARE);
FORMER['nuclear-plant'] = fig => karnkraftverk(fig, { mark: false }); // provläget lägger sin egen skugga; delas av animationen nedfall (#4904)
FORMER['dive-bomber'] = stortbombplanIFlykt; // samma plan som i försöket krig3d (#4904)
Object.assign(FORMER, himmel()); // det som syns på himlen (#4904)
// En stor att granska och bredvid en i brickans storlek i resan (34 px), ute på Atlanten, där inga markörer täcker dem. Platsen betyder inget: det är bara där man granskar figuren
const VANDRARE_PX = 88, VANDRARE_LITEN = 34, VANDRARE_PLATS = [-34, 24], VANDRARE_LITEN_PLATS = [-21, 24], VANDRARE_VRID = -0.55; // snett från sidan: käppen och säcken syns

// Så stor del av bilden (från mitten) visas i ramen, när hela bilden skulle bli en smal remsa
const BESKARNING = { 'sixtinska-kapellets-tak': 0.47, 'codex-zouche-nuttall': 0.6,
  'hallristningarna-i-alta': 0.5, 'elisabethfloden-1421': 0.74, 'klodvig-dops-i-reims': 0.5, garimaevangelierna: 0.58 };

// Så många radianer vrids figuren från rakt framifrån, där 0,5 inte passar
export const VRIDNING = {
  'nuclear-plant': -0.42,
  'dive-bomber': 0.6,
  'square-caravel': -0.35,
  'castled-carrack': -0.35,
  'ortelius-carrack': -0.35,
  'hokulea-canoe': -0.45,
  viking: 0.2,
  legionary: 0.2,
  samurai: 0.25,
  mamluk: 0.15,
  'jaguar-warrior': 0.2,
  'zulu-warrior': 0.15,
  gurkha: 0.15,
  janissary: 0.45,
  'conical-tower': 0,
  'viking-ship': 0.15,
  biplane: 0.75,
  painting: 0,
  galleon: 0.25,
  locomotive: 0.25,
  'torch-statue': 0,
  runestone: 0.3,
  satellite: 0.2,
  trilithon: 0.4,
  'long-wall': 0.2,
  wheel: 0.4,
  'printing-press': 0.3,
  telescope: 0.25,
  'bullet-train': 0.25,
  'motor-wagon': 0.25,
  'steam-engine': 0.2,
  'radio-masts': 0.2,
  'film-projector': 0.3,
  gears: 0.15,
  cow: 0.25,
  'sextant-arc': 0.15,
  'mobile-phone': 0.35,
  'opera-shells': 0.2,
  columns: 0.3,
  'rock-church': 0.6,
  stele: 0.3,
};

/** Störst (inzoomat) och minst (utzoomat, ungefär halva) bredd på skärmen, px. */
const FIGUR_PX = 34, FIGUR_MIN_PX = 20;
const MAX_STILLA = 8, MAX_STILLA_NARROW = 4; // tak för antalet figurer samtidigt (#4695); övriga händelser har kvar sin markör

function slang(objekt) {
  objekt.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); });
  objekt.removeFromParent();
}

/** bara: id för de händelser som får en figur, när bara de ska visas (provläget Musik, #4723): då inga skepp och inga pärlor. */
export function createFigurer(app, { bara = null } = {}) {
  const { globe, registry, layers, timeline, state, flatMap } = app;
  const linjer = registry.get('routes');
  const handelser = registry.get('events');
  const grupp = new THREE.Group();
  globe.group.add(grupp);
  const lugn = () => layers.calm || reducerad.matches;
  let skepp = [];          // [{ mesh, lat, lon, pos, riktning }]
  let senast = null;       // linjer.active som skeppen byggdes ur
  let klara = new Map();   // ruttens id → antal färdiga sjöetapper, för ankomstpulsen
  let klaraAr = null;
  const pulser = [], parlor = [];
  let foljer = false, foljd = '', bagar = '';

  // ---------- Raden i provmärkningen: Illustration och Följ skeppet ----------
  const rad = document.getElementById('prova-note');
  const info = document.createElement('span');
  info.className = 'prova-figur-info';
  info.textContent = ui('prova.figurer.note');
  const folj = document.createElement('button');
  folj.type = 'button';
  folj.id = 'prova-folj';
  folj.className = 'link-btn';
  folj.textContent = ui('prova.figurer.follow');
  folj.setAttribute('aria-pressed', 'false');
  const resa = document.createElement('button');
  resa.type = 'button';
  resa.id = 'prova-resa';
  resa.className = 'link-btn';
  resa.textContent = ui('prova.figurer.play');
  const stillaInfo = document.createElement('span');
  stillaInfo.className = 'prova-figur-info';
  stillaInfo.textContent = ui('prova.figurer.still');
  info.hidden = folj.hidden = resa.hidden = stillaInfo.hidden = true;
  rad?.append(info, stillaInfo, resa, folj);
  // Vandraren (#4901): ett tryck visar figuren på Atlanten, ett till tar bort den. &vandrare=b i adressen gör samma sak
  let forslag = null; // { bokstav, delar: [{ mesh, pos, px }] }
  const valj = document.createElement('span');
  valj.className = 'prova-vandrare';
  valj.setAttribute('role', 'group');
  valj.setAttribute('aria-label', ui('prova.figurer.wanderer').replace(/\s*:$/, ''));
  const knappar = document.createElement('span'); // hålls ihop på en rad på mobil
  valj.append(ui('prova.figurer.wanderer'), knappar);
  const visaForslag = bokstav => {
    for (const d of forslag?.delar ?? []) { slang(d.mesh); slang(d.skugga); }
    const [lon, lat] = VANDRARE_PLATS;
    forslag = bokstav ? { bokstav, delar: [[VANDRARE_PLATS, VANDRARE_PX], [VANDRARE_LITEN_PLATS, VANDRARE_LITEN]].map(([p, px]) => ({ mesh: new THREE.Group(), pos: latLonToVec3(p[1], p[0], R * 1.002), px })) } : null;
    if (forslag) {
      for (const d of forslag.delar) {
        vandraren(d.mesh);
        d.skugga = markskugga(d.mesh, VANDRARE_VRID);
        grupp.add(d.skugga, d.mesh);
      }
      globe.flyTo(lat, lon + 1, 700);
    }
    for (const k of valj.querySelectorAll('button')) k.setAttribute('aria-pressed', String(k.dataset.forslag === forslag?.bokstav));
    globe.canvas.dataset.vandrare = forslag?.bokstav ?? '';
    globe.invalidate();
  };
  for (const bokstav of ['b']) {
    const k = document.createElement('button');
    k.type = 'button'; k.className = 'link-btn'; k.dataset.forslag = bokstav; k.textContent = bokstav.toUpperCase();
    k.setAttribute('aria-label', ui('prova.figurer.wandererOption', { letter: bokstav.toUpperCase() }));
    k.setAttribute('aria-pressed', 'false');
    k.addEventListener('click', () => visaForslag(forslag?.bokstav === bokstav ? null : bokstav));
    knappar.append(k);
  }
  if (!bara) rad?.append(valj);
  const sattFolj = pa => {
    foljer = pa; foljd = '';
    folj.setAttribute('aria-pressed', String(pa));
    globe.invalidate();
  };
  folj.addEventListener('click', () => sattFolj(!foljer));
  resa.addEventListener('click', spelaResan);

  /** Knappen finns när ett skepp syns, resan har dagdatum (annars räknar tidslinjen hela år och skeppet hoppar) och rörelsen inte är lugn. */
  const visaResa = () => { resa.hidden = lugn() || !skepp.length || !edtfHasDays(skepp[0].route.edtf); };

  /** Följ det första skeppets resa och spela den: från början av etappen det året, eller från där tiden står om resan redan följs. */
  async function spelaResan() {
    const route = skepp[0]?.route;
    if (!route) return;
    const foljs = () => state.focus?.type === 'route' && state.focus.id === route.id;
    if (!foljs()) {
      const ar = Math.floor(timeline.year);
      const sjo = route.legs.filter(l => l.mode === 'ship');
      const etapp = sjo.find(l => l.to > ar) ?? sjo[0];
      if (!await app.startFocus(`route:${route.id}`) || !foljs()) return;
      app.playback.startAt(etapp.from);
      timeline.year = etapp.from;
      app.refresh();
    }
    sattFolj(true);
    if (!timeline.playing) timeline.play({ byUser: true });
  }

  /** År per sekund medan en följd resa spelas (tidslinjen frågar), eller null för vald fart. */
  timeline.pace = () => {
    const f = state.focus;
    if (bara || lugn() || f?.type !== 'route' || !f.fine) return null;
    const ar = timeline.year, sjo = f.route.legs.filter(l => l.mode === 'ship' && l.to > l.from);
    const pagar = sjo.filter(l => l.from <= ar && ar < l.to);
    if (pagar.length) return Math.min(...pagar.map(l => (l.to - l.from) / LEG_SECONDS)); // delad flotta: den långsammaste
    const nasta = Math.min(...sjo.filter(l => l.from > ar).map(l => l.from));
    const forra = Math.max(...sjo.filter(l => l.to <= ar).map(l => l.to));
    return Number.isFinite(nasta) && Number.isFinite(forra) && nasta > forra ? (nasta - forra) / GAP_SECONDS : null;
  };
  // Den som själv vrider på klotet tar över kameran
  for (const typ of ['pointerdown', 'keydown']) globe.canvas.addEventListener(typ, () => { if (foljer) sattFolj(false); });

  /** Alla skepp med belagd sjöfärd i linjelagrets nuvarande bild, med färdriktningen ur etappens sista bit. */
  function lasSkepp() {
    const ut = [];
    if (!linjer.enabled || bara) return ut;
    for (const { route, legs, ships } of linjer.active) {
      for (const ship of ships) {
        const [lon, lat, , mode] = ship;
        if (mode !== 'ship') continue;
        const etapp = [...legs].reverse().find(l => l.pts.at(-1)[0] === lon && l.pts.at(-1)[1] === lat);
        if (etapp) ut.push({ tecken: ship, route, lat, lon, fran: etapp.pts.at(-2), farg: CAT[route.category]?.color ?? '#d6b06a' });
      }
    }
    return ut.slice(0, narrow.matches ? MAX_SHIPS_NARROW : MAX_SHIPS);
  }

  // Det platta tecknet döljs bara för skepp som verkligen ritas i 3D (samma urval, samma gräns för antalet)
  linjer.figureShips = () => flatMap?.hidden === false ? null : new Set(lasSkepp().map(s => s.tecken));
  // Platt karta använder samma lagerbild: rita om när den öppnas eller stängs
  const platt = document.getElementById('flat-view');
  if (platt) new MutationObserver(() => app.refresh()).observe(platt, { attributeFilter: ['hidden'] });

  function byggOm() {
    senast = linjer.active;
    const nya = lasSkepp();
    while (skepp.length > nya.length) slang(skepp.pop().mesh);
    skepp = nya.map((n, i) => {
      let mesh = skepp[i]?.mesh;
      if (mesh && skepp[i].farg !== n.farg) { slang(mesh); mesh = null; }
      if (!mesh) grupp.add(mesh = byggSkepp(n.farg));
      const pos = latLonToVec3(n.lat, n.lon, R * 1.006);
      let riktning = pos.clone().sub(latLonToVec3(n.fran[1], n.fran[0], R * 1.006));
      if (riktning.lengthSq() < 1e-12) riktning = skepp[i]?.riktning ?? new THREE.Vector3(1, 0, 0);
      return { ...n, mesh, pos, riktning: riktning.normalize() };
    });
    ankomster();
    info.hidden = folj.hidden = !skepp.length;
    if (!skepp.length && foljer) sattFolj(false);
    visaResa();
    globe.canvas.dataset.figurer = String(skepp.length);
  }

  /** En puls där en sjöetapp just har blivit klar, när tiden går framåt i små steg (inte vid tidshopp). */
  function ankomster() {
    const ar = timeline.year, nu = new Map();
    for (const { route, legs } of linjer.active) {
      const fardiga = legs.filter(l => !l.current && l.leg.mode === 'ship');
      nu.set(route.id, fardiga.length);
      const forut = klara.get(route.id);
      if (forut !== undefined && fardiga.length > forut && klaraAr !== null && ar - klaraAr > 0 && ar - klaraAr <= 2 && !lugn()) {
        const mal = fardiga.reduce((a, b) => (b.leg.to >= a.leg.to ? b : a)).pts.at(-1);
        puls(mal[1], mal[0]);
      }
    }
    klara = nu; klaraAr = ar;
  }

  function puls(lat, lon) {
    if (pulser.length > 4) slang(pulser.shift().mesh);
    const mesh = new THREE.Mesh(new THREE.RingGeometry(0.72, 1, 40), new THREE.MeshBasicMaterial({ color: 0xd6b06a, transparent: true, side: THREE.DoubleSide, depthWrite: false }));
    mesh.position.copy(latLonToVec3(lat, lon, R * 1.008));
    mesh.lookAt(mesh.position.clone().multiplyScalar(2)); // ringen ligger längs klotets yta (gruppens egna koordinater)
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), mesh.position.clone().normalize());
    grupp.add(mesh);
    pulser.push({ mesh, t0: performance.now() });
    globe.invalidate();
  }

  /** En pärla per båge, en gång när nya bågar tänds. */
  function glid(pairs) {
    const sig = JSON.stringify(pairs ?? []);
    if (sig === bagar) return;
    bagar = sig;
    while (parlor.length) slang(parlor.pop().mesh);
    if (lugn() || bara) return;
    for (const [a, b] of pairs ?? []) {
      const va = latLonToVec3(a[0], a[1]).normalize(), vb = latLonToVec3(b[0], b[1]).normalize();
      const vinkel = va.angleTo(vb);
      if (vinkel < 1e-3) continue;
      const axel = va.clone().cross(vb).normalize();
      const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), new THREE.MeshBasicMaterial({ color: 0xfff1c9 }));
      mesh.renderOrder = 3;
      grupp.add(mesh);
      parlor.push({ mesh, va, axel, vinkel, t0: performance.now() });
    }
    globe.invalidate();
  }
  const setArcs = globe.setArcs.bind(globe);
  globe.setArcs = pairs => { setArcs(pairs); glid(pairs); };

  /** En pixel på skärmen vid klotets yta, i världsenheter. */
  const pxVidYtan = () => 2 * Math.tan(globe.camera.fov * Math.PI / 360) * Math.max(0.3, globe.camera.position.z - R) / (globe.canvas.clientHeight || 1);

  const stilla = app.data.events.filter(e => FORMER[e.figure] && (!bara || bara.includes(e.id))).map(e => ({ e, mesh: null, aktiv: false, t0: 0 }));
  const reser = () => stilla.some(s => s.mesh?.visible && performance.now() - s.t0 < RISE_MS);

  const radiePaSkarmen = () => R * (globe.canvas.clientHeight || 1) / (2 * Math.tan(globe.camera.fov * Math.PI / 360) * globe.camera.position.z);

  /**
   * Bygger figuren och svarar om den är klar. En form som är en generator (de skulpterade krigarna, #4906) byggs en i taget i små steg
   * mellan bildrutorna, så att kartan inte hackar.
   */
  let bygge = null, synliga = '';
  function byggFigur(s, vrid) {
    const fig = new THREE.Group(), steg = FORMER[s.e.figure](fig, s.e, () => globe.invalidate());
    const klar = () => {
      s.hojd = new THREE.Box3().setFromObject(fig).max.y;
      s.skugga = markskugga(fig, vrid);
      s.skugga.visible = fig.visible = false;
      s.mesh = fig;
      s.t0 = performance.now();
      grupp.add(s.skugga, fig);
    };
    if (!steg?.next) { klar(); return true; }
    if (bygge) return false; // en annan byggs: den här får vänta (generatorn har inte börjat)
    bygge = s;
    const arbeta = () => {
      try {
        for (const slut = performance.now() + 9; performance.now() < slut;) if (steg.next().done) { klar(); bygge = null; globe.invalidate(); return; }
        setTimeout(arbeta);
      } catch (err) { console.error('Figuren kunde inte byggas', err); bygge = null; stilla.splice(stilla.indexOf(s), 1); globe.invalidate(); }
    };
    setTimeout(arbeta);
    return false;
  }

  /** Figurens och skuggans synlighet, 0–1. */
  function tona(s, styrka) {
    if (s.styrka === styrka) return;
    s.styrka = styrka;
    s.mesh.traverse(o => { if (o.material) { o.material.transparent = styrka < 1; o.material.opacity = styrka; o.material.needsUpdate = true; } });
    s.skugga.traverse(o => { if (o.material) o.material.opacity = styrka; });
  }

  /**
   * Figuren syns när händelsens markör syns (samma regel för året och filtren) och står då i markörens ställe. Finns fler än taket
   * tillåter får de som är vända mest mot betraktaren figur; övriga har kvar sin vanliga markör.
   */
  function ritaStilla(px, skarmUpp, kamera) {
    const nu = performance.now(), valda = [];
    for (const s of stilla) {
      const markor = handelser.byId.get(s.e.id), aktiv = !!markor?.userData.active; // också när markören ingår i ett kluster
      if (aktiv && !s.aktiv) s.t0 = nu; // reser sig när året kommer till händelsen, inte när klotet vrids
      s.aktiv = aktiv;
      if (s.mesh) s.mesh.visible = s.skugga.visible = false;
      const vand = aktiv ? globe.project(s.e._pos).facing : 0;
      if (vand > 0.05) valda.push({ s, markor, vand });
      else if (markor) markor.material.visible = true;
    }
    valda.sort((a, b) => b.vand - a.vand);
    const tak = narrow.matches ? MAX_STILLA_NARROW : MAX_STILLA;
    const punkter = [], upptagna = [];
    for (const [i, { s, markor }] of valda.entries()) {
      // Markören ritas inte under en figur men går fortfarande att klicka på, och öppnar samma kort som förut
      markor.material.visible = i >= tak;
      if (i >= tak) continue;
      const vrid = VRIDNING[s.e.figure] ?? 0.5; // två sidor syns, så att formen går att läsa
      if (!s.mesh) {
        if (!byggFigur(s, vrid)) { markor.material.visible = true; continue; } // skulpteras fortfarande: markören står kvar så länge
        s.t0 = nu;
      }
      s.mesh.visible = true; s.skugga.visible = !s.mesh.userData.iLuften; // det som syns på himlen har ingen skugga på marken (#4904)
      const normal = s.e._pos.clone().normalize();
      // Utzoomat krymper figuren med klotet, så att den inte skymmer kartan (DasKrokodil 2026-12-24)
      const bredd = px * Math.max(FIGUR_MIN_PX, Math.min(FIGUR_PX, FIGUR_ANDEL * radiePaSkarmen())), f = lugn() ? 1 : Math.min(1, (nu - s.t0) / RISE_MS);
      s.bredd = bredd / px;
      // Två figurer på nästan samma plats (till exempel två verk i samma byggnad) ställs bredvid varandra, så att båda går att trycka på
      const hoger = skarmUpp.clone().cross(normal).normalize();
      s.plats = normal.clone().multiplyScalar(MARK); // på marken, inte på markörens höjd ovanför den (#4906)
      let p = globe.project(s.plats);
      for (let k = 0; k < 3 && upptagna.some(q => Math.hypot(q.x - p.x, q.y - p.y) < s.bredd * 0.8); k++) {
        s.plats.addScaledVector(hoger, bredd * 1.5).setLength(MARK);
        p = globe.project(s.plats);
      }
      const krigartyp = !!KRIGARE[s.e.figure];
      if (krigartyp) tona(s, lugn() ? 1 : Math.min(1, (nu - s.t0) / TONA_MS));
      stallPaMarken(s.mesh, s.skugga, { plats: s.plats, mot: kamera.clone().sub(s.plats).normalize(), skarmUpp, bredd, hojd: krigartyp ? 1 : Math.max(0.02, 1 - (1 - f) ** 3), vrid });
      upptagna.push(p);
      punkter.push(`${s.e.id}:${p.x.toFixed(0)},${p.y.toFixed(0)}`);
    }
    // Klustren räknas ut före figurerna i varje bild: när en figur har kommit till eller försvunnit behövs en bild till, annars täcks den
    const syns = stilla.filter(s => s.mesh?.visible).map(s => s.e.id).join();
    if (syns !== synliga) { synliga = syns; globe.invalidate(); }
    stillaInfo.hidden = !punkter.length;
    // En krigartyp namnges, och raden säger att det inte är en verklig person (#4695)
    const typer = [...new Set(rutor().filter(f => KRIGARE[f.s.e.figure] && f.x > 0 && f.x < globe.canvas.clientWidth && f.y > 0 && f.y - f.h < globe.canvas.clientHeight).map(f => f.s.e.figure))].sort();
    const text = [ui('prova.figurer.still'), typer.length && ui('prova.figurer.warrior', { names: typer.map(f => ui(`prova.figurer.type.${f}`)).join(', ') })].filter(Boolean).join('. ');
    if (stillaInfo.textContent !== text) stillaInfo.textContent = text;
    stillaInfo.classList.toggle('har-krigare', typer.length > 0); // då viker Länder och landskap här, så att raden syns (css)
    globe.canvas.dataset.stilla = String(punkter.length);
    globe.canvas.dataset.stillaPunkter = punkter.join(' '); // för webbläsarprovet: var figurerna står
  }

  /** Figurerna på skärmen: foten och toppen, och rutan runt dem (mitt x, underkant y, bredd b och höjd h i px). Figuren lutar med klotet (#4906). */
  const rutor = () => stilla.filter(s => s.mesh?.visible).map(s => {
    const fot = globe.project(s.plats), topp = globe.project(new THREE.Vector3(0, s.hojd, 0).applyQuaternion(s.mesh.quaternion).multiplyScalar(s.mesh.scale.x).add(s.mesh.position));
    return { s, fot, topp, x: (fot.x + topp.x) / 2, y: Math.max(fot.y, topp.y), b: s.bredd + Math.abs(topp.x - fot.x), h: Math.max(s.bredd * 0.5, Math.abs(topp.y - fot.y)) };
  });
  // Klustren (controllers/labels.js): en händelse med figur slås aldrig ihop, och en klusterring som skulle täcka en figur flyttas ner
  app.figurer = { har: id => stilla.some(s => s.e.id === id && s.mesh?.visible), rutor };
  // Hela figuren går att trycka på och öppnar samma kort som markören
  const pick = globe.pick.bind(globe);
  globe.pick = (clientX, clientY, objekt) => {
    const r = globe.canvas.getBoundingClientRect(), x = clientX - r.left, y = clientY - r.top;
    // Avståndet till linjen från foten till toppen, och den närmaste vinner när två figurer står tätt
    const traff = rutor().map(f => {
      const dx = f.topp.x - f.fot.x, dy = f.topp.y - f.fot.y, u = Math.max(0, Math.min(1, ((x - f.fot.x) * dx + (y - f.fot.y) * dy) / (dx * dx + dy * dy || 1)));
      return { s: f.s, d: Math.hypot(x - f.fot.x - u * dx, y - f.fot.y - u * dy), nog: Math.max(TRYCK_MIN, f.s.bredd) / 2 };
    }).filter(f => f.d <= f.nog).sort((a, b) => a.d - b.d)[0];
    const sprite = traff && handelser.byId.get(traff.s.e.id);
    return sprite && objekt.includes(sprite) ? sprite : pick(clientX, clientY, objekt);
  };

  function rita(tid) {
    if (senast !== linjer.active || (!linjer.enabled && skepp.length)) byggOm();
    const px = pxVidYtan(), nu = performance.now();
    const gunga = timeline.playing && !lugn();
    // Skärmens uppåt i klotets koordinater: masterna lutas dit, så att skeppet ses snett och inte rakt uppifrån
    const in1 = globe.group.getWorldQuaternion(new THREE.Quaternion()).invert(), skarmUpp = UP.clone().applyQuaternion(in1);
    for (const [i, s] of skepp.entries()) {
      const normal = s.pos.clone().normalize();
      const upp = normal.clone().multiplyScalar(0.6).add(skarmUpp.clone().multiplyScalar(0.8)).normalize();
      const fram = s.riktning.clone().addScaledVector(upp, -s.riktning.dot(upp));
      if (fram.lengthSq() < 1e-9) fram.copy(normal).addScaledVector(upp, -normal.dot(upp));
      fram.normalize();
      const sida = upp.clone().cross(fram);
      s.mesh.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(sida, upp, fram));
      if (gunga) s.mesh.rotateZ(0.09 * Math.sin(tid / 420 + i * 2));
      s.mesh.position.copy(s.pos);
      s.mesh.scale.setScalar(px * SHIP_PX);
      s.mesh.userData.kol.visible = gunga;
    }
    ritaStilla(px, skarmUpp, globe.camera.position.clone().applyQuaternion(in1));
    for (const d of forslag?.delar ?? []) {
      d.mesh.visible = d.skugga.visible = globe.project(d.pos).facing > 0.05;
      stallPaMarken(d.mesh, d.skugga, { plats: d.pos, mot: globe.camera.position.clone().applyQuaternion(in1).sub(d.pos).normalize(), skarmUpp, bredd: px * d.px, hojd: 1, vrid: VANDRARE_VRID });
    }
    for (let i = pulser.length - 1; i >= 0; i--) {
      const p = pulser[i], f = (nu - p.t0) / PULSE_MS;
      if (f >= 1 || lugn()) { slang(p.mesh); pulser.splice(i, 1); continue; }
      p.mesh.scale.setScalar(px * (8 + 30 * f));
      p.mesh.material.opacity = 1 - f;
    }
    for (let i = parlor.length - 1; i >= 0; i--) {
      const p = parlor[i], f = (nu - p.t0) / BEAD_MS;
      if (f >= 1 || lugn()) { slang(p.mesh); parlor.splice(i, 1); continue; }
      const e = f < 0.5 ? 2 * f * f : 1 - (-2 * f + 2) ** 2 / 2;
      const hojd = R * (1.008 + Math.sin(Math.PI * e) * Math.min(0.16, p.vinkel * 0.1)); // samma höjd som bågen (globe.js)
      p.mesh.position.copy(p.va).applyAxisAngle(p.axel, p.vinkel * e).multiplyScalar(hojd);
      p.mesh.scale.setScalar(px * 4.5);
    }
    globe.canvas.dataset.parlor = String(parlor.length);
    visaResa();
    if (foljer && skepp.length && !globe.regionOpen) {
      const s = skepp[0], nyckel = `${s.lat.toFixed(2)},${s.lon.toFixed(2)}`;
      if (nyckel !== foljd) {
        foljd = nyckel;
        // Under uppspelning flyttas skeppet varje bildruta: kameran sätts direkt, annars hinner flygningen aldrig börja
        globe.flyTo(Math.max(-70, s.lat - TILT_DEG), s.lon, lugn() || timeline.playing ? 1 : 500);
      }
    }
  }
  // Fler bilder behövs så länge något rör sig av sig självt
  globe.onFrame(rita, () => reser() && !lugn() || pulser.length > 0 || parlor.length > 0 || (skepp.length > 0 && timeline.playing && !lugn()));
  const forvalt = new URLSearchParams(location.search).get('vandrare');
  if (!bara && forvalt === 'b') visaForslag(forvalt);
  globe.invalidate();
}
