// En egen, liten QR-kodare (#4185): ren funktion utan DOM och utan beroenden, så att lektionsläget kan visa en länk som QR-kod
// (js/ui/qr-sheet.js) utan bibliotek och utan nätverk (beslut docs/beslut/2026-12-20-qr-i-lektionslaget-4185.md).
//
// Det som finns: byte-läge (UTF-8), felkorrigering L och M, version 1–40 (den minsta som rymmer texten), alla åtta masker med den
// i standarden (ISO/IEC 18004) beskrivna straffberäkningen för maskvalet, och utritning som SVG med tyst zon. Det som inte finns:
// Q och H, de andra lägena (siffror, alfanumeriskt, kanji), ECI och sammanfogade symboler. En länk är en URL och en URL är bytes.
//
// Rutnätet är en lista av rader med true = mörk modul. Tyst zon ritas av qrSvg (4 moduler, som standarden kräver), inte av rutnätet.
// Provet tests/qr.test.mjs jämför rutnätet modul för modul med en oberoende kodare och avkodar det med en egen, separat avläsare.

const ECC = { L: { bits: 1, i: 0 }, M: { bits: 0, i: 1 } }; // bitarna i formatordet: L = 01, M = 00

// Felkorrigeringsord per block och antal block, per version (index 1–40) och nivå.
const ECC_PER_BLOCK = {
  L: [0, 7, 10, 15, 20, 26, 18, 20, 24, 30, 18, 20, 24, 26, 30, 22, 24, 28, 30, 28, 28, 28, 28, 30, 30, 26, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
  M: [0, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26, 26, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28],
};
const BLOCKS = {
  L: [0, 1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 6, 6, 6, 6, 7, 8, 8, 9, 9, 10, 12, 12, 12, 13, 14, 15, 16, 17, 18, 19, 19, 20, 21, 22, 24, 25],
  M: [0, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16, 17, 17, 18, 20, 21, 23, 25, 26, 28, 29, 31, 33, 35, 37, 38, 40, 43, 45, 47, 49],
};
export const MAX_VERSION = 40;

/** Antal moduler på en sida för en version. */
export const sizeOf = version => version * 4 + 17;

/** Antal datamoduler (bitar) i en version, efter att mönstren, formatet och versionsfälten är avdragna. */
function rawModules(v) {
  let n = (16 * v + 128) * v + 64;
  if (v >= 2) {
    const a = Math.floor(v / 7) + 2;
    n -= (25 * a - 10) * a - 55;
    if (v >= 7) n -= 36;
  }
  return n;
}

/** Antal databyte (kodord som bär text) i en version och nivå. */
export function dataCodewords(version, ecc) {
  return Math.floor(rawModules(version) / 8) - ECC_PER_BLOCK[ecc][version] * BLOCKS[ecc][version];
}

/** Hur många byte text som ryms i en version och nivå (byte-läge: 4 bitar läge, 8 eller 16 bitar längd, sedan byten). */
export function byteCapacity(version, ecc) {
  const head = 4 + (version <= 9 ? 8 : 16);
  return Math.floor((dataCodewords(version, ecc) * 8 - head) / 8);
}

// ---------- Reed–Solomon över GF(256), polynomet 0x11D ----------
const EXP = new Uint8Array(512), LOG = new Uint8Array(256);
for (let i = 0, x = 1; i < 255; i++) {
  EXP[i] = x; LOG[x] = i;
  x <<= 1; if (x & 0x100) x ^= 0x11D;
}
for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
const mul = (a, b) => (a && b ? EXP[LOG[a] + LOG[b]] : 0);

/** Generatorpolynomet av grad n (koefficienterna utan den ledande 1, högsta graden först). */
function generator(n) {
  let g = [1];
  for (let i = 0; i < n; i++) {
    const next = new Array(g.length + 1).fill(0);
    for (let j = 0; j < g.length; j++) { next[j] ^= g[j]; next[j + 1] ^= mul(g[j], EXP[i]); }
    g = next;
  }
  return g.slice(1);
}

/** Resten vid division av data med generatorn: felkorrigeringsorden för ett block. */
function remainder(data, n) {
  const g = generator(n), rest = new Array(n).fill(0);
  for (const byte of data) {
    const f = byte ^ rest.shift();
    rest.push(0);
    if (f) for (let i = 0; i < n; i++) rest[i] ^= mul(g[i], f);
  }
  return rest;
}

// ---------- Datat: bitar, block, sammanflätning ----------
const utf8 = text => [...new TextEncoder().encode(text)];

function dataBits(bytes, version, capacityBytes) {
  const bits = [];
  const put = (value, length) => { for (let i = length - 1; i >= 0; i--) bits.push((value >>> i) & 1); };
  put(0b0100, 4);
  put(bytes.length, version <= 9 ? 8 : 16);
  for (const b of bytes) put(b, 8);
  const total = capacityBytes * 8;
  put(0, Math.min(4, total - bits.length)); // avslutaren
  put(0, (8 - (bits.length % 8)) % 8);
  for (let pad = 0xEC; bits.length < total; pad ^= 0xEC ^ 0x11) put(pad, 8);
  const out = [];
  for (let i = 0; i < bits.length; i += 8) out.push(parseInt(bits.slice(i, i + 8).join(''), 2));
  return out;
}

/** Datakodorden delas i block, felkorrigeringen läggs till per block och allt flätas ihop i den ordning som avläsaren förväntar sig. */
function interleave(data, version, ecc) {
  const blocks = BLOCKS[ecc][version], eccLen = ECC_PER_BLOCK[ecc][version];
  const raw = Math.floor(rawModules(version) / 8);
  const short = blocks - (raw % blocks), shortLen = Math.floor(raw / blocks);
  const parts = [];
  for (let i = 0, at = 0; i < blocks; i++) {
    const len = shortLen - eccLen + (i < short ? 0 : 1);
    const chunk = data.slice(at, at + len);
    at += len;
    parts.push({ data: chunk, ecc: remainder(chunk, eccLen) });
  }
  const out = [];
  const longest = Math.max(...parts.map(p => p.data.length));
  for (let i = 0; i < longest; i++) for (const p of parts) if (i < p.data.length) out.push(p.data[i]);
  for (let i = 0; i < eccLen; i++) for (const p of parts) out.push(p.ecc[i]);
  return out;
}

// ---------- Rutnätet ----------
/** Mittpunkterna för justeringsmönstren (rader och kolumner), i stigande ordning. */
export function alignmentPositions(version) {
  if (version === 1) return [];
  const n = Math.floor(version / 7) + 2, size = sizeOf(version);
  const step = version === 32 ? 26 : Math.ceil((version * 4 + 4) / (n * 2 - 2)) * 2;
  const out = [6];
  for (let i = 0, pos = size - 7; i < n - 1; i++, pos -= step) out.splice(1, 0, pos);
  return out;
}

const bch = (value, poly, degree) => {
  let rem = value;
  for (let i = 0; i < degree; i++) rem = (rem << 1) ^ ((rem >>> (degree - 1)) * poly);
  return rem;
};
const formatWord = (ecc, mask) => (((ECC[ecc].bits << 3) | mask) << 10 | (bch((ECC[ecc].bits << 3) | mask, 0x537, 10) & 0x3FF)) ^ 0x5412;
const versionWord = version => (version << 12) | (bch(version, 0x1F25, 12) & 0xFFF);

const MASKS = [
  (r, c) => (r + c) % 2 === 0,
  (r) => r % 2 === 0,
  (r, c) => c % 3 === 0,
  (r, c) => (r + c) % 3 === 0,
  (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0,
  (r, c) => ((r * c) % 2) + ((r * c) % 3) === 0,
  (r, c) => (((r * c) % 2) + ((r * c) % 3)) % 2 === 0,
  (r, c) => (((r + c) % 2) + ((r * c) % 3)) % 2 === 0,
];

/** Rutnät med mönstren ritade; `fixed` märker de moduler som aldrig bär data eller maskas. */
function frame(version) {
  const size = sizeOf(version);
  const modules = Array.from({ length: size }, () => new Array(size).fill(false));
  const fixed = Array.from({ length: size }, () => new Array(size).fill(false));
  const set = (r, c, dark) => { if (r >= 0 && c >= 0 && r < size && c < size) { modules[r][c] = dark; fixed[r][c] = true; } };
  for (let i = 0; i < size; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); } // tidsmönstren
  const finder = (r0, c0) => {
    for (let dr = -4; dr <= 4; dr++) for (let dc = -4; dc <= 4; dc++) {
      const d = Math.max(Math.abs(dr), Math.abs(dc));
      set(r0 + dr, c0 + dc, d !== 4 && d !== 2); // 7×7 med en ljus ring i 5×5 och en ljus kant utanför
    }
  };
  finder(3, 3); finder(3, size - 4); finder(size - 4, 3);
  const at = alignmentPositions(version);
  for (const r of at) for (const c of at) {
    if ((r === 6 && c === 6) || (r === 6 && c === at[at.length - 1]) || (r === at[at.length - 1] && c === 6)) continue; // hörnen har sökmönster
    for (let dr = -2; dr <= 2; dr++) for (let dc = -2; dc <= 2; dc++) set(r + dr, c + dc, Math.max(Math.abs(dr), Math.abs(dc)) !== 1);
  }
  // Platserna för formatet och versionen reserveras (ljusa tills de skrivs)
  for (let i = 0; i < 9; i++) if (i !== 6) { set(8, i, false); set(i, 8, false); } // rad och kolumn 6 är tidsmönstren
  for (let i = 0; i < 8; i++) { set(8, size - 1 - i, false); set(size - 1 - i, 8, false); }
  if (version >= 7) for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) { set(i, size - 11 + j, false); set(size - 11 + j, i, false); }
  set(size - 8, 8, true); // den mörka modulen
  return { modules, fixed, size };
}

