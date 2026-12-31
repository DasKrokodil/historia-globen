// Panelmallen och de tre knapptyperna (#4210, beslut 9 i designgranskningen 2026-12-20, GD-02, GD-11, T-12): läser css/style.css, index.html och js/ui/layers.js
// och kontrollerar att mallen finns som den är beslutad. Webbläsarkontrollen "panelmallen: samma bredd, vänsterkant, ytfärg, rubrik och kryss i sju paneler" mäter de riktiga ytorna.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../css/style.css', import.meta.url), 'utf8');
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const layers = readFileSync(new URL('../js/ui/layers.js', import.meta.url), 'utf8');
const mall = css.slice(css.indexOf('Ett formspråk: panelmall och tre knapptyper (#4210'));

test('panelmallen finns sist i stilmallen med bredden --panel-w på alla sju panelerna', () => {
  assert.ok(mall.length > 500, 'avsnittet Ett formspråk finns');
  assert.match(css, /--panel-w: 400px;/);
  const bredd = mall.match(/@media \(min-width: 761px\) and \(min-height: 481px\) \{\s*([^{]+)\{([^}]*)\}/);
  assert.ok(bredd, 'regeln för bredden finns');
  for (const sel of ['.panel', '.focus-menu', '#layer-menu', '.theme-menu', '.tour-menu', '.help-card', '.help-card.settings-card']) assert.ok(bredd[1].includes(sel), `${sel} har panelbredden`);
  assert.match(bredd[2], /width: var\(--panel-w\)/);
});

test('alla paneler har samma yta, ram och skugga, och Samtidigt är inte längre pergament', () => {
  assert.match(mall, /\.panel, \.focus-menu, #layer-menu, \.theme-menu, \.tour-menu, \.help-card \{\s*background: var\(--panel-bg\); border: var\(--panel-border\)/);
  assert.match(mall, /--panel-border: 1px solid var\(--line\)/);
  const panel = css.match(/\n\.panel \{\n\s+--pn-bg:[\s\S]*?\n\}/)[0];
  assert.match(panel, /--pn-bg: var\(--night-2\)/);
  assert.doesNotMatch(panel, /--vellum/);
});

test('samma rubrikstil: IM Fell English i --fs-4, och samma kryss (32 px ring, 44 px tryckyta) på samma ställe', () => {
  assert.match(mall, /--panel-title: 400 var\(--fs-4\)\/24px var\(--f-display\)/);
  for (const sel of ['.panel-head h2', '.help-title', '#theme-menu-title', '#tour-menu-title', '.focus-head > .layer-heading.first', '.panel-title']) assert.ok(mall.includes(sel), `${sel} har rubrikstilen`);
  assert.match(mall, /--panel-x-top: 11px;/);
  assert.match(mall, /--panel-x-right: 12px;/);
  assert.match(mall, /\.menu-x, \.help-card \.help-head \.panel-x, \.panel-head \.panel-x \{[^}]*width: var\(--panel-x-size\); height: var\(--panel-x-size\)/);
  assert.match(mall, /--panel-x-size: 32px;/);
  assert.match(mall, /--panel-x-hit: -7px;/);
  assert.match(mall, /\.menu-x::after[^{]*\{ content: ""; position: absolute; inset: var\(--panel-x-hit\); \}/, '30 (innanför ramen) + 2 × 7 = 44 px tryckyta');
  assert.match(mall, /max-width: 760px\) and \(min-height: 481px\) \{\s*:root \{ --panel-x-size: 44px; --panel-x-hit: -1px;/, 'i mobil är ringen själv 44 px');
});

test('Lager har en rubrik som de andra panelerna, med texten från knappen (ingen ny text)', () => {
  assert.match(layers, /h2'\);\s*title\.className = 'panel-title'; title\.id = 'layer-menu-title'; title\.textContent = ui\('top\.layers'\)/);
});

test('brödtext i panelerna står i Instrument Sans i minst --fs-2; metadata (.meta, .theme-pick-sub) är kvar i mono (T-12)', () => {
  const rad = mall.match(/\n(\.layer-note, \.focus-note[^{]*)\{([^}]*)\}/);
  assert.ok(rad, 'regeln för brödtexten finns');
  for (const sel of ['.layer-note', '.focus-note', '.src-hits']) assert.ok(rad[1].includes(sel), `${sel} är brödtext`);
  assert.match(rad[2], /font-family: var\(--f-body\); font-size: var\(--fs-2\)/);
  assert.match(css, /\.theme-pick-sub \{ font: 500 12px\/1\.3 var\(--f-mono\)/);
  assert.match(css, /\.event-btn \.meta \{[^}]*var\(--f-mono\)/);
});

test('tre knapptyper: primär, sekundär och tertiär finns som klasser, och de gamla primärknapparna delar en stil', () => {
  const prim = mall.match(/\n\.btn-primary, ([^{]*)\{([^}]*)\}/);
  assert.ok(prim, 'primärstilen finns');
  for (const sel of ['.focus-action', '.jump-go', '.fb-submit', '.intro-choice.primary', '.duk-primary']) assert.ok(prim[1].includes(sel), `${sel} är primär`);
  assert.match(prim[2], /background: var\(--brass\)/);
  assert.match(mall, /\n\.btn-secondary \{[^}]*border: 1px solid var\(--control-line\)/);
  assert.match(mall, /\n\.btn-tertiary \{[^}]*text-decoration: underline/);
  assert.match(mall, /:hover:not\(:disabled\)/, 'ett avstängt val ändrar inte färg vid hovring');
});

test('kaffelänken i Mer finns kvar, den gamla brickan är borta, och koppen i toppraden (#5627) döljs i presentation och lektion', () => {
  assert.doesNotMatch(html, /support-chip/);
  assert.doesNotMatch(css, /support-chip/);
  const menu = html.slice(html.indexOf('id="more-menu"'));
  assert.match(menu, /<a id="btn-support" class="chip-btn" href="https:\/\/ko-fi\.com\/historiagloben"/);
  assert.match(css, /\.app\.presentation-mode #btn-support/);
  assert.doesNotMatch(css, /#btn-support \{ display: none; \}/);
  assert.match(html, /<a id="kaffe-top" class="chip-btn kaffe-top" href="https:\/\/ko-fi\.com\/historiagloben" target="_blank" rel="noopener noreferrer"/);
  assert.match(css, /\.app\.lesson \.top-actions \.kaffe-top, \.app\.presentation-mode \.top-actions \.kaffe-top \{ display: none !important; \}/);
});
