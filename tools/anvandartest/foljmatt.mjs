// Mätfunktionerna som körs inne i sidan för "följ en plats och spela" (#3577, uppföljning av #3557; underlag
// docs/ux-review/2026-12-13-folj-plats-spela.md, avsnitt 1 och 5.2). Rena läsfunktioner: de ändrar ingenting i sidan.
// `installeraPauslogg` serialiseras till sidan med page.addInitScript och loggar pausrutan; `matFolj` körs med page.evaluate.
// Använd av kollisionskarta.mjs, stangmatning.mjs och ut.mjs (pauser.json). Tolkningen i Node ligger i foljtolkning.mjs.

/**
 * Loggar pausrutan (#pause-note) och årtalet var 100:e millisekund och lägger ändringarna i `window.__pauser`:
 * `{ t, synlig, text, ar, forald }` där `t` är millisekunder sedan sidan laddades, `forald` är id eller klass på pausrutans förälder
 * (följarket #focus-bar på telefon, annars tidsraden). En ny rad skrivs när något av de fyra fälten ändras.
 * Sidans egen kod rörs inte. Ingen riktig användare märker loggen; den finns bara i mätningens webbläsare.
 */
export function installeraPauslogg() {
  const logg = [];
  window.__pauser = logg;
  let sist = '';
  const ta = () => {
    const n = document.getElementById('pause-note');
    if (!n) return;
    const synlig = !n.hidden && n.getClientRects().length > 0;
    const text = synlig ? (document.getElementById('pause-text')?.textContent || '').replace(/\s+/g, ' ').trim() : '';
    const ar = (document.getElementById('year-big')?.textContent || '').replace(/\s+/g, ' ').trim();
    const forald = n.parentElement ? n.parentElement.id || n.parentElement.className : '';
    const nyckel = `${synlig}|${text}|${ar}|${forald}`;
    if (nyckel === sist) return;
    sist = nyckel;
    logg.push({ t: Math.round(performance.now()), synlig, text, ar, forald });
  };
  setInterval(ta, 100);
}

/**
 * Mäter läget när en plats följs (och spelas): lager över kartan, fri karta, vad som går över kanten eller kortas av, var pausen
 * ligger, om Fortsätt går att nå, om stegknapparna syns och om hjälptexten står öppen. Ger ett objekt för tolkaFolj (foljtolkning.mjs).
 * Lager = separata rutor över kartan (underlaget 1.1). Fri karta = avståndet mellan underkanten av den lägsta rutan i övre halvan och
 * överkanten av den högsta rutan i nedre halvan (zoomknapparna i sidan räknas inte med).
 */
