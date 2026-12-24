// Animationen våg (#4739): en våg som sprids från händelsens plats, till havs eller i luften. Allt som skiljer vågorna åt står i track
// (data/animationer/): när vågen nådde uppmätta platser (rows), över hav eller luft (medium), hur många timmar som visas (hours), när i
// animationen de visas (play), kameran och platserna med namn. Farten åt varje håll räknas ur platsernas tider, så mellan platserna är
// fronten utjämnad. En havsvåg ritas inte på land och stannar vid breda landmassor; en luftvåg går runt klotet och möts i motpunkten.
// Valfritt: start (saknas den visas tiden efter skalvet i stället för världstid), origin (startpunkten, om händelsens markör ligger någon annanstans), iso (timmar mellan linjerna) och stop (håll där vågen inte ritas längre, eftersom landet är för smalt för att stoppa den av
// sig självt) och quiet (för katastrofer: faktarutan och
// händelsernas färgade sken döljs medan animationen visas).
import { THREE, R, latLonToVec3 } from '../globe.js';
import { t as text, formatDecimal } from '../model.js';
import { LANG, ui } from '../i18n.js';
import { kl, vinkel, riktning, flytta, fartRunt, rackvidd, klockslag, kameraVid } from './bana.js';

export function skapa({ globe, grupp, post, data, farg, etikett, smal }) {
  const tr = post.track, hav = tr.medium === 'sea', [LAT, LON, MIN] = ['lat', 'lon', 'minutes'].map(k => tr.columns.indexOf(k));
  const fran = tr.origin ? [tr.origin[1], tr.origin[0]] : data.byId[post.event].location.coordinates, borjan = tr.start && new Date(tr.start), [START, STOPP] = tr.play,
    ISO = tr.iso ?? 5; // timmar mellan de svaga linjerna som vågen lämnar efter sig på vägen ut
  const namngiven = i => tr.places.some(p => p.row === i); // där ska fronten synas komma fram när klockslaget tänds
  const rader = tr.rows.map((r, i) => { const at = [r[LON], r[LAT]]; return { at, h: r[MIN] / 60, az: riktning(fran, at), fart: vinkel(fran, at) / (r[MIN] / 60), vikt: namngiven(i) ? 6 : 1 }; });
  const fart = fartRunt(rader, hav ? 3 : 25), // luftvågens fart skiljer sig lite åt olika håll, så den jämnas ut mer
     timme = ms => kl((ms - START) / (STOPP - START)) * tr.hours;

  // Land som en liten bild: 1 grad är 4 bildpunkter. Den stoppar havsvågen och döljer den på öarna
  const karta = document.createElement('canvas'), kc = karta.getContext('2d', { willReadFrequently: true });
  karta.width = 1440; karta.height = 720;
  if (hav) {
    const land = globe.baseLand();
    kc.scale(karta.width / land.width, karta.height / land.height);
    kc.fillStyle = '#fff'; kc.fill(new Path2D(land.path));
  }
  const punkter = kc.getImageData(0, 0, karta.width, karta.height).data;
  const arLand = ([lon, lat]) => punkter[(Math.min(719, Math.floor((90 - lat) * 4)) * 1440 + Math.floor((lon + 180) * 4) % 1440) * 4 + 3] > 127;
  const langst = fart.map((_, az) => (hav ? rackvidd(fran, az, arLand) : Math.PI));
  for (const [a, b, km] of tr.stop ?? []) for (let az = a; az <= (b < a ? b + 360 : b); az++) langst[az % 360] = Math.min(langst[az % 360], km / 6371);

  const runt = new THREE.DataTexture(new Uint16Array(fart.flatMap((f, i) => [f, langst[i], 0, 1].map(THREE.DataUtils.toHalfFloat))), 360, 1, THREE.RGBAFormat, THREE.HalfFloatType);
  runt.wrapS = THREE.RepeatWrapping; runt.magFilter = runt.minFilter = THREE.LinearFilter; runt.needsUpdate = true;
  const landbild = new THREE.CanvasTexture(karta);
  const upp = latLonToVec3(fran[1], fran[0]).normalize(), ost = new THREE.Vector3(0, 1, 0).cross(upp).normalize(), norr = upp.clone().cross(ost);
  const skal = new THREE.Mesh(new THREE.SphereGeometry(R * 1.004, 128, 64), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { runt: { value: runt }, land: { value: landbild }, o: { value: upp }, n: { value: norr }, e: { value: ost }, t: { value: 0 }, px: { value: 0 }, hav: { value: hav ? 1 : 0 }, natt: { value: farg('--night') }, ljus: { value: farg('--parchment') } },
    vertexShader: 'varying vec3 p; varying vec2 k; void main(){ p = position; k = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform sampler2D runt, land; uniform vec3 o, n, e, natt, ljus; uniform float t, px, hav; varying vec3 p; varying vec2 k;
      float linje(float d, float b){ return 1.0 - smoothstep(px * b * 0.5, px * (b * 0.5 + 1.0), d); }
      void main(){ vec3 q = normalize(p); float d = acos(clamp(dot(q, o), -1.0, 1.0));
        vec4 r = texture2D(runt, vec2(atan(dot(q, e), dot(q, n)) / (2.0 * PI) + 0.5 / 360.0, 0.5));
        if (hav > 0.5 && (d > r.y || texture2D(land, k).a > 0.5)) discard;
        float a = 0.0, kant = 0.0, mot = texture2D(runt, vec2(atan(dot(q, e), dot(q, n)) / (2.0 * PI) + 0.5 + 0.5 / 360.0, 0.5)).x;
        float s = r.x * t, avst = mod(floor(s / PI), 2.0) < 0.5 ? abs(d - mod(s, PI)) : 9.0, s2 = mot * t; // en våg som har passerat motpunkten kommer från andra hållet
        if (hav < 0.5 && mod(floor(s2 / PI), 2.0) > 0.5) avst = min(avst, abs(d - PI + mod(s2, PI)));
        a = linje(avst, 3.0); kant = 0.55 * linje(avst, 7.0);
        if (hav > 0.5 && d < s) a = max(a, 0.16 * smoothstep(s - 0.4, s, d));
        for (int i = 1; i < 10; i++) { float iso = float(i) * ${ISO.toFixed(2)}, l = linje(abs(d - r.x * iso), 1.0); if (iso < t && r.x * iso < PI) { a = max(a, 0.42 * l); kant = max(kant, 0.3 * (1.0 - hav) * linje(abs(d - r.x * iso), 3.0)); } }
        float alfa = max(a, kant); if (alfa < 0.01) discard;
        gl_FragColor = vec4(mix(natt, ljus, a / alfa), alfa * 0.95);
        #include <colorspace_fragment>
      }`.replaceAll('PI', '3.14159265'),
  }));
  skal.renderOrder = 4;
  skal.geometry.addEventListener('dispose', () => { runt.dispose(); landbild.dispose(); });
  grupp.add(skal);

  // Utan start (vittnen före världstiden): tiden sedan skalvet, avrundad till tio minuter, till exempel "4 tim 20 min"; till fem när allt sker på några timmar
  const STEG = tr.hours > 3 ? 10 : 5, skred = !borjan && !!tr.clock; // skred: utan klockslag och med en egen text för klockan (clock)
  const enhet = unit => new Intl.NumberFormat(LANG === 'en' ? 'en-GB' : LANG, { style: 'unit', unit }), tim = enhet('hour'), min = enhet('minute');
  const efter = h => { const m = Math.round(h * 60 / STEG) * STEG, hela = Math.floor(m / 60); return [hela && tim.format(hela), (m % 60 || !hela) && min.format(m % 60)].filter(Boolean).join(' '); };
  // En plats utan row är där vågen började; point är en plats vars tid inte ska påverka farten (motpunkten)
  const platser = tr.places.filter(p => !(p.wide && smal())).map(p => {
    const r = p.point ? { at: [p.point[1], p.point[0]], h: p.point[2] / 60 } : p.row == null ? { at: fran, h: 0 } : rader[p.row];
    const nar = borjan ? klockslag(borjan.getUTCHours() * 60 + borjan.getUTCMinutes() + Math.round(r.h * 60)) : r.h && !(skred && smal()) ? ui('animation.aboutDistance', { distance: efter(r.h) }) : null; // en längd, inte ett klockslag: "environ 40 min", inte "vers"
    return { ...r, namn: p.name, lapp: `${text(p.name)} ${p.time ? text(p.time) : nar ?? ''}`.trim(), etikett: etikett(r.at, text(p.name), p.time && !(skred && smal()) ? text(p.time) : nar, { dx: p.side === 'west' ? -12 : 12, dy: p.dy ?? -14, ungefar: !!borjan && !p.time, overst: !!tr.frame }) };
  });
  const datum = new Intl.DateTimeFormat(LANG === 'en' ? 'en-GB' : LANG, { day: 'numeric', month: 'long', timeZone: 'UTC' });
  // Fronten som punkter i kartans grader, delad där den bryts av land eller datumlinjen
  const front = h => {
    const bitar = [[]];
    for (let az = 0; az <= 360; az += 1) {
      const i = az % 360, d = fart[i] * h, at = flytta(fran, i, d), forra = bitar.at(-1).at(-1);
      if (hav && (d > langst[i] || arLand(at))) { if (forra) bitar.push([]); continue; }
      if (forra && Math.abs(forra[0] - at[0]) > 180) bitar.push([]);
      bitar.at(-1).push(at);
    }
    return bitar.filter(b => b.length > 1);
  };

  return {
    egenKlocka: !!tr.clock || !borjan, langKlocka: !!tr.clock, // ett skalv utan säkert klockslag: rutan räknar tiden efteråt
    utanKort: !!tr.quiet, utanSken: !!tr.quiet || skred,
    rita(ms) {
      const h = timme(ms), u = skal.material.uniforms;
      u.t.value = h; u.px.value = (tr.frame ? 1 / globe.pxPerR() : globe._pxWorld()) / R;
      for (const p of platser) p.etikett.tand(h >= p.h);
      if (tr.clock) return text(tr.clock).replace('{time}', skred ? efter(h) : formatDecimal(Math.floor(h + 1e-6)));
      if (!borjan) return ui('animation.afterQuake', { time: efter(h) });
      const nu = new Date(borjan.getTime() + h * 3600e3);
      return `${datum.format(nu)} ${klockslag(nu.getUTCHours() * 60 + nu.getUTCMinutes())}`;
    },
    platser: tr.frame ? platser.map(p => p.lapp).join(', ') : skred ? platser.map(p => `${text(p.namn)}${p.h ? ` ${ui('animation.aboutDistance', { distance: efter(p.h) })}` : ''}`).join(', ') : '', // för skärmläsare och Platt karta
    /** Kameran glider mellan lägena i track.camera: [timme, latitud, longitud, zoom]. */
    kamera(ms) {
      if (tr.frame) { const [west, south, east, north] = tr.frame; return { ram: { type: 'Polygon', coordinates: [[[west, south], [east, south], [east, north], [west, north], [west, south]]] }, ruta: { west, south, east, north } }; } // ett litet hav visas stilla
      const { lat, lon, zoom } = kameraVid(tr.camera, timme(ms));
      return { lat, lon, zoom: zoom * (smal() && !skred ? 0.8 : 1), utanMarkorer: skred };
    },
    platt(ctx, W, H, u) {
      const x = lon => (lon + 180) / 360 * W, y = lat => (90 - lat) / 180 * H;
      const dra = (h, bredd, alfa) => { for (const bit of front(h)) {
        ctx.beginPath(); bit.forEach(([lon, lat], i) => ctx[i ? 'lineTo' : 'moveTo'](x(lon), y(lat)));
        ctx.strokeStyle = `rgba(12,24,44,${alfa * 0.7})`; ctx.lineWidth = (bredd + 2.5) * u; ctx.stroke();
        ctx.strokeStyle = `rgba(238,225,196,${alfa})`; ctx.lineWidth = bredd * u; ctx.stroke();
      } };
      for (let h = ISO; h < tr.hours && (hav || fart[0] * h < Math.PI); h += ISO) dra(h, 1, 0.6);
      dra(tr.hours, 2.5, 0.95);
      for (const p of platser) {
        ctx.beginPath(); ctx.arc(x(p.at[0]), y(p.at[1]), 5 * u, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,226,140,0.95)'; ctx.fill(); ctx.strokeStyle = 'rgba(12,24,44,0.8)'; ctx.lineWidth = 2 * u; ctx.stroke();
      }
    },
  };
}
