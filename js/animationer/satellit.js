// Animationen satellit (#4739): satelliter i bana runt jorden, en i taget. Varje rad i track är en satellit: datumet, platsen banan börjar över,
// lägsta och högsta höjd, lutning och minuter per varv. Banan ligger stilla i rymden medan jorden vrider sig under den, och banans storlek
// stämmer mot jordens. En satellit börjar när ett steg med dess händelse (event) börjar. De låga banorna har samma tidsskala; en bana som
// tar ett dygn går ett varv på den tid som är kvar, och då backar kameran så att hela banan syns.
import { THREE, R, latLonToVec3 } from '../globe.js';
import { t as text, formatDate } from '../model.js';
import { kl, mjuk, satellitVid, jordvridning, bitarUtanDatumlinje } from './bana.js';
import { kurva, spar } from './kropp.js';
import { figur, harFigur } from '../figurer-rymd-och-teknik.js';
import { satelliter as omritade } from '../figurer-satelliter.js';

const JORD = 6378, LAGT = 600; // jordens radie i km; en bana med kortare varv än så (minuter) räknas som låg
export const FART = 0.032;     // de låga banornas tidsskala: minuter per millisekund
const VANTA = 1800;            // den höga satelliten väntar så här många millisekunder, tills kameran har backat
const VAG_UPP = 6;             // minuter från marken till banan, förenklat
const RAD = Math.PI / 180;

/** När varje satellit börjar och hur fort dess tid går: { rad, fran, till, fart } i samma ordning som raderna. */
export function delar(rows, steps, duration) {
  const borjan = steps.filter(s => s.event).map(s => s.at);
  return rows.map((rad, i) => {
    const fran = borjan[i], till = borjan[i + 1] ?? duration, varv = rad[8];
    return { rad, fran, till, fart: varv < LAGT ? FART : varv / (duration - fran - VANTA - 2000) };
  });
}
/** En figur ur js/figurer-satelliter.js byggs i steg och hänger högt över marken: bygg den klart och lägg dess mitt i nollpunkten, där satelliten är. */
const hel = bygg => fig => { for (const _ of bygg(fig)); const mitt = new THREE.Box3().setFromObject(fig).getCenter(new THREE.Vector3()); for (const del of fig.children) del.position.sub(mitt); };
/** Raden som ett objekt för satellitVid. */
export const bana = ([, , , lat, lon, lagst, hogst, lutning, varv]) => ({ lat, lon, lagst, hogst, lutning, varv });

