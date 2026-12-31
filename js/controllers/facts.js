// Faktarutorna om religioner (#90, #308) och riken (#170, #72, #301), och religionslagrets laddning
// (#402, del av #389). Uppgifterna står i religions.json och empires/index.json; här väljs bara vad som visas.
import { loadReligions, loadEmpire, loadEmpireFacts, loadPlaces, loadedPlaces, t, symbolUrl, symbolImg, flagImg, formatEventTime, isVisibleReview } from '../model.js';
import { ui } from '../i18n.js';
import { areaKindWord } from '../area-kind.js';
import { empirePlaces } from '../focus/place.js';
import { isCapitalPointGroup, capitalPointSpan } from '../capital-point.js';
import { isReligionCard, isTimeless, timelessFacts, relationsFor } from '../religion-card.js';

export const formatYearSpan = (a, b) => formatEventTime({ start: a, end: b, edtf: '' });

export function createFacts(app) {
  const { $, state, data, globe, timeline, panel, layers } = app;
  const religions = app.registry.get('religions');

  // Religionerna laddas första gången lagret slås på, och då byggs undermenyn
  let religionsLoading = false;
  async function ensureReligions() {
    if (religionsLoading || !layers.on.religions) return;
    religionsLoading = true;
    $('religion-list').textContent = ui('facts.religionsLoading');
    try {
      const doc = await loadReligions();
      setReligions(doc);
      $('religion-list').textContent = '';
      // Knappen "Läs om religionerna" överst i undermenyn öppnar faktarutan på begäran (#308)
      if (doc.religions.some(r => r.facts)) {
        const about = document.createElement('button');
        about.type = 'button'; about.className = 'info-btn rel-about';
        about.textContent = ui('facts.aboutReligions');
        about.addEventListener('click', () => showAboutReligions());
        $('religion-list').append(about);
      }
      // Att bocka i eller ur en religion ändrar bara lagret; menyn står kvar öppen (#308). Kort utan områden (tro utan stat, #2615)
      // har inget att bocka i eller ur och listas under egen rubrik med en knapp som öppnar kortet
      const areas = doc.religions.filter(r => !isReligionCard(r)), cards = doc.religions.filter(r => isReligionCard(r) && r.facts);
      layers.sublist($('religion-list'), areas.map(r => ({ id: r.id, name: t(r.name), color: r.color, symbol: symbolUrl(r), info: !!r.facts })), (id, on) => {
        on ? religions.hidden.delete(id) : religions.hidden.add(id);
        app.refresh();
      }, id => showReligionFacts(id));
      if (cards.length) {
        const box = document.createElement('div');
        box.className = 'rel-cards';
        const head = document.createElement('p');
        head.className = 'meta'; head.textContent = ui('facts.card.listTitle');
        box.append(head);
        for (const r of cards) {
          const btn = document.createElement('button');
          btn.type = 'button'; btn.className = 'info-btn rel-about'; btn.dataset.religionCard = r.id;
          btn.textContent = t(r.name);
          btn.setAttribute('aria-label', ui('layer.factsAbout', { name: t(r.name) }));
          btn.addEventListener('click', () => { layers.close(); showReligionFacts(r.id); });
          box.append(btn);
        }
        $('religion-list').append(box);
      }
      data.religionsDoc = doc;
      app.refresh();
    } catch (err) {
      console.error(err);
      $('religion-list').textContent = ui('facts.religionsFailed');
      religionsLoading = false;
    }
  }

  // Faktarutan om en religion och punkten där den uppstod (#90). Uppgifterna står i
  // religionens facts i religions.json, och punkten är händelsen som facts.origin pekar på.
  function setReligions(doc) {
    if (!religions.religions.length) religions.setData(doc.religions);
    religions.setPolities(doc.polities);
    religions.setOrigins(new Map(doc.religions.filter(r => data.byId[r.facts?.origin]).map(r => [r.id, data.byId[r.facts.origin]])));
  }
  function showReligionFacts(id, fly = true) {
    const r = data.religionsDoc?.religions.find(x => x.id === id);
    if (!r?.facts) return false;
    const origin = data.byId[r.facts.origin];
    app.store.setSelected(origin?.id ?? null);
    // Tro utan stat (#2615): kortet är tidlöst, så raden "Året på tidslinjen" saknas och Tidsram och Status står först
    const timeless = isTimeless(r);
    panel.showReligion(timeless ? { ...r, facts: timelessFacts(r, ui) } : r, origin,
      { type: 'religion', id: r.id, label: t(r.name), year: Math.round(timeline.year) },
      // Ingen årsrad för ett år före religionens första belägg (origin), så att kortet inte visar Buddhism år 2600 f.Kr. (#5620)
      timeless || (origin && Math.round(timeline.year) < origin.start) ? null : Math.round(timeline.year),
      { related: relationsFor(data.religionsDoc, { religion: r.id }), onReligion: other => showReligionFacts(other) });
    // Menyerna stängs så att faktarutan och punkten syns
    app.surfaces.closeAll({ narrow: app.narrow.matches });
    if (origin && fly) globe.flyTo(origin._lat, origin._lon);
    app.refresh();
    return true;
  }
  // Faktarutan om ett rike (#170): samma ruta som för religioner, med rikets facts i
  // empires/index.json. Kartans gränser kommer från Cliopatria och kan ha andra årtal
  // än rutans källor (#138), så rutan säger det.
  // polity = ett rike i gruppen med egen faktaruta (polityFacts, #301), till exempel Bysantinska riket; då visas
  // rikets egen ruta med dess symbol och kartdata för just det riket.
  function showEmpireFacts(id, polity = null, options = {}) {
    const focus = state.focus;
    const g = data.empireGroups.find(x => x.id === id);
    const own = polity && g?.polityFacts?.[polity.id];
    // Rikenas faktarutor laddas vid första klicket (#337); hasFacts säger att riket har en
    if (!own?.facts && g?.hasFacts && !g.facts) {
      loadEmpireFacts().then(() => showEmpireFacts(id, polity, options)).catch(err => console.error(err));
      return true;
    }
    const facts = own?.facts ?? g?.facts;
    if (!facts) {
      if (!g?.file) return false;
      const period = options.period;
      app.store.setSelected(null);
      // Huvudstäderna (#3436) står också i kortet för ett rike utan faktaruta
      const caps = empireCapitals(g, null, null);
      panel.showEmpireBoundaryCard({ name: t(g.name), color: g.color,
        span: formatYearSpan(period?.start ?? g.from, period?.end ?? g.to), focus: !!options.focus, ...caps });
      app.surfaces.closeAll({ narrow: app.narrow.matches });
      app.refresh();
      return true;
    }
    app.store.setSelected(null);
    // Ramen följer rikets tidsålder och platsen globen riktas mot i fokus
    const place = focus?.type === 'empire' && focus.id === id ? { start: g.from, _lat: focus.center[0], _lon: focus.center[1] } : null;
    const from = own ? Math.min(...polity.periods.map(p => p.start)) : g.from;
    const to = own ? Math.max(...polity.periods.map(p => p.end)) : g.to;
    // Osäker gräns (#73) gäller gruppen; inflytandet (#75) står per rike, så ett rike med egen ruta (#301) visar bara sitt
    const note = [t(facts.mapNote), own ? '' : t(g.uncertainBorder?.note),
      influenceNote(own ? { influence: g.influence?.filter(a => a.polity === polity.id) } : g)].filter(Boolean).join(' ');
    const flag = (own?.flags ?? g.flags ?? []).find(f => timeline.year >= f.from && timeline.year <= f.to);
    const sym = flag ? flagImg(flag, 'rel-sym rel-sym-h') : symbolImg(own?.symbol ? { symbol: own.symbol } : g, 'rel-sym rel-sym-h');
    // Vad tecknet i rubriken är (#1148): en flagga, en symbol som riket använde eller en modern återgivning
    const symbolKind = !sym ? null : flag ? (flag.kind ?? 'flag') : 'symbol';
    const curveId = own ? `${g.id}:${polity.id}` : g.file ? g.id : '';
    // Rikets krig (#76); ett rike med egen ruta visar krigen under sin egen tid
    const wars = own ? (g._wars ?? []).filter(w => w.end >= from && w.start <= to) : g._wars;
    // Ett försvunnet land (#72) har årtal, föregångare och efterträdare; ett land utan gräns visas som en punkt
    const lineage = g.vanished && !own ? { ...g.vanished, groups: data.empireGroups } : null;
    // Släktband för ett rike som finns kvar som rike (#1116, lineage): föregångare och efterföljare utan att riket blir ett försvunnet land
    const ties = !g.vanished && g.lineage && !own ? { ...g.lineage, groups: data.empireGroups } : null;
    // Stat utan känd gräns (#2930): årtalen och huvudstaden enligt källorna, och den fasta raden "Ingen känd gräns"
    const capitalPoint = isCapitalPointGroup(g) && !own ? { ...g.capitalPoint, span: capitalPointSpan(g.capitalPoint) } : null;
    // Huvudstäderna (#3076, capitals): en rad per stad i tidsordning, med åren den gällde och källornas not, så att flyttarna syns
    // och raden stämmer vilket år man än står på. En stat utan känd gräns har sin huvudstad i capitalPoint och visar den där
    const { capitalNow, capitalUnknown } = empireCapitals(g, own ? polity : null, capitalPoint);
    // Område som inte är en stat (#1300): kortet säger typordet och aldrig "rike"; rapporten behåller typen empire (feedback-rules.js)
    const kind = lineage ? 'vanished' : capitalPoint ? 'capitalPoint' : g.areaKind ? 'area' : 'empire';
    // Dagens länder vars kort nämner riket (#1955). Platserna laddas första gången ett rikeskort öppnas; har de inte kommit än
    // ritas kortet om när de har det, men bara om riket har något land och kortet fortfarande visar samma rike
    const placesFor = list => empirePlaces(list, g.id, own ? polity.id : null).map(p => ({ id: p.id, name: t(p.name),
      years: p.spans.map(s => formatYearSpan(s.from, s.to)).join(', ') }));
    const cardKey = `${g.id}:${own ? polity.id : ''}`;
    if (!loadedPlaces().length) loadPlaces().then(list => {
      if (placesFor(list).length && panel.detail.dataset.facts === cardKey && !panel.detail.hidden) showEmpireFacts(id, polity);
    });
    panel.showFacts({ kind, kindWord: areaKindWord(g.areaKind), name: t(own ? polity.name : g.name), color: g.color, facts, place, curveId, empireId: own || g.areaKind ? null : g.id, year: Math.round(timeline.year),
      symbol: sym, symbolKind, wars, lineage: lineage ?? ties, capitalPoint, capitalNow, capitalUnknown, places: placesFor(loadedPlaces()), factsKey: cardKey,
      focusCard: !!options.focus,
      empireMap: !!g.file,
      report: { type: lineage ? 'vanished-country' : 'empire', id: own ? polity.id : g.id, label: t(own ? polity.name : g.name), year: Math.round(timeline.year) },
      mapNote: g.file ? `${ui('facts.mapNote', { source: g.borderSource ?? 'Cliopatria', span: formatYearSpan(from, to) })}${note ? ` ${note}` : ''}` : note });
    // Ytkurvan (#77) ritas när rikets fil har laddats (den laddas ändå för kartan); för ett rike med egen
    // faktaruta (#301) visar kurvan bara det riket
    if (own) panel.setCurve(curveId, [polity], { from, to, color: g.color }, timeline.year);
    else if (g.file) loadEmpire(g).then(ps => panel.setCurve(g.id, ps, g, timeline.year)).catch(err => console.error(err));
    app.surfaces.closeAll({ narrow: app.narrow.matches });
    app.refresh();
    // En stat utan känd gräns är en romb: i Platt karta på smal skärm flyttas kartan så att romben syns ovanför kortet (#2982)
    if (capitalPoint) app.revealAboveSheet?.(...[...g.capitalPoint.point.coordinates].reverse());
    return true;
  }
  /** Huvudstäderna (#3076, capitals): en rad per stad i tidsordning, med åren den gällde och källornas not, så att flyttarna syns
   *  och raden stämmer vilket år man än står på. En stat utan känd gräns har sin huvudstad i capitalPoint och visar den där.
   *  Huvudstad okänd (#3429, capitalUnknown): källorna nämner flera städer utan år, så ingen visas på kartan; kortet nämner dem.
   *  ownPolity = ett rike i gruppen med egen faktaruta (#301): bara dess huvudstäder, och aldrig gruppens capitalUnknown. */
  function empireCapitals(g, ownPolity, capitalPoint) {
    const capitalNow = capitalPoint ? [] : (g.capitals ?? []).filter(c => isVisibleReview(c.review) && (!ownPolity || !c.polity || c.polity === ownPolity.id))
      .sort((a, b) => (a.from ?? g.from) - (b.from ?? g.from))
      .map(c => ({ name: t(c.name), span: formatYearSpan(c.from ?? g.from, c.to ?? g.to), note: t(c.note), sources: c.sources ?? [] }));
    const cu = !capitalPoint && !capitalNow.length && !ownPolity && isVisibleReview(g.capitalUnknown?.review) ? g.capitalUnknown : null;
    const capitalUnknown = cu ? { names: (cu.cities ?? []).map(c => t(c)), sources: cu.sources ?? [] } : null;
    return { capitalNow, capitalUnknown };
  }
  /** Inflytandet runt riket (#75) i rutan Om kartan: lydriken och vasaller enligt Cliopatrias relationer. */
  function influenceNote(g) {
    if (!g.influence?.length) return '';
    const kind = r => (['allegiance', 'vassalage'].includes(r) ? ui(`facts.influence.${r}`) : r);
    const list = g.influence.map(a => `${t(a.name)} (${kind(a.relation)}, ${formatYearSpan(a.from, a.to)})`);
    return ui('facts.influenceNote', { list: list.join(', ') });
  }
  /** Knappen "Läs om religionerna" (#308): faktarutan för religionen man följer i Fokus, annars för den
   *  första synliga religionen som har en (tidigare visades den automatiskt när lagret slogs på, #90). */
  function showAboutReligions() {
    const focus = state.focus;
    if (focus?.type === 'religion' && showReligionFacts(focus.id, false)) return;
    const r = data.religionsDoc?.religions.find(x => x.facts && !religions.hidden.has(x.id))
      ?? data.religionsDoc?.religions.find(x => x.facts);
    if (r) showReligionFacts(r.id);
  }

  return { ensureReligions, setReligions, showReligionFacts, showEmpireFacts, showAboutReligions };
}
