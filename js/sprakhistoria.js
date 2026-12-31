// Språkens historia (#4725), öppnas i Lager: när, var och hur språk hörs i historien. En mörk jordglob i en egen dialog med fyra
// sätt att titta: Första texterna (när språk går att läsa), Släktingar (trådar mellan avlägsna släktspråk), Möten (nya språk ur möten) och Ensamma (utan
// känd släkting). Skilt från Språklabbet, som handlar om enskilda ord. Allt innehåll står i data/sprak.json. Tiden i dialogen är dess egen:
// jordgloben bakom är pausad och står kvar på sitt år. Utan provläget hämtas varken modulen eller datan.
import { formatYear, loadSources, loadSprakLjud, t } from './model.js';
import { ui } from './i18n.js';
import { NattKlot } from './sprakhistoria-klot.js';

export const LAGEN = ['roster', 'slakt', 'moten', 'ensamma'];
const SENAST_ROST = 1800; // Första texterna visar språk som först skrevs före 1800; senare tänds nästan allt på en gång
const I_DAG = new Date().getFullYear();
/** Tidsreglaget: 5 000 år fram till 1500 på sju tiondelar, resten på tre, så att mötenas tid går att träffa. */
const BROTT = 1500, DEL = 700, MAX = 1000;
export const TILL_AR = (p, forst) => Math.round(p <= DEL ? forst + (BROTT - forst) * p / DEL : BROTT + (I_DAG - BROTT) * (p - DEL) / (MAX - DEL));
export const TILL_LAGE = (ar, forst) => Math.round(ar <= BROTT ? DEL * (ar - forst) / (BROTT - forst) : DEL + (MAX - DEL) * (ar - BROTT) / (I_DAG - BROTT));

/** Talas språket inte ett år? Antingen för gott (spokenTo) eller tills det väcktes igen (silentFrom till silentTo). */
const tystnat = (s, ar) => (s.spokenTo !== null && ar > s.spokenTo) || (s.silentFrom !== undefined && ar >= s.silentFrom && ar < s.silentTo);

/** Hur ett språk hörs ett år i Första texterna: 'inte' (inga texter än), 'laser' (går att läsa), 'skrivs' (skrivs men talas inte), 'slut'. */
export function rost(s, ar) {
  if (s.textsFrom === null || ar < s.textsFrom) return 'inte';
  if (s.textsTo !== null && ar > s.textsTo) return 'slut';
  return tystnat(s, ar) ? 'skrivs' : 'laser';
}
/** Ett ensamt språk ett år: 'inga' (inga belägg från tiden), 'talas' eller 'tyst'. */
export const ensamt = (s, ar) => tystnat(s, ar) ? 'tyst' : ar < (s.textsFrom ?? I_DAG) ? 'inga' : 'talas'; // utan belagd första text vet vi bara att det talas i dag

const SORT = { laser: 'ljus', skrivs: 'ring', slut: 'glod', talas: 'ljus', inga: 'ring', tyst: 'glod', fott: 'ljus' };

