// Provläget Medaljer med trådar (?prova=medaljer, #4456 skiss A): Visste du?-kortets händelser svävar som runda mässingsmedaljer över
// globen, med en tråd ned till platsen. Kortet krymper till tidsstaplarna, och stegknapparna göms. Ingen ny data och ingen ny text.
// Spela stannar vid varje nytt kort. Utan provläget hämtas inte ens modulen. Medaljer och trådar är HTML ovanpå klotet, som etiketterna; klotet ritas som förut.
import { latLonToVec3 } from './globe.js';
import { t, formatEventTime, CAT, CAT_ICON } from './model.js';
import { ui } from './i18n.js';

const reducerad = matchMedia('(prefers-reduced-motion: reduce)');
const SVG = 'http://www.w3.org/2000/svg';

export function createMedaljer(app) {
  const { $, data, globe, layers, ff, state, timeline } = app;
  const rot = $('app');
  rot.classList.add('prova-medaljer');
  const lager = document.createElement('div');
  lager.id = 'prova-medaljer'; lager.className = 'prova-medaljer-lager';
  const tradar = document.createElementNS(SVG, 'svg');
  tradar.setAttribute('class', 'prova-tradar'); tradar.setAttribute('aria-hidden', 'true');
  const rad = document.createElement('div');
  rad.className = 'prova-medaljrad';
  lager.append(tradar, rad);
  $('labels').after(lager);
  let visade = [], nyckel = ''; // visade: { e, knapp, linje, punkt }
  // En delad länk med egen kamera (c=) står kvar tills besökaren gör något; före det vrider medaljerna inte globen (#5576)
  let lankKamera = !!app.lankKamera;
  if (lankKamera) for (const typ of ['pointerdown', 'keydown', 'wheel']) addEventListener(typ, () => { lankKamera = false; }, { capture: true, once: true, passive: true });
  // Ett tryck på × döljer medaljerna och trådarna för det här kortet; de kommer tillbaka med nästa Visste du?-kort (nytt år via Spela eller Överraska mig). Ingen kameraflygning efter det.
  let avvisad = '';
  const stang = document.createElement('button');
  stang.type = 'button'; stang.className = 'prova-medalj-stang';
  // Krysset har en synlig text (#5664): ett ensamt × sa inte vad det tar bort
  const krysstecken = document.createElement('span');
  krysstecken.setAttribute('aria-hidden', 'true'); krysstecken.textContent = '×';
  stang.append(krysstecken, ui('medal.hide'));
  // Knappen som klickades tas bort ur sidan, så fokus flyttas till Visste du?-kortets knapp (eller fliken när kortet är ihopfällt) i stället för att hamna på body (UX-fynd 2, #5233)
  const synlig = n => n && !n.hidden && n.getClientRects().length > 0 && getComputedStyle(n).visibility !== 'hidden';
  stang.addEventListener('click', () => {
    avvisad = nyckel; folj();
    const mal = ['ff-min', 'ff-handle', 'ff-tab'].map(id => $(id)).find(synlig);
    mal?.focus();
  });

  const lugn = () => layers.calm || reducerad.matches;

  function medalj(e, i) {
    const knapp = document.createElement('button');
    knapp.type = 'button'; knapp.className = 'prova-medalj'; knapp.dataset.id = e.id;
    knapp.style.setProperty('--i', i);
    const bild = document.createElement('span');
    bild.className = 'prova-medalj-bild';
    const img = document.createElement('img');
    img.src = e.image ? e.image.file : `img/icons/${e.icon || CAT_ICON[e.category] || 'star'}.svg`;
    img.alt = '';
    if (!e.image) { bild.classList.add('prova-medalj-ikon'); bild.style.background = CAT[e.category]?.color || 'var(--brass)'; }
    bild.append(img);
    const namn = document.createElement('span');
    namn.className = 'prova-medalj-namn'; namn.textContent = t(e.title);
    const ar = document.createElement('b');
    ar.textContent = formatEventTime(e);
    knapp.append(bild, ar, namn);
    // En illustration är alltid märkt (bildreglerna, #129)
    const marke = e.image?.placeholder ? ui('image.placeholder') : e.image?.kind === 'illustration' ? ui('ff.illustration') : '';
    if (marke) { const m = document.createElement('i'); m.textContent = marke; knapp.append(m); }
    knapp.addEventListener('click', () => app.select(e.id, false));
    const linje = document.createElementNS(SVG, 'path'), punkt = document.createElementNS(SVG, 'circle');
    linje.setAttribute('pathLength', '1'); punkt.setAttribute('r', '5');
    tradar.append(linje, punkt);
    rad.append(knapp);
    return { e, knapp, linje, punkt };
  }

  // Smal skärm (#5507): medaljraden står på fast höjd och hamnade bakom Spela ämnet-raden och provlägesraden. Ligger någon av dem i vägen börjar raden under dem;
  // ryms den då inte ovanför ämnesraden eller kortet viker medaljerna (Visste du?-kortet finns kvar). Utan de två raderna är allt som förut.
  const smal = matchMedia('(max-width: 760px)');
  let medaljpaus = false; // kortet är ihopfällt av medaljernas paus (ff.onNew nedan)
  function placera() {
    placeraSmal();
    gomUnderKort();
  }
  // Låg liggande yta (#1932): Visste du?-kortet ligger över medaljraden. En medalj som kortet täcker går inte att trycka på och göms med sin tråd.
  const lag = matchMedia('(max-height: 480px) and (orientation: landscape)');
  function gomUnderKort() {
    const kort = lag.matches && !lager.hidden && synlig($('funfact')) ? $('funfact').getBoundingClientRect() : null;
    for (const v of visade) {
      const r = v.knapp.getBoundingClientRect();
      const under = !!kort && r.left < kort.right && r.right > kort.left && r.top < kort.bottom && r.bottom > kort.top;
      for (const n of [v.knapp, v.linje, v.punkt]) n.classList.toggle('prova-under-kort', under);
    }
    if (visade.length && visade.every(v => v.knapp.classList.contains('prova-under-kort'))) lager.classList.add('prova-trang');
  }
  function placeraSmal() {
    rad.style.removeProperty('top');
    lager.classList.remove('prova-trang');
    if (!smal.matches || lager.hidden) return;
    const ruta = id => { const n = $(id); return synlig(n) ? n.getBoundingClientRect() : null; };
    // Telefonen i ämnesläget (#5554): ett hopfällt kort lämnar inte medaljerna kvar som ett femte lager över klotet,
    // utom under medaljernas egen paus i uppspelningen, som fäller ihop kortet för att visa dem.
    const hopfallt = $('funfact').classList.contains('ff-s-closed');
    if (!hopfallt) medaljpaus = false;
    else if (!medaljpaus && document.body.classList.contains('mobil-amne')) { lager.classList.add('prova-trang'); return; }
    const iRaden = !!$('amnen-spela')?.closest('#amne-rad'); // på telefon står Spela i ämnesraden, nedtill (#5554)
    const overst = ['amnen-spela', 'prova-note'].filter(id => !(iRaden && id === 'amnen-spela')).map(ruta).filter(Boolean);
    if (!overst.length && !iRaden) return;
    const top = overst.length ? Math.ceil(Math.max(...overst.map(r => r.bottom)) - lager.getBoundingClientRect().top) + 8 : 0;
    if (top > parseFloat(getComputedStyle(rad).top)) rad.style.top = `${top}px`;
    else if (!iRaden) return;
    const botten = Math.max(0, ...visade.map(v => v.knapp.getBoundingClientRect().bottom));
    const golv = ['amne-knapp', 'funfact', 'ff-tab', ...(iRaden ? ['amnen-spela'] : [])].map(ruta).filter(Boolean).map(r => r.top);
    if (botten + 8 > Math.min(...golv)) lager.classList.add('prova-trang');
  }
  let mats = 0;
  const matOm = () => { cancelAnimationFrame(mats); mats = requestAnimationFrame(() => { placera(); rita(); }); };

  /** Trådarna från varje medalj till platsen. En plats på baksidan får ingen tråd, och medaljen tonas. */
  function rita() {
    if (!visade.length || lager.hidden) return;
    const bas = lager.getBoundingClientRect(), c = globe.canvas.getBoundingClientRect();
    for (const v of visade) {
      const p = globe.project(latLonToVec3(v.e._lat, v.e._lon, 1.008));
      const framme = p.facing > 0.05;
      v.linje.style.display = v.punkt.style.display = framme ? '' : 'none';
      v.knapp.classList.toggle('prova-bakom', !framme);
      if (!framme) continue;
      const b = v.knapp.querySelector('.prova-medalj-bild').getBoundingClientRect();
      const x0 = b.left + b.width / 2 - bas.left, y0 = v.knapp.getBoundingClientRect().bottom - bas.top;
      const x1 = p.x + c.left - bas.left, y1 = p.y + c.top - bas.top;
      v.linje.setAttribute('d', `M${x0.toFixed(1)} ${y0.toFixed(1)} C ${x0.toFixed(1)} ${((y0 + y1) / 2).toFixed(1)}, ${x1.toFixed(1)} ${((y0 + y1) / 2).toFixed(1)}, ${x1.toFixed(1)} ${y1.toFixed(1)}`);
      v.punkt.setAttribute('cx', x1.toFixed(1)); v.punkt.setAttribute('cy', y1.toFixed(1));
    }
  }

  // Mobil: högst 55° (var 42°, C1). Vid 42° låg Wrangelön (71° N) på klotets kant och mammutmedaljens tråd slutade där; vid 55° ligger den cirka 0,77 klotradier från mitten (#5284, punkt 3).
  const MEDALJ_MAX_LAT = 55;

  /** Vänder globen så att kortets platser syns: mitt emellan dem, annars mot den första. Svarar med mittens longitud. */
  function vand(evs) {
    const rad2 = Math.PI / 180;
    const s = evs.reduce((a, e) => [a[0] + Math.cos(e._lat * rad2) * Math.cos(e._lon * rad2), a[1] + Math.cos(e._lat * rad2) * Math.sin(e._lon * rad2), a[2] + Math.sin(e._lat * rad2)], [0, 0, 0]);
    const len = Math.hypot(...s);
    const lat = len < 0.6 ? evs[0]._lat : Math.asin(s[2] / len) / rad2, lon = len < 0.6 ? evs[0]._lon : Math.atan2(s[1], s[0]) / rad2;
    // C1 (#4572, 2026-12-28): på mobil en vanlig vy i stället för polarvyn när mitten ligger långt norrut (datorn är som förut); platserna syns ändå (bara kameran, ingen data)
    if (!lankKamera) globe.flyTo(window.matchMedia('(max-width: 760px)').matches ? Math.min(lat, MEDALJ_MAX_LAT) : lat, lon, lugn() ? 1 : 1100);
    return lon;
  }

  /**
   * Datorn (#5284, punkt 3): medaljraden ligger fast i bild, och med klotets mitt på skärmens mitt hamnar mammutmedaljen på klotets kant. Klotet lyfts så
   * många pixlar att båda medaljerna ligger helt inom skivan (med 8 px marginal). Smal skärm har eget lyft (arket); 0 när medaljerna inte visas.
   */
  function lyft() {
    if (lager.hidden || app.narrow.matches) return 0;
    const bilder = [...rad.querySelectorAll('.prova-medalj:not(.prova-under-kort) .prova-medalj-bild')].map(b => b.getBoundingClientRect()).filter(r => r.width > 0);
    const cv = globe.canvas, cam = globe.camera;
    if (!bilder.length || !cv.clientHeight || !(cam.position.z > 1)) return 0;
    const hojd = cv.clientHeight, top = cv.getBoundingClientRect().top;
    const R = (hojd / 2) * Math.tan(Math.asin(1 / cam.position.z)) / Math.tan(cam.fov * Math.PI / 360);
    const cx = cv.getBoundingClientRect().left + cv.clientWidth / 2, cy = globe.centerY() + top;
    let behov = 0;
    for (const r of bilder) {
      const rm = r.width / 2, dx = r.left + rm - cx, my = r.top + rm;
      const ryms = R - rm - 8;
      if (ryms <= Math.abs(dx)) continue; // medaljen ryms inte ens mitt över klotet: lyft hjälper inte
      behov = Math.max(behov, cy - (my + Math.sqrt(ryms * ryms - dx * dx)));
    }
    return Math.round(Math.min(Math.max(0, behov), hojd * 0.15));
  }
  app.medaljLyft = lyft;

  /** Körs när kortet har ritats eller bytt läge: medaljerna följer det kort som syns. */
  function folj() {
    const f = $('funfact').hidden ? null : data.funfacts.find(x => x.id === $('funfact').dataset.funfactId);
    const evs = f && !f.kind ? f.events.map(id => data.byId[id]).filter(e => e && Number.isFinite(e._lat)).slice(0, 3) : [];
    const pa = evs.length >= 2 && f.id !== avvisad;
    rot.classList.toggle('prova-medaljer-pa', pa);
    lager.hidden = !pa;
    lager.classList.toggle('prova-lugn', lugn());
    const ny = pa ? f.id : '';
    if (ny !== nyckel) {
      nyckel = ny;
      rad.replaceChildren(); tradar.replaceChildren();
      if (pa) rad.append(stang);
      visade = [];
      if (pa) {
        // Medaljerna står i samma ordning väster till öster som platserna, så att trådarna inte korsar varandra
        const mitt = vand(evs), oster = e => ((e._lon - mitt + 540) % 360) - 180;
        visade = [...evs].sort((a, b) => oster(a) - oster(b)).map(medalj);
      }
    }
    globe.invalidate();
    matOm();
    app.relift?.();
  }

  // Spela stannar vid varje nytt medaljkort och väntar på Fortsätt, utan nedräkning, också när kortet är ihopfällt i mobilen
  // (i dag: pausen räknas ned och uteblir med ett stängt kort). Under Fokus gäller de vanliga pauserna.
  const nytt = ff.onNew;
  ff.onNew = () => {
    folj();
    if (!timeline.playing || state.focus || lager.hidden) { nytt(); return; }
    app.playback.stopCountdown();
    // I mobilen hålls kortet hopfällt under pausen, så att medaljerna syns (samma tillfälliga stängning som en meny gör; sparas inte)
    if (matchMedia('(max-width: 760px)').matches) { medaljpaus = true; ff.autoClosed = true; ff._show(); }
    timeline.pause(ui('play.pausedFf'), false, `${ui('play.pausedFf')}. ${ff.announcement()}`);
  };

  // Ett tryck på en medalj ska visa samma bild i kortet: bilden flyttas upp under rubriken, så att den syns också i mobilens halva ark
  const detalj = $('detail');
  new MutationObserver(() => {
    const fig = detalj.querySelector('.detail-fig'), rubrik = detalj.querySelector('h3');
    if (fig && rubrik && rubrik.nextElementSibling !== fig) rubrik.after(fig);
  }).observe(detalj, { childList: true, subtree: true });

  const shown = ff.onShown, synced = ff.onSynced;
  ff.onShown = f => { shown(f); folj(); };
  ff.onSynced = () => { synced(); queueMicrotask(folj); };
  globe.onFrame(rita);
  addEventListener('resize', matOm);
  // Raderna överst kommer och går (ämnet väljs, figurnoten viks ut), och kortet byter höjd: mät om då
  const vakt = new ResizeObserver(matOm);
  for (const n of [document.querySelector('.masthead'), $('funfact')]) if (n) vakt.observe(n);
  $('funfact').addEventListener('transitionend', matOm);
  ff._show();
}
