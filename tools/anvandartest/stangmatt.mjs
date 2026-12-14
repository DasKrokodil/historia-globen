// Mätfunktionerna som körs inne i sidan för stängmätningen (stangmatning.mjs, #3489 del 2).
// `installera` serialiseras till sidan (page.addInitScript) och lägger ett objekt `window.__sm` med rena läsfunktioner: de ändrar
// ingenting i sidan. Därför får funktionen inte använda något utanför sig själv.
export function installera() {
  const sm = {};
  const cs = (el) => getComputedStyle(el);
  /** Syns elementet för en besökare (inte dolt, inte genomskinligt, har en ruta)? */
  sm.synlig = (el) => {
    if (!el || !el.isConnected) return false;
    try { if (el.checkVisibility && !el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) return false; } catch { /* äldre webbläsare */ } // fångar även innehåll i en hopfälld details
    let a = el;
    while (a && a.nodeType === 1) { // ett föräldraattribut hidden eller display:none döljer allt under
      const s = cs(a);
      if (s.display === 'none' || s.visibility === 'hidden' || Number(s.opacity) < 0.1) return false;
      a = a.parentElement;
    }
    return el.getClientRects().length > 0 && el.getBoundingClientRect().width > 0 && el.getBoundingClientRect().height > 0;
  };
  sm.beskriv = (el) => {
    if (!el) return null;
    const t = (el.getAttribute('aria-label') || el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 30);
    const kl = typeof el.className === 'string' ? el.className.trim().split(/\s+/).filter(Boolean).slice(0, 2).join('.') : '';
    return `${el.tagName.toLowerCase()}${el.id ? '#' + el.id : ''}${kl ? '.' + kl : ''}${t ? ` "${t}"` : ''}`;
  };
  sm.namn = (el) => (el.getAttribute('aria-label') || el.textContent || el.getAttribute('title') || '').replace(/\s+/g, ' ').trim().slice(0, 40);
  /** Är punkten i mitten av elementet inne i skärmen, och vem ligger överst där? */
  sm.tackning = (el) => {
    const b = el.getBoundingClientRect();
    const mitt = [b.left + b.width / 2, b.top + b.height / 2];
    const inne = mitt[0] >= 0 && mitt[1] >= 0 && mitt[0] < innerWidth && mitt[1] < innerHeight;
    if (!inne) return { inne: false, tackt: null };
    const top = document.elementFromPoint(mitt[0], mitt[1]);
    const tackt = top && top !== el && !el.contains(top) && !top.contains(el) ? sm.beskriv(top) : null;
    return { inne: true, tackt };
  };
  /**
   * Är elementets mitt utanför en rullningsyta det ligger i (en rad längre ned i ett rullande kort), eller under en fastklistrad rad
   * (position: sticky) i samma rullningsyta (#3522: turkortets Läs om händelsen under raden med Nästa)? Då är det inte täckt, bara inte framrullat.
   */
  sm.klippt = (el) => {
    const b = el.getBoundingClientRect();
    const mx = b.left + b.width / 2, my = b.top + b.height / 2;
    let rull = null;
    for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) {
      const o = cs(a);
      if (o.overflowX === 'visible' && o.overflowY === 'visible') continue;
      rull ??= a;
      const q = a.getBoundingClientRect();
      if (mx < q.left || mx > q.right || my < q.top || my > q.bottom) return true;
    }
    if (rull && rull.scrollHeight > rull.clientHeight + 1 && mx >= 0 && my >= 0 && mx < innerWidth && my < innerHeight) {
      const top = document.elementFromPoint(mx, my);
      if (top && top !== el && !el.contains(top) && rull.contains(top)) {
        for (let a = top; a && a !== rull; a = a.parentElement) if (cs(a).position === 'sticky') return true;
      }
    }
    return false;
  };
  /**
   * Träffytan kring elementets mitt (#3522): hur långt åt varje håll elementFromPoint ger elementet. En osynlig ::after-yta räknas (den träffar
   * elementet), och det som ligger över räknas bort. Förut mättes bara elementets egen ruta, så att 36 px breda Stäng med 44 px ::after föll.
   */
  sm.traffyta = (el) => {
    const b = el.getBoundingClientRect(), cx = b.left + b.width / 2, cy = b.top + b.height / 2;
    const hit = (x, y) => { const t = document.elementFromPoint(x, y); return !!t && (t === el || el.contains(t)); };
    if (!hit(cx, cy)) return null;
    const ext = (dx, dy) => { let n = 0; for (let k = 1; k <= 60; k++) { if (!hit(cx + dx * k, cy + dy * k)) break; n = k; } return n; };
    return { w: ext(-1, 0) + ext(1, 0) + 1, h: ext(0, -1) + ext(0, 1) + 1 };
  };
  const KRYSS = /^(×|✕|✖|x)$/i;
  const STANG = /(^|\s)(stäng|close|avsluta|klar|dölj|tillbaka|sluta följa|lämna turen|lämna lektionen|fermer|schließen|cerrar)(\s|$)/i;
  const kandidater = (rot) => [...rot.querySelectorAll('button, a[href], [role=button], [data-close]')].filter((e) => sm.synlig(e) && !sm.klippt(e));
  /**
   * Letar efter ytans synliga stängsätt i `rot`: först ett kryss (×), sedan en knapp med ordet Stäng, Klar, Avsluta eller Dölj. Finns inget
   * och ytan är en rullgardin (`rullgardin`) räknas knappen som öppnade den (`oppnare`) som stängsätt: den stänger ytan igen.
   */
  sm.hittaStang = (rotSel, oppnare, rullgardin) => {
    const rot = rotSel ? document.querySelector(rotSel) : null;
    let el = null, typ = 'saknas';
    if (rot) {
      const k = kandidater(rot);
      el = k.find((e) => KRYSS.test(e.textContent.trim())) || null;
      if (el) typ = 'kryss';
      else if (!rullgardin) { // en rullgardins knappar (Hjälp, Källor, …) är inga stängknappar: där är öppnarknappen stängsättet
        el = k.find((e) => STANG.test(`${e.getAttribute('aria-label') || ''} ${e.textContent}`)) || null;
        if (el) typ = 'knapp';
      }
    }
    if (!el && rullgardin && oppnare && sm.synlig(oppnare)) { el = oppnare; typ = 'oppnare'; }
    return { el, typ };
  };
  sm.stangsatt = (rotSel, oppnare, rullgardin) => {
    const { el, typ } = sm.hittaStang(rotSel, oppnare, rullgardin);
    if (!el) return { typ: 'saknas' };
    const b = el.getBoundingClientRect();
    const t = sm.tackning(el);
    const tr = t.inne && !t.tackt ? sm.traffyta(el) : null; // träffytan (::after räknas) när mitten är fri, annars elementets ruta
    return { typ, namn: sm.namn(el), element: sm.beskriv(el), w: tr ? tr.w : b.width, h: tr ? tr.h : b.height, rutaW: b.width, rutaH: b.height, synlig: sm.synlig(el), inne: t.inne, tackt: t.tackt };
  };
  /** Ytans första kontroll som inte är stängsättet: ligger något över den? */
  sm.primar = (rotSel) => {
    const rot = document.querySelector(rotSel);
    if (!rot) return null;
    const el = kandidater(rot).concat([...rot.querySelectorAll('input, select, textarea, summary')].filter((e) => sm.synlig(e) && !sm.klippt(e)))
      .find((e) => !KRYSS.test(e.textContent.trim()) && !STANG.test(`${e.getAttribute('aria-label') || ''} ${e.textContent}`));
    if (!el) return null;
    const t = sm.tackning(el);
    return { element: sm.beskriv(el), tackt: t.tackt, inne: t.inne };
  };
  /** Antal tecken synlig text i ytan (innerText följer display och visibility). */
  sm.tecken = (rotSel) => {
    const rot = document.querySelector(rotSel);
    return rot ? (rot.innerText || '').replace(/\s+/g, ' ').trim().length : null;
  };
  /** Var ligger fokus? 'krysset', 'i-ytan', 'oppnaren', 'body' eller 'annat'. */
  sm.fokus = (rotSel, oppnare) => {
    const a = document.activeElement;
    const rot = rotSel ? document.querySelector(rotSel) : null;
    if (!a || a === document.body) return { plats: 'body', beskrivning: 'body' };
    const besk = sm.beskriv(a);
    if (rot && rot.contains(a)) return { plats: KRYSS.test(a.textContent.trim()) || STANG.test(`${a.getAttribute('aria-label') || ''} ${a.textContent}`) ? 'krysset' : 'i-ytan', beskrivning: besk };
    if (oppnare && (a === oppnare || oppnare.contains(a))) return { plats: 'oppnaren', beskrivning: besk };
    return { plats: 'annat', beskrivning: besk };
  };
  /** Ytor som ligger utanför stängregistret men syns som kort, band eller rutor. */
  // Händelsekortet står i registret sedan #3522 (event-card) och räknas där. Visste du?-kortets stängda läge i mobil (en rad med handtaget, ff-s-closed)
  // räknas inte som öppet, som datorns hopfällda flik (täthetsmätningen #3502 och stängregeln del 3).
  const OVRIGA = { funfact: '#funfact:not(.ff-s-closed)', 'tur-kort': '#tour-card', 'foljband': '#focus-bar', lektionsband: '#lesson-band', 'paus-ruta': '#pause-note', 'religionsforklaring': '#religion-legend', 'rikesforklaring': '#empire-legend' };
  sm.ovrigaSynliga = () => Object.entries(OVRIGA).filter(([, sel]) => { const el = document.querySelector(sel); return el && !el.hidden && sm.synlig(el); }).map(([id]) => id);
  sm.OVRIGA = OVRIGA;
  /** Alla synliga knappar, länkar och fält i `rot` (eller hela sidan) med råuppgifter om namnet, för tolkningen i Node. */
  sm.knappar = (rotSel) => {
    const rot = rotSel ? document.querySelector(rotSel) : document;
    if (!rot) return [];
    const ut = [];
    for (const el of rot.querySelectorAll('button, a[href], [role=button], [role=tab], input:not([type=hidden]), select, summary, [role=switch], [role=checkbox]')) {
      if (!sm.synlig(el) || el.closest('canvas')) continue;
      if (el.classList.contains('tff')) continue; // tidslinjens hundratals markeringar räknas inte som egna knappar
      const b = el.getBoundingClientRect();
      if (b.right <= 0 || b.bottom <= 0 || b.left >= innerWidth || b.top >= innerHeight) continue; // utanför skärmen (rullas fram)
      const lb = el.getAttribute('aria-labelledby');
      const labelledbyText = lb ? lb.split(/\s+/).map((i) => document.getElementById(i)?.textContent || '').join(' ') : '';
      const etikett = el.id ? document.querySelector(`label[for="${CSS.escape(el.id)}"]`)?.textContent || '' : '';
      const omslutande = el.closest('label')?.textContent || '';
      const svgTitel = el.querySelector('svg title')?.textContent || '';
      const bildAlt = el.querySelector('img[alt]')?.getAttribute('alt') || svgTitel || '';
      const text = el.tagName === 'INPUT' || el.tagName === 'SELECT' ? '' : (el.innerText || el.textContent || '');
      ut.push({
        element: sm.beskriv(el).replace(/ ".*"$/, ''),
        text, ariaLabel: el.getAttribute('aria-label') || '', labelledbyText: labelledbyText || etikett || omslutande,
        title: el.getAttribute('title') || '', bildAlt, harIkon: !!el.querySelector('svg, img'),
        storlek: `${Math.round(b.width)}×${Math.round(b.height)}`, w: b.width, h: b.height,
      });
    }
    return ut;
  };
  window.__sm = sm;
}