function placeData(f, codewords) {
  const { modules, fixed, size } = f;
  let i = 0;
  const bits = codewords.length * 8;
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let n = 0; n < size; n++) for (let j = 0; j < 2; j++) {
      const c = right - j, up = ((right + 1) & 2) === 0, r = up ? size - 1 - n : n;
      if (fixed[r][c]) continue;
      if (i < bits) modules[r][c] = ((codewords[i >>> 3] >>> (7 - (i & 7))) & 1) === 1;
      i++; // resten (för versioner med överblivna moduler) är ljus
    }
  }
}

function writeFormat(f, ecc, mask, version) {
  const { modules, size } = f;
  const word = formatWord(ecc, mask);
  const bit = i => ((word >>> i) & 1) === 1;
  for (let i = 0; i <= 5; i++) modules[i][8] = bit(i);
  modules[7][8] = bit(6); modules[8][8] = bit(7); modules[8][7] = bit(8);
  for (let i = 9; i < 15; i++) modules[8][14 - i] = bit(i);
  for (let i = 0; i < 8; i++) modules[8][size - 1 - i] = bit(i);
  for (let i = 8; i < 15; i++) modules[size - 15 + i][8] = bit(i);
  modules[size - 8][8] = true;
  if (version >= 7) {
    const v = versionWord(version);
    for (let i = 0; i < 18; i++) {
      const dark = ((v >>> i) & 1) === 1, a = size - 11 + (i % 3), b = Math.floor(i / 3);
      modules[b][a] = dark; modules[a][b] = dark;
    }
  }
}

