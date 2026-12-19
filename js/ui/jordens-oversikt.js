// Översiktsraden (#1519, del av #1516 och #397): hela jordens historia på en rad i ärlig skala, med nivån som visas och tiden nu
// utmärkta. Raden är ett vanligt reglage (en input av typen range, linjärt över hela domänen) och gör det därmed möjligt att nå tid före
// fanerozoikum, där ingen karta finns; då står förklaringen synlig under reglaget. Människans historia (cirka 100 000 år) är cirka 0,002 %
// av raden och ryms inte i en bildpunkt: raden säger det i text i stället för att rita ett streck som ser ut att vara i skala. Talen
// kommer ur skalposten (data/geologi.json via js/jordens-skala.js) och ur människans domän (MIN_YEAR och MAX_YEAR i js/state.js).
import { ui } from '../i18n.js';
import { formatMa, t } from '../model.js';
import { MIN_YEAR, MAX_YEAR } from '../state.js';

const RES = 4600; // en bildpunkt per miljon år räcker för dragning; de små stegen tas med stegknapparna och nivåerna
const num = (n, opts = {}) => new Intl.NumberFormat(globalThis.document?.documentElement?.lang || 'sv', opts).format(n);

/** Procent av raden som en text: heltal från 1 %, annars ett gällande tal ("0,002"). */
export function shareText(fraction) {
  const pct = fraction * 100;
  return pct >= 1 ? num(Math.round(pct)) : num(pct, { maximumSignificantDigits: 1 });
}

/** Människans domän i hela år, avrundad till en gällande siffra ("cirka 100 000 år"). */
export function humanYears(from = MIN_YEAR, to = MAX_YEAR) {
  const span = to - from;
  const unit = 10 ** Math.floor(Math.log10(span));
  return Math.round(span / unit) * unit;
}

/**
 * @param {{ scale: object, player: object, onJump?: Function }} args player är GeologicPlayer; onJump anropas efter att tiden flyttats
 * @returns {{ root: HTMLElement, sync: (view: object) => void }}
 */
export function buildOverview({ scale, player, onJump = () => {} }) {
  const total = scale.oldest - scale.youngest;
  const eons = scale.units.filter(u => u.level === 'eon').sort((a, b) => b.oldest.ma - a.oldest.ma);
  const root = el('div', 'geo-ov');
  const head = el('p', 'geo-ov-head');
  head.textContent = ui('geo.overview.label');
  const bar = el('div', 'geo-ov-bar');
  bar.setAttribute('aria-hidden', 'true');
  for (const u of eons) {
    const from = Math.min(scale.oldest, u.oldest.ma), to = u.youngest.ma;
    const band = el('div', 'geo-ov-band');
    band.style.width = `${((from - to) / total) * 100}%`;
    band.title = t(u.name);
    if ((from - to) / total >= 0.2) band.textContent = t(u.name); // smala band (Hadeikum, Fanerozoikum) får bara title; texten under säger resten
    bar.append(band);
  }
  const view = el('div', 'geo-ov-view');
  bar.append(view);
  const range = el('input', 'geo-ov-range');
  Object.assign(range, { type: 'range', min: 0, max: RES, step: 1 });
  range.setAttribute('aria-label', ui('geo.overview.label'));
  // Läget 0 är äldst (som i det stora reglaget); ett drag stoppar uppspelningen och flyttar tiden
  range.addEventListener('input', () => {
    player.pause();
    player.setMa(scale.oldest - (Number(range.value) / RES) * total);
    onJump();
  });
  const track = el('div', 'geo-ov-track');
  track.append(bar, range);
  const phan = scale.units.find(u => u.id === 'phanerozoic');
  const phanText = el('p', 'geo-ov-note');
  phanText.textContent = ui('geo.overview.phan', { ma: num(Math.round(phan.oldest.ma)), pct: shareText(phan.oldest.ma / total) });
  const humanText = el('p', 'geo-ov-note');
  const years = humanYears();
  humanText.textContent = ui('geo.overview.human', { years: num(years), pct: shareText(years / (total * 1e6)) });
  root.append(head, track, phanText, humanText);

  return {
    root,
    /** Ritar om rutan som visar nivån och läget i raden efter tiden och vyn (js/jordens-skala.js viewOf). */
    sync(v) {
      const ma = player.ma;
      range.value = String(Math.round(((scale.oldest - ma) / total) * RES));
      range.setAttribute('aria-valuetext', formatMa(ma));
      const left = ((scale.oldest - v.oldest) / total) * 100, width = ((v.oldest - v.youngest) / total) * 100;
      view.style.left = `${left}%`;
      view.style.width = `${width}%`;
      view.hidden = v.id == null; // hela jorden är hela raden: ingen ram
    },
  };
}

function el(tag, cls) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  return e;
}
