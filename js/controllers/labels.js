// Etiketter och klungor på globen (#26, #142, #242, #243, #313; #402, del av #389): texten för en händelses
// etikett (samma på globen och i Platt vy), hovring, religionernas lilla ruta före klick (#271) och
// placeringen i varje bildruta utan överlapp.
import { CAT, localDemotion, t, formatYear, formatEventTime, formatDirection, edtfSpan, dayParts } from '../model.js';
import { markerInfo, describeMarker } from '../layers/events.js';
import { cluster, clusterContents, clusterForTap, canSplit, placeLabels, dotBox, labelOpacity, separateClusters } from '../ui/clusters.js';
import { markClusterMode } from '../ui/cluster-list.js';
import { ui } from '../i18n.js';
import { globeEmpireBlocks } from '../ui/zoomlevels.js';

const narrowView = matchMedia('(max-width: 760px)');
const UI_OVER_GLOBE = '.brand, #year-jump, #year-segment, #map-gap-note, .top-actions > .chip-btn, .menu-group, #religion-legend, .prova-figur-info';
// Rutan med rubrik, årtal och förklaringen under (#1713): ligger över globen i alla bredder, och ingen etikett får ritas över dess text (#5722)
const UI_MASTHEAD = '.masthead, .prova-figur-info'; // figurnoten ligger under rubrikrutan och ska inte ha en etikett över sig (#5237)
const UI_BOTTOM = '.timebar .controls > *, #war-play, #pause-note, #focus-bar';