/** Straffpoäng enligt standarden (regel 1–4): ju lägre, desto lättare att läsa. */
export function penalty(modules) {
  const size = modules.length;
  let score = 0;
  const finderLike = line => {
    let n = 0;
    for (let i = 0; i + 11 <= line.length; i++) {
      const s = line.slice(i, i + 11).map(x => (x ? 1 : 0)).join('');
      if (s === '10111010000' || s === '00001011101') n++;
    }
    return n;
  };
  for (let a = 0; a < 2; a++) {
    for (let i = 0; i < size; i++) {
      const line = a === 0 ? modules[i] : modules.map(row => row[i]);
      let run = 1;
      for (let j = 1; j <= size; j++) {
        if (j < size && line[j] === line[j - 1]) run++;
        else { if (run >= 5) score += 3 + (run - 5); run = 1; }
      }
      score += finderLike(line) * 40;
    }
  }
  for (let r = 0; r < size - 1; r++) for (let c = 0; c < size - 1; c++) {
    const v = modules[r][c];
    if (v === modules[r][c + 1] && v === modules[r + 1][c] && v === modules[r + 1][c + 1]) score += 3;
  }
  let dark = 0;
  for (const row of modules) for (const v of row) if (v) dark++;
  const percent = (dark * 100) / (size * size);
  score += Math.floor(Math.abs(percent - 50) / 5) * 10;
  return score;
}

