// Flödet "följ en plats och spela" (#3577) för mätskripten: följ platsen i Sök och följ, tryck Spela, vänta på pausen, håll kvar, öppna Meny.
// Allt går med sidans egna knappar (riktiga tryck med Playwright), så att det som mäts är det en besökare möter. Används av kollisionskarta.mjs
// och stangmatning.mjs. Funktionerna tar en Playwright-sida och `pek` (true = pekskärm: tap i stället för klick).

export const PLATSER = {
  smaland: { namn: 'Småland', sokord: 'Småland', beskrivning: 'landskap, öppnar platsens karta själv, sex händelser (en gles plats)' },
  kazakstan: { namn: 'Kazakstan', sokord: 'Kazakstan', beskrivning: 'land, visas på globen med platskortet, sju händelser' },
};

const tryck = async (page, loc, pek) => { if (pek) await loc.tap({ timeout: 8000 }); else await loc.click({ timeout: 8000 }); };
const syns = (page, sel) => page.locator(sel).first().isVisible().catch(() => false);

/** Följer platsen `id` (smaland, kazakstan) som en besökare: Meny (på mobil), Sök och följ, sök, tryck på träffen. Ger true när följläget syns. */
export async function foljPlats(page, id, pek) {
  const p = PLATSER[id];
  if (!p) throw new Error(`okänd plats ${id}`);
  if (!(await syns(page, '#btn-focus'))) for (const via of ['#more-toggle', '#btn-more']) {
    if (await syns(page, via)) { await tryck(page, page.locator(via).first(), pek); await page.waitForTimeout(500); }
    if (await syns(page, '#btn-focus')) break;
  }
  if (!(await syns(page, '#btn-focus'))) return false;
  await tryck(page, page.locator('#btn-focus').first(), pek);
  await page.waitForSelector('.focus-search', { state: 'visible', timeout: 4000 });
  await page.locator('.focus-search').fill(p.sokord);
  await page.waitForTimeout(800);
  const traff = page.locator('#focus-menu .focus-item').filter({ hasText: new RegExp(`^\\s*${p.namn}\\s`) }).first();
  if (!(await traff.isVisible().catch(() => false))) return false;
  await tryck(page, traff, pek);
  await page.waitForSelector('#focus-bar:not([hidden])', { timeout: 6000 }).catch(() => {});
  await page.waitForTimeout(2200); // kameran flyger in och platsens karta ritas
  return page.evaluate(() => document.getElementById('app').classList.contains('folj-plats'));
}

/** Trycker Spela i följarket. */
export async function tryckSpela(page, pek) { await tryck(page, page.locator('#focus-action').first(), pek); }

/** Väntar tills pausrutan syns (i högst `ms`). Ger hur många millisekunder det tog, eller null. */
export async function vantaPaus(page, ms = 30000) {
  const t0 = Date.now();
  try { await page.waitForFunction(() => { const n = document.getElementById('pause-note'); return !!n && !n.hidden && n.getClientRects().length > 0; }, null, { timeout: ms, polling: 100 }); }
  catch { return null; }
  return Date.now() - t0;
}

/** Trycker Fortsätt (följarkets knapp, eller pausrutans på dator). */
export async function tryckFortsatt(page, pek) {
  for (const sel of ['#focus-action', '#pause-go']) {
    const l = page.locator(sel).first();
    if (await l.isVisible().catch(() => false)) { await tryck(page, l, pek); return true; }
  }
  return false;
}

const arNu = (page) => page.evaluate(() => (document.getElementById('year-big')?.textContent || '').replace(/\s+/g, ' ').trim());
const pausNu = (page) => page.evaluate(() => { const n = document.getElementById('pause-note'); return !!n && !n.hidden && n.getClientRects().length > 0; });

/**
 * Håll-kvar-provet: rör ingenting medan pausen står i `sek` sekunder. Står pausen kvar och året är detsamma? Gick den vidare av sig själv
 * står tiden den var synlig i `langdS`. (Sedan #3563 väntar platsens pauser på Fortsätt; före det var de 2 sekunder.)
 */
export async function holdTest(page, sek) {
  const ar = await arNu(page);
  const t0 = Date.now();
  let langdS = null;
  while (Date.now() - t0 < sek * 1000) {
    if (!(await pausNu(page))) { langdS = Math.round((Date.now() - t0) / 100) / 10; break; }
    await page.waitForTimeout(100);
  }
  const efter = await arNu(page);
  return { sek, kvar: langdS == null, arFore: ar, arEfter: efter, gickVidareEfterS: langdS };
}

/**
 * Meny medan det spelas (#3564 punkt 5): Fortsätt och Meny trycks i samma ögonblick, sedan väntar provet `sek` sekunder. Står året
 * kvar har menyn pausat spelningen; har det flyttats har spelningen gått vidare bakom menyn. Menyn stängs med Escape efteråt.
 * Provet kräver en synlig Meny-knapp (#more-toggle på mobil, #btn-more på dator och surfplatta); annars null.
 */
export async function menyTest(page, sek = 3.5) {
  const meny = (await syns(page, '#more-toggle')) ? '#more-toggle' : (await syns(page, '#btn-more')) ? '#btn-more' : null;
  if (!meny) return null;
  const ar = await arNu(page);
  await page.evaluate((m) => { const f = [...document.querySelectorAll('#focus-action, #pause-go')].find((e) => e.getClientRects().length > 0); f?.click(); document.querySelector(m)?.click(); }, meny);
  await page.waitForTimeout(sek * 1000);
  const efter = await arNu(page);
  const menyOppen = (await page.locator(meny).first().getAttribute('aria-expanded').catch(() => null)) === 'true';
  await page.keyboard.press('Escape'); await page.waitForTimeout(400);
  return { sek, arFore: ar, arEfter: efter, spelarVidare: efter !== ar, menyOppen };
}

/**
 * Trycker Fortsätt och väntar in nästa paus (ett annat stopp än det som stod): ger { gickVidare, arFore, arEfter, ms }. Behövs som kontroll för Meny-provet
 * och för att spela vidare. Nästa paus räknas när pausrutan syns med en annan rubrik eller ett annat år än före trycket.
 */
export async function fortsattTillNasta(page, pek, ms = 15000) {
  const nyckel = () => page.evaluate(() => { const n = document.getElementById('pause-note'); const syns = !!n && !n.hidden && n.getClientRects().length > 0; return `${(document.getElementById('year-big')?.textContent || '').replace(/\s+/g, ' ').trim()}|${syns ? (document.getElementById('pause-text')?.textContent || '').trim() : ''}`; });
  const fore = await nyckel();
  const t0 = Date.now();
  if (!(await tryckFortsatt(page, pek))) return { gickVidare: false, arFore: fore.split('|')[0], arEfter: fore.split('|')[0], ms: 0, tryckte: false };
  let gick = true;
  try {
    await page.waitForFunction((f) => { const n = document.getElementById('pause-note'); const syns = !!n && !n.hidden && n.getClientRects().length > 0; if (!syns) return false; const k = `${(document.getElementById('year-big')?.textContent || '').replace(/\s+/g, ' ').trim()}|${(document.getElementById('pause-text')?.textContent || '').trim()}`; return k !== f; }, fore, { timeout: ms, polling: 100 });
  } catch { gick = false; }
  const efter = await nyckel();
  return { gickVidare: gick, arFore: fore.split('|')[0], arEfter: efter.split('|')[0], ms: Date.now() - t0, tryckte: true };
}

/** Pausloggen från sidan (se installeraPauslogg i foljmatt.mjs). */
export const pauslogg = (page) => page.evaluate(() => window.__pauser || []);
