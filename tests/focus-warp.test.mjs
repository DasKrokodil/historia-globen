// Täthetsvägd skala i Fokus på en plats (#3024)
import test from 'node:test';
import assert from 'node:assert/strict';
import { buildWarp, warpPos, warpYear } from '../js/focus-warp.js';

// Belgien-liknande: några förhistoriska händelser, nästan alla de sista två tusen åren
const years = [-33999, -28000, -9000, -2000, -50, 100, 500, 800, 900, 1000, 1100, 1200, 1300, 1400, 1500, 1550, 1600, 1650, 1700, 1750, 1800, 1850, 1900, 1914, 1940, 1945, 1990];
const w = buildWarp(years, -33999, 1993);

test('en glesbelagd tid i början tar inte nästan hela reglaget', () => {
  // Linjärt skulle åren 1000–1993 få 2,8 % av reglaget; täthetsvägt får de betydligt mer
  const linear = (1993 - 1000) / (1993 + 33999);
  const warped = 1 - warpPos(w, 1000);
  assert.ok(warped > linear * 5, `${warped} borde vara mycket större än ${linear}`);
  assert.ok(warped > 0.3);
});

test('kurvan är strikt växande och går från 0 till 1', () => {
  assert.equal(warpPos(w, -33999), 0);
  assert.equal(warpPos(w, 1993), 1);
  for (let i = 1; i < w.ps.length; i++) assert.ok(w.ps[i] > w.ps[i - 1] && w.xs[i] > w.xs[i - 1]);
});

test('år och läge är varandras inverser', () => {
  for (const y of [-30000, -9000, 0, 1066, 1500, 1914, 1990]) assert.ok(Math.abs(warpYear(w, warpPos(w, y)) - y) < 1e-6);
});

test('ett kort spann eller få händelser behåller den linjära skalan', () => {
  assert.equal(buildWarp(years, 1500, 1900), null);
  assert.equal(buildWarp([1, 2, 3], -30000, 2000), null);
});

test('händelser på samma år ger inga hål i kurvan', () => {
  const x = buildWarp([-5000, 1900, 1900, 1900, 1900, 1900, 1990], -5000, 1990);
  for (let i = 1; i < x.ps.length; i++) assert.ok(x.ps[i] > x.ps[i - 1]);
});
