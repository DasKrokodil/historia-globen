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
import { MINNEN } from './figurer-minnen.js';
import { CAT, edtfHasDays, loadEventDetails } from './model.js';
import { KAME_BREDD } from './layers/events.js';
import { PORTRATTSMITT } from './figurer-portratt.js';
import { ui } from './i18n.js';
import { provaRad } from './prova.js';
import { omradeVal } from './ui/omrade-val.js';
import { FARDER, vasa } from './figurer-farder.js';
import { stenDel, lada, stolpe, halvklot } from './figurer-delar.js';
import { vulkanOchVag } from './figurer-vulkan-och-vag.js';
import { himmel } from './figurer-himmel.js';
import { serierB } from './figurer-serier-b.js';
import { rymdOchTeknik } from './figurer-rymd-och-teknik.js';
import { krigare } from './figurer-krigare.js';
import { seder } from './figurer-seder.js';
import { statyer } from './figurer-statyer.js';
import { djur, roddbat } from './figurer-djur.js';
import { verk } from './figurer-verk.js';
import { omgang3 } from './figurer-omgang3.js';
import { omgang4 } from './figurer-omgang4.js';
import { omgang5 } from './figurer-omgang5.js';
import { omgang6 } from './figurer-omgang6.js';
import { omgang7 } from './figurer-omgang7.js';
import { omgang8 } from './figurer-omgang8.js';
import { omgang12 } from './figurer-omgang12.js';
import { omgang11 } from './figurer-omgang11.js';
import { omgang10 } from './figurer-omgang10.js';
import { omgang9 } from './figurer-omgang9.js';
import { skepp as fartyg } from './figurer-skepp.js';
import { karnkraftverk } from './figurer-kraftverk.js';
import { stortbombplanIFlykt } from './figurer-sjoslag.js';
import { pestdoktorn } from './figurer-pestdoktorn.js';
import { serierA } from './figurer-serier-a.js';
import { byggnaderHus } from './figurer-byggnader-hus.js';
import { landskap } from './figurer-landskap.js';
import { byggnaderTempel } from './figurer-byggnader-tempel.js';
import { byggnaderHeligt } from './figurer-byggnader-heligt.js';
import { stenmonument } from './figurer-stenmonument.js';
import { broarOchMurar } from './figurer-broar-och-murar.js';
import { tornOchPalats } from './figurer-torn-och-palats.js';
import { anlaggningar } from './figurer-anlaggningar.js';
import { byggnaderTro } from './figurer-byggnader-tro.js';
import { MARK, markskugga, stallPaMarken } from './figurer-mark.js';
import { gemensamStil } from './figurer-stil.js';
import { fordon } from './figurer-fordon.js';
import { farkoster } from './figurer-farkoster.js';
import { foremal } from './figurer-foremal.js';
import { satelliter } from './figurer-satelliter.js';
import { rymdskepp } from './figurer-rymdskepp.js';
import { batar } from './figurer-batar.js';
import { utokning1 } from './figurer-utokning-1.js';
import { utokning2, krigare2 } from './figurer-utokning-2.js';
import { utokning3, krigare3 } from './figurer-utokning-3.js';
import { utokning4 } from './figurer-utokning-4.js';
import { utokning5 } from './figurer-utokning-5.js';
import { utokning6 } from './figurer-utokning-6.js';
import { utokning7 } from './figurer-utokning-7.js';
import { utokning8 } from './figurer-utokning-8.js';
import { utokning9 } from './figurer-utokning-9.js';
import { utokning10 } from './figurer-utokning-10.js';
import { utokning11 } from './figurer-utokning-11.js';
import { buddhism } from './figurer-buddhism.js';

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
  // Porträtt (#5326, beslut 2026-12-29): personens egen fria bild i en oval mässingsram på en liten fot, som kamén (#3149) men som figur. Bara fria
  // porträtt av avlidna; bilden beskärs till ovalen med ansiktet i mitten (PORTRATTSMITT), och kortet bär bildtexten och märkningen.
  portrait(fig, e, klar) {
    const mess = 0xc79a4b, h = 0.62, b = h * KAME_BREDD, y = 0.17 + h;
    stenDel(fig, lada(0.5, 0.06, 0.2), 0x5a3b1e, 0, 0.03, 0);
    stenDel(fig, lada(0.08, 0.14, 0.06), 0x5a3b1e, 0, 0.11, 0, false);
    stenDel(fig, new THREE.TorusGeometry(0.93, 0.07, 8, 56).scale(b, h, 1), mess, 0, y, 0, false);
    const duk = new THREE.Mesh(new THREE.CircleGeometry(1, 56).scale(b, h, 1), new THREE.MeshBasicMaterial({ color: 0x3b2813 }));
    duk.position.set(0, y, 0.02);
    fig.add(duk);
    loadEventDetails([e]).then(() => e.image && new THREE.TextureLoader().load(e.image.file, bild => {
      bild.colorSpace = THREE.SRGBColorSpace;
      const v = PORTRATTSMITT[e.id] ?? 0.5, [cx, cy, forstor = 1] = Array.isArray(v) ? v : [v];
      const a = bild.image.width / bild.image.height, rx = Math.min(1, KAME_BREDD / a) / forstor, ry = Math.min(1, a / KAME_BREDD) / forstor;
      const topp = cy === undefined ? (1 - ry) * 0.15 : Math.max(0, Math.min(1 - ry, cy - ry / 2)); // en högre bild beskärs mot toppen, där ansiktet sitter
      bild.repeat.set(rx, ry);
      bild.offset.set(Math.max(0, Math.min(1 - rx, cx - rx / 2)), 1 - topp - ry);
      duk.material.map = bild; duk.material.color.set(0xffffff); duk.material.needsUpdate = true;
      klar();
    })).catch(() => {});
  },
};

