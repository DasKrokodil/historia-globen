// Prov för den egna QR-kodaren (js/ui/qr.js, #4185). Tre oberoende kontroller, eftersom en kod som bara ser rätt ut inte duger:
//  1. Facit: modulerna är identiska med tre matriser från en annan kodare (tests/fixtures/qr-referens.json), och när den kodaren finns
//     (den följer med npm som qrcode-terminal) jämförs hundratals fall: båda nivåerna, alla åtta masker, version 1–40.
//  2. Kända egenskaper: standardens kapacitetstal, sökmönster, tidsmönster, den mörka modulen och formatordet.
//  3. Avläsning: en egen avläsare i det här provet (skild från kodarens kod, med egen GF-räkning) läser formatet, tar bort masken,
//     läser kodorden i sicksack, kontrollerar att varje Reed–Solomon-block går jämnt upp och ger tillbaka texten.
// Ritningen (qrSvg) läses tillbaka till ett rutnät och jämförs med koden, och tyst zon och färger kontrolleras.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { encodeQr, encodeForScreen, qrSvg, byteCapacity, alignmentPositions, penalty, MAX_VERSION } from '../js/ui/qr.js';

const referens = JSON.parse(readFileSync(new URL('./fixtures/qr-referens.json', import.meta.url), 'utf8')).fall;
const rader = qr => qr.modules.map(r => r.map(b => (b ? '#' : '.')).join(''));

// ---------- Avläsaren (oberoende av qr.js) ----------
const gfMul = (a, b) => { let p = 0; while (b) { if (b & 1) p ^= a; a <<= 1; if (a & 0x100) a ^= 0x11D; b >>= 1; } return p; };
const gfPow2 = n => { let x = 1; for (let i = 0; i < n; i++) x = gfMul(x, 2); return x; };

const MASK_TEST = [
  (i, j) => (i + j) % 2 === 0, (i) => i % 2 === 0, (i, j) => j % 3 === 0, (i, j) => (i + j) % 3 === 0,
  (i, j) => (Math.floor(i / 2) + Math.floor(j / 3)) % 2 === 0, (i, j) => (i * j) % 2 + (i * j) % 3 === 0,
  (i, j) => ((i * j) % 2 + (i * j) % 3) % 2 === 0, (i, j) => ((i + j) % 2 + (i * j) % 3) % 2 === 0,
];
const TOTAL = { L: [0, 7, 10, 15, 20, 26, 36, 40, 48, 60, 72], M: [0, 10, 16, 26, 36, 48, 64, 72, 88, 110, 130] }; // ECC-ord per hel symbol, version 1–10 (ur standardens tabell)