/**
 * Kodar `text` (UTF-8, byte-läge) som en QR-kod.
 *   ecc      'M' (standard, drygt 15 % av kodorden kan vara skadade) eller 'L' (7 %, rymmer mer)
 *   version  minsta version att börja leta från (standard 1); den första som rymmer texten används
 *   mask     0–7 för att tvinga en mask (provet gör det); annars väljs den med lägst straff
 * Ger { version, ecc, mask, size, modules } där modules[rad][kolumn] är true för mörk. Kastar Error när texten inte ryms i version 40.
 */
export function encodeQr(text, { ecc = 'M', version: minVersion = 1, mask = null } = {}) {
  if (!ECC[ecc]) throw new Error(`Okänd felkorrigeringsnivå: ${ecc}`);
  const bytes = utf8(String(text));
  let version = minVersion;
  while (version <= MAX_VERSION && byteCapacity(version, ecc) < bytes.length) version++;
  if (version > MAX_VERSION) throw new Error('Texten är för lång för en QR-kod');
  const codewords = interleave(dataBits(bytes, version, dataCodewords(version, ecc)), version, ecc);
  let best = null;
  for (let m = 0; m < 8; m++) {
    if (mask != null && m !== mask) continue;
    const f = frame(version);
    placeData(f, codewords);
    for (let r = 0; r < f.size; r++) for (let c = 0; c < f.size; c++) if (!f.fixed[r][c] && MASKS[m](r, c)) f.modules[r][c] = !f.modules[r][c];
    writeFormat(f, ecc, m, version);
    const score = penalty(f.modules);
    if (!best || score < best.score) best = { score, mask: m, modules: f.modules };
  }
  return { version, ecc, mask: best.mask, size: sizeOf(version), modules: best.modules };
}

/**
 * Koden för skärmen: M när den ryms i version 9 (den är grövre och lättare att skanna från en projektor), annars L, som rymmer mer.
 * Ger null när länken är för lång för båda, så att anroparen kan visa bara länken.
 */
export function encodeForScreen(text) {
  try {
    const m = encodeQr(text, { ecc: 'M' });
    if (m.version <= 9) return m;
    return encodeQr(text, { ecc: 'L' });
  } catch { return null; }
}

/**
 * SVG för rutnätet: mörka moduler på en ljus botten med tyst zon runt (4 moduler, standardens minimum; utan den går koden inte att
 * skanna mot en mörk sida). Färgerna kommer ur klasserna qr-bg och qr-fg i css/style.css (variablerna --qr-dark och --qr-light).
 * Modulerna är en enda sökväg av vågräta strimlor, så att filen blir liten och inga sömmar syns. `label` blir textalternativet.
 */
export function qrSvg(qr, { quiet = 4, label = '' } = {}) {
  const n = qr.size + quiet * 2;
  let path = '';
  for (let r = 0; r < qr.size; r++) {
    for (let c = 0; c < qr.size; c++) {
      if (!qr.modules[r][c]) continue;
      let end = c;
      while (end + 1 < qr.size && qr.modules[r][end + 1]) end++;
      path += `M${c + quiet} ${r + quiet}h${end - c + 1}v1h${-(end - c + 1)}z`;
      c = end;
    }
  }
  const esc = s => String(s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  return `<svg xmlns="http://www.w3.org/2000/svg" class="qr-svg" viewBox="0 0 ${n} ${n}" role="img" aria-label="${esc(label)}" shape-rendering="crispEdges">`
    + `<rect class="qr-bg" width="${n}" height="${n}"/><path class="qr-fg" d="${path}"/></svg>`;
}