export function createLabels(app) {
  const { $, state, registry, globe, ff, relLegend } = app;
  const layer = registry.get('events'), areas = registry.get('areas'), religions = registry.get('religions');

  // Etikettens text och beskrivning, samma på globen och i Platt vy (#313).
  // Händelser i ett krig får årtalet framför namnet, i ett kort krig datumet (#204)
  // kort: utan årsparentesen ('5 år före', inte '5 år före (2021)'), för Platt vy på smal yta när den långa etiketten inte ryms (#5234)
  function labelText(e, kort = false) {
    const focus = state.focus;
    let text = !e.partOf ? t(e.title) : `${focus?.fine ? dayParts(edtfSpan(e)[0])[0] : formatYear(e.start)} · ${t(e.title)}`;
    // Utanför Fokus säger tidsfönstrets händelser hur långt före eller efter året de ligger: "4 år före (1912)" eller
    // "om 2 år (1918)" (#995). Orden står i språkfilen, och model.js räknar avståndet och formaterar året så att även f.Kr. blir rätt (#434).
    const st = layer.state.get(e.id);
    if (isNearInTime(e)) {
      const riktning = formatDirection(st.when, state.wholeYear, st.when === 'past' ? e.end : e.start);
      text += ` · ${kort ? riktning.replace(/\s*\([^()]*\)\s*$/, '') : riktning}`;
    }
    return text;
  }
  /** En händelse i tidsfönstret som inte pågår vid årets val: den som får raden "4 år före" i etiketten (#995). */
  function isNearInTime(e) {
    const when = layer.state.get(e.id)?.when;
    return !state.focus && !state.range && (when === 'past' || when === 'future');
  }
  /** Ett krig som pågår det här året (inte ett som bara ligger i tidsfönstret): dess etikett går före rikesnamnen (#1022). */
  const isWarNow = e => e.kind === 'war' && layer.state.get(e.id)?.when === 'now';
  function fillLabel(el, e, text) {
    if (el._text !== text) { // texten byts när fokusläget för ett kort krig börjar eller slutar
      el._text = text;
      el.innerHTML = `<span class="dot" style="background:${CAT[e.category]?.color}"></span>${text.replace(/</g, '&lt;')}`;
    }
    // "Nära i tid" skiljs från "pågår" med mer än färgstyrka (#1318): texten står i kursiv, i alla språk och i båda vyerna
    el.classList.toggle('glabel-near', isNearInTime(e));
    // Samma betydelse som medaljen, i ord (#242): tidsläge, betydelse och osäkerhet
    const desc = `${t(e.title)}, ${formatEventTime(e)}: ${describeMarker(markerInfo(e, layer.state.get(e.id)?.when))}`;
    if (el._desc !== desc) { el._desc = desc; el.setAttribute('aria-label', desc); el.title = desc; }
  }

  /** Startar etiketterna: hovring, religionernas ruta och placeringen i varje bildruta (efter att allt är kopplat). */
  function start() {
    // Etiketter för synliga händelser, utan överlapp
    const labelsEl = $('labels');
    const pool = new Map();
    const clusterPool = [];
    // Hovring (#242): markören under musen får alltid sin etikett, även när den annars skulle krocka med en annan
    let hoverId = null;
    {
      const canvas = $('globe-canvas');
      // Pekar man på ett religionsområde visas religionens symbol och namn i en liten ruta före klick (#271)
      const tip = $('religion-tip');
      let tipRaf = 0;
      const religionTip = (x, y) => {
        cancelAnimationFrame(tipRaf);
        tipRaf = requestAnimationFrame(() => {
          const on = religions.enabled && !state.faded.has('religions') && religions.active.length && relLegend.pop.hidden;
          const ll = on && globe.pickLatLon(x, y);
          relLegend.showTip(tip, ll ? religions.hitTest(ll.lon, ll.lat) : null, x, y);
        });
      };
      const hideTip = () => { cancelAnimationFrame(tipRaf); tip.hidden = true; };
      canvas.addEventListener('pointermove', e => {
        if (e.pointerType !== 'mouse' || e.buttons) { hoverId = null; canvas.classList.remove('on-marker'); hideTip(); return; }
        const hit = globe.pick(e.clientX, e.clientY, layer.sprites.filter(s => s.visible));
        hoverId = hit ? hit.userData.event.id : null;
        canvas.classList.toggle('on-marker', !!hit);
        globe.invalidate(); // hovringsetiketten placeras i globe.onFrame även när kameran står still (#390)
        if (hit) hideTip(); else religionTip(e.clientX, e.clientY);
      });
      canvas.addEventListener('pointerleave', () => { hoverId = null; canvas.classList.remove('on-marker'); hideTip(); });
      canvas.addEventListener('pointerdown', hideTip);
    }
    globe.onFrame(now => {
      // Lagrens 3D-markörer: storlek på skärmen och plats (händelsernas medaljer, religionernas och rikenas symboler)
      registry.frame(now, state);
      const hl = ff.highlightIds();
      const order = [...app.render.visible].sort((a, b) =>
        ((b.e.id === state.selectedId) - (a.e.id === state.selectedId)) || ((b.e.id === hoverId) - (a.e.id === hoverId)) ||
        (hl.has(b.e.id) - hl.has(a.e.id)) || (b.activity - a.activity));
      // Klustra händelser som ligger nära varandra på skärmen (#26)
      // De pågående krigen (högst 3, som i placeLabels) klustras aldrig bort (#1022, mobil): andra markörer klustras i stället
      const warsNow = new Set(order.filter(v => isWarNow(v.e)).slice(0, 3).map(v => v.e.id));
      const items = order.map(v => ({ e: v.e, near: !v.inside, p: globe.project(v.e._pos), keep: v.e.id === state.selectedId || hl.has(v.e.id) || warsNow.has(v.e.id) || !!app.figurer?.har(v.e.id) }));
      const { singles, clusters } = cluster(items.filter(it => it.p.facing > 0.05));
      // Provläget 3D-figurer: en klusterring som skulle täcka en figur flyttas ner under figurens fot
      const figurRutor = app.figurer?.rutor() ?? [];
      for (const f of figurRutor) {
        for (const c of clusters) {
          if (Math.abs(c.x - f.x) < f.b / 2 + 18 && c.y < f.y + 28 && c.y > f.y - f.h - 18) c.y = f.y + 28;
        }
      }
      separateClusters(clusters); // brickor som skulle ligga över varandra skjuts isär (#5279)
      const clustered = new Set(clusters.flatMap(c => c.members.map(m => m.e.id)));
      // Händelsen där en religion uppstod ligger under religionens symbol (#271): bara symbolen och etiketten syns
      const underOrigin = registry.coveredEvents();
      for (const s of layer.sprites) s.visible = s.userData.active && !clustered.has(s.userData.event.id) && !underOrigin.has(s.userData.event.id);
      const gain = globe.zoomGain();
      clusters.forEach((c, i) => {
        let el = clusterPool[i];
        if (!el) {
          el = document.createElement('button');
          el.type = 'button'; el.className = 'gcluster';
          el.addEventListener('click', ev => {
            // Träffytorna är 46 px (css): där två skär varandra tillhör trycket klustret med närmaste mitt (#3502)
            const hit = clusterForTap(ev, el, clusterPool);
            if (hit !== el) { hit.click(); return; }
            const ms = el._members;
            // En klunga som aldrig kan delas av att zooma (zoomen är störst, eller händelserna ligger för nära varandra) öppnar en lista (#3551)
            if (el._list) { app.clusterList.toggle(el, ms); return; }
            // Zooma in mot klustret så att det delas upp
            globe.flyTo(ms.reduce((s, m) => s + m.e._lat, 0) / ms.length, ms.reduce((s, m) => s + m.e._lon, 0) / ms.length, 700);
            globe.setZoom(globe.zoom * 1.8);
          });
          labelsEl.append(el); clusterPool[i] = el;
        }
        // Ringen visar kategorierna i klungan, och texten säger vad den innehåller (#243). Siffran står kvar i mitten.
        const key = c.members.map(m => m.e.id).join();
        if (el._key !== key) {
          el._key = key;
          el._members = c.members;
          const { text, ring } = clusterContents(c.members, CAT, t);
          el.textContent = String(c.members.length);
          el.style.setProperty('--ring', ring);
          el._contents = text;
          el.dataset.contents = text; // syns under klungan vid hovring och fokus (CSS)
          el.dataset.events = c.members.map(m => m.e.id).join(' '); // vilka händelser klungan samlar, för provet och felsökning (#3551)
          el.title = `${c.members.slice(0, 8).map(m => t(m.e.title)).join(', ')}${c.members.length > 8 ? ' …' : ''}`;
        }
        // Kan klungan inte delas säger knappen att den öppnar en lista i stället för att zooma (#3551)
        markClusterMode(el, !canSplit(c.members, gain));
        const label = el._list ? ui('cluster.listLabel', { n: c.members.length, text: el._contents }) : `${c.members.length} händelser nära varandra: ${el._contents}. Zooma in.`;
        if (el._label !== label) { el._label = label; el.setAttribute('aria-label', label); }
        el.style.transform = `translate(${c.x}px, ${c.y}px) translate(-50%, -50%)`;
        el.hidden = false;
      });
      for (let i = clusters.length; i < clusterPool.length; i++) clusterPool[i].hidden = true;
      app.clusterList.sync();
      // Etiketterna får inte hamna utanför skärmen eller ovanpå andra markörer och klusterbrickor (#142).
      // Samma regel i Platt vy (placeLabels i ui/clusters.js, #313).
      const W = globe.canvas.clientWidth, H = globe.canvas.clientHeight;
      const pxOf = e => layer.byId.get(e.id)?.userData.px;
      const figurHojd = new Map(figurRutor.map(f => [f.s.e.id, f.h]));
      const markers = items.filter(it => it.p.facing > 0.05 && !clustered.has(it.e.id)).map(it => ({ id: it.e.id, box: dotBox(it.p.x, it.p.y, Math.max(9, (pxOf(it.e) ?? 18) / 2)) }));
      const badges = [...clusters.map(c => dotBox(c.x, c.y, 16)),
        ...figurRutor.map(f => ({ x0: f.x - f.b / 2, x1: f.x + f.b / 2, y0: f.y - f.h, y1: f.y }))]; // ingen etikett över en 3D-figur (#4695)
      // Knapparna och raderna längst ner ligger alltid över globen (#318), och i smal skärm också rubriken, årtalet,
      // knappgrupperna och teckenförklaringen (#289): etiketter som skulle hamna under dem visas inte.
      // Rutorna räknas om i canvasens koordinater.
      const blocked = [];
      {
        const c = globe.canvas.getBoundingClientRect();
        for (const el of document.querySelectorAll(narrowView.matches ? `${UI_OVER_GLOBE}, ${UI_MASTHEAD}, ${UI_BOTTOM}` : `${UI_MASTHEAD}, ${UI_BOTTOM}`)) {
          if (el.hidden || !el.offsetParent) continue;
          const r = el.getBoundingClientRect();
          if (r.width) blocked.push({ x0: r.left - c.left - 4, x1: r.right - c.left + 4, y0: r.top - c.top - 4, y1: r.bottom - c.top + 4 });
        }
        // Medaljerna ovanpå klotet (js/medaljer.js) får ingen etikett under sig (granskningen 2026-12-28, fynd 8: etiketter låg bakom bilderna och klipptes)
        for (const el of document.querySelectorAll('.prova-medalj')) {
          if (el.closest('[hidden]')) continue;
          const r = el.getBoundingClientRect();
          if (r.width) blocked.push({ x0: r.left - c.left - 4, x1: r.right - c.left + 4, y0: r.top - c.top - 4, y1: r.bottom - c.top + 4 });
        }
      }
      const soft = globeEmpireBlocks(areas, globe); // rikesnamn och medaljer (#358): etiketterna viker, de pågående krigen i nödfall inte (#1022)
      const seen = new Set();
      // Lokala händelser får etikett sist, så att de inte tar plats från de andra bland de 14 (#4315). Sorteringen är stabil.
      // Den valda, den under musen och de framlyfta flyttas inte, och i fokus på en plats väger alla lika.
      const demotion = ({ e }) => (state.focus?.type === 'place' || e.id === state.selectedId || e.id === hoverId || hl.has(e.id) ? 0 : localDemotion(e));
      // Markörer utanför skärmen får ingen etikett men räknas bland de 14: de tas bort när något flyttas ner, så att en lokal händelse
      // bara viker för sådant som syns. Utan lokala händelser är listan orörd.
      const onScreen = ({ p }) => p.x >= 0 && p.x <= W && p.y >= 0 && p.y <= H;
      const ranked = singles.some(demotion) ? singles.filter(onScreen).sort((a, b) => demotion(a) - demotion(b)) : singles;
      for (const { e, p, text, x, y, maxW } of placeLabels(app.lesson?.active ? ranked.filter(it => !it.near || it.e.id === state.selectedId) : ranked, { W, H, hoverId, markers, badges, blocked, soft, priority: ({ e }) => isWarNow(e), text: labelText, pxOf, lift: e => figurHojd.get(e.id) ?? 0 })) {
        let el = pool.get(e.id);
        if (!el) {
          el = document.createElement('button');
          el.type = 'button'; el.className = 'glabel';
          el.addEventListener('click', () => app.select(e.id));
          el._event = e; // för övergången till Platt karta (platt-prov.js)
          labelsEl.append(el); pool.set(e.id, el);
        }
        fillLabel(el, e, text);
        el.classList.toggle('glabel-hover', e.id === hoverId);
        el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -100%)`;
        el.style.maxWidth = maxW ? `${Math.floor(maxW)}px` : ''; // för lång etikett: ellips i stället för att klippas av skärmkanten (#5279)
        el.classList.toggle('glabel-kapad', !!maxW);
        el.style.opacity = String(e.id === hoverId ? 1 : labelOpacity(p.facing)); // läsbar eller dold, aldrig en svag skugga (#1318)
        el.hidden = false;
        seen.add(e.id);
      }
      for (const [id, el] of pool) if (!seen.has(id)) el.hidden = true;
    }, () => registry.frameAnimating(state));
  }

  return { labelText, fillLabel, start };
}