/** Läser en matris. Ger { ecc, mask, text } eller kastar när något inte stämmer (format, Reed–Solomon, längd). */
function las(modules) {
  const n = modules.length, version = (n - 17) / 4;
  assert.ok(Number.isInteger(version) && version >= 1 && version <= 40, 'storleken är ingen QR-storlek');
  const m = (r, c) => modules[r][c];
  // Formatordet, från de två kopiorna; båda ska ge samma giltiga ord (BCH-kontroll mot alla 32 möjliga)
  const giltiga = new Map();
  for (let d = 0; d < 32; d++) {
    let rem = d << 10;
    for (let b = 14; b >= 10; b--) if ((rem >> b) & 1) rem ^= 0x537 << (b - 10);
    giltiga.set(((d << 10) | rem) ^ 0x5412, d);
  }
  const copy1 = [[8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7], [8, 8], [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8]];
  const copy2 = [...Array.from({ length: 7 }, (_, i) => [n - 1 - i, 8]), ...Array.from({ length: 8 }, (_, i) => [8, n - 8 + i])];
  const ord = lista => lista.reduce((acc, [r, c], i) => acc | ((m(r, c) ? 1 : 0) << (14 - i)), 0);
  const f1 = ord(copy1), f2 = ord(copy2);
  assert.ok(giltiga.has(f1) && giltiga.has(f2), 'formatordet är inte ett giltigt BCH-ord');
  assert.equal(f1, f2, 'formatkopiorna skiljer sig');
  const data = giltiga.get(f1), mask = data & 7, eccBits = data >> 3;
  const ecc = { 1: 'L', 0: 'M' }[eccBits];
  assert.ok(ecc, 'okänd felkorrigeringsnivå');
  // Vilka moduler som är mönster: bygg om utan att titta i qr.js
  const fn = Array.from({ length: n }, () => new Array(n).fill(false));
  const rect = (r0, c0, h, w) => { for (let r = r0; r < r0 + h; r++) for (let c = c0; c < c0 + w; c++) if (r >= 0 && c >= 0 && r < n && c < n) fn[r][c] = true; };
  rect(0, 0, 9, 9); rect(0, n - 8, 9, 8); rect(n - 8, 0, 8, 9); // sökmönster, ljus kant och format
  for (let i = 0; i < n; i++) { fn[6][i] = true; fn[i][6] = true; }
  const pos = alignmentPositions(version);
  for (const r of pos) for (const c of pos) if (!((r === 6 && c === 6) || (r === 6 && c === pos.at(-1)) || (r === pos.at(-1) && c === 6))) rect(r - 2, c - 2, 5, 5);
  if (version >= 7) { rect(0, n - 11, 6, 3); rect(n - 11, 0, 3, 6); }
  // Kodorden i sicksack, uppifrån och ned och nedifrån och upp i kolumnpar från höger
  const bitar = [];
  let upp = true;
  for (let col = n - 1; col > 0; col -= 2) {
    if (col === 6) col--;
    for (let k = 0; k < n; k++) {
      const r = upp ? n - 1 - k : k;
      for (const c of [col, col - 1]) if (!fn[r][c]) bitar.push(m(r, c) !== MASK_TEST[mask](r, c));
    }
    upp = !upp;
  }
  const kodord = [];
  for (let i = 0; i + 8 <= bitar.length; i += 8) kodord.push(bitar.slice(i, i + 8).reduce((a, b) => (a << 1) | (b ? 1 : 0), 0));
  // Blocken: antal ur standardens tabell via kodordens antal, så att avläsaren inte lånar kodarens tabeller
  const BLOCKS = { L: [0, 1, 1, 1, 1, 1, 2, 2, 2, 2, 4], M: [0, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5] };
  assert.ok(version <= 10, 'avläsaren i provet kan version 1–10');
  const nb = BLOCKS[ecc][version], eccTot = TOTAL[ecc][version], dataTot = kodord.length - eccTot, eccLen = eccTot / nb;
  const raw = kodord.length, short = nb - (raw % nb), shortLen = Math.floor(raw / nb);
  const lens = Array.from({ length: nb }, (_, i) => shortLen - eccLen + (i < short ? 0 : 1));
  const dBlock = lens.map(() => []), eBlock = lens.map(() => []);
  let at = 0;
  for (let i = 0; i < Math.max(...lens); i++) for (let b = 0; b < nb; b++) if (i < lens[b]) dBlock[b].push(kodord[at++]);
  for (let i = 0; i < eccLen; i++) for (let b = 0; b < nb; b++) eBlock[b].push(kodord[at++]);
  assert.equal(dBlock.flat().length, dataTot);
  // Reed–Solomon: syndromerna S_i = p(α^i) ska vara noll för i = 0..eccLen-1 (Horner, egen GF-räkning)
  for (let b = 0; b < nb; b++) {
    const ord = [...dBlock[b], ...eBlock[b]];
    for (let i = 0; i < eccLen; i++) { const x = gfPow2(i); let s = 0; for (const w of ord) s = gfMul(s, x) ^ w; assert.equal(s, 0, `Reed–Solomon-block ${b} går inte jämnt upp (syndrom ${i})`); }
  }
  // Strömmen: 0100, längd, byten
  const strom = dBlock.flat().flatMap(w => Array.from({ length: 8 }, (_, i) => (w >> (7 - i)) & 1));
  const tal = (s, l) => strom.slice(s, s + l).reduce((a, b) => (a << 1) | b, 0);
  assert.equal(tal(0, 4), 0b0100, 'läget är inte byte-läge');
  const lang = tal(4, version <= 9 ? 8 : 16), start = 4 + (version <= 9 ? 8 : 16);
  const bytes = Uint8Array.from({ length: lang }, (_, i) => tal(start + i * 8, 8));
  return { ecc, mask, version, text: new TextDecoder('utf-8', { fatal: true }).decode(bytes) };
}

// ---------- 1. Facit ----------
for (const f of referens) {
  test(`facit: ${f.text.length} tecken, version ${f.version}, ${f.ecc}, mask ${f.mask} är modul för modul lika med den andra kodaren`, () => {
    const mine = encodeQr(f.text, { ecc: f.ecc, mask: f.mask, version: f.version });
    assert.equal(mine.version, f.version);
    assert.deepEqual(rader(mine), f.rows);
  });
}

const arase = (() => {
  try {
    const kandidater = [process.execPath.replace(/\/bin\/node$/, '/lib/node_modules/npm/node_modules/qrcode-terminal/vendor/QRCode'), '/opt/node22/lib/node_modules/npm/node_modules/qrcode-terminal/vendor/QRCode', '/opt/node24/lib/node_modules/npm/node_modules/qrcode-terminal/vendor/QRCode'];
    const p = kandidater.find(k => existsSync(k));
    return p ? createRequire(import.meta.url)(p) : null;
  } catch { return null; }
})();

