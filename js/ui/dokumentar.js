// PROTOTYP (designalternativ "Dokumentären", 2026-12-20). Slås inte ihop som den är.
// Tre saker som gör sidan till ett vetenskapsreportage, utan att röra tillståndet eller datan:
//  1. Årtalet rullar fram till det nya året (som en räknare i en dokumentär) när man hoppar i tiden.
//  2. Visste du?-kortet får tidsstaplar: en stapel per händelse på samma tidsaxel, och en linje för året man står på.
//     Under staplarna står avståndet i tid och i rum. Allt räknas ur data/events.json (start, end, edtf, location).
//  3. Sidan får "kapitel"-ram i turen (filmband upptill och nedtill) via klassen touring, bara i CSS.
// Lugn rörelse (html.calm) och prefers-reduced-motion stänger av allt som rör sig: årtalet byts direkt.
import { formatYear, t } from '../model.js';
import { ui } from '../i18n.js';

const $ = id => document.getElementById(id);
const calm = () => document.documentElement.classList.contains('calm') || matchMedia('(prefers-reduced-motion: reduce)').matches;
// Prototypens nya texter (bara svenska här; en riktig pull request lägger dem i alla fem filerna i data/ui/)
const TXT = {
  barsTitle: 'Samtidigt på tidslinjen',
  barsNow: 'Du står här',
  barsHelp: 'Orange linje: året du står på',
  open: 'pågick till',
  openStart: 'okänd början',
  distance: 'fågelvägen',
  apart: 'Avstånd',
  inTime: 'i tid',
  inSpace: 'i rum',
  year: 'år',
};

/* ---------- 1. Årtalet rullar ---------- */
function yearRoller() {
  const big = $('year-big');
  if (!big) return;
  const mirror = document.createElement('span');
  mirror.className = 'year-big dok-year';
  mirror.setAttribute('aria-hidden', 'true');
  mirror.textContent = big.textContent;
  big.after(mirror);
  big.classList.add('dok-sr');
  let shown = big.textContent, raf = 0;
  const num = s => /^-?\d+$/.test(s.replace(/[\s\u00a0]/g, '')) ? Number(s.replace(/[\s\u00a0]/g, '')) : null;
  const signOf = () => ($('year-era')?.textContent || '').trim() ? -1 : 1; // f.Kr. står i year-era
  let lastSign = signOf();
  new MutationObserver(() => {
    const next = big.textContent, sign = signOf();
    const a = num(shown), b = num(next);
    cancelAnimationFrame(raf);
    if (calm() || a === null || b === null || sign !== lastSign || Math.abs(a - b) <= 1 || Math.abs(a - b) > 100000) {
      mirror.textContent = shown = next; lastSign = sign; mirror.classList.remove('dok-rolling'); return;
    }
    lastSign = sign;
    const t0 = performance.now(), dur = Math.min(900, 300 + Math.log10(Math.abs(a - b)) * 160);
    mirror.classList.add('dok-rolling');
    const step = now => {
      const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      mirror.textContent = String(Math.round(a + (b - a) * e));
      if (k < 1) raf = requestAnimationFrame(step);
      else { mirror.textContent = shown = next; mirror.classList.remove('dok-rolling'); }
    };
    raf = requestAnimationFrame(step);
  }).observe(big, { childList: true, characterData: true, subtree: true });
}

