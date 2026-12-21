// Märket med vindrosen (#4357, I-01 och I-12): märket ska komma ur img/favicon.svg, en fil, aldrig som en kopia per ställe.
// Kör: node --test 'tests/*.test.mjs'. Webbläsarkontrollerna står i tests/webblasare.mjs ("Märket med vindrosen") och
// tests/affisch-a.webblasare.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';

const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const svg = read('img/favicon.svg');

test('favicon.svg är vindrosen, och dess banor står inte i någon annan fil (ingen kopia per ställe)', () => {
  const signatur = 'M32 5l5 23-5 4-5-4z'; // kompassens norrspets, unik för vindrosen
  assert.ok(svg.includes(signatur), 'vindrosen finns i favicon.svg');
  const hits = [];
  const walk = dir => {
    for (const name of readdirSync(new URL(`../${dir}`, import.meta.url))) {
      const rel = `${dir}${name}`;
      if (statSync(new URL(`../${rel}`, import.meta.url)).isDirectory()) { walk(`${rel}/`); continue; }
      if (!/\.(js|mjs|css|html|svg)$/.test(name) || rel === 'img/favicon.svg') continue;
      if (read(rel).includes(signatur)) hits.push(rel);
    }
  };
  for (const d of ['js/', 'css/', 'img/']) walk(d);
  for (const f of ['index.html', 'affisch-a.html']) if (read(f).includes(signatur)) hits.push(f);
  assert.deepEqual(hits, []);
});

test('sidhuvudet och Om projektet använder märket som dekoration ur samma fil', () => {
  const html = read('index.html');
  const marks = [...html.matchAll(/<img\b[^>]*class="[^"]*\bbrand-mark\b[^"]*"[^>]*>/g)].map(m => m[0]);
  assert.equal(marks.length, 2, 'ett märke i sidhuvudet och ett i Om projektet');
  for (const tag of marks) {
    assert.match(tag, /src="img\/favicon\.svg"/);
    assert.match(tag, /alt=""/);
    assert.match(tag, /aria-hidden="true"/);
  }
  // Sidhuvudet: märket ligger i rubriken som döljs på mobil, så det utelämnas där utan att toppraden rörs
  assert.match(html, /<h1 class="brand"><img class="brand-mark"/);
  assert.match(html, /<h2 id="about-title"[^>]*><img class="brand-mark about-mark"/);
});

test('märket skrivs ut utan bakgrundsgrafik: print-color-adjust är satt i båda stilmallarna', () => {
  for (const f of ['css/style.css', 'css/affisch-a.css']) {
    const m = read(f).match(/\.brand-mark\s*\{[^}]*\}/);
    assert.ok(m, `${f} har en regel för .brand-mark`);
    assert.match(m[0], /print-color-adjust:\s*exact/, `${f}: print-color-adjust: exact`);
    assert.doesNotMatch(m[0], /background/, `${f}: märket är en bild, inte en bakgrund`);
  }
  assert.match(read('css/affisch-a.css'), /html\s*\{[^}]*print-color-adjust:\s*exact/);
});

test('affischen bygger märket ur img/favicon.svg, före raden HISTORIA-GLOBEN, och tar adressen ur sidan', () => {
  const js = read('js/affisch-a.js');
  assert.match(js, /new URL\('\.\.\/img\/favicon\.svg', import\.meta\.url\)/);
  assert.match(js, /mark\.alt = ''/);
  assert.match(js, /setAttribute\('aria-hidden', 'true'\)/);
  assert.ok(js.indexOf('line.append(mark') < js.indexOf("ui('poster.title')", js.indexOf('line.append(mark')) + 1, 'märket först, sedan raden');
  assert.doesNotMatch(js, /historiagloben\.se/, 'adressen skrivs inte i koden');
  assert.match(js, /loc\.origin\}\$\{loc\.pathname\}/);
});