test('facit: samma matris som den andra kodaren i hundratals fall (alla masker, båda nivåerna, version 1–40)', { skip: !arase && 'qrcode-terminal finns inte i den här miljön' }, () => {
  const LEVEL = { L: 1, M: 0 };
  let jamforda = 0;
  const versioner = new Set();
  for (const ecc of ['L', 'M']) for (const len of [1, 14, 17, 26, 53, 78, 106, 134, 154, 200, 300, 500, 800, 1200, 2000]) {
    const text = Array.from({ length: len }, (_, i) => String.fromCharCode(33 + ((i * 7 + len) % 90))).join('');
    for (let m = 0; m < 8; m++) {
      const mine = encodeQr(text, { ecc, mask: m });
      const q = new arase(mine.version, LEVEL[ecc]); q.addData(text); q.makeImpl(false, m);
      for (let r = 0; r < mine.size; r++) for (let c = 0; c < mine.size; c++) if (q.isDark(r, c) !== mine.modules[r][c]) assert.fail(`${ecc} ${len} tecken, mask ${m}: modul ${r},${c} skiljer`);
      jamforda++; versioner.add(mine.version);
    }
  }
  assert.ok(jamforda >= 200 && Math.max(...versioner) >= 30, `för få fall: ${jamforda}`);
});

// ---------- 2. Kända egenskaper ----------
test('kapaciteten i byte-läge följer standardens tabell', () => {
  const L = { 1: 17, 2: 32, 3: 53, 4: 78, 5: 106, 6: 134, 7: 154, 8: 192, 9: 230, 10: 271, 40: 2953 };
  const M = { 1: 14, 2: 26, 3: 42, 4: 62, 5: 84, 6: 106, 7: 122, 8: 152, 9: 180, 10: 213, 40: 2331 };
  for (const [v, k] of Object.entries(L)) assert.equal(byteCapacity(Number(v), 'L'), k, `L ${v}`);
  for (const [v, k] of Object.entries(M)) assert.equal(byteCapacity(Number(v), 'M'), k, `M ${v}`);
});

test('versionen är den minsta som rymmer texten, och längre text än version 40 avvisas', () => {
  assert.equal(encodeQr('a'.repeat(14), { ecc: 'M' }).version, 1);
  assert.equal(encodeQr('a'.repeat(15), { ecc: 'M' }).version, 2);
  assert.equal(encodeQr('a'.repeat(17), { ecc: 'L' }).version, 1);
  assert.equal(encodeQr('a'.repeat(18), { ecc: 'L' }).version, 2);
  assert.equal(encodeQr('a'.repeat(2331), { ecc: 'M' }).version, MAX_VERSION);
  assert.throws(() => encodeQr('a'.repeat(2332), { ecc: 'M' }), /för lång/);
  assert.throws(() => encodeQr('x', { ecc: 'H' }), /Okänd/);
});

test('justeringsmönstrens platser följer standarden', () => {
  assert.deepEqual(alignmentPositions(1), []);
  assert.deepEqual(alignmentPositions(2), [6, 18]);
  assert.deepEqual(alignmentPositions(7), [6, 22, 38]);
  assert.deepEqual(alignmentPositions(32), [6, 34, 60, 86, 112, 138]);
  assert.deepEqual(alignmentPositions(40), [6, 30, 58, 86, 114, 142, 170]);
});

test('sökmönster, tidsmönster och den mörka modulen står där de ska', () => {
  for (const v of [1, 2, 7, 15]) {
    const { modules: m, size: n } = encodeQr('https://example.org/'.repeat(v === 15 ? 12 : 1), { version: v });
    for (const [r0, c0] of [[0, 0], [0, n - 7], [n - 7, 0]]) {
      for (let r = 0; r < 7; r++) for (let c = 0; c < 7; c++) {
        const kant = Math.max(Math.abs(r - 3), Math.abs(c - 3));
        assert.equal(m[r0 + r][c0 + c], kant !== 2, `sökmönster ${r0},${c0} ${r},${c}`);
      }
    }
    for (let i = 8; i < n - 8; i++) { assert.equal(m[6][i], i % 2 === 0, `tid rad ${i}`); assert.equal(m[i][6], i % 2 === 0, `tid kolumn ${i}`); }
    assert.equal(m[n - 8][8], true, 'den mörka modulen');
  }
});

