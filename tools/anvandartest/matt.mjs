// Mätfunktionen som körs inne i sidan (page.evaluate). Ren mätning: den ändrar ingenting.
// `troskel` = { tryck: minsta träffyta i px, text: minsta textstorlek i px }.
export function mat(troskel) {
  const vw = window.innerWidth, vh = window.innerHeight;
  const synlig = (el) => {
    try { return el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }); } catch { return true; }
  };
  const beskriv = (el) => {
    if (!el) return null;
    const t = (el.getAttribute('aria-label') || el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 40);
    return `${el.tagName.toLowerCase()}${el.id ? '#' + el.id : ''}${el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.') : ''}${t ? ` "${t}"` : ''}`;
  };
  const ruta = (el) => { const r = el.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height, r: r.right, b: r.bottom }; };

  // En ruta som klipps bort helt av en förälder med overflow (till exempel ett halvöppet ark) syns inte och räknas inte.
  const klippt = (el, r) => {
    for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) {
      const o = getComputedStyle(a);
      if (o.overflowX === 'visible' && o.overflowY === 'visible') continue;
      const q = a.getBoundingClientRect();
      const w = Math.min(r.r, q.right) - Math.max(r.x, q.left), h = Math.min(r.b, q.bottom) - Math.max(r.y, q.top);
      if (w <= 1 || h <= 1) return true;
    }
    return false;
  };
  // Tidslinjens markeringar (.tff, hundratals små ytor) räknas för sig, annars dränker de allt annat.
  const markeringar = [...document.querySelectorAll('button.tff')].filter((el) => synlig(el)).map((el) => ruta(el));
  const interaktiva = [...document.querySelectorAll('button, a[href], input, select, textarea, summary, [role=button], [role=tab], [tabindex]:not([tabindex="-1"])')]
    .filter((el) => synlig(el) && !el.classList.contains('tff') && el.tagName !== 'CANVAS')
    .map((el) => ({ el, r: ruta(el) }))
    .filter(({ r }) => r.w > 0 && r.h > 0 && r.r > 0 && r.b > 0 && r.x < vw && r.y < vh)
    .filter(({ el, r }) => !klippt(el, r));

  // 1. Täcks knappen av något annat? (elementFromPoint i mitten av den synliga delen)
  const tackta = [];
  for (const { el, r } of interaktiva) {
    const cx = Math.min(vw - 1, Math.max(0, (Math.max(r.x, 0) + Math.min(r.r, vw)) / 2));
    const cy = Math.min(vh - 1, Math.max(0, (Math.max(r.y, 0) + Math.min(r.b, vh)) / 2));
    const top = document.elementFromPoint(cx, cy);
    if (top && top !== el && !el.contains(top) && !top.contains(el)) tackta.push({ knapp: beskriv(el), tacks_av: beskriv(top), rutor: `${Math.round(r.w)}×${Math.round(r.h)}` });
  }

  // 2. För små träffytor (elementets egen ruta; osynliga ::after-ytor räknas inte)
  const sma = interaktiva
    .filter(({ r }) => Math.min(r.w, r.h) < troskel.tryck)
    .map(({ el, r }) => ({ knapp: beskriv(el), storlek: `${Math.round(r.w)}×${Math.round(r.h)}` }));

  // 3. Text under minsta storlek
  const litenText = [];
  const sedd = new Set();
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const t = n.nodeValue.replace(/\s+/g, ' ').trim();
    if (!t) continue;
    const el = n.parentElement;
    if (!el || !synlig(el)) continue;
    const r = ruta(el);
    if (r.w <= 0 || r.h <= 0 || r.r <= 0 || r.b <= 0 || r.x >= vw || r.y >= vh) continue;
    const fs = parseFloat(getComputedStyle(el).fontSize);
    if (fs < troskel.text) {
      const nyckel = beskriv(el).replace(/ ".*"$/, '') + fs;
      if (sedd.has(nyckel)) continue;
      sedd.add(nyckel);
      litenText.push({ var: beskriv(el), storlek: `${fs} px`, text: t.slice(0, 30) });
    }
  }

  // 4. Fasta eller absoluta paneler som ligger delvis utanför skärmen, och paneler som överlappar varandra
  const paneler = [...document.querySelectorAll('body *')]
    .filter((el) => { const p = getComputedStyle(el).position; return (p === 'fixed' || p === 'absolute' || p === 'sticky') && synlig(el); })
    .map((el) => ({ el, r: ruta(el) }))
    .filter(({ el, r }) => {
      if (!(r.w * r.h > 2000 && r.w * r.h < 0.9 * vw * vh && r.r > 0 && r.b > 0 && r.x < vw && r.y < vh)) return false;
      if (/^track/.test(el.id)) return false;
      const bg = getComputedStyle(el).backgroundColor.match(/[\d.]+/g) || [];
      const alfa = bg.length > 3 ? Number(bg[3]) : (bg.length === 3 ? 1 : 0);
      return alfa >= 0.3 || getComputedStyle(el).backgroundImage !== 'none'; // bara ytor man ser (egen bakgrund)
    });
  const utanfor = paneler
    .filter(({ el, r }) => getComputedStyle(el).position === 'fixed' && (r.x < -2 || r.y < -2 || r.r > vw + 2 || r.b > vh + 2))
    .map(({ el, r }) => ({ panel: beskriv(el), ruta: `${Math.round(r.x)},${Math.round(r.y)} ${Math.round(r.w)}×${Math.round(r.h)}` }));
  const overlapp = [];
  for (let i = 0; i < paneler.length; i++) {
    for (let j = i + 1; j < paneler.length; j++) {
      const a = paneler[i], b = paneler[j];
      if (a.el.contains(b.el) || b.el.contains(a.el)) continue;
      const w = Math.min(a.r.r, b.r.r) - Math.max(a.r.x, b.r.x);
      const h = Math.min(a.r.b, b.r.b) - Math.max(a.r.y, b.r.y);
      if (w > 8 && h > 8 && w * h > 600) overlapp.push({ a: beskriv(a.el), b: beskriv(b.el), yta: Math.round(w * h) });
    }
  }

  // 5. Hur stor del av ytan når man globen i (en tryckning på en tom plats träffar scenen)?
  let rutor = 0, glob = 0;
  const N = 24;
  for (let i = 0; i < N; i++) {
    for (let j = 0; j < N; j++) {
      const el = document.elementFromPoint(((i + 0.5) / N) * vw, ((j + 0.5) / N) * vh);
      rutor++;
      if (el && el.tagName === 'CANVAS') glob++;
    }
  }

  return {
    vyn: `${vw}×${vh}`,
    horisontell_scroll: document.documentElement.scrollWidth > vw + 1,
    antal_interaktiva: interaktiva.length,
    tidslinjemarkeringar: { antal: markeringar.length, minsta: markeringar.length ? `${Math.round(Math.min(...markeringar.map((r) => r.w)))}×${Math.round(Math.min(...markeringar.map((r) => r.h)))}` : null },
    tackta, sma, litenText, utanfor, overlapp,
    fri_glob_procent: Math.round((glob / rutor) * 100),
  };
}
