// Animationen nedfall (#4739): ett utsläpp som vinden för med sig, som en stilla slöja över kartan. Raderna i track är dagarna då det först mättes på
// varje plats. Mellan platserna är dagen utjämnad (dagVid i bana.js), och slöjan tar slut där det inte finns någon plats i närheten. Den visar när och
// var, inte hur mycket som föll. Har track distance (km) i stället för hours vet ingen källa när ämnet kom fram: då är from och to avståndet från rad 0,
// slöjan växer utåt och klockan visar avståndet, inte tiden. Är dagarna okända (when i track) visar rutan i stället när händelsen
// troligen var, och skyltarna en egen uppgift. Ingen explosion, ingen varningsfärg och inget som blinkar: scenen är till för katastrofer.
import { THREE, R } from '../globe.js';
import { t as text, formatYear } from '../model.js';
import { LANG, ui } from '../i18n.js';
import { kl, mjuk, dagVid, dagMitt, kameraVid, vinkel } from './bana.js';

const JORD = 6371, TON_KM = 90; // så många km tar det för slöjan att tona fram på en plats, när raderna är avstånd

export function skapa({ grupp, post, farg, etikett, smal }) {
  const tr = post.track, [LAT, LON, FRAN, TILL] = ['lat', 'lon', 'from', 'to'].map(k => tr.columns.indexOf(k)), iKm = !!tr.distance, dagar = iKm ? tr.distance : tr.hours / 24, [START, STOPP] = tr.play;
  const TON = iKm ? TON_KM : dagar * (tr.fade ?? 0.07); // så många dagar tar det för slöjan att tona fram på en plats
  const FARG = tr.dark ? '--night' : '--ice-edge', TATHET = tr.dark ? 0.8 : 0.72; // en mörk slöja där källorna berättar om mörker mitt på dagen
  const platser = tr.rows.map((r, i) => ({ at: [r[LON], r[LAT]], dag: iKm ? (r[FRAN] + r[TILL]) / 2 : dagMitt(r[FRAN], r[TILL], i), fran: r[FRAN], till: r[TILL] })); // rad 0 är där det började
  const [nara, borta] = tr.reach ?? [250, 600], STEG = borta / 2400, KANT = borta / 50; // rutnätets steg och marginalen runt platserna, i grader
  const ram = tr.frame && { type: 'Polygon', coordinates: [[[0, 1], [2, 1], [2, 3], [0, 3], [0, 1]].map(([x, y]) => [tr.frame[x], tr.frame[y]])] };
  const borjan = Date.parse(tr.start), dagFor = ms => kl((ms - START) / (STOPP - START)) * dagar;
  const datum = new Intl.DateTimeFormat(LANG === 'en' ? 'en-GB' : LANG, { day: 'numeric', month: 'long', timeZone: 'UTC' }), aret = new Intl.DateTimeFormat(LANG === 'en' ? 'en-GB' : LANG, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  const tid = d => new Date(borjan + d * 864e5);

  // Rutnätet: dagen då slöjan når rutan, och hur tät den är där
  const lon = platser.map(p => p.at[0]), lat = platser.map(p => p.at[1]);
  const v = Math.min(...lon) - KANT, s = Math.min(...lat) - KANT, W = Math.ceil((Math.max(...lon) + KANT - v) / STEG), H = Math.ceil((Math.max(...lat) + KANT - s) / STEG);
  const falt = Array.from({ length: W * H }, (_, i) => {
    const at = [v + (i % W + 0.5) * STEG, s + (Math.floor(i / W) + 0.5) * STEG], q = dagVid(platser, at, nara, borta);
    return iKm ? { ...q, dag: vinkel(platser[0].at, at) * JORD } : q; // kanten ska visa samma avstånd som klockan
  });
  const bild = new THREE.DataTexture(new Uint16Array(falt.flatMap(f => [f.dag, f.tat, 0, 1].map(THREE.DataUtils.toHalfFloat))), W, H, THREE.RGBAFormat, THREE.HalfFloatType);
  bild.magFilter = bild.minFilter = THREE.LinearFilter; bild.needsUpdate = true;
  const skal = new THREE.Mesh(new THREE.SphereGeometry(R * 1.003, 128, 64), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { falt: { value: bild }, ruta: { value: new THREE.Vector4(v, s, W * STEG, H * STEG) }, dag: { value: 0 }, dis: { value: farg(FARG) } },
    vertexShader: 'varying vec2 k; void main(){ k = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform sampler2D falt; uniform vec4 ruta; uniform float dag; uniform vec3 dis; varying vec2 k;
      void main(){ vec2 q = (vec2(k.x * 360.0 - 180.0, k.y * 180.0 - 90.0) - ruta.xy) / ruta.zw;
        if (q.x < 0.0 || q.y < 0.0 || q.x > 1.0 || q.y > 1.0) discard;
        vec4 f = texture2D(falt, q); float a = f.g * smoothstep(f.r - ${TON.toFixed(3)}, f.r, dag) * ${TATHET};
        if (a < 0.004) discard;
        gl_FragColor = vec4(dis, a);
        #include <colorspace_fragment>
      }`,
  }));
  skal.renderOrder = 3;
  skal.geometry.addEventListener('dispose', () => bild.dispose());
  grupp.add(skal);

  const km = new Intl.NumberFormat(LANG === 'en' ? 'en-GB' : LANG, { style: 'unit', unit: 'kilometer', unitDisplay: 'short' });
  const nar = r => iKm ? (r.till ? ui('animation.aboutDistance', { distance: km.format(r.till) }) : '') : (r.fran === r.till ? datum.format(tid(r.fran)) : datum.formatRange(tid(r.fran), tid(r.till)));
  const skyltar = tr.places.filter(p => !(p.wide && smal())).map(p => {
    const r = platser[p.row];
    return { dag: r.dag, at: r.at, etikett: etikett(r.at, text(p.name), p.time ? text(p.time) : tr.when ? '' : nar(r), { dx: p.side === 'west' ? -12 : 12, dy: (smal() ? p.dySmall : null) ?? p.dy ?? -14, ungefar: false, overst: !!ram }) };
  });

  return {
    rita(ms) {
      const d = dagFor(ms);
      skal.material.uniforms.dag.value = d;
      for (const p of skyltar) p.etikett.tand(d >= p.dag);
      if (tr.when) return text(tr.when);
      if (iKm) {
        const distance = km.format(Math.round(d / 50) * 50);
        return ms >= STOPP ? ui('animation.findsUpTo', { distance }) : d < 25 ? ui('animation.atVolcano') : ui('animation.fromVolcano', { distance });
      }
      return post.tragedy && ms >= STOPP ? formatYear(new Date(borjan).getUTCFullYear()) : aret.format(tid(Math.min(d, dagar - 0.01))); // bara året vid dödstalen: alla dog inte den sista dagen
    },
    /** Kameran glider mellan lägena i track.camera: [timme eller km, latitud, longitud, zoom]. */
    kamera(ms) {
      if (ram) return { ram, ruta: { west: tr.frame[0], south: tr.frame[1], east: tr.frame[2], north: tr.frame[3] } };
      const { lat, lon, zoom } = kameraVid(tr.camera, dagFor(ms) * (iKm ? 1 : 24));
      return { lat, lon, zoom: zoom * (smal() ? (iKm ? 0.86 : 0.72) : 1), utanMarkorer: true }; // andra händelsers märken hör inte till berättelsen
    },
    egenKlocka: true,
    langKlocka: iKm || !!tr.when,
    utanSken: true,
    platser: tr.places.map((p, i) => { const r = platser[p.row]; return `${i === 1 && tr.reached ? `${text(tr.reached)} ` : ''}${text(p.name)} ${p.time ? text(p.time) : tr.when ? '' : nar(r)}`.trim(); }).join(', '), // för skärmläsare och Platt karta, där skyltarna inte syns
    platt(ctx, BW, BH, u) {
      const x = lo => (lo + 180) / 360 * BW, y = la => (90 - la) / 180 * BH;
      const duk = document.createElement('canvas'), c = duk.getContext('2d'); duk.width = W; duk.height = H;
      const data = c.createImageData(W, H), f = farg(FARG).getStyle().match(/\d+/g).map(Number);
      falt.forEach((q, i) => data.data.set([...f.slice(0, 3), 255 * q.tat * mjuk(q.dag - TON, q.dag, dagar) * TATHET], ((H - 1 - Math.floor(i / W)) * W + i % W) * 4));
      c.putImageData(data, 0, 0);
      ctx.drawImage(duk, x(v), y(s + H * STEG), x(v + W * STEG) - x(v), y(s) - y(s + H * STEG));
      for (const p of skyltar) for (const [r, fyll] of [[5, 'rgba(12,24,44,0.85)'], [3.5, 'rgba(255,226,140,1)']]) { ctx.beginPath(); ctx.arc(x(p.at[0]), y(p.at[1]), r * u, 0, Math.PI * 2); ctx.fillStyle = fyll; ctx.fill(); }
    },
  };
}