Object.assign(FORMER, FARDER); // det som färdas i resorna och animationerna
for (const f of [
  serierB,
  rymdOchTeknik,
  serierA,
]) Object.assign(FORMER, f({ stenDel, lada, stolpe, halvklot })); // uppfinningar och teknik
const KRIGARE = { ...krigare(), ...krigare2, ...krigare3 }; // krigartyper: raden i provmärkningen säger vad figuren visar
Object.assign(FORMER, KRIGARE, fartyg, statyer, djur, verk, omgang3, omgang4, omgang5, omgang6, omgang7, omgang8, omgang12, omgang11, omgang10, omgang9, { galleon: vasa }); // statyerna och djuren ersätter enklare former med samma namn (#4906)
FORMER['nuclear-plant'] = fig => karnkraftverk(fig, { mark: false }); // provläget lägger sin egen skugga; delas av animationen nedfall (#4904)
FORMER['rowing-boat'] = roddbat; // tre roddare i en smal båt
FORMER['dive-bomber'] = stortbombplanIFlykt; // samma plan som i animationen av Midway (#4904)
Object.assign(FORMER, pestdoktorn); // läkaren med näbbmask i Rom 1656 (#4964)
Object.assign(FORMER, fordon, farkoster, foremal, satelliter, rymdskepp, batar); // fordon, farkoster och föremål efter riktiga förebilder (#4906)
Object.assign(FORMER, seder); // seder, högtider och folktro (#4981)
Object.assign(FORMER, himmel()); // det som syns på himlen (#4904)

// Så stor del av bilden (från mitten) visas i ramen, när hela bilden skulle bli en smal remsa
const BESKARNING = { 'sixtinska-kapellets-tak': 0.47, 'codex-zouche-nuttall': 0.6,
  'hallristningarna-i-alta': 0.5, 'elisabethfloden-1421': 0.74, 'klodvig-dops-i-reims': 0.5, garimaevangelierna: 0.58 };