export function skapa({ globe, grupp, post, data, farg, etikett, smal, fri }) {
  const { rows, places } = post.track, slut = post.duration, handelser = post.steps.filter(s => s.event).map(s => data.byId[s.event]);
  const punkt = (b, t) => { const [lo, la, km] = satellitVid(b, t); return latLonToVec3(la, lo, R * (1 + km / JORD)); };
  const satelliter = delar(rows, post.steps, slut).map((d, i) => {
    const b = bana(d.rad), hog = b.varv >= LAGT, storst = 1 + b.hogst / JORD;
    const linje = kurva(Array.from({ length: 241 }, (_, k) => punkt(b, b.varv * k / 240)));
    const ring = new THREE.Group(), color = farg(i % 2 ? '--parchment' : '--lamp');
    // Två tjocklekar: nära klotet och när kameran har backat
    const nara = hog ? null : spar(linje, { color, radie: smal() ? 0.009 : 0.0045, opacity: 0.95 }), langt = spar(linje, { color, radie: hog ? 0.045 : 0.028, opacity: 0 });
    ring.add(...[nara, langt].filter(Boolean));
    const kula = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), new THREE.MeshBasicMaterial({ color: farg('--parchment'), transparent: true }));
    const kant = new THREE.Mesh(new THREE.SphereGeometry(1.5, 20, 14), new THREE.MeshBasicMaterial({ color: farg('--lamp'), transparent: true, side: THREE.BackSide }));
    const nr = places.find(p => p.row === i), lod = hog ? new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1, 8), new THREE.MeshBasicMaterial({ color: farg('--lamp'), transparent: true, opacity: 0 })) : null;
    // 3D-figuren ur händelsens fält figure (#4904); saknas den syns en kula
    const form = handelser[i]?.figure, fig = harFigur(form) ? figur(form) : Object.hasOwn(omritade, form ?? '') ? figur(form, { bygg: hel(omritade[form]) }) : null;
    grupp.add(ring, ...(fig ? [fig] : [kula, kant]));
    if (lod) grupp.add(lod);
    const klot = Object.hasOwn(omritade, handelser[i]?.figure ?? ''); // utan långa spröt: ritas mindre
    const prover = Array.from({ length: 61 }, (_, k) => punkt(b, b.varv * k / 60));
    return { ...d, b, hog, storst, nara, langt, ring, kula, kant, fig, klot, lod, prover, lapp: etikett([b.lon, b.lat], text(nr.name), String(d.rad[0]), { rymd: true, ungefar: false, mitt: true, dy: nr.dy }), upptill: nr.dy < 0 };
  });
  const sista = satelliter.at(-1);
  /** Satellitens tid i minuter vid ms, från dess start. */
  const minuter = (s, ms) => (s.hog ? kl(ms - s.fran - VANTA, 0, slut - 2000 - VANTA - s.fran) : kl(ms - s.fran, 0, s.till - s.fran)) * s.fart;
  const nu = ms => satelliter.findLast(s => ms >= s.fran) ?? satelliter[0];
  /** Hur långt kameran har backat, 0 till 1. */
  const ute = ms => (sista.hog ? mjuk(sista.fran, sista.fran + 2200, ms) : 0);

  const STORLEK = () => (smal() ? 46 : 58); // figurernas mått i pixlar; de låga har långa, tunna spröt och ritas större
  const scen = {
    egenKlocka: true, utanSken: true, kortRuta: satelliter.length === 1,
    rita(ms) {
      const denna = nu(ms), far = ute(ms), px = globe._pxWorld();
      const k = scen.kamera(ms), uppat = latLonToVec3(k.lat + 90, k.lon).normalize(); // uppåt i bilden
      for (const [i, s] of satelliter.entries()) {
        // Banan ligger still i rymden: på klotet vrids den bakåt lika mycket som jorden har vridit sig sedan starten, också medan de senare går
        const tid = minuter(s, ms), syns = ms >= s.fran, vrid = -satelliter.slice(i).reduce((sum, x) => sum + jordvridning(minuter(x, ms)), 0);
        const upp = s.hog ? 1 : mjuk(0, VAG_UPP, tid), nar = kl(tid / s.b.varv);
        // När nästa satellit har börjat bleknar den förra: bara banan är kvar för jämförelsen
        const kvar = s === denna ? 1 : 1 - mjuk(s.till, s.till + 700, ms);
        s.ring.visible = syns; s.ring.rotation.y = vrid * RAD;
        for (const [m, styrka] of [[s.nara, 1 - far], [s.langt, s.hog ? 1 : far]]) {
          if (!m) continue;
          m.fram(nar); m.material.opacity = styrka * (0.55 + 0.4 * kvar); m.visible = m.material.opacity > 0.01;
        }
        const [lo, la, km] = satellitVid(s.b, tid), p = latLonToVec3(la, lo - jordvridning(tid), R * (1 + km / JORD * upp));
        const r = 6 * px;
        for (const m of [s.kula, s.kant]) { m.position.copy(p); m.scale.setScalar(r); m.visible = syns && kvar > 0; m.material.opacity = kvar; }
        if (s.fig) { // nosen åt det håll satelliten far, och den höga med masten uppåt i bilden
          const [lo2, la2] = satellitVid(s.b, tid + 0.5), fram = latLonToVec3(la2, lo2 - jordvridning(tid), p.length()).sub(p).normalize(), upp = s.hog ? uppat.clone() : p.clone().normalize();
          const x = fram.addScaledVector(upp, -fram.dot(upp)).normalize();
          s.fig.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, upp, x.clone().cross(upp)));
          s.fig.position.copy(p); s.fig.scale.setScalar(STORLEK() * (s.hog ? 1 : s.klot ? 0.8 : 1.55) * px); s.fig.tona(syns ? kvar : 0);
        }
        if (s.lod) { // linjen rakt ner till platsen som satelliten står över
          const mark = p.clone().setLength(R), l = p.clone().sub(mark);
          s.lod.position.copy(mark).addScaledVector(l, 0.5); s.lod.scale.set(1, l.length(), 1);
          s.lod.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), l.normalize()); s.lod.material.opacity = 0.95 * mjuk(s.fran + 1500, s.fran + 2400, ms); s.lod.visible = syns;
        }
        // Skylten sitter där den ritade banan når högst eller lägst i bilden, inte på satelliten: då står den stilla och går att läsa
        const y = new THREE.Vector3(0, 1, 0), langst = s.prover.slice(0, 1 + Math.floor(nar * 60)).reduce((h, q) => { const v = q.clone().applyAxisAngle(y, vrid * RAD), x = v.dot(uppat) * (s.upptill ? 1 : -1); return x > h.x ? { x, v } : h; }, { x: -Infinity });
        if (s.fig) langst.v.addScaledVector(uppat, (s.hog ? 0.75 : s.upptill ? 0.4 : -0.35) * STORLEK() * px); // satelliten passerar själv den punkten: skylten står utanför dess mast och spröt
        s.lapp.flytta(langst.v); s.lapp.tack(true); s.lapp.visa(s.hog ? ms >= s.fran + 1800 : syns && ms >= s.fran + 500 && far < 0.3); s.lapp.tand(true); // långt bort skulle de lågas skyltar täcka jorden och den stora banan
      }
      const [ar, man, dag] = denna.rad;
      return dag ? formatDate([String(ar), ...[man, dag].map(v => String(v).padStart(2, '0'))].join('-')) : String(ar);
    },
    figurer: () => satelliter.filter(s => s.kula.visible).map(s => s.kula.position.clone()),
    /** Kameran står still i rymden medan jorden vrider sig: den följer inte satelliten, utan låter jorden gå förbi. */
    kamera(ms) {
      const lage = s => ({ lon: s.b.lon + (s.hog ? -52 : 12), lat: s.hog ? 22 : 26 }), i = satelliter.indexOf(nu(ms));
      const till = lage(satelliter[i]), forra = i ? lage(satelliter[i - 1]) : till, k = i ? mjuk(satelliter[i].fran, satelliter[i].fran + (satelliter[i].hog ? 2200 : 1400), ms) : 1;
      // Jordens vridning räknas från den förra satelliten under övergången, så att det inte hoppar
      const vridet = jordvridning(minuter(satelliter[i], ms)) + (i ? jordvridning(minuter(satelliter[i - 1], ms)) * (1 - k) : 0);
      // Den fria ytan: hela bredden och höjden ovanför rutan på smal skärm, annars mellan rutan och faktarutan
      const { clientWidth: w, clientHeight: h } = globe.canvas, [topp, botten] = (smal() && fri()) || [0, h * 0.7], bredd = smal() ? w * 0.92 : Math.max(w * 0.34, w - 830);
      /** Zoomen då en bana med radien r (i klotradier) får plats på matt pixlar. */
      const zoom = (r, matt) => globe.baseDist * matt * Math.tan(globe.camera.fov * RAD / 2) / (r * h);
      const inne = Math.min(1, zoom(Math.max(...satelliter.filter(s => !s.hog).map(s => s.storst)) * 1.08, Math.min(bredd, botten - topp))), z = inne * (zoom(sista.storst * 1.12, bredd - STORLEK()) / inne) ** ute(ms);
      return { lat: forra.lat + (till.lat - forra.lat) * k, lon: forra.lon + ((till.lon - forra.lon + 540) % 360 - 180) * k - vridet, zoom: z, min: 0.05, utanMarkorer: true };
    },
    /** Platt karta: vägen på marken under varje satellit, och en ring där den höga står stilla. */
    platt(ctx, W, H, u) {
      const x = lon => (lon + 180) / 360 * W, y = lat => (90 - lat) / 180 * H;
      ctx.font = `600 ${11 * u}px sans-serif`; ctx.textAlign = 'left';
      satelliter.forEach((s, i) => {
        const varv = s.hog ? 0 : Math.min((s.till - s.fran) * s.fart, s.b.varv * 2), f = i % 2 ? 'rgba(243,232,207,0.95)' : 'rgba(255,226,140,0.95)';
        const sparet = Array.from({ length: 361 }, (_, k) => { const t = varv * k / 360, [lo, la] = satellitVid(s.b, t); return { lon: ((lo - jordvridning(t) + 540) % 360 + 360) % 360 - 180, lat: la }; });
        ctx.beginPath();
        if (s.hog) ctx.arc(x(s.b.lon), y(s.b.lat), 8 * u, 0, Math.PI * 2);
        else for (const bit of bitarUtanDatumlinje(sparet)) bit.forEach((p, k) => ctx[k ? 'lineTo' : 'moveTo'](x(p.lon), y(p.lat)));
        ctx.strokeStyle = 'rgba(12,24,44,0.6)'; ctx.lineWidth = 5 * u; ctx.stroke(); ctx.strokeStyle = f; ctx.lineWidth = 2.5 * u; ctx.stroke();
        const namn = `${text(places.find(p => p.row === i).name)}, ${s.rad[0]}`;
        ctx.lineWidth = 3 * u; ctx.strokeStyle = 'rgba(12,24,44,0.9)'; ctx.strokeText(namn, x(s.b.lon) + 12 * u, y(s.b.lat) + 4 * u); ctx.fillStyle = f; ctx.fillText(namn, x(s.b.lon) + 12 * u, y(s.b.lat) + 4 * u);
      });
    },
  };
  return scen;
}