test('maskvalet ger den lägsta straffpoängen av de åtta, och en tvingad mask används', () => {
  const text = 'https://example.org/#y=-449&t=perserkriget&s=marathon&m=lektion';
  const poang = Array.from({ length: 8 }, (_, m) => penalty(encodeQr(text, { mask: m }).modules));
  const valt = encodeQr(text);
  assert.equal(penalty(valt.modules), Math.min(...poang));
  assert.equal(valt.mask, poang.indexOf(Math.min(...poang)));
  assert.equal(encodeQr(text, { mask: 5 }).mask, 5);
});

// ---------- 3. Avläsning ----------
test('avläsaren i provet läser tillbaka texten ur koden, för båda nivåerna och alla masker (version 1–10)', () => {
  const texter = [
    'a', 'https://example.org/', 'Åäö – länken öppnar 449 f.Kr.', '😀 ok',
    'https://historia-globen.example/#y=-449&c=38.15,23.9,3.2&f=war:perserkriget&l=areas,events&t=perserkriget&s=slaget-vid-marathon&m=lektion',
    'x'.repeat(150), 'y'.repeat(260),
  ];
  let lasta = 0;
  for (const ecc of ['L', 'M']) for (const text of texter) for (let mask = 0; mask < 8; mask++) {
    let qr; try { qr = encodeQr(text, { ecc, mask }); } catch { continue; }
    if (qr.version > 10) continue;
    const r = las(qr.modules);
    assert.deepEqual([r.text, r.ecc, r.mask, r.version], [text, ecc, mask, qr.version]);
    lasta++;
  }
  assert.ok(lasta >= 80, `lasta ${lasta}`);
});

test('en kod med ett vänt kodord går inte att läsa (avläsaren fångar fel, så provet har tänder)', () => {
  const qr = encodeQr('https://example.org/', { mask: 2 });
  const trasig = qr.modules.map(r => [...r]);
  trasig[qr.size - 1][qr.size - 1] = !trasig[qr.size - 1][qr.size - 1]; // första modulen i sicksacken ligger här: ett databyte ändras
  assert.throws(() => las(trasig), /Reed–Solomon/);
});

test('länkar av olika längd ger en läsbar kod, och encodeForScreen väljer M upp till version 9 och L däröver', () => {
  const kort = encodeForScreen('https://example.org/#y=1325');
  assert.equal(kort.ecc, 'M');
  assert.equal(las(kort.modules).text, 'https://example.org/#y=1325');
  const lang = 'https://example.org/#' + 'q=1&'.repeat(50);
  const l = encodeForScreen(lang);
  assert.equal(l.ecc, 'L');
  assert.equal(encodeForScreen('z'.repeat(5000)), null);
});

// ---------- Ritningen ----------
/** Läser tillbaka SVG:n till ett rutnät (sökvägen med M x y h w v 1 h -w z) och den ljusa botten. */
function rastrera(svg) {
  const vb = svg.match(/viewBox="0 0 (\d+) (\d+)"/), n = Number(vb[1]);
  const grid = Array.from({ length: n }, () => new Array(n).fill(false));
  const d = svg.match(/class="qr-fg" d="([^"]*)"/)[1];
  for (const [, x, y, w] of d.matchAll(/M(\d+) (\d+)h(\d+)v1h-\d+z/g)) for (let i = 0; i < Number(w); i++) grid[Number(y)][Number(x) + i] = true;
  return { n, grid, bg: /<rect class="qr-bg" width="\d+" height="\d+"\/>/.test(svg) };
}

test('SVG:n har tyst zon på fyra moduler, ljus botten och exakt kodens moduler', () => {
  const qr = encodeQr('https://example.org/#y=-449&t=perserkriget&m=lektion');
  const svg = qrSvg(qr, { label: 'QR-kod för "länken" & <mer>' });
  const { n, grid, bg } = rastrera(svg);
  assert.equal(n, qr.size + 8);
  assert.ok(bg, 'ljus botten saknas');
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
    const inne = r >= 4 && c >= 4 && r < n - 4 && c < n - 4;
    assert.equal(grid[r][c], inne ? qr.modules[r - 4][c - 4] : false, `modul ${r},${c}`);
  }
  assert.match(svg, /role="img"/);
  assert.ok(svg.includes('aria-label="QR-kod för &quot;länken&quot; &amp; &lt;mer&gt;"'), 'textalternativet är inte maskat');
  // Läsning av det som ritades: avläsaren får samma text
  const tillbaka = grid.slice(4, n - 4).map(r => r.slice(4, n - 4));
  assert.equal(las(tillbaka).text, 'https://example.org/#y=-449&t=perserkriget&m=lektion');
});
