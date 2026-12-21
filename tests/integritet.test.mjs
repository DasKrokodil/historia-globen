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

// Lättläst del och förslagsformulärets ordning (#4361, T-24 och T-23)
const NYCKLAR_I_FULLA_TEXTEN = ['privacy.intro', 'privacy.cookies.title', 'privacy.cookies.text', 'privacy.stored.title', 'privacy.stored.text', 'privacy.stored.clear', 'privacy.openSettings',
  'privacy.calls.title', 'privacy.calls.text', 'privacy.form.title', 'privacy.form.text', 'privacy.contact.title', 'privacy.contact.text', 'privacy.contact.issue',
  'privacy.complain.title', 'privacy.complain.text', 'privacy.complain.link'];
const lattlast = html.slice(html.indexOf('<section id="privacy-easy"'), html.indexOf('</section>', html.indexOf('<section id="privacy-easy"')));
const fullDel = html.slice(html.indexOf('<details id="privacy-full"'), html.indexOf('</details>', html.indexOf('<details id="privacy-full"')));

test('Om dina uppgifter: lättläst del överst med högst fyra rader, på alla fem språk, utan utvecklarord', () => {
  assert.ok(lattlast.length > 0, 'index.html saknar den lättlästa delen');
  assert.ok(html.indexOf('id="privacy-easy"') < html.indexOf('id="privacy-full"'), 'den lättlästa delen ska ligga före Läs mer');
  const rader = [...lattlast.matchAll(/<li data-i18n="([^"]+)"/g)].map(m => m[1]);
  assert.ok(rader.length >= 1 && rader.length <= 4, `${rader.length} rader, högst 4`);
  for (const l of SPRAK) {
    for (const k of [...rader, 'privacy.easy.title', 'privacy.full']) assert.ok(String(ui[l][k] ?? '').trim(), `${l}: ${k} saknas`);
    for (const k of rader) {
      assert.ok(ui[l][k].length <= 160, `${l}: ${k} är inte kort (${ui[l][k].length} tecken)`);
      assert.doesNotMatch(ui[l][k], /localStorage|sessionStorage|\brepo\b|\bissue\b|\bticket\b|incidencia|Turnstile/i, `${l}: ${k} har utvecklarord`);
      assert.doesNotMatch(ui[l][k], /@/, `${l}: ${k}`);
    }
  }
});

test('Om dina uppgifter: den fullständiga texten ligger kvar under Läs mer, oförändrad i sak', () => {
  assert.match(fullDel, /<summary data-i18n="privacy\.full">/);
  const nycklar = [...fullDel.matchAll(/data-i18n="([^"]+)"/g)].map(m => m[1]);
  for (const k of NYCKLAR_I_FULLA_TEXTEN) assert.ok(nycklar.includes(k), `Läs mer saknar ${k}`);
  // Länkar och knappar i den fullständiga texten finns kvar
  for (const id of ['privacy-settings', 'privacy-feedback', 'privacy-issue', 'privacy-imy']) assert.ok(fullDel.includes(`id="${id}"`), `Läs mer saknar #${id}`);
  // Den lättlästa delen säger inget som den fullständiga texten inte säger: det den nämner finns i den
  for (const l of SPRAK) {
    const full = NYCKLAR_I_FULLA_TEXTEN.map(k => ui[l][k]).join(' ');
    for (const ord of ['Cloudflare', 'GitHub', 'IP']) assert.ok(full.includes(ord), `${l}: den fullständiga texten nämner inte ${ord}`);
    const lattl = ['privacy.easy.1', 'privacy.easy.2', 'privacy.easy.3', 'privacy.easy.4'].map(k => ui[l][k]).join(' ');
    for (const ord of ['Cloudflare', 'GitHub', 'IP']) if (lattl.includes(ord)) assert.ok(full.includes(ord), `${l}: ${ord}`);
    assert.doesNotMatch(lattl, /anonym|aldrig automatiskt|never published|nunca se publica|nie automatisch|jamais publi/i, `${l}: lovar något som den fullständiga texten inte lovar`);
  }
});

test('förslagsformuläret: ett stycke före första fältet och Om dina uppgifter under Skicka', () => {
  const form = html.slice(html.indexOf('<form id="fb-form"'), html.indexOf('</form>', html.indexOf('<form id="fb-form"')));
  const fore = form.slice(0, form.indexOf('<div class="fb-field">'));
  const utanReserv = fore.replace(/<div id="fb-closed"[\s\S]*?<\/ul>\s*<p class="fb-hint"[^>]*>[^<]*<\/p>\s*<\/div>/, '');
  assert.equal((utanReserv.match(/<p[\s>]/g) ?? []).length, 1, 'ett stycke före första fältet');
  assert.match(utanReserv, /<p id="fb-privacy" class="fb-privacy" data-i18n="feedback\.privacy">/);
  const skicka = form.indexOf('id="fb-submit"');
  for (const id of ['fb-privacy-open', 'fb-privacy-more', 'fb-expect']) assert.ok(form.indexOf(`id="${id}"`) > skicka, `#${id} ska ligga efter Skicka`);
  assert.ok(form.indexOf('<details class="help-marks fb-about">') > skicka, 'Om dina uppgifter ska ligga efter Skicka');
  for (const l of SPRAK) {
    assert.ok(ui[l]['feedback.privacy'].length <= 90, `${l}: det korta stycket är inte kort`);
    for (const k of ['feedback.privacyMore', 'feedback.expect', 'feedback.about.title', 'feedback.about.retention', 'feedback.about.delete']) assert.ok(ui[l][k]?.trim(), `${l}: ${k} saknas`);
  }
  // Det som stod i de två styckena finns kvar: sv-texten är orörd under de nya nycklarna
  assert.match(ui.sv['feedback.privacyMore'], /^Vi sparar bara det du skriver här.*publiceras aldrig automatiskt.*E-post är frivillig/);
  assert.match(ui.sv['feedback.expect'], /ideellt projekt/);
});
