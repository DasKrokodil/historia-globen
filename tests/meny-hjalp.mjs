// Hjälp för webbläsarproven (#4261): knapparna som förut låg i toppraden och i Mer ligger nu i Meny, i fem grupper. I smal skärm är grupperna hopfällda
// och fälls ut med en rubrikknapp. Hjälpen gör som en besökare: den öppnar Meny med ett riktigt tryck och fäller ut gruppen som har knappen. Den gör ingenting
// när knappen redan syns (Samtidigt, Turer och språk står alltid i toppraden), så anrop som förut var villkorliga fungerar som förut.
export async function oppnaMenyval(page, sel) {
  if (await page.isVisible(sel)) return;
  if (!await page.isVisible('#more-toggle')) return;
  if (await page.getAttribute('#more-toggle', 'aria-expanded') !== 'true') await page.click('#more-toggle');
  if (await page.isVisible(sel)) return;
  const head = page.locator(`.menu-group:has(${sel}) .menu-group-btn`);
  if (await head.isVisible()) await head.click();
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
    if (typeof sel === 'string' && FLYTTADE.test(sel)) await oppnaMenyval(this, sel).catch(() => {});
    return pageClick.call(this, sel, ...rest);
  };
  Lc.click = async function (...rest) {
    const m = /^locator\('(#btn-[a-z]+)'\)$/.exec(String(this));
    if (m && FLYTTADE.test(m[1])) await oppnaMenyval(this.page(), m[1]).catch(() => {});
    return locClick.apply(this, rest);
  };
  await ctx.close();
}
