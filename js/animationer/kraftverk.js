// Början av nedfall för Tjernobyl (#4904): kraftverket på nära håll, de två explosionerna som tog taket över reaktor 4 och röken som stiger, innan
// kameran backar. Tiderna står i track.plant (animationens millisekunder). Allt är en ren funktion av ms. Ljuset växer och avtar mjukt och blinkar
// aldrig, inget annat än taket och väggarna går sönder och inga människor ritas. Rökens form och bitarnas banor är tecknade.
import { THREE, R, latLonToVec3 } from '../globe.js';
import { karnkraftverk, skarva } from '../figurer-kraftverk.js';
import { slumpfro, rokyta, skenyta, moln } from '../figurer-ytor.js';
import { kl, mjuk } from './bana.js';

const BREDD = 0.085, LITEN = 0.34, BITAR = 84, PUFFAR = 44, DAMM = 22; // figurens skala i klotradier nära och när kameran har backat, antalet skärvor, rökmoln och dammoln

export function kraftverk({ globe, grupp, at: [lon, lat], tider: { blasts: [forsta, andra], out: [ut, borta] }, farg, smal, fri }) {
  const fig = new THREE.Group(), upp = latLonToVec3(lat, lon, 1), ost = new THREE.Vector3(0, 1, 0).cross(upp).normalize(), norr = upp.clone().cross(ost);
  // Figuren lutar mot betraktaren som i provläget 3D-figurer, och lyfts så att bakkanten inte går ner i klotet
  const y = upp.clone().multiplyScalar(0.62).addScaledVector(norr, 0.8).normalize(), z = ost.clone().cross(y);
  fig.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(ost, y, z)); fig.rotateY(-0.42);
  karnkraftverk(fig);
  grupp.add(fig);
  const { hel, trasig } = fig.userData, mitt = hel.position.clone();

  const r = slumpfro(17), betong = [0x9d9788, 0x6d675c, 0x4b463e], bitar = Array.from({ length: BITAR }, (_, i) => {
    const s = 0.009 + 0.024 * r() ** 2, b = new THREE.Mesh(skarva(s * 1.8, s * 0.5, s * 1.2, r), new THREE.MeshLambertMaterial({ color: betong[i % 3], emissive: 0x15130f, flatShading: true, transparent: true })), v = r() * Math.PI * 2, ut = 0.1 + 0.42 * r();
    fig.add(b);
    return { b, x: Math.cos(v) * ut, z: Math.sin(v) * ut, hojd: 0.28 + 0.5 * r(), snurr: 3 + 9 * r(), sen: i % 2 ? andra : forsta };
  });
  const rokar = [1, 2, 3].map(rokyta), ljusyta = skenyta(), lugga = [...rokar, ljusyta]; fig.children[0].geometry.addEventListener('dispose', () => lugga.forEach(t => t.dispose()));
  const sken = [0, 1].map(k => moln(fig, ljusyta, 6, { blending: THREE.AdditiveBlending, color: k ? 0xffe2b0 : 0xd9803a })); // en varm glöd och en ljusare kärna
  const gron = farg('--toxic').lerp(new THREE.Color(0x5b6b2a), 0.25), sot = new THREE.Color(0x3d3a35), gra = new THREE.Color(0xa7a196);
  const damm = Array.from({ length: DAMM }, (_, i) => moln(fig, rokar[i % 3], 5)), puffar = Array.from({ length: PUFFAR }, (_, i) => moln(fig, rokar[i % 3], 5));

  return {
    fig,
    rita(ms) {
      const liten = 1 - (1 - LITEN) * mjuk(ut, borta, ms), skala = BREDD * liten;
      fig.scale.setScalar(skala); fig.position.copy(upp).multiplyScalar(R * 1.002 + skala * 0.5);
      hel.visible = ms < forsta + 60; trasig.visible = !hel.visible;
      for (const { b, x, z, hojd, snurr, sen } of bitar) {
        const u = kl((ms - sen) / 2300), syns = ms > forsta + 60 && u < 1;
        b.visible = syns;
        b.position.set(mitt.x + x * u * 1.6, mitt.y + 0.12 + 4 * hojd * u * (1 - u) - 0.45 * u * u, mitt.z + z * u * 1.6);
        b.rotation.set(snurr * u, snurr * u * 0.7, snurr * u * 0.4);
        b.material.opacity = 1 - mjuk(0.75, 1, u);
      }
      // Två mjuka toppar, den andra större, och sedan en svag glöd i hålet
      const puls = (t, upp, ner) => mjuk(t - 100, t + upp, ms) * (1 - mjuk(t + upp, t + ner, ms)), ljus = 0.6 * puls(forsta, 450, 1500) + puls(andra, 600, 2300), glod = 0.3 * mjuk(andra, andra + 1200, ms);
      sken.forEach((m, k) => { m.position.set(mitt.x, mitt.y + 0.05 + 0.08 * ljus, mitt.z); m.scale.setScalar((k ? 0.16 : 0.34) + (k ? 0.3 : 0.75) * ljus); m.material.opacity = Math.min(1, (k ? 0.85 : 0.6) * ljus + (k ? 0.5 : 0.8) * glod); m.visible = m.material.opacity > 0.01; });
      // Dammet som kastas ut åt sidorna vid varje explosion och lägger sig
      damm.forEach((m, i) => {
        const u = kl((ms - (i % 2 ? andra : forsta)) / 2600), v = i * 2.4, bort = 0.42 * (1 - (1 - u) ** 2.4) * (0.6 + 0.4 * Math.sin(i * 5.1));
        m.visible = u > 0 && u < 1; m.position.set(mitt.x + Math.cos(v) * bort, mitt.y + 0.06 + 0.2 * u - 0.12 * u * u, mitt.z + Math.sin(v) * bort * 0.7);
        m.scale.setScalar(0.12 + 0.34 * u); m.material.rotation = i + u * 0.6; m.material.color.copy(gra); m.material.opacity = 0.5 * mjuk(0, 0.1, u) * (1 - mjuk(0.3, 1, u));
      });
      // Röken: tät och sotig vid hålet, bredare och ljusare uppåt, med en grön ton högst upp. Den driver lite åt väster
      puffar.forEach((m, i) => {
        const tid = ms - forsta - 250 - i * 5200 / PUFFAR, u = tid < 0 ? 0 : (tid % 5200) / 5200;
        m.visible = tid > 0;
        m.position.set(mitt.x + (0.03 + 0.09 * u) * Math.sin(i * 2.4) - 0.36 * u * u, mitt.y + 0.03 + 0.92 * u ** 0.9, mitt.z + (0.03 + 0.06 * u) * Math.cos(i * 1.7));
        m.scale.setScalar(0.15 + 0.42 * u); m.material.rotation = i * 1.9 + u * (i % 2 ? 0.8 : -0.8);
        if (u < 0.4) m.material.color.copy(sot).lerp(gra, u / 0.4); else m.material.color.copy(gra).lerp(gron, mjuk(0.4, 0.95, u) * 0.85);
        m.material.opacity = 0.72 * mjuk(0, 0.06, u) * (1 - mjuk(0.55, 1, u));
      });
    },
    /** Läget nära kraftverket, blandat med scenens vanliga läge { lat, lon, zoom } medan kameran backar. */
    kamera(ms, langt) {
      const nara = mjuk(600, 2600, ms) * (1 - mjuk(ut, borta, ms));
      if (nara <= 0) return langt;
      const under = Math.asin(-globe.camera.position.y / R) * 180 / Math.PI; // kameran sitter lite under klotets mitt (axel)
      // Hela kraftverket ryms i den fria ytan: bredvid rutan på dator, över hela bredden i mobil. Aldrig så nära att kamerans närplan klipper skorstenen
      const w = globe.canvas.clientWidth, h = globe.canvas.clientHeight, kant = smal() ? 0 : 404, tan = 2 * Math.tan(globe.camera.fov * Math.PI / 360);
      const fh = smal() && fri?.() ? fri()[1] - fri()[0] : h * 0.78, hojd = Math.max(0.27, 0.05 + BREDD * h / tan * Math.max(2.65 / (w - kant), 1.75 / fh)), sida = kant / 2 * tan * hojd / h; // sida: hur långt kameran flyttas åt väster
      const avst = z => globe.baseDist / z - R, a = R + Math.exp(Math.log(avst(langt.zoom)) * (1 - nara) + Math.log(hojd) * nara); // jämn zoom
      const nLat = lat + (smal() ? 1.3 : 1.9) + under, nLon = lon - sida / Math.cos(lat * Math.PI / 180) * 180 / Math.PI;
      return { ...langt, lat: langt.lat + (nLat - langt.lat) * nara, lon: langt.lon + (nLon - langt.lon) * nara, zoom: globe.baseDist / a, max: 11, axel: nara > 0.5 };
    },
  };
}
