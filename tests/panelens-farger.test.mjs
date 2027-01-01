// Samtidigt-panelens färger (#1317, del 3; ändrad i #4210): sedan panelmallen har Samtidigt samma mörka yta som de andra sex panelerna (--panel-bg, ram i --line).
// Räknar kontrasten för färgerna i css/style.css (variablerna --pn-* i .panel och de gemensamma --night-2, --night-3, --parchment, --parchment-dim, --brass,
// --control-line, --medal) så att en ändring av tonen märks här. Webbläsarkontrollen "Samtidigt-panelen har panelmallens mörka yta …" mäter samma sak på de riktiga elementen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CATEGORIES } from '../js/model.js';
import { hexToRgb, kontrast, blanda } from './farg-berakning.mjs';

const css = readFileSync(new URL('../css/style.css', import.meta.url), 'utf8');
const rot = name => css.match(new RegExp(`${name}:\\s*(#[0-9a-fA-F]{6})`))[1];
const panelBlock = css.match(/\n\.panel \{\n\s+--pn-bg:[\s\S]*?\n\}/)[0];
const rgb = hex => hexToRgb(hex);
const kr = (a, b) => kontrast(a, b);

const NATT2 = rgb(rot('--night-2')), NATT3 = rgb(rot('--night-3')), PERGAMENT = rgb(rot('--parchment')), DIM = rgb(rot('--parchment-dim')), MASSING = rgb(rot('--brass')), NATT = rgb(rot('--night'));
const KONTROLL = rgb(rot('--control-line')), MEDAL = rgb(rot('--medal'));
const YTA = NATT2, TINT = NATT3; // --pn-bg och --pn-tint

test('panelens variabler är panelmallens: samma yta, ram och färger som de andra panelerna', () => {
  for (const [namn, varde] of [['--pn-bg', '--night-2'], ['--pn-ink', '--parchment'], ['--pn-dim', '--parchment-dim'], ['--pn-accent', '--brass'], ['--pn-control', '--control-line'], ['--pn-tint', '--night-3']]) {
    assert.match(panelBlock, new RegExp(`${namn}:\\s*var\\(${varde}\\)`), `${namn} = ${varde}`);
  }
  assert.match(panelBlock, /background:\s*var\(--panel-bg\)/);
  assert.match(panelBlock, /border:\s*1px solid var\(--card-border\)/); // kortmallen (#5664): samma ram på alla kort, i kontrastlinjen
  assert.doesNotMatch(panelBlock, /--vellum|var\(--gold\)|var\(--rubric\)/, 'ingen pergamentram kvar');
});

test('text på panelytan: brödtext 4,5:1 eller mer, dämpad text och mässing också, även på den tonade ytan', () => {
  for (const [namn, text] of [['text', PERGAMENT], ['dämpad', DIM], ['mässing', MASSING]]) {
    assert.ok(kr(text, YTA) >= 4.5, `${namn} mot ytan: ${kr(text, YTA).toFixed(2)}`);
    assert.ok(kr(text, TINT) >= 4.5, `${namn} mot tonad yta: ${kr(text, TINT).toFixed(2)}`);
  }
  assert.ok(kr(NATT, MASSING) >= 4.5, `mörk text på den valda fliken (mässing): ${kr(NATT, MASSING).toFixed(2)}`);
  assert.match(css, /\.panel \.panel-tab\[aria-selected="true"\] \{ background: var\(--brass\); border-color: var\(--brass\); color: var\(--night\)/);
});

test('kontrollramar mot ytan och tonad yta: minst 3:1', () => {
  assert.ok(kr(KONTROLL, YTA) >= 3, `mot ytan: ${kr(KONTROLL, YTA).toFixed(2)}`);
  assert.ok(kr(KONTROLL, TINT) >= 3, `mot tonad yta: ${kr(KONTROLL, TINT).toFixed(2)}`);
});

test('kategoriprickarna: färgen syns mot den mörka botten (4,5:1, som mot natthimlen i #1318) och mot panelytan', () => {
  for (const c of CATEGORIES) {
    assert.ok(kr(rgb(c.color), MEDAL) >= 4.5, `${c.id} mot --medal: ${kr(rgb(c.color), MEDAL).toFixed(2)}`);
    assert.ok(kr(rgb(c.color), YTA) >= 3, `${c.id} mot ytan: ${kr(rgb(c.color), YTA).toFixed(2)}`);
  }
  assert.match(css, /\.panel \.filter \.dot \{[^}]*outline: 2px solid var\(--medal\)/);
  assert.match(css, /\.panel \.event-btn \.dot \{ outline: 2px solid var\(--medal\)/);
});

test('chipsens av-läge syns inte bara med genomskinlighet, och chipsen är minst 12 px med 24 px yta', () => {
  assert.match(css, /\.panel \.filter\[aria-pressed="false"\] \{ opacity: 1; [^}]*border-style: dashed/);
  assert.match(css, /\.panel \.filter, \.panel-filters \.filter \{[^}]*min-height: 24px; font-size: 12px/);
});

test('Visste du?-kortet behåller pergamentet och stängknapparna i andra kort är orörda', () => {
  // Pergamentet kan vara 99 % täckande (color-mix, #4213) så länge det är --parchment som blandas.
  assert.match(css, /\.funfact \{[^}]*background: (?:var\(--parchment\)|color-mix\(in srgb, var\(--parchment\) 99%, transparent\))/);
  assert.doesNotMatch(css, /\n\.panel-x \{[^}]*--pn-/, 'bara .panel .panel-x ändras');
});
