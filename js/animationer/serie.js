// Animationen serie (#4739): platser tänds i årsordning och förblir tända, och klockan visar året. Posten i data/moments.json är en lista med händelser
// (events); plats, år och osäkerhet kommer ur händelserna, skyltarnas korta namn och klockans hållpunkter ur track. Inga linjer ritas mellan platserna:
// ordningen är känd, men inte någon väg. Två vyer: world är en platt karta framför jordgloben, hela världen eller området i frame, så att alla platser syns på en gång, och globe
// är jordgloben själv, för en serie som ryms på ena halvan. En händelse med ett ungefärligt spann tonas in under hela spannet.
// Scenen samtidighet (samtidighet.js) är samma sak, men där lyser en plats bara under händelsens egen tid. Sedan står den kvar svagare, tills slutbilden visar alla.
import { THREE, R, latLonToVec3 } from '../globe.js';
import { t as text, formatYear, formatEventTime, edtfSpan } from '../model.js';
import { kl, mjuk, arVid, tidForAr } from './bana.js';
import { skiss } from './skiss.js';
import { seriefigurer } from './seriefigur.js';

const RUTA = [-180, -57, 180, 80]; // världskartan utan polerna: väst, syd, öst, nord
const PUNKT = 4.6, SMAL = 3.4, KANT = 1.6; // pricken, pricken på smal skärm och den mörka kanten, i bildpunkter
const SVAG = 0.4;                  // samtidighet: så starkt lyser en plats när händelsens tid är slut
const TONA = 700;                  // millisekunder för tändningen, och för ringen runt en plats som nyss har tänts
const SENASTE = 2, KVAR = 2600;    // så många skyltar visas samtidigt (en på smal skärm, där de annars täcker varandra), och så länge

