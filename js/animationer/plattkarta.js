// Hjälp för animationernas slutbild i Platt karta (#4951, #4816): namn vid platserna, och den ruta på kartan som ska synas.

/** Ritar namn bredvid ringarna: parchment med mörk kant, en skylt flyttas under eller över pricken om den skulle ligga på en annan. */
export function plattNamn(ctx, W, H, u, lista) {
  const tagna = [];
  ctx.save();
  ctx.font = `600 ${13 * u}px "Instrument Sans", system-ui, sans-serif`; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  for (const { lon, lat, namn } of lista) {
    if (!namn) continue;
    const px = (lon + 180) / 360 * W, py = (90 - lat) / 180 * H, b = ctx.measureText(namn).width, h = 16 * u;
    for (const [dx, dy] of [[12 * u, 0], [-12 * u - b, 0], [-b / 2, -18 * u], [-b / 2, 18 * u], [12 * u, -16 * u], [12 * u, 16 * u]]) {
      const x = px + dx, y = py + dy - h / 2;
      if (x < 4 * u || x + b > W - 4 * u || tagna.some(r => x < r.x + r.b + 4 * u && r.x < x + b + 4 * u && y < r.y + r.h + 2 * u && r.y < y + h + 2 * u)) continue;
      tagna.push({ x, y, b, h });
      ctx.strokeStyle = 'rgba(12,24,44,0.9)'; ctx.lineWidth = 4 * u; ctx.strokeText(namn, x, y + h / 2);
      ctx.fillStyle = '#f1e6c8'; ctx.fillText(namn, x, y + h / 2);
      break;
    }
  }
  ctx.restore();
}

/** Ramen { west, east, south, north } runt några punkter [lon, lat], med ett minsta mått så att en ensam plats visas med sin omgivning. */
export function ramRunt(punkter, { minLon = 14, minLat = 8 } = {}) {
  const lo = punkter.map(p => p[0]), la = punkter.map(p => p[1]);
  let west = Math.min(...lo), east = Math.max(...lo), south = Math.min(...la), north = Math.max(...la);
  if (east - west > 180) { // över datumgränsen: lägg de västliga punkterna åt öster
    const v = lo.map(x => (x < 0 ? x + 360 : x)); west = Math.min(...v); east = Math.max(...v);
  }
  const mLon = (west + east) / 2, mLat = (south + north) / 2;
  if (east - west < minLon) { west = mLon - minLon / 2; east = mLon + minLon / 2; }
  if (north - south < minLat) { south = mLat - minLat / 2; north = mLat + minLat / 2; }
  return { west, east, south: Math.max(-85, south), north: Math.min(85, north) };
}