/* ---------- 2. Tidsstaplar i Visste du?-kortet ---------- */
// Händelserna som sidan redan har laddat (main.js lägger dem i window.__dokEvents); hämtas inte en gång till
async function events() {
  for (let i = 0; i < 100 && !window.__dokEvents; i++) await new Promise(r => setTimeout(r, 100));
  const by = window.__dokEvents || {};
  return { get: id => by[id] };
}
const currentYear = () => {
  const m = /[#&]y=(-?\d+)/.exec(location.hash);
  if (m) return Number(m[1]);
  return null;
};
// Fågelvägen mellan två punkter (haversine), avrundat till hela hundratal km: bara ur händelsernas koordinater
function km([lon1, lat1], [lon2, lat2]) {
  const R = 6371, r = x => x * Math.PI / 180;
  const a = Math.sin(r(lat2 - lat1) / 2) ** 2 + Math.cos(r(lat1)) * Math.cos(r(lat2)) * Math.sin(r(lon2 - lon1) / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}
const group = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

async function renderBars() {
  const host = $('ff-events');
  const card = $('funfact');
  if (!host || !card) return;
  let fig = card.querySelector('.dok-bars');
  const ids = [...host.querySelectorAll('.ff-chip[data-id]')].map(b => b.dataset.id);
  if (ids.length < 2) { fig?.remove(); card.classList.remove('dok-has-bars'); return; }
  const map = await events();
  const evs = ids.map(id => map.get(id)).filter(e => e && Number.isFinite(e.start));
  if (evs.length < 2) { fig?.remove(); card.classList.remove('dok-has-bars'); return; }
  const now = currentYear();
  // Rita bara om när kortet eller året har bytts (adressen skrivs om också när klotet snurras)
  const key = ids.join(',') + '|' + now;
  if (fig && fig.dataset.key === key) return;
  const openStart = e => String(e.edtf || '').startsWith('..');
  const approx = e => /[~?]/.test(String(e.edtf || ''));
  const ends = evs.map(e => Number.isFinite(e.end) ? e.end : e.start);
  // En händelse utan känd början (EDTF "../…") räknas inte in i axelns början: dess start i datan är bara en platshållare
  const knownStarts = evs.filter(e => !openStart(e)).map(e => e.start);
  let lo = Math.min(...(knownStarts.length ? knownStarts : ends)), hi = Math.max(...ends);
  if (now !== null) { lo = Math.min(lo, now); hi = Math.max(hi, now); }
  const span = Math.max(1, hi - lo), pad = Math.max(1, span * 0.08);
  // Axelns ändar avrundas till jämna årtal (som på en vanlig tidsaxel), så att de inte läses som händelsernas årtal.
  // Avrundningen görs i vanlig tideräkning (f.Kr. negativt) och räknas sedan tillbaka till astronomiskt år.
  const step = span <= 40 ? 10 : span <= 300 ? 50 : span <= 1500 ? 100 : span <= 6000 ? 500 : 1000;
  const toH = y => (y <= 0 ? y - 1 : y), toA = h => (h < 0 ? h + 1 : h || 1);
  lo = toA(Math.floor(toH(lo - pad) / step) * step); hi = toA(Math.ceil(toH(hi + pad) / step) * step);
  const x = y => ((y - lo) / (hi - lo)) * 100;
  const rows = evs.map((e, i) => {
    const end = ends[i], one = end === e.start;
    const left = Math.max(0, x(e.start)), w = Math.max(one ? 0 : 1.2, x(end) - left);
    const circa = approx(e) ? ui('time.approx') : '';
    const label = openStart(e)
      ? `${TXT.openStart} – ${circa}${formatYear(end)}`
      : one ? `${circa}${formatYear(e.start)}` : `${circa}${formatYear(e.start)}–${formatYear(end)}`;
    return `<li class="dok-bar${one ? ' dok-point' : ''}${openStart(e) ? ' dok-open' : ''}" style="--i:${i}">
      <button type="button" class="dok-bar-btn" data-id="${esc(e.id)}">
        <span class="dok-bar-name">${esc(t(e.title))}</span>
        <span class="dok-bar-when">${esc(label)}</span>
        <span class="dok-track" aria-hidden="true"><span class="dok-fill" style="left:${left.toFixed(2)}%;width:${one ? 0 : w.toFixed(2)}%"></span>${one ? `<span class="dok-dot" style="left:${left.toFixed(2)}%"></span>` : ''}</span>
      </button></li>`;
  }).join('');
  // Avståndet i tid mellan de två första (bara när båda är punkter eller korta, annars säger kortets rubrik det redan)
  const a = evs[0], b = evs[1];
  let stats = '';
  if (a.location?.coordinates && b.location?.coordinates) {
    const d = km(a.location.coordinates, b.location.coordinates);
    if (d >= 200) stats += `<div class="dok-stat"><b class="dok-num" data-to="${Math.round(d / 100) * 100}">${group(Math.round(d / 100) * 100)}</b><span>km ${TXT.distance}<br>${esc(t(a.place) || '')} – ${esc(t(b.place) || '')}</span></div>`;
  }
  const html = `<figcaption class="dok-bars-head"><span>${TXT.barsTitle}</span><span class="dok-bars-key">${TXT.barsHelp}</span></figcaption>
    <div class="dok-plot">
      <ol class="dok-bars-list">${rows}</ol>
      <div class="dok-axis" aria-hidden="true"><span class="dok-tick" style="left:0">${esc(formatYear(Math.round(lo)))}</span><span class="dok-tick dok-tick-r" style="right:0">${esc(formatYear(Math.round(hi)))}</span></div>
      ${now !== null ? `<div class="dok-nowlayer" aria-hidden="true"><span class="dok-now" style="left:${x(now).toFixed(2)}%"><span>${esc(formatYear(now))}</span></span></div>` : ''}
    </div>
    ${stats ? `<div class="dok-stats">${stats}</div>` : ''}`;
  if (!fig) {
    fig = document.createElement('figure');
    fig.className = 'dok-bars';
    host.before(fig);
  }
  fig.innerHTML = html;
  fig.dataset.key = key;
  card.classList.add('dok-has-bars');
  // Ett tryck på en stapel gör samma sak som händelsens knapp: öppnar faktarutan
  for (const btn of fig.querySelectorAll('.dok-bar-btn')) {
    btn.addEventListener('click', () => host.querySelector(`.ff-chip[data-id="${CSS.escape(btn.dataset.id)}"]`)?.click());
  }
  // Siffran räknas upp när kortet byts (inte i Lugn rörelse)
  for (const n of fig.querySelectorAll('.dok-num')) {
    const to = Number(n.dataset.to);
    if (calm() || !to) continue;
    const t0 = performance.now(), dur = 900;
    const step = now2 => { const k = Math.min(1, (now2 - t0) / dur), e = 1 - Math.pow(1 - k, 3); n.textContent = group(Math.round(to * e / 100) * 100); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }
}

function funfactBars() {
  const host = $('ff-events');
  if (!host) return;
  let pending = 0;
  const run = () => { cancelAnimationFrame(pending); pending = requestAnimationFrame(() => renderBars().catch(() => {})); };
  new MutationObserver(run).observe(host, { childList: true });
  addEventListener('hashchange', run);
  run();
}

/* ---------- 3. Öppningstiteln ---------- */
// Ingen modal och ingen väntan (startvyns beslut 2026-12-10): gränssnittet tonar bara in i ordning, som förtexter.
function opening() {
  if (calm()) return;
  document.documentElement.classList.add('dok-opening');
  setTimeout(() => document.documentElement.classList.remove('dok-opening'), 2600);
}

/* ---------- 4. Turens kapitelbyte ---------- */
// När turen byter steg glider rubriken och texten in på nytt, som en ny scen. Inget i Lugn rörelse.
function tourScenes() {
  const title = $('tour-title'), card = $('tour-card');
  if (!title || !card) return;
  new MutationObserver(() => {
    if (calm()) return;
    card.classList.remove('dok-scene'); void card.offsetWidth; card.classList.add('dok-scene');
  }).observe(title, { childList: true, characterData: true, subtree: true });
}

opening();
tourScenes();
yearRoller();
funfactBars();
