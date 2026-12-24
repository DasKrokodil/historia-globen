// Schematiska banor runt jorden (#60, #3742): ren logik utan webbläsare, delas med testerna.
//
// Bandatan (data/rymd-banor.json, schemas/rymd-banor.schema.json) har en källa per värde. Här räknas bara fram vad som ritas:
// vilka objekt som syns ett visst år och ett markspår för ett varv. Markspåret är en schematisk kurva (ett varv utan jordens
// rotation, ingen verklig position och ingen levande bandata): lutningen avgör hur högt kurvan går, ingenting annat.
// Höjden syns inte i en ekvirektangulär bild, och bildtexten (caption i datafilen) säger det.

/** Året i en EDTF-sträng som börjar med ett fyrsiffrigt år ("1957-10-04" → 1957), annars null. */
export function yearOf(edtf) {
  const m = /^(\d{4})(?:-|$)/.exec(String(edtf ?? ''));
  return m ? Number(m[1]) : null;
}

/** Uppsändningsåret och slutåret (null = pågår, eller slutet är okänt) för ett objekt. */
export function span(obj) {
  return { from: yearOf(obj?.launch?.edtf), to: obj?.end ? yearOf(obj.end.edtf) : null };
}

/** Syns objektet ett visst helt år? Från uppsändningsåret till slutåret; utan slutdatum står det kvar tills vidare. */
export function activeAt(obj, year) {
  const { from, to } = span(obj);
  if (from == null || !Number.isFinite(year)) return false;
  return year >= from && (to == null || year <= to);
}

/** Ritas objektet som en kurva? Bara en jordbana med lutning och omloppstid; ett "card-only"-objekt ritas aldrig. */
export function isDrawable(obj) {
  const o = obj?.orbit;
  return obj?.kind === 'earth-orbit' && Number.isFinite(o?.inclinationDeg?.value) && Number.isFinite(o?.periodMin?.value);
}

/** Täckningen i tiden för lagret (spanOf i layer-coverage.js): [{ from, to }] för alla objekt, `to` utan värde = pågår. */
export function coverageItems(objects = []) {
  return objects.map(o => { const { from, to } = span(o); return { from, to: to ?? undefined }; }).filter(x => x.from != null);
}

/** Punkten i varvet u (radianer, 0 = ekvatorn på väg norrut) på samma schematiska kurva som groundTrack: { lon, lat } i grader. */
export function orbitPoint(inclinationDeg, shiftDeg = 0, u = 0) {
  const inc = Math.max(0, Math.min(180, inclinationDeg)) * Math.PI / 180;
  return {
    lat: Math.asin(Math.sin(inc) * Math.sin(u)) * 180 / Math.PI,
    lon: wrap(Math.atan2(Math.cos(inc) * Math.sin(u), Math.cos(u)) * 180 / Math.PI + shiftDeg), // hoppar vid u = π
  };
}

/**
 * Ett markspår för ett varv: lista med delar [{ lon, lat }, …] (längd −180 till 180, bredd i grader), delad där kurvan går över
 * datumgränsen så att den kan ritas som linjer utan en sträcka tvärs över kartan. inclinationDeg 0 till 180; shiftDeg flyttar
 * kurvan i längd, så att flera banor inte läggs ovanpå varandra (en schematisk förskjutning, inte en verklig position).
 */
export function groundTrack(inclinationDeg, shiftDeg = 0, steps = 240) {
  const parts = [[]];
  let prev = null;
  for (let i = 0; i <= steps; i++) {
    const { lat, lon } = orbitPoint(inclinationDeg, shiftDeg, (i / steps) * 2 * Math.PI);
    if (prev && Math.abs(lon - prev.lon) > 180) {
      // Över datumgränsen: kurvan slutar vid kanten och börjar om på andra sidan, på samma bredd
      const east = prev.lon > 0, edge = east ? 180 : -180;
      const dLon = east ? lon + 360 - prev.lon : lon - 360 - prev.lon;
      const at = prev.lat + ((edge - prev.lon) / dLon) * (lat - prev.lat);
      parts[parts.length - 1].push({ lon: edge, lat: at });
      parts.push([{ lon: -edge, lat: at }]);
    }
    parts[parts.length - 1].push({ lon, lat });
    prev = { lon, lat };
  }
  return parts.filter(p => p.length > 1);
}

/** Längd i −180…180. */
export function wrap(lon) {
  return ((((lon + 180) % 360) + 360) % 360) - 180;
}

/** Den högsta breddgraden spåret når, i grader (lika med lutningen, eller 180 minus den för en bana över polerna). */
export function maxLatitude(inclinationDeg) {
  return inclinationDeg <= 90 ? inclinationDeg : 180 - inclinationDeg;
}

/** Förskjutningen i längd för objekt nummer index av count, jämnt fördelad så att banorna inte ligger ovanpå varandra. */
export function shiftFor(index, count) {
  return count > 0 ? -180 + (360 * (index + 0.5)) / count : 0;
}

/** Var kurvan når sitt nordligaste läge: [lon, lat] för etiketten, med samma förskjutning som groundTrack. */
export function labelPoint(inclinationDeg, shiftDeg = 0) {
  const inc = Math.max(0, Math.min(180, inclinationDeg)) * Math.PI / 180;
  // u = π/2: längden är atan2(cos i, 0) = ±90°
  return [wrap(90 * (Math.cos(inc) >= 0 ? 1 : -1) + shiftDeg), maxLatitude(inclinationDeg)];
}
