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