export function matFolj() {
  const vw = window.innerWidth, vh = window.innerHeight;
  const app = document.getElementById('app');
  const syns = (el) => {
    if (!el || !el.isConnected) return false;
    try { if (!el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) return false; } catch { /* äldre webbläsare */ }
    const r = el.getBoundingClientRect();
    return r.width > 2 && r.height > 2; // en ruta på 1 × 1 px (sr-only) syns inte för ögat
  };
  const rut = (el) => { const r = el.getBoundingClientRect(); return { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height), r: Math.round(r.right), b: Math.round(r.bottom) }; };
  const beskriv = (el) => {
    const t = (el.getAttribute('aria-label') || el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 30);
    const kl = typeof el.className === 'string' ? el.className.trim().split(/\s+/).filter(Boolean).slice(0, 2).join('.') : '';
    return `${el.tagName.toLowerCase()}${el.id ? '#' + el.id : ''}${kl ? '.' + kl : ''}${t ? ` "${t}"` : ''}`;
  };

  // 1. Lagren: rutorna man ser över kartan. Pausrutan räknas som eget lager bara när den inte ligger inne i följarket.
  const LAGER = [
    ['årtal', '.masthead'], ['menyknappar', '.top-actions'], ['just-nu', '#just-nu'],
    ['platsens-karta-ruta', '#globe-region-chip:not([hidden]), #flat-region:not([hidden])'], ['zoom', '.flat-zoom'],
    ['följ-rad', '#focus-bar'], ['pausruta', '#pause-note'], ['stegrad', '.controls'], ['tidslinje', '.timebar'],
    ['platskort', '#detail'], ['visste-du', '#funfact:not(.ff-s-closed)'], ['etikett', '.glabel.region-label'],
  ];
  const lager = [];
  for (const [namn, sel] of LAGER) {
    const el = [...document.querySelectorAll(sel)].find((e) => syns(e));
    if (!el) continue;
    if (namn === 'pausruta' && el.closest('#focus-bar')) continue; // inne i följarket: inget eget lager
    if (namn === 'menyknappar') continue; // delar rad med årtalet: ett lager
    if (namn === 'stegrad' && ![...document.querySelectorAll('button.step')].some((b) => syns(b))) continue; // .controls rymmer också Spela; raden är ett lager bara när stegknapparna syns
    lager.push({ namn, ...rut(el) });
  }

  // 2. Fri karta: den lägsta rutan i övre halvan och den högsta rutan i nedre halvan (zoomknapparna ligger vid sidan och räknas inte).
  const ovan = lager.filter((l) => l.namn !== 'zoom' && l.namn !== 'etikett' && l.y + l.h / 2 < vh / 2);
  const nedan = lager.filter((l) => l.namn !== 'zoom' && l.namn !== 'etikett' && l.y + l.h / 2 >= vh / 2);
  const ovanKant = ovan.length ? Math.max(...ovan.map((l) => l.b)) : 0;
  const nedanKant = nedan.length ? Math.min(...nedan.map((l) => l.y)) : vh;
  // Bara i stående skärm: i liggande ligger årtalet nere till vänster och rutorna sida vid sida, så "övre och nedre halvan" betyder inget där.
  const friKartaPx = vw < vh ? Math.max(0, Math.round(nedanKant - ovanKant)) : null;

  // 3. Fri yta: andel av skärmen där en tryckning träffar kartan (ett rutnät, som mat() i matt.mjs).
  let rutor = 0, glob = 0;
  const N = 24;
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const el = document.elementFromPoint(((i + 0.5) / N) * vw, ((j + 0.5) / N) * vh);
    rutor++; if (el && el.tagName === 'CANVAS') glob++;
  }

  // 4. Över kanten och avkortat. Bara inne i lagren ovan (och följarket). Innehåll i en rullande yta (overflow auto eller scroll) räknas inte.
  const kontrolleras = new Map(); // element → namnet på lagret det ligger i
  for (const [namn, sel] of LAGER) for (const rot of document.querySelectorAll(sel)) { if (!syns(rot)) continue; kontrolleras.set(rot, namn); for (const e of rot.querySelectorAll('*')) if (!kontrolleras.has(e)) kontrolleras.set(e, namn); }
  // Innehåll som rullas fram i en rullande yta (en rad i sidled, ett platskort som rullar) ligger utanför skärmen med flit och räknas inte.
  const iRullraden = (el) => { for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) { const o = getComputedStyle(a); if (['auto', 'scroll'].includes(o.overflowX) || ['auto', 'scroll'].includes(o.overflowY)) return true; } return false; };
  const harEgenText = (el) => [...el.childNodes].some((n) => n.nodeType === 3 && n.nodeValue.trim());
  const utanfor = [], avkortad = [];
  for (const [el, lagernamn] of kontrolleras) {
    if (!syns(el) || el.tagName === 'CANVAS' || el.closest('.tff, .ticks, .track-zones, .track-dots, .track-chapters, .track-ff, .track-war')) continue;
    const text = harEgenText(el) || ['BUTTON', 'INPUT', 'A', 'SUMMARY'].includes(el.tagName);
    if (!text) continue;
    const r = rut(el);
    if (!iRullraden(el) && (r.x < -1 || r.y < -1 || r.r > vw + 1 || r.b > vh + 1)) {
      utanfor.push({ lager: lagernamn, element: beskriv(el), ruta: `${r.x},${r.y} ${r.w}×${r.h}`, utanforPx: Math.round(Math.max(-r.x, -r.y, r.r - vw, r.b - vh, 0)) });
    }
    const cs = getComputedStyle(el);
    if (cs.textOverflow === 'ellipsis' && el.scrollWidth > el.clientWidth + 1) avkortad.push({ lager: lagernamn, element: beskriv(el), text: (el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 40), klippt: el.scrollWidth - el.clientWidth });
  }

  // 5. Pausen: var ligger den, vad står där, och går Fortsätt att nå?
  const paus = document.getElementById('pause-note');
  const pausSynlig = !!paus && !paus.hidden && paus.getClientRects().length > 0; // som loggen: finns för skärmläsare även när rutan är 1 × 1 px
  const pausTextLoss = (document.getElementById('pause-text')?.textContent || '').replace(/\s+/g, ' ').trim();
  const vantar = document.getElementById('pause-wait');
  // Liggande telefon: pausen står överst i händelsekortet (följarket #3564, beslut punkt 2). Texten ligger då i attributet data-pause-wait
  // (kortets ::before skriver den) och pausrutan i följarket är bara kvar för skärmläsare (1 × 1 px).
  const detalj = document.getElementById('detail');
  const pausenIKortet = !!(detalj && syns(detalj) && detalj.dataset.pauseWait);
  const fortsatt = ['#focus-action', '#pause-go'].map((s) => document.querySelector(s)).find((e) => e && syns(e));
  let fortsattMatt = null;
  if (fortsatt) {
    const r = rut(fortsatt);
    const cx = Math.min(vw - 1, Math.max(0, r.x + r.w / 2)), cy = Math.min(vh - 1, Math.max(0, r.y + r.h / 2));
    const top = document.elementFromPoint(cx, cy);
    fortsattMatt = { namn: beskriv(fortsatt), w: r.w, h: r.h, inne: r.x >= -1 && r.r <= vw + 1 && r.y >= -1 && r.b <= vh + 1, tackt: top && top !== fortsatt && !fortsatt.contains(top) && !top.contains(fortsatt) ? beskriv(top) : null };
  }

  // 6. Stegknappar (−100 … +100), hastighet och hjälptext
  const steg = [...document.querySelectorAll('button.step')].filter((e) => syns(e)).length;
  const hjalp = [...document.querySelectorAll('#globe-region-help, #flat-region-help')].find((e) => syns(e));

  return {
    vy: `${vw}×${vh}`, bredd: vw, hojd: vh,
    appKlasser: app ? ['focusing', 'folj-plats', 'region-view', 'place-sequence', 'has-detail'].filter((k) => app.classList.contains(k)) : [],
    foljerPlats: !!app && app.classList.contains('folj-plats'),
    arText: (document.getElementById('year-big')?.textContent || '').replace(/\s+/g, ' ').trim(),
    lager, antalLager: lager.length,
    friKartaPx, friKartaProcent: friKartaPx == null ? null : Math.round((friKartaPx / vh) * 100), friYtaProcent: Math.round((glob / rutor) * 100),
    horisontellScroll: document.documentElement.scrollWidth > vw + 1,
    utanfor: utanfor.slice(0, 10), avkortad: avkortad.slice(0, 6),
    paus: { synlig: pausSynlig, text: pausTextLoss, forald: paus?.parentElement ? paus.parentElement.id || paus.parentElement.className : null, iFoljarket: !!paus?.closest('#focus-bar'), ruta: pausSynlig ? rut(paus) : null, vantarPaFortsatt: !!vantar && syns(vantar), iKortet: pausenIKortet,
      synsForOgat: (!!paus && syns(paus) && pausSynlig) || pausenIKortet },
    fortsatt: fortsattMatt,
    stegknappar: steg,
    hjalpOppen: hjalp ? hjalp.getAttribute('aria-expanded') === 'true' : null,
  };
}
