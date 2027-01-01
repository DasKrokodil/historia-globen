// Raden under "Visste du?" på faktakortet: hur händelserna förhåller sig i tid (#1311) och, när de pågick samtidigt, vilket år
// eller spann de har gemensamt och vilken världsdel (#5678, docs/beslut/2027-01-01-samtidighetsetikett-5678.md).
// Allt räknas fram ur händelsernas start, slut, edtf och läge (data/events.json); inga årtal eller platser skrivs för hand.
// Ren funktion utan DOM, så att tests/ff-tidsrad.test.mjs kan räkna fram raden för alla fun facts på alla språk.
import { ui, pluralUi, region, formatEventTime } from './model.js';
import { funfactTiming, commonTime } from './samtidighet.js';

/**
 * Relationen i tid för en fun fact, enligt definitionen av "samtidigt" (#1311): "Samtidigt", "Händer nära i tid",
 * "Nära i tid: 33 år isär" (med "cirka" när ett årtal är ungefärligt) eller "Jämför avstånd i tid". Tom utan relation.
 */
export function relationLabel(f, byId) {
  const { relation, years, approx } = funfactTiming(f, byId);
  if (relation === 'together') return ui(approx ? 'ff.relation.togetherApprox' : 'ff.relation.together');
  if (relation === 'near') return pluralUi(approx ? 'ff.relation.nearApprox' : 'ff.relation.near', years);
  if (relation === 'apart') return ui('ff.relation.apart');
  return '';
}

/**
 * Världsdelen som alla händelserna ligger i (samma indelning som listan Samtidigt, region() i js/model.js), eller null: olika
 * världsdelar, ingen punkt, ett krig eller en händelse vars punkt bara visar var ett större område finns (scope wide och global).
 */
export function commonRegion(events) {
  const regions = events.map(e => {
    const [lon, lat] = e.location?.coordinates ?? [];
    const point = e.location?.type === 'Point' && Number.isFinite(lon) && Number.isFinite(lat);
    return point && e.kind !== 'war' && e.scope !== 'wide' && e.scope !== 'global' ? region(lat, lon) : null;
  });
  return regions[0] && regions.every(r => r === regions[0]) ? regions[0] : null;
}

/** Hela raden: "Samtidigt: 1889", "Samtidigt: 1886, Amerika", "Händer nära i tid: cirka 1450", annars bara relationen. */
export function relationLine(f, byId) {
  const relation = relationLabel(f, byId);
  const common = commonTime(f, byId);
  if (!relation || !common) return relation;
  // Samma årsformat som händelserna har i resten av gränssnittet; året och "cirka" hålls ihop på en rad
  const time = formatEventTime({ start: common.start, end: common.end, edtf: common.approx ? '~' : '' }).replace(/ /g, '\u00a0');
  const place = commonRegion(f.events.map(id => byId[id]));
  return place
    ? ui('ff.relation.whenWhere', { relation, time, place: ui(`region.${place}`) })
    : ui('ff.relation.when', { relation, time });
}
