// Om dina uppgifter (#4240): integritetssidan nämner varje lagringsprefix, har sina länkar och stämmer med det som gäller i koden.
// Körs med node --test 'tests/*.test.mjs'. Ändras något som texten beskriver (cookies, anrop till andra, huvudena) ska texten ändras med.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { STORAGE_PREFIXES } from '../js/ui/forget.js';

const läs = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const SPRAK = ['sv', 'en', 'de', 'es', 'fr'];
const ui = Object.fromEntries(SPRAK.map(l => [l, JSON.parse(läs(`data/ui/${l}.json`))]));
const html = läs('index.html');
const kort = html.slice(html.indexOf('<aside id="privacy"'), html.indexOf('</aside>', html.indexOf('<aside id="privacy"')));

test('kortet finns och alla dess textnycklar finns på alla fem språk', () => {
  assert.ok(kort.length > 0, 'index.html saknar <aside id="privacy">');
  const nycklar = [...kort.matchAll(/data-i18n(?:-aria-label)?="([^"]+)"/g)].map(m => m[1]);
  assert.ok(nycklar.includes('privacy.title') && nycklar.includes('privacy.complain.text'));
  for (const l of SPRAK) for (const k of [...nycklar, 'privacy.complain.url', 'privacy.link', 'feedback.privacyLink']) {
    assert.equal(typeof ui[l][k], 'string', `${l}: ${k} saknas`);
    assert.ok(ui[l][k].trim(), `${l}: ${k} är tom`);
  }
});

test('texten nämner varje lagringsprefix som Glöm mina inställningar rensar, på alla språk', () => {
  assert.ok(STORAGE_PREFIXES.length >= 2);
  for (const l of SPRAK) for (const p of STORAGE_PREFIXES) {
    assert.ok(ui[l]['privacy.stored.text'].includes(p), `${l}: privacy.stored.text nämner inte ${p}`);
  }
  // Knappens namn i texten är samma som på knappen i Inställningar
  for (const l of SPRAK) assert.ok(ui[l]['privacy.stored.clear'].includes(ui[l]['forget.button']), `${l}: knappens namn stämmer inte`);
});

test('kortet länkas från Om projektet och förslagsformuläret och har länkar till IMY, GitHub och formuläret', () => {
  const om = html.slice(html.indexOf('<aside id="about"'), html.indexOf('</aside>', html.indexOf('<aside id="about"')));
  const form = html.slice(html.indexOf('<aside id="feedback"'), html.indexOf('</aside>', html.indexOf('<aside id="feedback"')));
  assert.match(om, /id="about-privacy"[^>]*aria-controls="privacy"/);
  assert.match(form, /id="fb-privacy-open"[^>]*aria-controls="privacy"/);
  assert.match(kort, /id="privacy-imy" href="https:\/\/www\.imy\.se\/" target="_blank" rel="noopener noreferrer"/);
  assert.match(kort, /href="https:\/\/github\.com\/DasKrokodil\/historia-globen\/issues\/new\/choose" target="_blank" rel="noopener noreferrer"/);
  assert.match(kort, /id="privacy-feedback"[^>]*aria-controls="feedback"/);
  assert.match(kort, /id="privacy-settings"[^>]*aria-controls="settings"/);
  for (const l of SPRAK) assert.match(ui[l]['privacy.complain.url'], /^https:\/\/www\.imy\.se\//);
  for (const l of SPRAK) assert.match(ui[l]['privacy.complain.text'], /\(IMY\)/);
  const main = läs('js/main.js');
  for (const id of ['about-privacy', 'fb-privacy-open', 'privacy-imy', 'privacy-feedback', 'privacy-settings']) assert.ok(main.includes(`$('${id}')`), `main.js använder inte #${id}`);
  assert.match(main, /surfaces\.watch\('privacy', \$\('privacy'\), 'dialog'/, 'kortet är inte anmält i stängregistret');
});

test('inga personuppgifter i kortet: ingen e-postadress', () => {
  assert.doesNotMatch(kort, /[\w.+-]+@[\w-]+\.[\w.]+/);
  for (const l of SPRAK) for (const [k, v] of Object.entries(ui[l])) if (k.startsWith('privacy.')) assert.doesNotMatch(String(v), /@/, `${l}: ${k}`);
});

test('det texten säger stämmer med koden: inga cookies, bara Turnstile utanför egen domän, same-origin och HSTS', () => {
  const filer = [];
  const gå = dir => { for (const e of readdirSync(new URL(`../${dir}`, import.meta.url), { withFileTypes: true })) { const p = `${dir}/${e.name}`; if (e.isDirectory()) gå(p); else if (p.endsWith('.js')) filer.push(p); } };
  gå('js'); gå('functions');
  for (const f of filer) assert.doesNotMatch(läs(f), /document\.cookie|Set-Cookie/i, `${f} rör cookies`);
  const huvuden = läs('_headers');
  assert.doesNotMatch(huvuden, /Set-Cookie/i);
  const csp = huvuden.match(/Content-Security-Policy: (.*)/)[1];
  for (const del of csp.split(';')) {
    const [namn, ...källor] = del.trim().split(/\s+/);
    for (const k of källor) if (/^https?:/.test(k)) assert.equal(k, 'https://challenges.cloudflare.com', `${namn} tillåter ${k}: texten säger att bara Turnstile anropas`);
  }
  assert.match(huvuden, /Referrer-Policy: same-origin/);
  assert.match(huvuden, /Strict-Transport-Security: max-age=\d+/);
  for (const tagg of html.match(/<(?:script|link)\b[^>]*>/g)) {
    if (/rel="(?:canonical|alternate)"/.test(tagg)) continue; // adresser, inget som hämtas
    assert.doesNotMatch(tagg, /(?:src|href)="(?:https?:)?\/\//, `index.html hämtar något från en annan domän: ${tagg}`);
  }
});
