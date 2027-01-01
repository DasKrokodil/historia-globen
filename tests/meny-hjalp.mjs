// Hjälp för webbläsarproven (#4261): knapparna som förut låg i toppraden och i Mer ligger nu i Meny, i fem grupper. I smal skärm är grupperna hopfällda
// och fälls ut med en rubrikknapp. Hjälpen gör som en besökare: den öppnar Meny med ett riktigt tryck och fäller ut gruppen som har knappen. Den gör ingenting
// när knappen redan syns (Samtidigt, Turer och språk står alltid i toppraden), så anrop som förut var villkorliga fungerar som förut.
/** Nya sidans hopslagna Meny (#5664, js/ui/meny-samman.js): de gamla knapparna ligger i ett kort, bakom en rad i Meny. */
const I_KORT = { '#btn-intro': '#btn-help', '#menu-lang': '#btn-settings', '#btn-sources': '#btn-about', '#btn-privacy': '#btn-about', '#btn-share': '#btn-dela', '#btn-feedback': '#btn-dela' };
export async function oppnaMenyval(page, sel) {
  if (await page.isVisible(sel)) return;
  const rad = I_KORT[sel];
  if (rad && await page.locator('#btn-dela').count()) {
    await oppnaMenyval(page, rad);
    await page.click(rad);
    await page.waitForSelector(sel, { state: 'visible', timeout: 1500 }).catch(() => {});
    return;
  }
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

/** Nya sidan har språket som en rad i Meny (#5089, #menu-lang) och döljer toppknappen #btn-lang. Ger raden att trycka på, eller null när knappen syns eller raden saknas. */
async function sprakRad(page) {
  if (await page.isVisible('#btn-lang') || !await page.locator('#menu-lang').count()) return null;
  await oppnaMenyval(page, '#menu-lang');
  return '#menu-lang';
}

const FLYTTADE = /^#(menu-lang|btn-(layers|themes|focus|flat|globe|discovery|compare|help|intro|teacher|about|sources|settings|quote|share|feedback|restart|privacy))$/;

/**
 * Följ-fältet på smal skärm (#5280 c, #5327): bara Spela och Mer syns, resten (lämna, fakta, stegen m.fl.) ligger under Mer. Öppnar Mer som en
 * besökare gör när knappen finns men är dold bakom den; annars görs ingenting. Att Mer visar rätt knappar provas av kontrollen för Följ-fältet (#5327).
 */
export async function oppnaMer(page, sel) {
  if (!sel || await page.locator(sel).first().isVisible().catch(() => false)) return;
  if ((page.viewportSize()?.width ?? 9999) > 1100) return;
  const mer = page.locator('#focus-more');
  if (await mer.isVisible().catch(() => false) && await mer.getAttribute('aria-expanded') !== 'true') await mer.click();
}
const I_FOLJFALTET = /^#(focus-(exit|facts|region|origin|prev-event|next-event|scrub)|pause-next-stop|pause-prev-stop)$/;

/**
 * Knapparna som låg i toppraden och i Mer ligger nu i Meny (#4261). Ett tryck på en av dem via page.click eller locator.click öppnar först menyn och fäller ut
 * gruppen, som en besökare gör, om knappen inte redan syns. Det håller proven om vad knapparna gör oförändrade; vägen dit prövas av kontrollen för menyn.
 */
export async function installeraMenyklick(browser) {
  const ctx = await browser.newContext({ locale: 'sv-SE' });
  const page = await ctx.newPage();
  const P = Object.getPrototypeOf(page), Lc = Object.getPrototypeOf(page.locator('body'));
  // Laddar-rutan göms före det sista i starten (ämnesarket, platsrutan): startskalet (klassen nya-skal) släpper först därefter (js/main.js). Ett prov som
  // väntar på att rutan försvinner väntar därför också in det, annars läses knappar som ännu är dolda eller en sida utan ämnesarket. Tar det längre tid
  // (en fil som provet håller tillbaka) går provet vidare som förut.
  const pageWait = P.waitForSelector;
  P.waitForSelector = async function (sel, opts, ...rest) {
    const res = await pageWait.call(this, sel, opts, ...rest);
    if (sel === '#loading' && opts?.state === 'hidden') await this.waitForFunction(() => !document.documentElement.classList.contains('nya-skal'), null, { timeout: 15000 }).catch(() => {});
    return res;
  };
  const pageClick = P.click, locClick = Lc.click, pageTap = P.tap, locTap = Lc.tap;
  const iLocator = l => /^locator\('(#[a-z-]+)'\)$/.exec(String(l))?.[1];
  P.tap = async function (sel, ...rest) {
    if (typeof sel === 'string' && I_FOLJFALTET.test(sel)) await oppnaMer(this, sel).catch(() => {});
    return pageTap.call(this, sel, ...rest);
  };
  Lc.tap = async function (...rest) {
    const s = iLocator(this);
    if (s && I_FOLJFALTET.test(s)) await oppnaMer(this.page(), s).catch(() => {});
    return locTap.apply(this, rest);
  };
  P.click = async function (sel, ...rest) {
    if (typeof sel === 'string' && I_FOLJFALTET.test(sel)) await oppnaMer(this, sel).catch(() => {});
    if (sel === '#btn-focus') sel = await sokKnapp(this).catch(() => sel); // Sök i båda vyerna (#5127)
    if (sel === '#btn-lang') sel = await sprakRad(this).catch(() => null) ?? sel;
    if (typeof sel === 'string' && FLYTTADE.test(sel)) await oppnaMenyval(this, sel).catch(() => {});
    return pageClick.call(this, sel, ...rest);
  };
  Lc.click = async function (...rest) {
    const f = iLocator(this);
    if (f && I_FOLJFALTET.test(f)) await oppnaMer(this.page(), f).catch(() => {});
    const m = /^locator\('(#(?:btn|menu)-[a-z]+)'\)$/.exec(String(this));
    if (m && m[1] === '#btn-focus') {
      const sok = await sokKnapp(this.page()).catch(() => m[1]);
      if (sok !== m[1]) return this.page().click(sok, ...rest);
    }
    if (m && FLYTTADE.test(m[1])) await oppnaMenyval(this.page(), m[1]).catch(() => {});
    if (m && m[1] === '#btn-lang') {
      const rad = await sprakRad(this.page()).catch(() => null);
      if (rad) return this.page().click(rad, ...rest);
    }
    return locClick.apply(this, rest);
  };
  await ctx.close();
}