export function skapa({ globe, grupp, post, data, farg, etikett, smal, fri }) {
  const samtidigt = post.scene === 'samtidighet', tr = post.track, varld = tr.view === 'world', [vast, syd, ost, nord] = tr.frame ?? RUTA;
  const namnen = Object.fromEntries(tr.labels.map(l => [l.event, l]));

  let s = null;
  if (varld) {
    const { lon } = globe.view, mx = (vast + ost) / 2, my = (syd + nord) / 2;
    // Kartan står vid ekvatorn där klotet redan är vänt: då snurrar inte kameran, och kartan står rakt. Enheten är en grad och nollpunkten kartans mitt
    s = skiss({ globe, grupp, farg, etikett, smal, fri, plats: [lon, 0], kanter: { vanster: mx - vast, hoger: ost - mx, upp: nord - my, ner: my - syd }, bredd: 0.42, storst: 900, kort: false });
    s.xy = ([lo, la]) => [(lo < vast ? lo + 360 : lo) - mx, la - my]; // en karta över datumgränsen slutar öster om 180: där räknas längdgraden vidare
    s.yta(s.ruta(-900, -900, 900, 900), '--night', 7, 0.6); // jordgloben bakom tonas ner, så att den inte tas för en del av kartan
    const ritaKarta = (v, o) => {
      const geo = s.ruta(v - mx, syd - my, o - mx, nord - my), uv = geo.attributes.uv, varv = v >= 180 ? 360 : 0;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, ((uv.getX(i) ? o : v) - varv + 180) / 360, ((uv.getY(i) ? nord : syd) + 90) / 180);
      const karta = s.yta(geo, '--parchment', 10).material;
      karta.color.set(0xffffff); karta.map = globe.baseTex; // klotets egen grundkarta
    };
    ritaKarta(vast, Math.min(ost, 180));
    if (ost > 180) ritaKarta(180, ost);
  }

  const FRAM = new THREE.Vector3(0, 0, 1), cirkel = new THREE.CircleGeometry(1, 28), ring = new THREE.RingGeometry(0.86, 1, 40);
  const rund = (geo, namn, ordning) => {
    if (s) return s.yta(geo, namn, ordning);
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: farg(namn), transparent: true, opacity: 0, depthWrite: false }));
    m.renderOrder = ordning; grupp.add(m);
    return m;
  };
  const platser = post.events.map((id, i) => {
    const e = data.byId[id], l = namnen[id], at = e.location.coordinates, ungefar = /[~?X]/.test(e.edtf ?? ''), [fran, till] = edtfSpan(e);
    const start = tidForAr(tr.years, fran), slut = !samtidigt && ungefar && e.end > e.start ? Math.min(tidForAr(tr.years, till), tr.years.at(-1)[0]) : start;
    const delar = [rund(cirkel, '--night', 12), rund(cirkel, '--lamp', 13), rund(ring, '--lamp', 11)];
    let punkt = null;
    for (const d of delar) {
      if (s) d.position.set(...s.xy(at), 0);
      else { d.position.copy(latLonToVec3(at[1], at[0], R * 1.006)); d.quaternion.setFromUnitVectors(FRAM, d.position.clone().normalize()); }
    }
    if (s) punkt = s.punkt(...s.xy(at));
    const nar = ungefar || (samtidigt && e.end > e.start) ? formatEventTime(e) : formatYear(e.start);
    // På smal skärm får spannen inte plats: där står namnet, och åren i rutan
    const skylt = etikett(at, text(l.name), (samtidigt || ungefar) && smal() ? null : nar, { dx: l.side === 'west' ? -10 : 10, dy: l.dy ?? -12, ungefar: false, punkt });
    skylt.tack(true); skylt.tand(true);
    return { i, start, slut: Math.max(slut, start + TONA), slackt: samtidigt ? Math.max(tidForAr(tr.years, till), start + KVAR) : Infinity, // Infinity: händelsen pågår när fönstret är slut
      delar, skylt, namn: text(l.name), nar, at,
      kvar: liten => l.keep === 'all' || (l.keep === 'wide' && !liten) || id === post.event }; // den egna platsen har alltid sin skylt i slutbilden, för där står figuren
  });
  const sist = Math.max(...platser.map(p => p.start), samtidigt ? tr.years.at(-1)[0] - KVAR : 0) + KVAR;
  const styrkan = (p, ms) => ms > p.slackt ? 1 - (1 - SVAG) * mjuk(p.slackt, p.slackt + TONA, ms) * (1 - mjuk(sist, sist + TONA, ms)) : 1; // en händelse som är över lyser svagare till slutbilden
  // 3D-figurerna (#4904): i serien en i taget, i samtidigheten flera på en gång på bred skärm
  const figurer = seriefigurer({ flera: samtidigt, globe, grupp, data, smal, s, ruta: s && [(vast - ost) / 2, (syd - nord) / 2, (ost - vast) / 2, (nord - syd) / 2], slut: { id: post.event, start: Math.min(sist, post.duration - 900) },
    platser: platser.map((p, i) => ({ id: post.events[i], at: p.at, start: p.start, vast: namnen[post.events[i]].side === 'west', dy: namnen[post.events[i]].dy ?? -12, matt: p.skylt.matt, kvar: p.kvar, styrka: ms => styrkan(p, ms) })) });

  return {
    egenKlocka: true,
    kartbild: varld, // en platt världskarta: spelaren håller plats för den över rutan i mobil
    rita(ms) {
      const inne = s ? mjuk(300, 1300, ms) : 1;
      s?.tona(inne);
      // Bildpunkter i scenens mått: kartans grader, eller klotets radier vid ytan
      const px = s ? s.enhet() : 1.3 * globe._pxWorld() * (globe.camera.position.z - R) / globe.camera.position.z;
      const punkt = smal() ? SMAL : PUNKT, tanda = platser.filter(p => ms >= p.start);
      for (const p of platser) {
        const u = mjuk(p.start, p.slut, ms), ny = kl((ms - p.start) / (TONA * 1.6)), styrka = styrkan(p, ms);
        const r = punkt * px * (0.6 + 0.4 * u) * (0.5 + 0.5 * styrka), [kant, prick, vag] = p.delar;
        prick.scale.setScalar(r); kant.scale.setScalar(r + KANT * px); vag.scale.setScalar((punkt + 16 * ny) * px);
        prick.material.opacity = inne * u * styrka; kant.material.opacity = inne * Math.min(1, u * 1.4);
        vag.material.opacity = ms >= p.start ? inne * 0.9 * (1 - ny) : 0;
        // De senaste platserna har skylt; när alla är tända står några få kvar, som årtal att jämföra
        const senaste = tanda.indexOf(p) >= tanda.length - (samtidigt ? tanda.length : smal() ? 1 : SENASTE) && ms >= p.start && ms < (samtidigt && !smal() ? Math.max(p.slackt, p.start + KVAR) : p.start + KVAR); // samtidighet på bred skärm: skylten står så länge händelsen pågår
        p.skylt.visa(inne > 0.5 && (ms >= sist ? p.kvar(smal()) : senaste));
      }
      figurer.rita(ms, px, inne);
      return formatYear(Math.floor(arVid(tr.years, ms) + 1e-6));
    },
    kamera(ms) {
      if (s) return s.kamera();
      // Lägena i track.camera: [ms, latitud, longitud, zoom]
      const k = tr.camera, i = Math.max(0, k.findLastIndex(r => r[0] <= ms)), a = k[i], b = k[i + 1] ?? a, del = b === a ? 0 : mjuk(a[0], b[0], ms);
      const lon = a[2] + ((b[2] - a[2] + 540) % 360 - 180) * del, [lat, zoom] = [1, 3].map(j => a[j] + (b[j] - a[j]) * del);
      return { lat, lon, zoom: zoom * (smal() ? 0.8 : 1), utanMarkorer: true };
    },
    figurer: () => figurer.mitt(), // var figuren syns, för proven
    skiljSkyltar: !samtidigt, // slutbildens skyltar flyttas isär om de krockar
    platser: platser.map(p => `${p.namn} ${p.nar}`).join(', '), // för skärmläsare och Platt karta, där skyltarna inte syns
    utanKort: true, // världskartan behöver bredden, och ingen av scenerna handlar om en enda händelse
    utanSken: true, // andra händelsers sken hör inte till serien
    platt(ctx, W, H, u) {
      for (const { at: [lo, la] } of platser) for (const [r, fyll] of [[PUNKT + KANT, 'rgba(12,24,44,0.85)'], [PUNKT, 'rgba(255,226,140,1)']]) {
        ctx.beginPath(); ctx.arc((lo + 180) / 360 * W, (90 - la) / 180 * H, r * u, 0, Math.PI * 2); ctx.fillStyle = fyll; ctx.fill();
      }
    },
  };
}
