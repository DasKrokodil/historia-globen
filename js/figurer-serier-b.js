// Provläget 3D-figurer (#4904): formerna till seriernas och samtidighetens animationer, andra halvan. Samma regler som i figurer.js: +y upp,
// +z fram, basen i y = 0, bredden ungefär 1. Illustrationer, inga rekonstruktioner och inga människofigurer. Vad varje form bygger på
// står i docs/beslut/2026-12-25-figurer-serier-b-4904.md.
import { THREE } from './globe.js';

export function serierB({ stenDel, lada, stolpe }) {
  const TRA = 0x6e4a26, MORKT = 0x3b2813, SVART = 0x26221d, MASSING = 0xd6a844, PAPPER = 0xf6f0e2, BLACK = 0x4a3a2a, STEN = 0xcfc4ac, GRONT = 0x5f8a3c;
  const v3 = p => new THREE.Vector3(...p);
  /** Ett rör mellan två punkter. */
  const ror = (fig, a, b, r, farg, r2 = r) => {
    const fran = v3(a), d = v3(b).sub(fran);
    const m = stenDel(fig, stolpe(r2, r, d.length(), 8), farg, 0, 0, 0, false);
    m.position.copy(fran).addScaledVector(d, 0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
    return m;
  };
  /** En platt form i x–y-planet med tjocklek d, mitt på z = 0. */
  const platt = (punkter, d) => {
    const s = new THREE.Shape(); punkter.forEach(([x, y], i) => s[i ? 'lineTo' : 'moveTo'](x, y));
    const geo = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); geo.translate(0, 0, -d / 2);
    return geo;
  };
  const DUK = { x: 0.36, y: 1.02, b: 1.02, h: 0.66 }; // flaggdukens mitt och mått
  /** En flaggstång med fot. */
  const stang = fig => {
    stenDel(fig, lada(0.4, 0.09, 0.4), STEN, -0.18, 0.045, 0);
    stenDel(fig, stolpe(0.022, 0.03, 1.36, 8), 0xb9b2a2, -0.18, 0.74, 0, false);
    stenDel(fig, new THREE.SphereGeometry(0.045, 10, 8), MASSING, -0.18, 1.44, 0, false);
  };
  /** Vågen i flaggduken: hur långt fram tyget ligger x från dukens mitt. Mitten är nästan plan, så att märket där ligger an. */
  const vag = x => 0.09 * Math.sin(x * 5) * Math.min(1, (Math.abs(x) * 3) ** 2);
  /** Ett vågrätt fält i duken, från y0 till y1 räknat från dukens mitt. */
  const falt = (fig, y0, y1, farg) => {
    const geo = new THREE.BoxGeometry(DUK.b, y1 - y0, 0.02, 18, 1, 1), p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) + vag(p.getX(i)));
    geo.computeVertexNormals();
    return stenDel(fig, geo, farg, DUK.x, DUK.y + (y0 + y1) / 2, 0, false);
  };

  return {
    // En klostergård med valvgångar: universitetet i Lima började i ett dominikankloster
    'cloister-court'(fig) {
      stenDel(fig, lada(1.2, 0.06, 1.0), STEN, 0, 0.03, 0);
      stenDel(fig, lada(0.6, 0.02, 0.5), GRONT, 0, 0.07, 0.12, false);
      const valv = (n, langd) => { // en vägg med n bågar
        const h = 0.42, steg = langd / n, r = steg * 0.33, s = new THREE.Shape();
        s.moveTo(-langd / 2, 0); s.lineTo(langd / 2, 0); s.lineTo(langd / 2, h); s.lineTo(-langd / 2, h);
        for (let i = 0; i < n; i++) {
          const x = -langd / 2 + steg * (i + 0.5), hal = new THREE.Path();
          hal.moveTo(x - r, 0.02); hal.lineTo(x - r, 0.2); hal.absarc(x, 0.2, r, Math.PI, 0, true); hal.lineTo(x + r, 0.02);
          s.holes.push(hal);
        }
        return new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: false, curveSegments: 6 });
      };
      for (const [x, z, v, n, langd] of [[0, -0.22, 0, 4, 1.04], [-0.36, 0.1, Math.PI / 2, 3, 0.68], [0.36, 0.1, -Math.PI / 2, 3, 0.68]]) {
        const langa = new THREE.Group(); langa.position.set(x, 0.06, z); langa.rotation.y = v; fig.add(langa);
        stenDel(langa, valv(n, langd), 0xe9d9b4);
        stenDel(langa, lada(langd, 0.42, 0.03), 0x7a5a3c, 0, 0.21, -0.17); // gångens mörka bakvägg
        stenDel(langa, platt([[-0.15, 0], [0.15, 0], [0, 0.12]], langd + 0.04), 0xb5563a, 0, 0.42, -0.06).rotation.y = Math.PI / 2;
      }
    },
    // Ghanas flagga på stång: rött, guld och grönt med en svart stjärna, antagen vid självständigheten
    'ghana-flag'(fig) {
      stang(fig);
      const t = DUK.h / 3;
      falt(fig, t / 2, t * 1.5, 0xc8202f); falt(fig, -t / 2, t / 2, 0xf4c430); falt(fig, -t * 1.5, -t / 2, 0x1f7a4d);
      const stjarna = Array.from({ length: 10 }, (_, i) => { const v = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 0.046 : 0.12; return [Math.cos(v) * r, Math.sin(v) * r]; });
      stenDel(fig, platt(stjarna, 0.07), 0x14110e, DUK.x, DUK.y - 0.012, 0, false);
    },
    // Lagen från 1888: ett handskrivet blad med två korta stycken (lagen har två paragrafer) och en underskrift, på en skrivpulpet
    'signed-law'(fig) {
      stenDel(fig, lada(1.1, 0.08, 0.62), TRA, 0, 0.04, 0);
      stenDel(fig, lada(0.8, 0.98, 0.06), 0x8a5f32, -0.08, 0.5, -0.03).rotation.x = -0.42;
      const blad = new THREE.Group(); blad.position.set(-0.08, 0.36, 0.09); blad.rotation.x = -0.42; fig.add(blad);
      stenDel(blad, lada(0.7, 0.92, 0.025), PAPPER, 0, 0.16, 0);
      stenDel(blad, lada(0.3, 0.04, 0.012), BLACK, 0, 0.52, 0.016, false);
      for (const [y, b] of [[0.4, 0.54], [0.32, 0.54], [0.24, 0.3], [0.11, 0.54], [0.03, 0.4]]) stenDel(blad, lada(b, 0.028, 0.012), BLACK, (b - 0.54) / 2, y, 0.016, false);
      const namn = new THREE.CatmullRomCurve3([[-0.14, -0.15], [-0.07, -0.06], [-0.05, -0.17], [0.03, -0.08], [0.06, -0.16], [0.14, -0.09], [0.26, -0.14]].map(([x, y]) => v3([x, y, 0.018])));
      stenDel(blad, new THREE.TubeGeometry(namn, 30, 0.015, 5), 0x1f2f55, 0, 0, 0, false);
      stenDel(fig, stolpe(0.06, 0.085, 0.13, 10), SVART, 0.44, 0.145, 0.16);
      ror(fig, [0.44, 0.16, 0.16], [0.56, 0.66, 0.06], 0.014, MASSING, 0.02);
    },
    // Brasiliens flagga från september 1822: grön duk med gul romb. Vapnet är förenklat till en sköld med blå bård och en krona
    'brazil-1822-flag'(fig) {
      stang(fig);
      falt(fig, -DUK.h / 2, DUK.h / 2, 0x1f7a46);
      const romb = new THREE.PlaneGeometry(1, 1, 16, 16), p = romb.attributes.position; // en kvadrat på högkant, böjd som duken
      for (const sida of [1, -1]) {
        const g = romb.clone();
        for (let i = 0; i < p.count; i++) { const a = p.getX(i), b = p.getY(i), x = (a - b) * 0.47; g.attributes.position.setXYZ(i, x, (a + b) * 0.3, vag(x) + sida * 0.016); }
        g.computeVertexNormals();
        stenDel(fig, g, 0xf4cf3a, DUK.x, DUK.y, 0, false).material.side = THREE.DoubleSide;
      }
      romb.dispose();
      const skold = s => [[-0.085, 0.1], [0.085, 0.1], [0.085, -0.02], [0.05, -0.08], [0, -0.11], [-0.05, -0.08], [-0.085, -0.02]].map(([x, y]) => [x * s, y * s]);
      stenDel(fig, platt(skold(1.2), 0.06), 0x2a4f9c, DUK.x, DUK.y - 0.03, 0, false); // den blå bården
      stenDel(fig, platt(skold(0.82), 0.075), 0x1f7a46, DUK.x, DUK.y - 0.03, 0, false);
      const krona = [[-0.08, 0], [0.08, 0], [0.1, 0.09], [0.045, 0.05], [0, 0.11], [-0.045, 0.05], [-0.1, 0.09]];
      stenDel(fig, platt(krona, 0.07), 0x9c6f1e, DUK.x, DUK.y + 0.1, 0, false);
    },
    // Namninsamlingen från 1893: hopfogade ark i en enda lång rulle, delvis utrullad
    'petition-roll'(fig) {
      stenDel(fig, lada(0.92, 0.06, 1.16), TRA, 0, 0.03, 0.1);
      const r = 0.27, y = 0.06 + r, z = -0.2, b = 0.66;
      stenDel(fig, stolpe(r, r, b, 26), PAPPER, 0, y, z).rotation.z = Math.PI / 2;
      for (const x of [-b / 2, b / 2]) for (const k of [0.92, 0.7, 0.48, 0.26]) stenDel(fig, new THREE.TorusGeometry(r * k, 0.009, 4, 24), 0x9a8a6c, x, y, z, false).rotation.y = Math.PI / 2;
      // Papperet går över rullens framsida och ut över bordet
      const kurva = new THREE.CatmullRomCurve3([[0, r], [0.14, r * 0.86], [0.23, r * 0.5], [0.275, 0.02], [0.3, -0.13], [0.38, -0.225], [0.55, -0.25], [0.82, -0.25]].map(([dz, dy]) => v3([0, y + dy + 0.012, z + dz])));
      const n = 30, lage = [], index = [];
      for (let i = 0; i <= n; i++) { const q = kurva.getPoint(i / n); lage.push(-b / 2, q.y, q.z, b / 2, q.y, q.z); if (i) index.push(2 * i - 2, 2 * i - 1, 2 * i, 2 * i, 2 * i - 1, 2 * i + 1); }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(lage, 3)); geo.setIndex(index); geo.computeVertexNormals();
      stenDel(fig, geo, PAPPER, 0, 0, 0, false).material.side = THREE.DoubleSide;
      for (let i = 1; i < 11; i++) { // rader med namn, som streck
        const q = kurva.getPoint(0.1 + i * 0.08), d = kurva.getTangent(0.1 + i * 0.08), rad = new THREE.Group();
        rad.position.copy(q); rad.rotation.x = Math.atan2(-d.y, d.z); fig.add(rad);
        for (const [x, l] of [[-0.17, 0.2 + (i % 3) * 0.03], [0.15, 0.22 - (i % 2) * 0.05]]) stenDel(rad, lada(l, 0.014, 0.022), i % 4 ? BLACK : 0x1f2f55, x, 0.006, 0, false);
      }
    },
    // Lapitakeramik: kärl med skarp skuldra, röd yta och ett band av instämplade mönster runt halsen
    'lapita-pot'(fig) {
      const monster = 0xf1e3c0, runt = (v, r, y) => [Math.sin(v) * r, y, Math.cos(v) * r];
      stenDel(fig, stolpe(0.2, 0.24, 0.05, 16), STEN, 0, 0.025, 0);
      const profil = [[0, 0.04], [0.16, 0.05], [0.34, 0.16], [0.47, 0.34], [0.5, 0.44], [0.41, 0.54], [0.36, 0.68], [0.38, 0.8], [0.46, 0.9], [0.42, 0.9], [0.33, 0.78]];
      stenDel(fig, new THREE.LatheGeometry(profil.map(([r, y]) => new THREE.Vector2(r, y)), 28), 0xa8492e, 0, 0, 0, false).material.side = THREE.DoubleSide;
      for (const [r, y, farg] of [[0.5, 0.44, MORKT], [0.43, 0.53, monster], [0.4, 0.82, monster]]) stenDel(fig, new THREE.TorusGeometry(r, 0.012, 5, 32), farg, 0, y, 0, false).rotation.x = Math.PI / 2;
      for (let i = 0; i < 16; i++) { // sicksack av korta streck, som av en tandad stämpel
        const [a, m, c] = [0, 0.5, 1].map(d => (i + d) / 16 * Math.PI * 2);
        ror(fig, runt(a, 0.405, 0.57), runt(m, 0.385, 0.76), 0.013, monster);
        ror(fig, runt(m, 0.385, 0.76), runt(c, 0.405, 0.57), 0.013, monster);
        stenDel(fig, new THREE.SphereGeometry(0.02, 6, 5), monster, ...runt(a, 0.385, 0.74), false);
      }
    },
    // Bandoneon: två fyrkantiga lådor med knappar och en lång bälg i en båge emellan
    bandoneon(fig) {
      const n = 13, spann = 1.05, R = 0.72;
      stenDel(fig, lada(0.7, 0.06, 0.42), 0x8d8478, 0, 0.03, 0);
      const plats = v => [Math.sin(v) * R, 0.36 + (Math.cos(v) - Math.cos(spann / 2 + 0.16)) * R];
      for (let i = 0; i < n; i++) { // bälgens veck
        const v = (i / (n - 1) - 0.5) * spann, s = i % 2 ? 0.4 : 0.47, [x, y] = plats(v);
        stenDel(fig, lada(0.052, s, s), i % 2 ? 0x5d1d17 : 0x9a3528, x, y, 0, i % 2 === 0).rotation.z = -v;
      }
      for (const s of [-1, 1]) {
        const v = s * (spann / 2 + 0.16), [x, y] = plats(v), del = new THREE.Group();
        del.position.set(x, y, 0); del.rotation.z = -v; fig.add(del);
        stenDel(del, lada(0.17, 0.52, 0.52), 0x3a2114, 0, 0, 0);
        for (const k of [-1, 1]) stenDel(del, lada(0.18, 0.02, 0.53), MASSING, 0, k * 0.2, 0, false);
        for (let r = 0; r < 4; r++) for (let k = 0; k < 5; k++) stenDel(del, stolpe(0.021, 0.021, 0.03, 8), PAPPER, s * 0.098, -0.13 + r * 0.085, -0.17 + k * 0.085, false).rotation.z = Math.PI / 2;
      }
    },
  };
}