/** Allt som visas i ett läge ett år: poster (listan och valen), punkter och trådar på klotet. Ren funktion, för prov. */
export function vy(data, lage, ar, vald = null) {
  const sprak = Object.fromEntries(data.languages.map(s => [s.id, s])), poster = [], punkter = [], tradar = [];
  const punkt = (nyckel, plats, namn, sort, val = nyckel) => { if (!punkter.some(p => p.nyckel === nyckel)) punkter.push({ nyckel, lon: plats[0], lat: plats[1], namn, sort, val, vald: false }); };
  if (lage === 'roster') {
    for (const s of data.languages.filter(x => x.textsFrom !== null && x.textsFrom <= SENAST_ROST).sort((a, b) => a.textsFrom - b.textsFrom)) {
      const lagesord = rost(s, ar);
      poster.push({ nyckel: s.id, typ: 'sprak', namn: s.name, status: lagesord, ar: s.textsFrom });
      if (lagesord !== 'inte') punkt(s.id, s.place, s.name, SORT[lagesord]);
    }
    for (const m of data.dark) { const tyst = ar <= m.yearTo; poster.push({ nyckel: `m-${m.id}`, typ: 'morker', namn: m.name, status: tyst ? 'morkt' : 'senare', ar: m.yearTo }); if (tyst) punkt(`m-${m.id}`, m.place, m.name, 'fraga'); }
  } else if (lage === 'slakt') {
    for (const l of data.links) {
      const a = sprak[l.from], b = sprak[l.to], k = `l-${l.id}`, stark = vald === k;
      poster.push({ nyckel: k, typ: 'lank', namn: [a.name, b.name], status: l.status, ar: l.yearTo ?? l.yearFrom });
      tradar.push({ a: a.place, b: b.place, streckad: l.status === 'disputed', stark });
      for (const s of [a, b]) punkt(s.id, s.place, s.name, 'ljus', stark || !punkter.some(p => p.nyckel === s.id) ? k : undefined);
    }
    for (const p of punkter) { const l = data.links.find(x => `l-${x.id}` === vald && [x.from, x.to].includes(p.nyckel)); if (l) { p.val = vald; p.vald = true; } }
  } else if (lage === 'moten') {
    for (const m of [...data.meetings].sort((a, b) => a.yearFrom - b.yearFrom)) {
      const s = sprak[m.language], fott = ar >= m.yearFrom;
      poster.push({ nyckel: s.id, typ: 'mote', namn: s.name, status: fott ? 'fott' : 'ofott', ar: m.yearFrom });
      if (!fott) continue;
      punkt(s.id, s.place, s.name, 'ljus');
      m.parts.forEach((d, i) => { punkt(`${s.id}-${i}`, d.place, vald === s.id ? d.name : null, 'del', s.id); tradar.push({ a: d.place, b: s.place, stark: vald === s.id }); });
    }
  } else {
    for (const e of data.isolates) { const s = sprak[e.language], l = ensamt(s, ar); poster.push({ nyckel: s.id, typ: 'ensamt', namn: s.name, status: l, ar: s.textsFrom }); punkt(s.id, s.place, s.name, SORT[l]); }
  }
  for (const p of punkter) if (p.nyckel === vald) p.vald = true;
  return { poster, punkter, tradar };
}

/** Andra lägen där språket också finns. */
export function finnsI(data, id) {
  const ut = [], s = data.languages.find(x => x.id === id);
  if (s?.textsFrom !== null && s?.textsFrom <= SENAST_ROST) ut.push(['roster', id]);
  for (const l of data.links) if (l.from === id || l.to === id) { ut.push(['slakt', `l-${l.id}`]); break; }
  if (data.meetings.some(m => m.language === id)) ut.push(['moten', id]);
  if (data.isolates.some(e => e.language === id)) ut.push(['ensamma', id]);
  return ut;
}