Object.assign(FORMER, vulkanOchVag({ stenDel, lada, stolpe, halvklot })); // vulkaner, skalv och vågor (#4904)
// Så många radianer vrids figuren från rakt framifrån, där 0,5 inte passar
export const VRIDNING = {
  'nuclear-plant': -0.42,
  'dive-bomber': 0.6,
  'square-caravel': -0.35,
  'castled-carrack': -0.35,
  'ortelius-carrack': -0.35,
  'hokulea-canoe': -0.45,
  'agamemnon-cable-ship': -0.35,
  'colonia-cable-steamer': -0.3,
  'silver-monoplane': -0.6,
  'southern-cross-trimotor': -0.6,
  bathyscaphe: -0.6,
  'three-mast-bark': -0.55,
  'punt-ship': -0.4,
  'paddle-steamer': -0.6,
  'aigle-paddle-yacht': -0.35,
  'jupiter-locomotive': -0.45,
  'envoy-rider': -0.4,
  viking: 0.2,
  legionary: 0.2,
  samurai: 0.25,
  mamluk: 0.15,
  'jaguar-warrior': 0.2,
  'zulu-warrior': 0.15,
  gurkha: 0.15,
  janissary: 0.45,
  'flemish-militiaman': 0.2,
  'corvus-ship': -0.45, 'spiked-roof-ship': -0.5, 'egyptian-chariot': -0.4, 'howdah-elephant': -0.4, // fören och nosen snett mot betraktaren
  'hide-hoop-warrior': 0.1, 'white-shaft-spearman': 0.1, 'camel-cannon': -0.4, 'rocket-cart': 0.4, 'paddle-frigate': -0.45, 'siege-tower': 0.4, 'rope-pulled-catapult': -0.35,
  'carved-wooden-idol': 0.1, 'crossed-hands-relief': 0.2, 'puma-incense-burner': 0.4, 'flute-silenus': 0.2, 'divination-tray': 0.1,
  'lion-headed-archer': -0.3, 'jade-head': 0.2, 'lanzon-stele': 0.15, 'charioteer-god': 0.1, 'durga-clay-image': 0.1,
  'conical-tower': 0,
  'grand-piano': -0.6, // från diskantsidan, så att strängarna syns under locket
  biplane: -0.75, // nosen snett mot betraktaren, liksom för de andra fordonen
  painting: 0, portrait: 0,
  galleon: 0.25, 'bronze-mask': 0.2, 'terracotta-mask-head': 0.3,
  'treasure-junk': 0.3,
  'ocean-liner': 0.35,
  locomotive: -0.6,
  'steam-train': -0.6,
  'vintage-racer': -0.75,
  'torch-statue': 0,
  runestone: 0.3,
  satellite: 0.2,
  trilithon: 0.4,
  'long-wall': 0.2,
  wheel: 0.95,
  telescope: 0.25,
  'vostok-sphere': -0.5, 'mir-core': -0.5, 'salyut-station': -0.5, 'shenzhou-craft': -0.5, 'zarya-module': -0.5, 'glider-shuttle': -0.6, 'dugout-canoe': -0.35, 'buried-logboat': -0.35, 'outrigger-logboat': -0.4, 'turtle-waka': -0.3, 'double-hull-canoe': -0.4, 'dhow-wreck': -0.3, 'viking-ship': -0.4, // fören åt +x (#4906)
  'diesel-locomotive': -0.7,
  'bullet-train': -0.8,
  'motor-wagon': 0.25,
  'steam-engine': 0.2,
  'quartz-passage-mound': 0.15, 'whitewashed-turf-church': -0.5, 'round-theatre': 0.15, 'cottonwood-and-arbour': 0.2, 'marigold-altar': 0.3, 'horned-wooden-mask': 0.3, 'iron-ancestor-altar': 0.15, 'tea-kettle-and-bowl': 0.2, 'gelede-helmet-mask': 0.3, 'kimchi-jar': 0.15, 'maize-mortar': 0.15, 'pumpkin-soup': 0.2,
  'film-projector': 0.3,
  'ghana-flag': 0.25,
  'brazil-1822-flag': 0.25,
  'signed-law': 0.25,
  'petition-roll': 0.3,
  cinematographe: 0.35,
  gears: 0.15,
  'mobile-phone': 0.35,
  'opera-shells': 0.2,
  columns: 0.3,
  'rock-church': 0.6,
  stele: 0.3, 'izapa-stele': 0.3,
};

