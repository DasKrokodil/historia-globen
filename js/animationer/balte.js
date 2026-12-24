// Animationen balte (#4739): ett moln som driver runt jorden och blir ett bälte. Raderna i track är dagarna då satelliter mätte molnet: hur långt fram
// det hade nått (front), var det slutade (tail) och bältets södra och norra kant. Mellan raderna rör sig kanterna jämnt. Slöjan är lika tät överallt:
// den visar när och var, inte hur mycket gas eller aska som fanns där. Ingen explosion och inget som blinkar.
import { THREE, R } from '../globe.js';
import { t as text } from '../model.js';
import { LANG } from '../i18n.js';
import { kl, mjuk, radVid } from './bana.js';

const MJUK = 5, SPETS = 14, TAT = 0.7, FRITT = [26, 8]; // kanternas tonade bredd, molnets avsmalnande spets (grader), slöjans täthet och hur långt från bildens mitt en skylt får stå (grader, åt motsatt håll mot texten och åt textens håll)

export function skapa({ grupp, post, farg, etikett, smal }) {
  const tr = post.track, [START, STOPP] = tr.play, dagar = tr.hours / 24, rader = tr.rows;
  const [DAG, FRONT, SVANS, SYD, NORR] = ['day', 'front', 'tail', 'south', 'north'].map(k => tr.columns.indexOf(k));
  const borjan = Date.parse(tr.start), dagFor = ms => kl((ms - START) / (STOPP - START)) * dagar, tid = d => new Date(borjan + d * 864e5);
  /** Bältet vid en dag. Longituderna räknas västerut utan hopp vid datumlinjen: -240 är samma plats som 120. */
  const vid = d => { const i = Math.max(0, rader.findLastIndex(r => r[DAG] <= d)), a = rader[i], b = rader[i + 1]; return b ? radVid(rader, i + (d - a[DAG]) / (b[DAG] - a[DAG])) : a; };
  const lokal = LANG === 'en' ? 'en-GB' : LANG;
  const datum = new Intl.DateTimeFormat(lokal, { day: 'numeric', month: 'long', timeZone: 'UTC' }), aret = new Intl.DateTimeFormat(lokal, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

  const skal = new THREE.Mesh(new THREE.SphereGeometry(R * 1.003, 128, 64), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { b: { value: new THREE.Vector4() }, styrka: { value: 0 }, dis: { value: farg('--ice-edge') } },
    vertexShader: 'varying vec2 k; void main(){ k = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform vec4 b; uniform float styrka; uniform vec3 dis; varying vec2 k;
      float slojan(float lon, float lat){ float u = clamp((lon - b.x) / ${SPETS}.0, 0.0, 1.0), h = (b.w - b.z) * 0.5 * sqrt(u * (2.0 - u)), d = h - abs(lat - (b.z + b.w) * 0.5);
        return smoothstep(0.0, ${MJUK}.0, d) * (1.0 - smoothstep(b.y - ${MJUK}.0, b.y, lon)); }
      void main(){ float lon = k.x * 360.0 - 180.0, lat = k.y * 180.0 - 90.0, a = max(slojan(lon, lat), slojan(lon - 360.0, lat)) * styrka * ${TAT};
        if (a < 0.004) discard;
        gl_FragColor = vec4(dis, a);
        #include <colorspace_fragment>
      }`,
  }));
  skal.renderOrder = 3;
  grupp.add(skal);

  const platser = tr.places.map(p => ({ namn: text(p.name), at: [p.point[1], p.point[0]], dag: p.point[2] / 1440, p }));
  const skyltar = platser.filter(({ p }) => !(p.wide && smal())).map(q => ({ ...q, etikett: etikett(q.at, q.namn, datum.format(tid(q.dag)), { dx: q.p.side === 'west' ? -12 : 12, dy: q.p.dy ?? -14, ungefar: false }) }));

  /** Kamerans rad vid en timme: en mjuk kurva genom lägena som startar och stannar stilla (kubisk Hermite). */
  const lutning = (i, j) => { const k = tr.camera, a = k[i - 1], b = k[i + 1]; return a && b ? (b[j] - a[j]) / (b[0] - a[0]) : 0; };
  const kameraVid = h => {
    const k = tr.camera, i = Math.min(k.length - 2, Math.max(0, k.findLastIndex(r => r[0] <= h))), a = k[i], b = k[i + 1], L = b[0] - a[0], u = kl((h - a[0]) / L), v = 1 - u;
    return a.map((x, j) => x * v * v * (1 + 2 * u) + b[j] * u * u * (3 - 2 * u) + L * u * v * (lutning(i, j) * v - lutning(i + 1, j) * u));
  };

  return {
    rita(ms) {
      const d = dagFor(ms), r = vid(d), u = skal.material.uniforms;
      u.b.value.set(r[FRONT], r[SVANS], r[SYD], r[NORR]); u.styrka.value = mjuk(0, 0.4, d);
      // En skylt syns bara medan platsen är mitt i bild, där inget kort täcker den: klotet snurrar ett varv, så de andra skulle samlas på hög i kanten
      const mitt = kameraVid(d * 24)[2];
      for (const q of skyltar) {
        const bort = ((q.at[0] - mitt + 180) % 360 + 360) % 360 - 180, utrymme = q.p.side === 'west' ? -bort : bort, natt = d >= q.dag;
        q.etikett.visa(natt && utrymme > -FRITT[0] && utrymme < FRITT[1]); q.etikett.tand(natt);
      }
      return aret.format(tid(d));
    },
    /** Kameran glider mellan lägena i track.camera: [timme, latitud, longitud, zoom], longituden räknad som i raderna. */
    kamera(ms) {
      const [, lat, lon, zoom] = kameraVid(dagFor(ms) * 24);
      return { lat, lon: ((lon + 180) % 360 + 360) % 360 - 180, zoom: zoom * (smal() ? 0.8 : 1), utanMarkorer: true }; // andra händelsers märken hör inte till berättelsen
    },
    egenKlocka: true,
    utanSken: true,
    platser: platser.map(q => `${q.namn} ${datum.format(tid(q.dag))}`).join(', '), // för skärmläsare och Platt karta, där skyltarna inte syns
    platt(ctx, W, H, u) {
      const r = vid(dagar), x = lon => (lon + 180) / 360 * W, y = lat => (90 - lat) / 180 * H, f = farg('--ice-edge').getStyle().match(/\d+/g).slice(0, 3).join();
      const g = ctx.createLinearGradient(0, y(r[NORR]), 0, y(r[SYD])), kant = MJUK / (r[NORR] - r[SYD]);
      for (const [p, a] of [[0, 0], [kant, TAT], [1 - kant, TAT], [1, 0]]) g.addColorStop(p, `rgba(${f},${a})`);
      ctx.fillStyle = g;
      for (const flytt of [0, 360]) { const a = Math.max(-180, r[FRONT] + flytt), b = Math.min(180, r[SVANS] + flytt); if (b > a) ctx.fillRect(x(a), y(r[NORR]), x(b) - x(a), y(r[SYD]) - y(r[NORR])); }
      for (const q of skyltar) for (const [s, fyll] of [[5, 'rgba(12,24,44,0.85)'], [3.5, 'rgba(255,226,140,1)']]) { ctx.beginPath(); ctx.arc(x(q.at[0]), y(q.at[1]), s * u, 0, Math.PI * 2); ctx.fillStyle = fyll; ctx.fill(); }
    },
  };
}
