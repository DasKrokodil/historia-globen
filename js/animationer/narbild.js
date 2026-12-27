// Närbild av en 3D-figur på klotet (#4904): figuren ställs upp lutad mot betraktaren, och kameran går så nära att hela figuren ryms i den fria ytan
// bredvid rutan (dator) eller ovanför den (mobil). Delas av kraftverk.js och sjoslag.js. Vyn före animationen återställs av spelaren (js/animationer.js).
import { THREE, R, latLonToVec3 } from '../globe.js';

/** Lutar figuren som i provläget 3D-figurer: +y snett mot betraktaren. Ger riktningen ut från klotets mitt. */
export function luta(fig, lat, lon) {
  const upp = latLonToVec3(lat, lon, 1), ost = new THREE.Vector3(0, 1, 0).cross(upp).normalize(), norr = upp.clone().cross(ost);
  const y = upp.clone().multiplyScalar(0.62).addScaledVector(norr, 0.8).normalize(), z = ost.clone().cross(y);
  fig.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(ost, y, z));
  return upp;
}

/** Läget nära figuren, blandat med scenens läge på håll langt { lat, lon, zoom } efter nara (0-1). skala: figurens skala i klotradier, bredd och hojd: ytan den ska få i figurens enheter, over: hur högt över klotet dess mitt är, norrut: grader som bilden flyttas så att figuren hamnar mitt i. */
export function naraKamera({ globe, lat, lon, smal, fri }, { skala, bredd, hojd, over = 0, bas = 0.05, norrut = 0, kant: spalt = null }, langt, nara) {
  if (nara <= 0) return langt;
  const under = Math.asin(-globe.camera.position.y / R) * 180 / Math.PI; // kameran sitter lite under klotets mitt (axel)
  const w = globe.canvas.clientWidth, h = globe.canvas.clientHeight, kant = spalt ?? (smal() ? 0 : 404), tan = 2 * Math.tan(globe.camera.fov * Math.PI / 360);
  // Aldrig så nära att kamerans närplan klipper figuren
  const fh = (smal() || spalt !== null) && fri?.() ? fri()[1] - fri()[0] : h * 0.78, ut = Math.max(0.27, over + bas + skala * h / tan * Math.max(bredd / (w - kant), hojd / fh)), sida = kant / 2 * tan * (ut - over) / h; // sida: hur långt kameran flyttas åt väster
  const avst = z => globe.baseDist / z - R, a = R + Math.exp(Math.log(avst(langt.zoom)) * (1 - nara) + Math.log(ut) * nara); // jämn zoom
  const nLat = lat + norrut + under, nLon = lon - sida / Math.cos(lat * Math.PI / 180) * 180 / Math.PI;
  return { ...langt, lat: langt.lat + (nLat - langt.lat) * nara, lon: langt.lon + (nLon - langt.lon) * nara, zoom: globe.baseDist / a, max: 11, axel: nara > 0.5 };
}