Object.assign(FORMER, byggnaderTro, byggnaderTempel, byggnaderHeligt, stenmonument, broarOchMurar, tornOchPalats, anlaggningar, byggnaderHus, landskap); // byggnader efter mått och foton (#4906)
Object.assign(FORMER, utokning1); // fler händelser får figur, omgång 1 (#5654)
Object.assign(FORMER, utokning2); // omgång 2: krig och gudagestalter
Object.assign(FORMER, utokning3); // omgång 3: andra sidor i krigen och andra världsdelar
Object.assign(FORMER, utokning4); // omgång 4: byggnader och monument
Object.assign(FORMER, utokning5); // omgång 5: istidsdjur och utbrott
Object.assign(FORMER, utokning6); // omgång 6: tempel, stupor, moskéer och kyrkor
Object.assign(FORMER, utokning7); // omgång 7: borgar, murar, torn, palats och fästningar
Object.assign(FORMER, utokning8); // omgång 8: broar, kanaler, fyrar, dammar, akvedukter och vägar
Object.assign(FORMER, utokning9); // omgång 9: skepp, båtar, farkoster och landare
Object.assign(FORMER, utokning10); // omgång 10: maskiner och uppfinningar
Object.assign(FORMER, utokning11); // omgång 11: föremål, skatter, gravar och konstverk
Object.assign(FORMER, buddhism); // platserna i serien Buddhismens väg (#5701)
Object.assign(VRIDNING, { 'flank-collapse-eruption': -0.45, 'cinder-cones': -0.6, 'lava-into-lake': 0.25, 'hibernating-bear': 0.3 }); // så att kraterns öppning, raden av käglor, sjön och grottans öppning syns
Object.assign(VRIDNING, { 'buttressed-round-tower': -0.2, 'mud-tower-houses': 0.45, 'patterned-terraces': 0.4, 'laterite-enclosure': 0.6, 'shore-temple': 0.4, 'stepped-temple-tower': 0.45, 'buttressed-church': 0.55, 'rock-pillar-monastery': 0.4, 'white-castle-keep': 0.4, 'ridge-fortress': -1.15, 'drum-fort-tower': 0.4 }); // samma vinklar som klar() får
Object.assign(VRIDNING, { 'colonnaded-temple': 0.4, 'great-stupa': 0.4, 'spiral-minaret': 0.4, 'gilded-spire-temple': 0.5, 'many-domed-mosque': 0.45, 'coral-stone-mosque': 0.5, 'cascading-roof-temple': 0.6, 'mountain-mosque': 0.5, 'three-tower-log-church': 0.4, 'cave-monastery-cliff': 0.3, 'triadic-pyramid': 0.5, 'synagogue-ruin': 0.4 }); // samma vinklar som klar() får
Object.assign(VRIDNING, { 'moated-ring-wall': 0.5, 'deep-ditch-bank': 0.9, 'brick-keep-tower': 0.4, 'black-castle-keep': 0.4, 'columned-pool-pavilion': 0.3, 'mud-corner-fort': 0.6, 'twin-peak-fort': 0.45, 'sunken-garden-ruin': 0.45 }); // omgång 7: samma vinklar som klar() får
Object.assign(VRIDNING, { 'greek-trireme': -0.5, 'fifty-oar-galley': -0.45, 'peel-paddle-dugout': -0.5, 'panokseon': -0.5, 'koch': -0.45, 'black-paddle-frigate': -0.4, 'titicaca-steamer': -0.45, 'turret-ironclad': -0.45, 'balsa-raft': -0.55, 'cabin-biplane': -0.75 }); // omgång 9: fören snett mot betraktaren
Object.assign(VRIDNING, { 'elamite-ziggurat': -Math.PI / 4, 'ridge-towers': 0.9, 'comet-lander': 0.35, 'mars-lander': 0.35, 'earthen-dam': -0.5, 'frog-drum': 0.4 }); // hörnen, raden och slussarna mot rätt väderstreck
Object.assign(VRIDNING, { 'lotus-topped-slab': 0.4, 'young-bodhi-tree': 0.3, 'mandala-monastery': 0.4, 'walled-temple-axis': 0.3 }); // samma vinklar som klar() får
Object.assign(VRIDNING, { 'rock-cut-channel': 0.35, 'platform-road-city': 0.3, 'ploughshare-weir': 0.35, 'arched-weir-bridge': 0.3, 'walled-fishpond': 0.3, 'pierced-arcade': 0.35, 'eleven-arch-bridge': 0.4, 'stepped-pool': 0.45, 'teak-post-bridge': 0.3, 'iron-trough-aqueduct': 0.35, 'square-lighthouse': 0.45, 'gorge-spillway-dam': 0.3, 'gorge-suspension-bridge': 0.35 }); // omgång 8: samma vinklar som klar() får
Object.assign(FORMER, MINNEN); // de stilla minnena (#4904)
Object.assign(VRIDNING, { 'twin-cylinder-pump': 0.3, 'revolving-type-table': 0.4, 'walk-in-globe': 0.35, 'twin-cylinder-engine': 0.3, 'great-theodolite': 0.35, 'eclipse-table': 0.2, 'horn-wave-apparatus': 0.2, 'tattoo-machine': 0.2, 'maglev-nose': -0.55, 'gondola-line': 0.4 }); // omgång 10: samma vinklar som klar() får
Object.assign(VRIDNING, { 'bull-headed-lyre': -0.55, 'star-ceiling-burial-chamber': -0.4, 'bronze-bell-rack': 0.4, 'gold-mask-platinum-eyes': 0.3, 'golden-horns': 0.25, 'gilt-hilt-sword': 0.2, 'stone-sphere-row': -0.15, 'turtle-borne-stele': -0.4, 'birch-bark-leaves': 0.3, 'embossed-copper-plate': 0.3, 'carved-star-map-slab': 0.3 }); // omgång 11: samma vinklar som klar() får
VRIDNING['camp-gatehouse'] = 0.22;

