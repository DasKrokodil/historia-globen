// Den växlande grundkartan som en post i lagerregistret (#1420, del av #397). Posten har ingen rad i Lager och ritar inget på
// lagerbilden: den väljer skivan som gäller året (baseSliceAt, js/base-map.js), hämtar vektorfilen och byter globens land
// (Globe.setBase) när den är laddad, och ger märkningen till teckenförklaringen (legend → baseNote).
//
// - Den gamla grundkartan står kvar tills den nya är laddad, så att kartan aldrig blinkar eller blir tom (arkitektens tillägg
//   2026-11-14). Misslyckas hämtningen står den kvar och märkningen visas inte, eftersom den ska beskriva det som ritas.
// - Skivans egen fil används överallt, också i det skarpa utsnittet och i Platt vy: ingen finare fil finns (Globe.baseLand).
// - I människans läge hålls bara en grundkarta i minnet. När året lämnar skivans period byter globen tillbaka till dagens karta.
// - I jordens läge (#51, bakom ?prova=jorden) är tiden `ma`, och skivan närmast i källans steg gäller. Där hålls den aktuella skivan och
//   dess grannar, och den yngre grannen hämtas i förväg, så att uppspelningen från Pangea mot i dag inte väntar vid varje steg. En skiva
//   som kommer fram sent ritas om den ligger närmare tiden än den som visas. Märkningen följer alltid det som ritas, inte det som begärts.
// - Raden forntida-kust i data/bildlager.json är den enda grundkartan som byter hela globen. Utan provläget (env.earthMap) tas den bort.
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

/** fetchLand byts ut i testerna. onBase(shown) anropas när kartan som ritas byts: { row, slice } eller null för dagens karta. */
export function entry({ globe, data, refreshSoon, onBase = () => {}, earthMap = true }, load = fetchLand) {
  const rows = baseRows(data.imageLayers).filter(r => earthMap || !r.domains.includes('geologic'));
  if (!rows.length) return [];
  let shown = null;   // { row, slice } som ritas på globen just nu; null = dagens karta
  let wanted = null;  // { row, slice } som året ber om (kan vara på väg)
  let time = null;    // tiden som kartan ska gälla: året, eller ma i jordens läge
  let failed = null;  // skivan vars hämtning misslyckades, så att den inte hämtas om vid varje omritning
  const pending = new Set(); // skivorna som hämtas just nu, så att de inte hämtas igen vid varje omritning medan de laddas
  const kept = new Map();    // jordens läge: hämtade skivor (id → land), den aktuella och grannarna
  const isEarth = x => x.row.domains.includes('geologic');
  const neighbours = ({ row, slice }) => { const i = row.slices.indexOf(slice); return [row.slices[i - 1], row.slices[i + 1]].filter(Boolean); };

  const show = (want, land) => {
    shown = want;
    globe.setBase(land, false);
    onBase(shown);
    refreshSoon();
  };
  /** Ska en skiva som just kommit fram ritas? Den begärda alltid; en annan bara i jordens läge och när den ligger närmare tiden än den som visas. */
  const fits = got => {
    if (!wanted) return false;
    if (wanted.slice.id === got.slice.id) return true;
    if (!isEarth(got) || got.row !== wanted.row || !shown) return false;
    return Math.abs(got.slice.from - time) < Math.abs(shown.slice.from - time);
  };
  const keep = (got, land) => {
    if (!isEarth(got) || !wanted) return;
    kept.set(got.slice.id, land);
    const near = new Set([wanted.slice, ...neighbours(wanted)].map(x => x.id));
    for (const id of kept.keys()) if (!near.has(id)) kept.delete(id);
  };
  const request = (want, ahead = false) => {
    const { id, file } = want.slice;
    if (pending.has(id) || kept.has(id)) return;
    pending.add(id);
    load(file).then(land => {
      pending.delete(id);
      keep(want, land);
      if (shown?.slice.id !== id && fits(want)) { show(want, land); prefetch(); }
    }).catch(err => {
      pending.delete(id);
      if (ahead && wanted?.slice.id !== id) return; // hämtad i förväg: försöks igen när skivan behövs
      failed = id;
      console.warn(`Grundkartan ${id} kunde inte läsas, den gamla kartan står kvar`, err);
    });
  };
  /** Den yngre grannen hämtas i förväg i jordens läge: tiden spelas från gammalt till nytt. */
  const prefetch = () => {
    if (!wanted || !isEarth(wanted)) return;
    const next = wanted.row.slices[wanted.row.slices.indexOf(wanted.slice) - 1];
    if (next && failed !== next.id) request({ row: wanted.row, slice: next }, true);
  };
  return {
    id: 'grundkarta', noCompare: true, // grundkartan är delad och byts globalt (#3484)
    underSolo: true, // den byts efter året också under språkens mörka skikt (#5229)
    update(s) {
      time = s.domain === 'geologic' ? s.ma : s.areaYear ?? s.year;
      wanted = baseSliceAt(rows, time, s.domain);
      if (!wanted) {
        failed = null;
        kept.clear();
        if (shown) { shown = null; globe.setBase(data.land, true); onBase(null); } // tillbaka till dagens karta; filen släpps
      } else if (shown?.slice.id !== wanted.slice.id && failed !== wanted.slice.id) {
        const land = kept.get(wanted.slice.id);
        if (land) { show(wanted, land); keep(wanted, land); prefetch(); } else request(wanted);
      }
      if (shown && !sourcesReady()) loadSources().then(refreshSoon).catch(err => console.error(err)); // källornas namn i märkningen
      return shown;
    },
    legend: () => (shown ? { baseNote: baseNote(shown, data.srcById) } : {}),
  };
}
