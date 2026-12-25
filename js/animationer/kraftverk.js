// Början av nedfall för Tjernobyl (#4904): kraftverket på nära håll, de två explosionerna som tog taket över reaktor 4 och röken som stiger, innan
// kameran backar. Tiderna står i track.plant (animationens millisekunder). Allt är en ren funktion av ms. Ljuset växer och avtar mjukt och blinkar
// aldrig, inget annat än taket och väggarna går sönder och inga människor ritas. Rökens form och bitarnas banor är tecknade.
import { THREE, R, latLonToVec3 } from '../globe.js';
import { karnkraftverk } from '../figurer-kraftverk.js';
import { stenDel, lada } from '../figurer-delar.js';
import { kl, mjuk } from './bana.js';

const BREDD = 0.085, LITEN = 0.34, BITAR = 18, PUFFAR = 26; // figurens skala i klotradier nära och när kameran har backat, antalet bitar av taket och rökmoln
const slump = (i, k) => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); }; // samma varje gång

export function kraftverk({ globe, grupp, at: [lon, lat], tider: { blasts: [forsta, andra], out: [ut, borta] }, farg, smal, fri }) {
  const fig = new THREE.Group(), upp = latLonToVec3(lat, lon, 1), ost = new THREE.Vector3(0, 1, 0).cross(upp).normalize(), norr = upp.clone().cross(ost);
  // Figuren lutar mot betraktaren som i provläget 3D-figurer, och lyfts så att bakkanten inte går ner i klotet
  const y = upp.clone().multiplyScalar(0.62).addScaledVector(norr, 0.8).normalize(), z = ost.clone().cross(y);
  fig.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(ost, y, z)); fig.rotateY(-0.42);
  karnkraftverk(fig);
  grupp.add(fig);
  const { hel, trasig } = fig.userData, mitt = hel.position.clone();

  const bitar = Array.from({ length: BITAR }, (_, i) => {
    const b = stenDel(fig, lada(0.05 + 0.07 * slump(i, 1), 0.016 + 0.02 * slump(i, 2), 0.05 + 0.05 * slump(i, 3)), i % 3 ? 0xd8d2c4 : 0x5d5a55), v = slump(i, 4) * Math.PI * 2, ut = 0.12 + 0.34 * slump(i, 5);
    b.material.transparent = b.children[0].material.transparent = true;
    return { b, x: Math.cos(v) * ut, z: Math.sin(v) * ut, hojd: 0.35 + 0.4 * slump(i, 6), snurr: 2 + 5 * slump(i, 7), sen: i % 2 ? andra : forsta };
  });
  const moln = (namn, ordning, extra) => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), new THREE.MeshBasicMaterial({ color: farg(namn), transparent: true, opacity: 0, depthWrite: false, ...extra })); m.renderOrder = ordning; fig.add(m); return m; };
  const sken = [0, 1, 2].map(() => moln('--lamp', 6)); // tre skal i varandra: ljusast i mitten
  const gron = farg('--toxic'), gra = farg('--parchment-dim');
  const puffar = Array.from({ length: PUFFAR }, () => { const m = moln('--toxic', 5); m.material.dispose(); m.material = new THREE.MeshLambertMaterial({ transparent: true, opacity: 0, depthWrite: false, emissive: 0x10160a }); return m; });

  return {
    fig,
    rita(ms) {
      const liten = 1 - (1 - LITEN) * mjuk(ut, borta, ms), skala = BREDD * liten;
      fig.scale.setScalar(skala); fig.position.copy(upp).multiplyScalar(R * 1.002 + skala * 0.42);
      hel.visible = ms < forsta + 60; trasig.visible = !hel.visible;
      for (const { b, x, z, hojd, snurr, sen } of bitar) {
        const u = kl((ms - sen) / 2300), syns = ms > forsta + 60 && u < 1;
        b.visible = syns;
        b.position.set(mitt.x + x * u * 1.6, mitt.y + 0.12 + 4 * hojd * u * (1 - u) - 0.45 * u * u, mitt.z + z * u * 1.6);
        b.rotation.set(snurr * u, snurr * u * 0.7, snurr * u * 0.4);
        b.material.opacity = b.children[0].material.opacity = 1 - mjuk(0.75, 1, u);
      }
      // Två mjuka toppar, den andra större, och sedan en svag glöd i hålet
      const puls = (t, upp, ner) => mjuk(t - 100, t + upp, ms) * (1 - mjuk(t + upp, t + ner, ms)), ljus = 0.6 * puls(forsta, 450, 1500) + puls(andra, 600, 2300), glod = 0.35 * mjuk(andra, andra + 1200, ms);
      sken.forEach((m, i) => { m.position.set(mitt.x, mitt.y + 0.06 + 0.1 * ljus, mitt.z); m.scale.setScalar(Math.max(1e-4, (0.1 + 0.24 * ljus) * (1 - i * 0.27))); m.material.opacity = Math.min(0.9, (0.3 + 0.2 * i) * (ljus + (i === 2 ? glod : 0))); m.visible = m.material.opacity > 0; });
      // Röken: molnen stiger i jämn ström, blir större och går från grått till grönt
      puffar.forEach((m, i) => {
        const tid = ms - forsta - 250 - i * 4200 / PUFFAR, u = tid < 0 ? 0 : (tid % 4200) / 4200, r = 0.07 + 0.2 * u;
        m.visible = tid > 0;
        m.position.set(mitt.x + 0.05 * Math.sin(i * 2.4) - 0.34 * u * u, mitt.y + 0.06 + 0.85 * u, mitt.z + 0.05 * Math.cos(i * 1.7));
        m.scale.setScalar(r);
        m.material.color.copy(gra).lerp(gron, mjuk(0.15, 0.65, u));
        m.material.opacity = 0.45 * mjuk(0, 0.08, u) * (1 - mjuk(0.6, 1, u));
      });
    },
    /** Läget nära kraftverket, blandat med scenens vanliga läge { lat, lon, zoom } medan kameran backar. */
    kamera(ms, langt) {
      const nara = mjuk(600, 2600, ms) * (1 - mjuk(ut, borta, ms));
      if (nara <= 0) return langt;
      const under = Math.asin(-globe.camera.position.y / R) * 180 / Math.PI; // kameran sitter lite under klotets mitt (axel)
      // Hela kraftverket ryms i den fria ytan: bredvid rutan på dator, över hela bredden i mobil. Aldrig så nära att kamerans närplan klipper skorstenen
      const w = globe.canvas.clientWidth, h = globe.canvas.clientHeight, kant = smal() ? 0 : 404, tan = 2 * Math.tan(globe.camera.fov * Math.PI / 360);
      const fh = smal() && fri?.() ? fri()[1] - fri()[0] : h * 0.78, hojd = Math.max(0.27, 0.05 + BREDD * h / tan * Math.max(2.2 / (w - kant), 1.7 / fh)), sida = kant / 2 * tan * hojd / h; // sida: hur långt kameran flyttas åt väster
      const avst = z => globe.baseDist / z - R, a = R + Math.exp(Math.log(avst(langt.zoom)) * (1 - nara) + Math.log(hojd) * nara); // jämn zoom
      const nLat = lat + (smal() ? 1.3 : 1.9) + under, nLon = lon - sida / Math.cos(lat * Math.PI / 180) * 180 / Math.PI;
      return { ...langt, lat: langt.lat + (nLat - langt.lat) * nara, lon: langt.lon + (nLon - langt.lon) * nara, zoom: globe.baseDist / a, max: 11, axel: nara > 0.5 };
    },
  };
}