Object.assign(VRIDNING, { 'quake-subsidence': 0.3, 'tsunami-seabed': 0.3, 'tsunami-seawall': 0.3, 'undersea-slide': 0.3, 'ruined-church': 0.45, 'ghost-forest': 0.3, 'ship-on-roof': 0.3 }); // skalv och vågor (#4904)
/** Störst (inzoomat) och minst (utzoomat, ungefär halva) bredd på skärmen, px. */
const FIGUR_PX = 34, FIGUR_MIN_PX = 20;
const MAX_PORTRATT = 5, MAX_PORTRATT_NARROW = 3; // högst så många porträtt samtidigt, resten står kvar som kamé (#5326, #5604)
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
  const val = bara ? { pa: () => true } : omradeVal(app, 'figurer', pa => { grupp.visible = pa; }); // raden i Lager (#5140); musikens figurer följer inte valet
  let skepp = [];          // [{ mesh, lat, lon, pos, riktning }]
  let senast = null;       // linjer.active som skeppen byggdes ur
  let klara = new Map();   // ruttens id → antal färdiga sjöetapper, för ankomstpulsen
  let klaraAr = null;
  const pulser = [], parlor = [];
  let foljer = false, foljd = '', bagar = '';

  // ---------- Raden i provmärkningen: Illustration och Följ skeppet ----------
  const rad = provaRad(); // raden under årtalet; utan provläge utan text (uppflyttat område, #5127)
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
  stillaInfo.className = 'prova-figur-info prova-figur-stilla'; // på telefon i nya sidan står det i figurens kort i stället (#5554)
  stillaInfo.textContent = ui('prova.figurer.stillKort');
  info.hidden = folj.hidden = resa.hidden = stillaInfo.hidden = true;
  // I nya sidan (raden utan eget provläge, .prova-tyst) är noten en rad som viks ut vid tryck, så att den inte tar plats överst (css: .prova-tyst .prova-figur-info)
  stillaInfo.tabIndex = 0;
  stillaInfo.setAttribute('role', 'button');
  stillaInfo.setAttribute('aria-expanded', 'false');
  // Hopfälld rad: en kort, hel mening (aldrig avklippt med "…", fynd 3 i granskningen 2026-12-28); utfälld rad: hela noten
  let stillaFull = ui('prova.figurer.still');
  let stillaKort = ui('prova.figurer.stillKort');
  const stillaVisa = () => { const oppen = stillaInfo.classList.contains('oppen'); stillaInfo.textContent = oppen ? stillaFull : stillaKort; };
  const vikUt = () => { const oppen = stillaInfo.classList.toggle('oppen'); stillaInfo.setAttribute('aria-expanded', String(oppen)); stillaVisa(); document.dispatchEvent(new Event('figurnot-andrad')); };
  stillaInfo.addEventListener('click', vikUt);
  // Ett tryck på kartan stänger den utfällda noten, så att den aldrig står kvar över klotet (DasKrokodils mobilprov 2026-12-28)
  globe.canvas.addEventListener('pointerdown', () => { if (stillaInfo.classList.contains('oppen')) vikUt(); });
  stillaInfo.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); vikUt(); } });
  rad?.append(info, stillaInfo, resa, folj);
  const sattFolj = pa => {
    foljer = pa; foljd = '';
    folj.setAttribute('aria-pressed', String(pa));
    globe.invalidate();
  };
  folj.addEventListener('click', () => sattFolj(!foljer));
  resa.addEventListener('click', () => spelaResan());
  // Raden Se resorna (#5245, js/focus/resor.js) spelar en vald resa från början, med samma väg som knappen under årtalet
  if (!bara) app.spelaResan = (route, origin) => spelaResan({ route, franBorjan: true, origin });

  /** Knappen finns när ett skepp syns, resan har dagdatum (annars räknar tidslinjen hela år och skeppet hoppar) och rörelsen inte är lugn. */
  const visaResa = () => { resa.hidden = lugn() || !skepp.length || !edtfHasDays(skepp[0].route.edtf); };

  /** Följ det första skeppets resa och spela den: från början av etappen det året, eller från där tiden står om resan redan följs. */
  async function spelaResan({ route = skepp[0]?.route, franBorjan = false, origin = null } = {}) {
    if (!route) return;
    const foljs = () => state.focus?.type === 'route' && state.focus.id === route.id;
    if (!foljs()) {
      const ar = Math.floor(timeline.year);
      const sjo = route.legs.filter(l => l.mode === 'ship');
      const etapp = (!franBorjan && sjo.find(l => l.to > ar)) || sjo[0];
      if (!await app.startFocus(`route:${route.id}`, { origin }) || !foljs()) return;
      // Från listan Se resorna (#5245): ett par dagar efter avresan (tidslinjen räknar hela dagar), så att avfärdsstoppet inte pausar direkt
      const fran = franBorjan ? etapp.from + 2 / 365 : etapp.from;
      app.playback.startAt(fran);
      timeline.year = fran;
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
    if (!skepp.length && foljer && state.focus?.type !== 'route') sattFolj(false); // en följd resa behåller valet tills skeppet syns (#5245)
    visaResa();
    globe.canvas.dataset.skepp = String(skepp.length); // för proven; animationerna har data-figurer för sina figurers lägen (#5497)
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
      fig.remove(...fig.children.filter(d => d.userData.skugga)); // minnenas egen skugga (#4904): här ligger skuggan på marken i stället
      gemensamStil(fig, s.e.figure);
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
      // En animation som döljer händelsernas märken döljer också figurerna, som står i deras ställe (#4904)
      const vand = aktiv && globe.markerGroup.visible ? globe.project(s.e._pos).facing : 0;
      if (vand > 0.05 && val.pa()) valda.push({ s, markor, vand });
      else if (markor) markor.material.visible = true;
    }
    valda.sort((a, b) => b.vand - a.vand);
    const tak = narrow.matches ? MAX_STILLA_NARROW : MAX_STILLA, takPortratt = narrow.matches ? MAX_PORTRATT_NARROW : MAX_PORTRATT;
    const punkter = [], upptagna = [];
    let portratt = 0;
    for (const [i, { s, markor }] of valda.entries()) {
      // Markören ritas inte under en figur men går fortfarande att klicka på, och öppnar samma kort som förut
      const for_manga = i >= tak || (s.e.figure === 'portrait' && ++portratt > takPortratt);
      markor.material.visible = for_manga;
      if (for_manga) continue;
      const vrid = VRIDNING[s.e.figure] ?? 0.5; // två sidor syns, så att formen går att läsa
      if (!s.mesh) {
        if (!byggFigur(s, vrid)) { markor.material.visible = true; continue; } // skulpteras fortfarande: markören står kvar så länge
        s.t0 = nu;
      }
      s.mesh.visible = true; s.skugga.visible = !s.mesh.userData.iLuften; // det som syns på himlen har ingen skugga på marken (#4904)
      const normal = s.e._pos.clone().normalize();
      // Utzoomat krymper figuren med klotet, så att den inte skymmer kartan (DasKrokodil 2026-12-24)
      const bredd = px * Math.max(FIGUR_MIN_PX, Math.min(FIGUR_PX, FIGUR_ANDEL * radiePaSkarmen())), f = lugn() || MINNEN[s.e.figure] ? 1 : Math.min(1, (nu - s.t0) / RISE_MS);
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
    const varDold = stillaInfo.hidden;
    stillaInfo.hidden = !punkter.length;
    if (varDold !== stillaInfo.hidden) document.dispatchEvent(new Event('figurnot-andrad')); // teckenförklaringen lägger sig under noten (js/ui/legend.js, #5237)
    // En krigartyp namnges, och raden säger att det inte är en verklig person (#4695)
    const iBild = new Set(rutor().filter(f => f.x > 0 && f.x < globe.canvas.clientWidth && f.y > 0 && f.y - f.h < globe.canvas.clientHeight).map(f => f.s.e.figure));
    const typer = [...iBild].filter(f => KRIGARE[f]).sort(), ise = iBild.has('raised-thatched-shrine'); // Ise: källan beskriver dagens byggnad, inte den från år 690 (#4981)
    const harPortratt = iBild.has('portrait'), andra = [...iBild].some(f => f !== 'portrait');
    const text = [(andra || !harPortratt) && ui('prova.figurer.still'), harPortratt && ui('prova.figurer.portrait'), typer.length && ui('prova.figurer.warrior', { names: typer.map(f => ui(`prova.figurer.type.${f}`)).join(', ') }), ise && ui('prova.figurer.ise')].filter(Boolean).join('. ');
    stillaFull = text;
    stillaKort = ui(!andra && harPortratt ? 'prova.figurer.portraitKort' : 'prova.figurer.stillKort'); // bara porträtt i bild: raden kallar dem inte illustrationer
    stillaInfo.classList.toggle('har-krigare', typer.length > 0 || ise); // då viker Länder och landskap här, så att raden syns (css)
    stillaVisa();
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
  globe.invalidate();
}
