// Separat verktygsprov, kör mot repots rot: node tests/kartovergang-webblasare.mjs <port>.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdir } from 'node:fs/promises';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const browser = await chromium.launch({ headless: true, args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
const screenshots = process.env.SKARMBILDER || '/tmp/kartovergang-3817';
await mkdir(screenshots, { recursive: true });
try {
  for (const width of [1280, 400]) {
    const context = await browser.newContext({ locale: 'sv-SE', viewport: { width, height: 800 }, reducedMotion: 'no-preference' });
    const page = await context.newPage(), errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
    await page.goto(`http://localhost:${process.argv[2] || 8162}/tools/prototyper/kartovergang/?lang=sv`);
    await page.waitForFunction(() => !document.getElementById('flat').disabled);
    const settled = surface => page.waitForFunction(surface => {
      const stage = document.getElementById('stage');
      return stage.dataset.surface === surface && stage.getAttribute('aria-busy') === 'false';
    }, surface);
    await page.screenshot({ path: `${screenshots}/${width}-glob.png` });
    await page.locator('#flat').focus();
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => document.getElementById('stage').getAttribute('aria-busy') === 'true');
    await page.screenshot({ path: `${screenshots}/${width}-overgang.png` });
    await settled('flat');
    assert.equal(await page.locator('#flat').getAttribute('aria-pressed'), 'true');
    assert.equal(await page.locator('#flat').evaluate(el => el === document.activeElement), true);
    assert.equal(await page.locator('#flat-root').isVisible(), true);
    assert.equal(await page.locator('#sphere').isVisible(), false);
    await page.screenshot({ path: `${screenshots}/${width}-platt.png` });
    // Produktionens zoomknappar och tangentbord ska fungera efter överlämningen.
    const before = await page.locator('#map').evaluate(el => el.toDataURL());
    await page.locator('#zoom-in').click();
    await page.locator('#map').focus();
    await page.keyboard.press('ArrowRight');
    assert.notEqual(await page.locator('#map').evaluate(el => el.toDataURL()), before);
    await page.locator('#globe').click();
    await settled('globe');
    // Vänd medan animationen pågår: sista begäran vinner utan att fokus tappas.
    await page.evaluate(() => {
      document.getElementById('flat').click();
      requestAnimationFrame(() => requestAnimationFrame(() => document.getElementById('globe').click()));
    });
    await settled('globe');
    assert.equal(await page.locator('#globe').getAttribute('aria-pressed'), 'true');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const immediate = await page.evaluate(() => {
      document.getElementById('flat').click();
      return document.getElementById('stage').getAttribute('aria-busy');
    });
    assert.equal(immediate, 'false');
    await settled('flat');
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.locator('#globe').click();
    await page.waitForFunction(() => document.getElementById('stage').getAttribute('aria-busy') === 'true');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await settled('globe');
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
    assert.deepEqual(errors, [], `Konsolfel vid ${width} px`);
    console.log(`OK ${width} px: båda riktningarna, snabb vändning, fokus, zoom/panorering och reducerad rörelse`);
    await context.close();
  }
} finally { await browser.close(); }
