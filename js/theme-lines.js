// Temats linjer (#3465, del av #3460): vilka linjer (resor, handelsvägar, kablar, skuggband) som hör till ett tema.
// Ingen datamodelländring och inget fält i data/teman.json: en linje hör till temat när dess `event` (data/routes/) är en av temats
// händelser som visas. Filen har ingen DOM och laddar ingen data, så node-testerna kan läsa den (tests/teman-knapp.test.mjs).
import { isVisibleReview } from './model.js';

/**
 * Id:n för de linjer som hör till urvalet: synliga linjer (granskningsstatus) vars `event` finns bland händelsernas id.
 * routes är listan ur loadRoutes(), eventIds en Set med temats händelser som visas.
 */
export function themeRouteIds(routes, eventIds) {
  const ids = new Set();
  for (const route of routes ?? []) if (route?.event && eventIds.has(route.event) && isVisibleReview(route.review)) ids.add(route.id);
  return ids;
}