export async function createSprakhistoria(app) {
  const [svar, kallregister, ljudklipp] = await Promise.all([fetch('data/sprak.json'), loadSources(), loadSprakLjud().catch(() => [])]);
  if (!svar.ok) throw new Error(`sprak.json ${svar.status}`);
  const data = await svar.json(), sprak = Object.fromEntries(data.languages.map(s => [s.id, s]));
  const FORST = Math.floor((Math.min(...data.languages.map(s => s.textsFrom ?? 0)) - 200) / 100) * 100;
  const u = (k, v) => ui(`prova.sprak.${k}`, v);
  const el = (tag, attr = {}, ...barn) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attr)) if (v !== undefined && v !== false) k.startsWith('on') ? n.addEventListener(k.slice(2), v) : n.setAttribute(k, v);
    n.append(...barn.flat(9).filter(b => b !== undefined && b !== null && b !== false)); return n;
  };
  const knapp = (klass, text, fn, attr) => el('button', { type: 'button', class: klass, onclick: fn, ...attr }, text);
  const reducerad = matchMedia('(prefers-reduced-motion: reduce)'), lugn = () => app.layers?.calm || reducerad.matches;
  const namn = p => Array.isArray(p.namn) ? p.namn.map(t).join(' · ') : t(p.namn);

  let lage = 'roster', ar = -1249, vald = null, klot = null, spelar = 0, klocka;
  const HOPP = { roster: [-2499, -1249, 700, 1770, I_DAG], moten: [1600, 1700, 1900, I_DAG], ensamma: [-1999, 1000, 1700, I_DAG] };

  /* ---------- Dialogen ---------- */
  let canvas = el('canvas', { tabindex: '0', role: 'img', 'aria-label': u('globe') });
  const skyltar = el('div', { class: 'prova-sprak-skyltar', 'aria-hidden': 'true' });
  // Laddningsraden och felraden (#5331): en tom svart ruta visas aldrig; raden står tills klotet har ritats eller tills det visar sig att det inte går
  const laddar = el('p', { class: 'prova-sprak-laddar', role: 'status' }, u('laddar'));
  const klotFel = el('p', { class: 'prova-sprak-klotfel', role: 'alert', hidden: '' }, u('klotFel'));
  const ram = el('div', { class: 'prova-sprak-ram' }, canvas, skyltar, laddar);
  const val = el('fieldset', { class: 'prova-sprak-val' }, el('legend', { class: 'sr-only' }, u('choose')),
    LAGEN.map(l => el('label', {}, el('input', { type: 'radio', name: 'prova-sprak', value: l, onchange: () => byt(l) }), el('span', {}, u(l)))));
  const intro = el('p', { class: 'prova-sprak-intro' }), arText = el('output', { class: 'prova-sprak-ar', for: 'prova-sprak-tid' }), rad = el('p', { class: 'prova-sprak-rad' });
  const reglage = el('input', { type: 'range', id: 'prova-sprak-tid', min: 0, max: MAX, step: 1, 'aria-label': u('time'), oninput: () => { stanna(); sattAr(TILL_AR(Number(reglage.value), FORST)); } });
  const spela = knapp('prova-sprak-spela', u('play'), () => spelar ? stanna() : starta());
  const hopp = el('div', { class: 'prova-sprak-hopp', role: 'group', 'aria-label': u('jump') });
  const kort = el('section', { class: 'prova-sprak-kort', tabindex: '-1', 'aria-labelledby': 'prova-sprak-kortrubrik' });
  const lista = el('ul', { class: 'prova-sprak-lista' }), sagt = el('p', { class: 'sr-only', role: 'status' });
  const tid = el('div', { class: 'prova-sprak-tid' }, el('div', { class: 'prova-sprak-tidrad' }, spela, arText, rad), reglage, hopp);
  const kallor = ids => el('p', { class: 'prova-sprak-kalla' }, `${ui('detail.source')} `, ids.map(id => kallregister[id]).filter(Boolean).map((s, i) => [i ? ', ' : '', el('a', { href: s.url, target: '_blank', rel: 'noopener' }, s.title)]));
  // Svenskan har inget eget kort (#4725): raden säger varför och leder till släktingen
  function svenskan() {
    const x = data.swedish, l = data.links.find(y => [y.from, y.to].includes('swedish'));
    return x && el('details', { class: 'prova-sprak-svenskan' }, el('summary', {}, u('swedish')), el('p', {}, t(x.text)),
      l && knapp('prova-sprak-lank', u('slakt'), () => { byt('slakt', `l-${l.id}`); kort.focus({ preventScroll: true }); }), kallor(x.sources));
  }
  // Helskärmsscenen från temat Språk och skrift (#5229, steg 1): samma dialog med ett märke, en synlig Lämna-knapp och teckenförklaringen bakom ?
  const forklaring = el('div', { class: 'prova-sprak-forklaring', id: 'prova-sprak-forklaring', hidden: '' }, el('p', {}, u('fork.rubrik')),
    el('ul', {}, ['rund', 'ring', 'romb', 'rombring', 'kvadrat'].map(f => el('li', {}, el('span', { class: `prova-sprak-form is-${f}`, 'aria-hidden': 'true' }), u(`fork.${f}`)))));
  const forKnapp = knapp('prova-sprak-fork', '?', () => { forklaring.hidden = !forklaring.hidden; forKnapp.setAttribute('aria-expanded', String(!forklaring.hidden)); }, { 'aria-label': u('fork.knapp'), 'aria-expanded': 'false', 'aria-controls': 'prova-sprak-forklaring' });
  const dialog = el('dialog', { class: 'prova-sprak', id: 'prova-sprak', 'aria-labelledby': 'prova-sprak-rubrik' },
    knapp('prova-sprak-stang', '×', () => dialog.close(), { 'aria-label': ui('common.close') }),
    knapp('prova-sprak-lamna', u('scen.lamna'), () => dialog.close(), { 'aria-label': u('scen.lamnaEtikett') }),
    el('header', {}, el('p', { class: 'prova-sprak-marke' }, u('scen.marke')), el('h2', { id: 'prova-sprak-rubrik' }, u('heading')), val, intro, el('div', { class: 'prova-sprak-forrad' }, forKnapp), forklaring),
    ram, klotFel,
    tid,
    el('aside', {}, kort, el('h3', {}, u('list')), lista, svenskan(), el('p', { class: 'prova-sprak-fot' }, u('pilot'))), sagt);
  document.getElementById('app').append(dialog);
  const sag = s => { clearTimeout(klocka); sagt.textContent = ''; klocka = setTimeout(() => { sagt.textContent = s; }, 60); };

  /* ---------- Kortet ---------- */
  const faktarad = (rubrik, text) => text && el('div', {}, el('dt', {}, u(rubrik)), el('dd', {}, text));
  const rubrik = (text, status, klass) => [el('h3', { id: 'prova-sprak-kortrubrik' }, text), status && el('p', { class: `prova-sprak-status is-${klass}` }, status)];
  const osaker = n => n && el('p', { class: 'prova-sprak-not' }, el('b', {}, `${u('uncertain')} `), t(n));
  const ocksa = ids => { const v = ids.flatMap(id => finnsI(data, id).filter(([l]) => l !== lage).map(x => [...x, id])); return v.length > 0 && el('div', { class: 'prova-sprak-ocksa' }, el('span', {}, u('also')), v.map(([l, k, id]) => knapp('prova-sprak-lank', ids.length > 1 ? `${t(sprak[id].name)}: ${u(l)}` : u(l), () => { byt(l, k); kort.focus({ preventScroll: true }); }))); };
  const tillAr = y => y !== null && y !== undefined && y !== ar && knapp('prova-sprak-lank', u('goto', { year: formatYear(y) }), () => { stanna(); sattAr(y); sag(`${formatYear(y)}. ${rad.textContent}`); reglage.focus({ preventScroll: true }); });
  function sprakfakta(s) {
    return el('dl', {}, faktarad('first', s.textsFromLabel && t(s.textsFromLabel)), faktarad('last', s.textsToLabel && t(s.textsToLabel)),
      s.spokenTo === null ? faktarad('spoken', s.spokenLabel ? t(s.spokenLabel) : u('stillSpoken')) : faktarad('until', t(s.spokenToLabel)), s.silentLabel && faktarad('silent', t(s.silentLabel)), faktarad('place', t(s.placeName)),
      s.own && faktarad('own', el('a', { href: s.own.url, target: '_blank', rel: 'noopener' }, s.own.title)));
  }
  // Ljudklippen (#5558): rutan byggs en gång per språk och återanvänds, så att ett klipp inte startar om när kortet ritas om medan tiden går
  const ljudrutor = new Map();
  const pausa = utom => { for (const a of kort.querySelectorAll('audio')) if (a !== utom) a.pause(); };
  const harLjud = id => ljudklipp.some(c => c.sprak === id);
  function ljud(id) {
    if (!harLjud(id)) return null;
    if (ljudrutor.has(id)) return ljudrutor.get(id);
    const sprakets = t(sprak[id].name);
    const ruta = el('div', { class: 'detail-audio prova-sprak-ljud' }, el('h4', {}, `${ui('detail.audio.label')}: ${sprakets}`),
      el('ul', { class: 'audio-list' }, ljudklipp.filter(c => c.sprak === id).map(c => {
        const src = kallregister[c.source];
        return el('li', { class: 'audio-clip' },
          el('p', { class: 'audio-marker' }, c.text ? ui('detail.audio.recording') : u('ljud.utdrag')),
          c.text && el('p', { class: 'audio-text' }, el('span', { lang: c.lang }, c.text)),
          el('audio', { controls: '', preload: 'none', src: c.file, 'aria-label': ui('detail.audio.play', { text: c.text ?? sprakets }), onplay: e => pausa(e.target) }),
          el('p', { class: 'audio-credit meta' }, ui('detail.audio.speaker', { speaker: c.speaker }), src && [' · ', el('a', { href: src.url, target: '_blank', rel: 'noopener' }, src.license || ui('detail.audio.file'))]));
      })));
    ljudrutor.set(id, ruta); return ruta;
  }
  function ritaKort(poster) {
    const p = poster.find(x => x.nyckel === vald);
    if (!p) { kort.replaceChildren(el('h3', { id: 'prova-sprak-kortrubrik' }, u(`${lage}.q`)), el('p', {}, u('pick'))); return; }
    const status = u(`s.${p.status}`);
    if (p.typ === 'morker') { const m = data.dark.find(x => `m-${x.id}` === vald); kort.replaceChildren(...rubrik(t(m.name), status, p.status), el('p', {}, t(m.text)), ...[osaker(m.note), kallor(m.sources)].filter(Boolean)); return; }
    if (p.typ === 'lank') {
      const l = data.links.find(x => `l-${x.id}` === vald);
      kort.replaceChildren(...rubrik(`${t(sprak[l.from].name)} · ${t(sprak[l.to].name)}`, status, p.status), el('p', {}, t(l.text)),
        ...[ljud(l.from), ljud(l.to), l.yearLabel && el('dl', {}, faktarad('when', t(l.yearLabel))), el('dl', {}, [l.from, l.to].map(id => el('div', {}, el('dt', {}, t(sprak[id].name)), el('dd', {}, t(sprak[id].placeName))))), osaker(l.note), ocksa([l.from, l.to]), kallor(l.sources)].filter(Boolean));
      return;
    }
    const s = sprak[vald], e = p.typ === 'mote' ? data.meetings.find(x => x.language === vald) : p.typ === 'ensamt' ? data.isolates.find(x => x.language === vald) : null;
    const ids = [...new Set([...(e?.sources ?? []), ...(e?.parts ?? []).flatMap(d => d.sources), ...s.sources])];
    kort.replaceChildren(...rubrik(t(s.name), status, p.status), ...[el('p', {}, t((e ?? s).text)), ljud(vald),
      e?.parts?.length > 0 && el('dl', {}, faktarad('when', t(e.yearLabel)), faktarad('parts', el('ul', {}, e.parts.map(d => el('li', {}, t(d.name)))))),
      e && !e.parts?.length && e.yearLabel && el('dl', {}, faktarad('when', t(e.yearLabel))),
      p.typ !== 'mote' && sprakfakta(s), p.typ !== 'ensamt' && s.after && el('div', {}, el('h4', {}, u('after')), el('p', {}, t(s.after))),
      osaker(e?.note ?? s.note), tillAr(p.ar), ocksa([vald]), kallor(ids)].filter(Boolean));
  }

  /* ---------- Ritning ---------- */
  function rita() {
    const v = vy(data, lage, ar, vald), tanda = v.poster.filter(p => ['laser', 'skrivs', 'fott', 'talas'].includes(p.status)).length;
    klot?.setPunkter(v.punkter.map(p => ({ ...p, namn: p.namn && t(p.namn) }))); klot?.setTradar(v.tradar);
    arText.textContent = formatYear(ar); reglage.value = TILL_LAGE(ar, FORST); reglage.setAttribute('aria-valuetext', formatYear(ar));
    rad.textContent = lage === 'slakt' ? '' : u(`count.${lage}`, { n: tanda, total: v.poster.filter(p => p.typ !== 'morker').length });
    for (const b of hopp.children) b.setAttribute('aria-pressed', String(Number(b.dataset.ar) === ar));
    // Samma knappar behålls, så att fokus står kvar när tiden dras
    v.poster.forEach((p, i) => {
      let li = lista.children[i];
      if (!li || li.dataset.nyckel !== p.nyckel) { const ny = el('li', { 'data-nyckel': p.nyckel }, knapp('', [el('span', { class: 'namn' }), el('small', {})], () => valj(p.nyckel, true))); if (li) li.replaceWith(ny); else lista.append(ny); li = ny; }
      li.dataset.status = p.status; const b = li.firstChild; b.setAttribute('aria-pressed', String(p.nyckel === vald));
      b.firstChild.textContent = namn(p); b.lastChild.textContent = harLjud(p.nyckel) ? `${u(`s.${p.status}`)} · ${u('ljud.finns')}` : u(`s.${p.status}`);
    });
    while (lista.children.length > v.poster.length) lista.lastChild.remove();
    ritaKort(v.poster);
    dialog.dataset.tanda = tanda;
    return v;
  }
  function sattAr(y) { ar = Math.max(FORST, Math.min(I_DAG, y)); rita(); }
  function valj(nyckel, flyg = false) {
    const v = vy(data, lage, ar), p = v.punkter.find(x => x.nyckel === nyckel);
    vald = p?.val && !v.poster.some(x => x.nyckel === nyckel) ? p.val : nyckel;
    rita(); kort.scrollTop = 0;
    const post = v.poster.find(x => x.nyckel === vald);
    if (flyg && post) klot?.visa(mitt(vald));
    if (flyg && dialog.scrollHeight > dialog.clientHeight) dialog.scrollTo({ top: ram.offsetTop - 8, behavior: lugn() ? 'auto' : 'smooth' }); // smal skärm: globen och kortet ligger ovanför listan
    sag(`${namn(post)}, ${u(`s.${post.status}`)}`);
  }
  /** Dit klotet vrids för en post: språkets plats, eller mitt på tråden. */
  function mitt(nyckel) {
    const l = data.links.find(x => `l-${x.id}` === nyckel);
    if (!l) return (data.dark.find(x => `m-${x.id}` === nyckel) ?? sprak[nyckel]).place;
    const G = Math.PI / 180, v = ([lon, lat]) => [Math.cos(lat * G) * Math.cos(lon * G), Math.cos(lat * G) * Math.sin(lon * G), Math.sin(lat * G)];
    const a = v(sprak[l.from].place), b = v(sprak[l.to].place), m = a.map((x, i) => x + b[i]);
    return [Math.atan2(m[1], m[0]) / G, Math.atan2(m[2], Math.hypot(m[0], m[1])) / G];
  }
  const START = { roster: [44, 28], slakt: [75, 12], moten: [-78, 16], ensamma: [40, 25] };
  function byt(l, val0 = null) {
    stanna(); lage = l; vald = val0; dialog.dataset.lage = l;
    val.querySelector(`input[value="${l}"]`).checked = true;
    tid.hidden = l === 'slakt'; // släktskapet är detsamma hela tiden: tiderna står i korten
    intro.textContent = u(`${l}.intro`); lista.replaceChildren();
    hopp.replaceChildren(...(HOPP[l] ?? []).map(y => knapp('', y === I_DAG ? u('today') : formatYear(y), () => { stanna(); sattAr(y); sag(`${formatYear(y)}. ${rad.textContent}`); }, { 'data-ar': y })));
    if (l === 'moten' && ar < 1600) ar = I_DAG; if (l === 'slakt' || l === 'ensamma') ar = I_DAG;
    if (l === 'roster' && !val0) ar = Math.min(ar, 1770) === ar ? ar : -1249;
    const v = rita(), p = v.poster.find(x => x.nyckel === vald);
    klot?.visa(p ? mitt(vald) : START[l]);
    sag(`${u(l)}. ${rad.textContent}`.trim());
  }

  /* ---------- Uppspelning: hela tiden på cirka 40 sekunder, och bara när man har tryckt ---------- */
  function starta() {
    if (ar >= I_DAG) sattAr(FORST);
    let p = TILL_LAGE(ar, FORST), t0 = performance.now(), sist = null;
    spela.textContent = u('pause'); spela.setAttribute('aria-pressed', 'true');
    const steg = nu => {
      p += (nu - t0) / 40; t0 = nu; const y = Math.min(I_DAG, TILL_AR(Math.min(MAX, p), FORST));
      if (y !== sist) sattAr(sist = y);
      if (p >= MAX) return stanna();
      spelar = requestAnimationFrame(steg);
    };
    spelar = requestAnimationFrame(steg);
  }
  function stanna() { if (!spelar) return; cancelAnimationFrame(spelar); spelar = 0; spela.textContent = u('play'); spela.removeAttribute('aria-pressed'); sag(`${formatYear(ar)}. ${rad.textContent}`); }

  /* ---------- Öppna och stäng ---------- */
  // Klotet (och dess WebGL-yta) byggs en gång och återanvänds vid nästa öppning (#5600): att kasta ytan och begära en ny vid varje öppning
  // gav en svart sida på iPhone. Bara en förlorad yta byts ut, och då först när den gamla är frigjord, så att två aldrig lever samtidigt.
  let oppningar = 0; // räknar öppningarna, så att ett sent bygge av klotet inte hamnar i en stängd eller ny öppning
  let atervand = null; // scenen: vad som sker när den stängs (fokus tillbaka på temat)
  function oppna({ scen = false, tillbaka = null } = {}) {
    if (dialog.open) return;
    atervand = scen ? tillbaka : null;
    dialog.classList.toggle('is-scen', scen); document.body.classList.toggle('sprak-scen', scen);
    document.getElementById('app').append(dialog); // sätts in på nytt, så att webbläsaren lägger ut och målar dialogen från början även andra gången (#5600)
    app.timeline.pause(); app.surfaces.opened('prova-sprak'); dialog.showModal(); app.globe.setPaused(true);
    dialog.scrollTop = 0;
    if (klot?.forlorad) slappKlot(); // iOS kan ha tagit ytan medan dialogen var stängd
    ram.hidden = false; klotFel.hidden = true; laddar.hidden = !!klot;
    byt(lage); // texten, listan och valen står först; klotet byggs efter att dialogen har målats (på iOS kan tungt arbete före första målningen ge en svart ruta)
    val.querySelector('input:checked').focus({ preventScroll: true });
    const rutan = ++oppningar;
    requestAnimationFrame(() => setTimeout(() => {
      if (rutan !== oppningar || !dialog.open) return;
      try {
        klot ??= nyttKlot();
        klot.storlek(); rita(); klot.visa(vald ? mitt(vald) : START[lage], true);
        requestAnimationFrame(() => requestAnimationFrame(() => { if (rutan === oppningar) laddar.hidden = true; })); // efter första ritade bilden
      } catch (err) { console.warn('Det mörka klotet kunde inte visas', err); utanKlot(); }
    }, 0));
  }
  function nyttKlot() {
    const nytt = new NattKlot({ ram, canvas, skyltar, land: app.globe.baseLand(), lugn, onVal: k => valj(k), onForlorad: () => { if (klot === nytt && dialog.open) utanKlot(); } });
    return nytt;
  }
  /** Ytan och allt klotet har i minnet släpps, och canvasen byts: en förbrukad WebGL-yta går inte att använda igen. */
  function slappKlot() {
    const gammalt = klot; klot = null; // först null, så att frigörandets egen "förlorad yta" inte räknas
    try { gammalt?.frigor(); } catch { /* ytan är redan borta */ }
    const ny = canvas.cloneNode(); canvas.replaceWith(ny); canvas = ny;
    skyltar.replaceChildren();
  }
  /** Klotet går inte att visa (ingen WebGL, slut på minne, förlorad yta): rutan och laddningsraden ersätts av ett meddelande; listan och korten räcker. */
  function utanKlot() {
    slappKlot();
    ram.hidden = true; laddar.hidden = true; klotFel.hidden = false;
  }
  dialog.addEventListener('close', () => {
    if (dialog.open) return; // hände efter att dialogen redan öppnats igen
    stanna(); pausa(); app.globe.setPaused(false); oppningar++;
    forklaring.hidden = true; forKnapp.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('sprak-scen');
    if (atervand) { const tillbaka = atervand; atervand = null; tillbaka(); } // scenen från temat: tillbaka till temat
    else [document.getElementById('btn-layers'), document.getElementById('more-toggle')].find(e => e?.offsetParent)?.focus({ preventScroll: true }); // Lager-menyn stängdes när läget öppnades
    klot?.vila();
  });
  app.surfaces.register('prova-sprak', 'meny', () => dialog.close(), { isOpen: () => dialog.open, central: true });
  return { oppna };
}
