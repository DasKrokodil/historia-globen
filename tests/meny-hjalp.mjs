// Hjälp för webbläsarproven (#4261): knapparna som förut låg i toppraden och i Mer ligger nu i Meny, i fem grupper. I smal skärm är grupperna hopfällda
// och fälls ut med en rubrikknapp. Hjälpen gör som en besökare: den öppnar Meny med ett riktigt tryck och fäller ut gruppen som har knappen. Den gör ingenting
// när knappen redan syns (Samtidigt, Turer och språk står alltid i toppraden), så anrop som förut var villkorliga fungerar som förut.
export async function oppnaMenyval(page, sel) {
  if (await page.isVisible(sel)) return;
  if (sel === '#btn-focus' && await sokKnapp(page).catch(() => sel) !== sel) return; // nya sidan: Sök är toppknappen, Meny behöver inte öppnas (#5127)
  if (!await page.isVisible('#more-toggle')) return;
  if (await page.getAttribute('#more-toggle', 'aria-expanded') !== 'true') await page.click('#more-toggle');
  // Menyn öppnas med en övergång: i nya sidans platta Meny (#5089) finns ingen grupprubrik att fälla ut, och knappen syns när övergången är klar. Vänta in den
  // i stället för att läsa läget direkt efter trycket (annars försöker hjälpen fälla ut en grupp som bara syns ett ögonblick, och trycket får timeout).
  await page.waitForSelector(sel, { state: 'visible', timeout: 1500 }).catch(() => {});
  if (await page.isVisible(sel)) return;
  const head = page.locator(`.menu-group:has(${sel}) .menu-group-btn`);
  if (await head.isVisible()) await head.click();
}

/**
 * Sök (#5049, #5080): i gamla läget heter knappen #btn-focus (Meny, Sök och följ); i nya sidan (ämnesvyn) är den dold och Sök är toppknappen #btn-search.
 * Båda öppnar samma ruta (#focus-menu). Ger den av de två som syns på sidan, i första hand #btn-focus (som förut).
 */
export async function sokKnapp(page) {
  if (await page.isVisible('#btn-focus')) return '#btn-focus';
  if (await page.isVisible('#btn-search')) return '#btn-search';
  // Gamla läget med Sök bakom Meny: oppnaMenyval fäller ut gruppen
  if (await page.locator('#btn-focus').count() && !await page.evaluate(() => document.body.classList.contains('prova-amnen'))) return '#btn-focus';
  return '#btn-search';
}
/** Öppnar Sök på den yta som syns i båda vyerna. */
export async function oppnaSok(page) {
  const sel = await sokKnapp(page);
  await oppnaMenyval(page, sel);
  await page.click(sel);
}

/** Samma för det som redan är öppet eller ska stängas: ger true om Meny är öppen. */
export async function menyOppen(page) {
  return page.evaluate(() => document.querySelector('.top-actions')?.classList.contains('more-open') ?? false);
}

const FLYTTADE = /^#btn-(layers|themes|focus|flat|globe|discovery|compare|help|intro|teacher|about|sources|settings|quote|share|feedback|restart|privacy)$/;

/**
 * Knapparna som låg i toppraden och i Mer ligger nu i Meny (#4261). Ett tryck på en av dem via page.click eller locator.click öppnar först menyn och fäller ut
 * gruppen, som en besökare gör, om knappen inte redan syns. Det håller proven om vad knapparna gör oförändrade; vägen dit prövas av kontrollen för menyn.
 */
export async function installeraMenyklick(browser) {
  const ctx = await browser.newContext({ locale: 'sv-SE' });
  const page = await ctx.newPage();
  const P = Object.getPrototypeOf(page), Lc = Object.getPrototypeOf(page.locator('body'));
  const pageClick = P.click, locClick = Lc.click;
  P.click = async function (sel, ...rest) {
    if (sel === '#btn-focus') sel = await sokKnapp(this).catch(() => sel); // Sök i båda vyerna (#5127)
    if (typeof sel === 'string' && FLYTTADE.test(sel)) await oppnaMenyval(this, sel).catch(() => {});
    return pageClick.call(this, sel, ...rest);
  };
  Lc.click = async function (...rest) {
    const m = /^locator\('(#btn-[a-z]+)'\)$/.exec(String(this));
    if (m && m[1] === '#btn-focus') {
      const sok = await sokKnapp(this.page()).catch(() => m[1]);
      if (sok !== m[1]) return this.page().click(sok, ...rest);
    }
    if (m && FLYTTADE.test(m[1])) await oppnaMenyval(this.page(), m[1]).catch(() => {});
    return locClick.apply(this, rest);
  };
  await ctx.close();
}
