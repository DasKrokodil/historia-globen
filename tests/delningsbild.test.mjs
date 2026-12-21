// Delningsbilden (#4358, I-02): index.html har og:image och twitter:image med absolut adress på sidans egen domän,
// storleken och en svensk alt-text, och bildfilen finns, är 1200×630 och väger under 300 kB.
// Bilden tas med tools/delningsbild.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const rot = new URL('../', import.meta.url);
const html = fs.readFileSync(new URL('index.html', rot), 'utf8');

/** Innehållet i en meta-tagg, till exempel meta('property', 'og:image'). */
function meta(attribut, namn) {
  const taggar = [...html.matchAll(/<meta\s[^>]*>/g)].map(m => m[0]);
  const rad = taggar.filter(t => new RegExp(`${attribut}="${namn}"`).test(t));
  assert.equal(rad.length, 1, `exakt en <meta ${attribut}="${namn}"> väntades, hittade ${rad.length}`);
  const innehall = rad[0].match(/content="([^"]*)"/);
  assert.ok(innehall, `${namn} saknar content`);
  return innehall[1];
}

const ogUrl = new URL(meta('property', 'og:url'));
const ogImage = meta('property', 'og:image');

test('og:image och twitter:image är samma absoluta adress på sidans egen domän', () => {
  const bild = new URL(ogImage); // kastar om adressen inte är absolut
  assert.equal(bild.protocol, 'https:');
  assert.equal(bild.host, ogUrl.host, 'bilden ska ligga på samma domän som og:url');
  assert.equal(meta('name', 'twitter:image'), ogImage);
});

test('twitter:card är summary_large_image', () => {
  assert.equal(meta('name', 'twitter:card'), 'summary_large_image');
});

test('og:image:width, og:image:height och og:image:alt finns (alt-texten på svenska)', () => {
  assert.equal(meta('property', 'og:image:width'), '1200');
  assert.equal(meta('property', 'og:image:height'), '630');
  const alt = meta('property', 'og:image:alt');
  assert.ok(alt.length >= 20, 'alt-texten ska beskriva bilden');
  assert.match(alt, /jordglob|globen/i);
  assert.match(alt, /[åäö]/i, 'alt-texten ska vara på svenska');
});

test('bildfilen finns i repot, är 1200×630 och väger under 300 kB', () => {
  const fil = new URL(new URL(ogImage).pathname.replace(/^\//, ''), rot);
  assert.ok(fs.existsSync(fil), `${fil.pathname} saknas`);
  const byte = fs.readFileSync(fil);
  assert.ok(byte.length < 300 * 1000, `${byte.length} byte är för mycket`);
  assert.ok(byte.length > 5000, 'bilden är misstänkt liten');
  if (/\.png$/.test(fil.pathname)) {
    assert.equal(byte.subarray(1, 4).toString('latin1'), 'PNG');
    // IHDR: bredd och höjd som 32-bitars heltal direkt efter signaturen och chunkhuvudet
    assert.equal(byte.readUInt32BE(16), 1200);
    assert.equal(byte.readUInt32BE(20), 630);
  } else if (/\.webp$/.test(fil.pathname)) {
    assert.equal(byte.subarray(0, 4).toString('latin1'), 'RIFF');
    assert.equal(byte.subarray(8, 12).toString('latin1'), 'WEBP');
    const typ = byte.subarray(12, 16).toString('latin1');
    if (typ === 'VP8X') {
      assert.equal(1 + byte.readUIntLE(24, 3), 1200);
      assert.equal(1 + byte.readUIntLE(27, 3), 630);
    } else if (typ === 'VP8 ') {
      assert.equal(byte.readUInt16LE(26) & 0x3fff, 1200);
      assert.equal(byte.readUInt16LE(28) & 0x3fff, 630);
    } else if (typ === 'VP8L') {
      const bitar = byte.readUInt32LE(21);
      assert.equal((bitar & 0x3fff) + 1, 1200);
      assert.equal(((bitar >> 14) & 0x3fff) + 1, 630);
    } else assert.fail(`okänd WebP-typ ${typ}`);
  } else assert.fail('bilden ska vara PNG eller WebP');
});

test('bygget kopierar bilden till den publicerade sidan', () => {
  const bygge = fs.readFileSync(new URL('scripts/build-site.sh', rot), 'utf8');
  const fil = new URL(ogImage).pathname.replace(/^\//, '');
  assert.match(bygge, new RegExp(`^copy ${fil.replace('.', '\\.')}$`, 'm'));
});
