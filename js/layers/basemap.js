// Den växlande grundkartan som en post i lagerregistret (#1420, del av #397). Posten har ingen rad i Lager och ritar inget på
// lagerbilden: den väljer skivan som gäller året (baseSliceAt, js/base-map.js), hämtar vektorfilen och byter globens land
// (Globe.setBase) när den är laddad, och ger märkningen till teckenförklaringen (legend → baseNote).
//
// - Den gamla grundkartan står kvar tills den nya är laddad, så att kartan aldrig blinkar eller blir tom (arkitektens tillägg
//   2026-11-14). Misslyckas hämtningen står den kvar och märkningen visas inte, eftersom den ska beskriva det som ritas.
// - Skivans egen fil används överallt, också i det skarpa utsnittet och i Platt vy: ingen finare fil finns (Globe.baseLand).
// - Bara en grundkarta hålls i minnet. När året lämnar skivans period byter globen tillbaka till dagens karta och släpper filen.
// - Tills `domain` skrivs i tillståndet (#1516) är domänen alltid människans historia, och en grundkartarad måste lista domänen
//   i domains (base-map.js). Ingen rad i data/bildlager.json gör det i dag, så posten är tom och ändrar inget för besökaren.
import { baseRows, baseSliceAt, baseNote } from '../base-map.js';
import { loadSources, sourcesReady } from '../model.js';

/** Läser en vektorskiva (samma filform som data/land.json). Kastar om filen saknas eller inte har banan. */
async function fetchLand(file) {
  const res = await fetch(file);
  if (!res.ok) throw new Error(`${res.status}`);
  const land = await res.json();
  if (typeof land?.path !== 'string' || !(land.width > 0) || !(land.height > 0)) throw new Error('inte en karta (width, height och path saknas)');
  return land;
}

/** fetchLand byts ut i testerna. */
export function entry({ globe, data, refreshSoon }, load = fetchLand) {
  const rows = baseRows(data.imageLayers);
  if (!rows.length) return [];
  let shown = null;   // { row, slice } som ritas på globen just nu; null = dagens karta
  let wanted = null;  // { row, slice } som året ber om (kan vara på väg)
  let failed = null;  // skivan vars hämtning misslyckades, så att den inte hämtas om vid varje omritning
  let pending = null; // skivan som hämtas just nu, så att den inte hämtas igen vid varje omritning medan den laddas
  const request = want => {
    pending = want.slice.id;
    load(want.slice.file).then(land => {
      if (pending === want.slice.id) pending = null;
      if (wanted?.slice.id !== want.slice.id) return; // året har gått vidare under tiden
      shown = want;
      globe.setBase(land, false);
      refreshSoon();
    }).catch(err => {
      if (pending === want.slice.id) pending = null;
      failed = want.slice.id;
      console.warn(`Grundkartan ${want.slice.id} kunde inte läsas, den gamla kartan står kvar`, err);
    });
  };
  return {
    id: 'grundkarta', noCompare: true, // grundkartan är delad och byts globalt (#3484)
    update(s) {
      wanted = baseSliceAt(rows, s.areaYear ?? s.year, s.domain);
      if (!wanted) {
        failed = null;
        if (shown) { shown = null; globe.setBase(data.land, true); } // tillbaka till dagens karta; filen släpps
      } else if (shown?.slice.id !== wanted.slice.id && failed !== wanted.slice.id && pending !== wanted.slice.id) {
        request(wanted);
      }
      if (shown && !sourcesReady()) loadSources().then(refreshSoon).catch(err => console.error(err)); // källornas namn i märkningen
      return shown;
    },
    legend: () => (shown ? { baseNote: baseNote(shown, data.srcById) } : {}),
  };
}
