// Provläget Perspektiv (#558, ?prova=perspektiv): ett val under årtalet byter namn och årtal på ett krig till en annan sidas
// periodisering (fältet perspectives, #2609). Inga nya uppgifter skrivs: allt kommer ur händelsens fält och dess källor, och
// faktarutan visar källan för varje sida. Standard är globens vanliga namn och år. Inget sparas, och utan provläget hämtas inte modulen.
import { t, formatYear, needDetails } from './model.js';
import { ui } from './i18n.js';
import { say } from './ui/status.js';

export const KRIG = 'andra-varldskriget';

/** Fälten ett valt perspektiv ger händelsen. Utan val (null) de ursprungliga. Saknas sidans start eller slut behålls händelsens. */
export function medPerspektiv(original, p) {
  if (!p) return { ...original };
  const byter = Number.isFinite(p.start) || Number.isFinite(p.end);
  return {
    title: p.title ?? original.title,
    start: p.start ?? original.start,
    end: p.end ?? original.end,
    edtf: byter ? '' : original.edtf, // dagsdatumen gäller den vanliga periodiseringen, inte sidans
  };
}

export async function createPerspektivlage(app) {
  const { data, timeline } = app;
  const krig = data.byId[KRIG];
  if (!krig) return null;
  await needDetails([krig]);
  const sidor = krig.perspectives ?? [];
  if (!sidor.length) return null;
  const original = { title: krig.title, start: krig.start, end: krig.end, edtf: krig.edtf };

  const rad = document.createElement('div');
  rad.className = 'prova-perspektiv';
  const etikett = document.createElement('label');
  etikett.htmlFor = 'prova-perspektiv';
  etikett.textContent = ui('prova.perspektiv.label');
  const val = document.createElement('select');
  val.id = 'prova-perspektiv';
  val.append(new Option(ui('prova.perspektiv.standard'), ''), ...sidor.map((p, i) => new Option(`${t(p.side)} (${formatYear(p.start ?? original.start)}–${formatYear(p.end ?? original.end)})`, String(i))));
  const nu = document.createElement('p');
  nu.className = 'prova-perspektiv-nu';
  nu.setAttribute('aria-live', 'polite');
  rad.append(etikett, val, nu);
  document.getElementById('prova-note')?.after(rad);

  function valj(i) {
    const p = i === '' ? null : sidor[Number(i)];
    Object.assign(krig, medPerspektiv(original, p));
    const namn = t(krig.title);
    nu.textContent = p ? `${namn}, ${formatYear(krig.start)}–${formatYear(krig.end)}` : '';
    // Står tiden utanför den valda sidans krig flyttas den till första året, så att skillnaden syns
    if (p && !(timeline.year >= krig.start && timeline.year < krig.end + 1)) timeline.setByUser(krig.start);
    app.refresh();
    const detalj = document.getElementById('detail');
    if (!detalj.hidden && detalj.dataset.eventId === KRIG) app.select(KRIG, false);
    if (p) say(nu.textContent, 'prova');
  }
  val.addEventListener('change', () => valj(val.value));
  return { valj };
}
