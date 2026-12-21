// Manifestet för hemskärmen, ikonerna och theme-color (#4359). Körs med node --test 'tests/*.test.mjs'.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { pngStorlek } from '../tools/ikoner.mjs';

const rot = new URL('../', import.meta.url);
const text = f => readFileSync(new URL(f, rot), 'utf8');
const manifest = JSON.parse(text('manifest.webmanifest'));
const natt = text('css/style.css').match(/--night:\s*(#[0-9a-fA-F]{6})\b/)?.[1];

test('manifestet har namn, start, visningsläge och nattfärgen ur css', () => {
  assert.ok(natt, '--night ska finnas i :root i css/style.css');
  assert.equal(manifest.name, 'Historia-globen');
  assert.equal(manifest.short_name, 'Historia-globen');
  assert.equal(manifest.start_url, '/');
  assert.equal(manifest.display, 'standalone');
  assert.equal(manifest.theme_color.toLowerCase(), natt.toLowerCase());
  assert.equal(manifest.background_color.toLowerCase(), natt.toLowerCase());
});

test('ikonerna finns, storlekarna stämmer med filerna och en är maskbar', () => {
  for (const ikon of manifest.icons) {
    assert.ok(existsSync(new URL(ikon.src, rot)), `${ikon.src} saknas`);
    const { w, h } = pngStorlek(readFileSync(new URL(ikon.src, rot)));
    assert.equal(`${w}x${h}`, ikon.sizes, ikon.src);
    assert.equal(ikon.type, 'image/png');
  }
  const storlekar = manifest.icons.filter(i => i.purpose === 'any').map(i => i.sizes);
  assert.ok(storlekar.includes('192x192') && storlekar.includes('512x512'));
  const maskbar = manifest.icons.filter(i => i.purpose === 'maskable');
  assert.equal(maskbar.length, 1);
  assert.equal(maskbar[0].sizes, '512x512');
});

test('apple-touch-icon är 180×180 och favicon.ico har 16, 32 och 48 px', () => {
  const a = pngStorlek(readFileSync(new URL('img/apple-touch-icon.png', rot)));
  assert.deepEqual(a, { w: 180, h: 180 });
  const ico = readFileSync(new URL('favicon.ico', rot));
  assert.equal(ico.readUInt16LE(2), 1, 'typ 1 = ikon');
  const n = ico.readUInt16LE(4);
  const px = [];
  for (let i = 0; i < n; i++) px.push(ico[6 + 16 * i]);
  assert.deepEqual(px, [16, 32, 48]);
});

test('apple-touch-icon och den maskbara ikonen är heltäckande (inga transparenta hörn)', () => {
  // PNG färgtyp 2 (RGB) = ingen alfakanal: byte 25 i IHDR
  for (const f of ['img/apple-touch-icon.png', 'img/icon-maskable-512.png']) {
    assert.equal(readFileSync(new URL(f, rot))[25], 2, `${f} ska sakna alfakanal`);
  }
});

test('index.html länkar manifestet och favicon.ico och har theme-color med nattfärgen', () => {
  const html = text('index.html');
  assert.match(html, /<link rel="manifest" href="manifest\.webmanifest">/);
  assert.match(html, /<link rel="icon" href="favicon\.ico"/);
  assert.match(html, /<link rel="apple-touch-icon" href="img\/apple-touch-icon\.png">/);
  const tc = html.match(/<meta name="theme-color" content="(#[0-9a-fA-F]{6})">/)?.[1];
  assert.equal(tc?.toLowerCase(), natt.toLowerCase());
});

test('ingen service worker registreras (offline är en arkitekturfråga, beslut 2026-12-21)', () => {
  const filer = [];
  const gå = d => { for (const n of readdirSync(new URL(d, rot))) { const p = d + n; statSync(new URL(p, rot)).isDirectory() ? gå(p + '/') : p.endsWith('.js') && filer.push(p); } };
  gå('js/');
  for (const f of filer) assert.doesNotMatch(text(f), /serviceWorker|navigator\.serviceWorker/, f);
  assert.doesNotMatch(text('index.html'), /serviceWorker/);
});

test('_headers ger manifestet rätt MIME-typ', () => {
  assert.match(text('_headers'), /^\/manifest\.webmanifest\n(  .*\n)*?  Content-Type: application\/manifest\+json$/m);
});
