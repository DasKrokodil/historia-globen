#!/usr/bin/env node
// Webbläsarstyrning för användartestet (förstudien docs/forstudier/2026-12-11-anvandartest-med-personaagenter.md).
//
// En vilande Chromium (daemon) hålls igång av `forbered.mjs`; personan styr den med korta kommandon:
//   ./ut.mjs skarm | tryck X Y | tryckpa "text" | svep X1 Y1 X2 Y2 | rulla X Y DY | skriv "text" | tangent Tab
//          | fokus | trad | bakat | ladda | vanta MS | slut
// Pausloggen (#3577): `matning/pauser.json` skrivs vid varje `vanta` och vid `slut`: när pausrutan visades, hur länge den stod och vad den sa.
// Allt personan gör loggas i matning/handlingar.jsonl (döda klick, träffytor, konsolfel). Loggen är instrumentets, inte personans.
// Inga nya beroenden: Playwright finns redan (tests/webblasare.mjs).
import { createRequire } from 'node:module';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { enhetsprofil } from './enheter.mjs';
import { mat } from './matt.mjs';
import { installeraPauslogg } from './foljmatt.mjs';
import { sammanfattaPauser } from './foljtolkning.mjs';

const require = createRequire(import.meta.url);
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml' };

function arg(argv, namn, standard) { const i = argv.indexOf(`--${namn}`); return i >= 0 ? argv[i + 1] : standard; }
function slumpare(frö) { let a = frö >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// ---------- Daemon ----------
async function daemon(argv) {
  const run = path.resolve(arg(argv, 'run'));
  const site = path.resolve(arg(argv, 'site'));
  const enhet = arg(argv, 'enhet', 'dator');
  const språk = arg(argv, 'sprak', 'sv');
  const frö = Number(arg(argv, 'seed', '1'));
  const profil = enhetsprofil(enhet);
  const jitter = Number(arg(argv, 'jitter', profil.puls ? '8' : '0'));
  const bara_text = argv.includes('--bara-text');
  const troskel = { tryck: profil.puls ? 44 : 24, text: 12 };
  const slump = slumpare(frö);
  const bilddir = path.join(run, 'bild');
  const mattdir = path.join(run, 'matning');
  fs.mkdirSync(bilddir, { recursive: true });
  fs.mkdirSync(mattdir, { recursive: true });

  // Statisk server för sidans byggda kopia (ingen tillgång till något annat)
  const server = http.createServer((req, res) => {
    let p = decodeURIComponent(req.url.split('?')[0]);
    if (p.endsWith('/')) p += 'index.html';
    const fil = path.join(site, p);
    if (!fil.startsWith(site) || !fs.existsSync(fil) || fs.statSync(fil).isDirectory()) { res.writeHead(404); res.end('saknas'); return; }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(fil)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    fs.createReadStream(fil).pipe(res);
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const sajtPort = server.address().port;
  const bas = `http://127.0.0.1:${sajtPort}/`;

  const { chromium } = require('playwright');
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ ...profil.ctx, locale: språk === 'sv' ? 'sv-SE' : språk, reducedMotion: argv.includes('--lugn-rorelse') ? 'reduce' : 'no-preference' });
  const page = await ctx.newPage();
  const cdp = await ctx.newCDPSession(page);
  const synfel = arg(argv, 'synfel', '');
  if (synfel) await cdp.send('Emulation.setEmulatedVisionDeficiency', { type: synfel }); // protanopia, deuteranopia, tritanopia, achromatopsia
  const konsol = [];
  page.on('console', (m) => { if (m.type() === 'error') konsol.push(m.text().slice(0, 200)); });
  page.on('pageerror', (e) => konsol.push('SIDFEL ' + e.message.slice(0, 200)));
  // Utskriftsdialogen och urklippet syns inte i en huvudlös webbläsare. Instrumentet räknar anropen (personan ser inget av det),
  // så att "ingen synlig reaktion" kan skiljas från "ingen reaktion alls".
  await page.addInitScript(() => {
    window.__ut = { print: 0, urklipp: 0 };
    const p0 = window.print; window.print = function () { window.__ut.print++; try { return p0.apply(this, arguments); } catch { /* huvudlös */ } };
    if (navigator.clipboard && navigator.clipboard.writeText) { const w0 = navigator.clipboard.writeText.bind(navigator.clipboard); navigator.clipboard.writeText = (t) => { window.__ut.urklipp++; return w0(t).catch(() => {}); }; }
  });
  await page.addInitScript(installeraPauslogg); // loggar när pausrutan syns (matning/pauser.json); sidans egen kod rörs inte
  await page.goto(bas + (arg(argv, 'start', '') || ''), { waitUntil: 'load' });
  await page.waitForTimeout(5000);

  let steg = 0;
  const logg = fs.createWriteStream(path.join(mattdir, 'handlingar.jsonl'), { flags: 'a' });
  const t0 = Date.now();

  const signatur = () => page.evaluate(() => `${location.href}|${document.body.innerHTML.length}|${document.querySelectorAll('[hidden]').length}|${document.querySelectorAll('[aria-expanded="true"]').length}|${document.querySelectorAll('[aria-pressed="true"]').length}|${document.querySelectorAll('[aria-selected="true"]').length}|${(document.getElementById('event-list')||{}).innerText?.length}|${document.scrollingElement.scrollTop}`);
  const vid = (x, y) => page.evaluate(([px, py]) => {
    const el = document.elementFromPoint(px, py);
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { tagg: el.tagName.toLowerCase(), id: el.id || undefined, text: (el.getAttribute('aria-label') || el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 40), storlek: `${Math.round(r.width)}×${Math.round(r.height)}` };
  }, [x, y]);

  async function skärmbild() {
    const fil = path.join(bilddir, `steg-${String(steg).padStart(3, '0')}-${String(Date.now() - t0).padStart(6, '0')}.png`);
    // Skärmbilden är exakt det en besökare ser (inget mätlager i bilden).
    await page.screenshot({ path: fil, scale: 'css' }); // samma koordinatsystem som tryck (pilotens första körning tryckte fel i en dubbelt så stor bild)
    return path.relative(run, fil);
  }

  async function touchSvep(x1, y1, x2, y2, ms = 450) {
    const n = 12;
    const pkt = (x, y) => [{ x, y, id: 1 }];
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: pkt(x1, y1) });
    for (let i = 1; i <= n; i++) {
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: pkt(x1 + ((x2 - x1) * i) / n, y1 + ((y2 - y1) * i) / n) });
      await page.waitForTimeout(ms / n);
    }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  }

  const med_jitter = (x, y) => {
    if (!jitter) return [x, y];
    const a = slump() * Math.PI * 2, r = Math.sqrt(slump()) * jitter;
    return [Math.min(page.viewportSize().width - 1, Math.max(0, x + Math.cos(a) * r)), Math.min(page.viewportSize().height - 1, Math.max(0, y + Math.sin(a) * r))];
  };

  async function handling(cmd, args, utför) {
    steg++;
    const innan = await signatur().catch(() => '');
    const konsolFöre = konsol.length;
    let mål = null, notis;
    const info = await utför((m) => { mål = m; }).catch((e) => { notis = String(e.message || e).split('\n')[0]; return null; });
    await page.waitForTimeout(700);
    const efter = await signatur().catch(() => '');
    const ut = await page.evaluate(() => window.__ut).catch(() => null);
    const post = { steg, t: Date.now() - t0, cmd, args, sidans_anrop_hittills: ut, mål: info?.mål ?? mål, möjligt_dött_klick: ['tryck', 'tryckpa'].includes(cmd) && info?.mål && info.mål.tagg !== 'canvas' && innan === efter, nya_konsolfel: konsol.slice(konsolFöre), notis };
    logg.write(JSON.stringify(post) + '\n');
    return { notis, info };
  }

  // Pausloggen: sidans egen klocka (ms sedan sidan laddades). Skrivs om varje gång, så att den finns även om körningen avbryts.
  async function skrivPauser() {
    const slutT = await page.evaluate(() => Math.round(performance.now())).catch(() => null);
    const logg_ = await page.evaluate(() => window.__pauser || []).catch(() => []);
    fs.writeFileSync(path.join(mattdir, 'pauser.json'), JSON.stringify({ pauser: sammanfattaPauser(logg_, slutT ?? undefined), logg: logg_ }, null, 1));
  }

  const kommandon = {
    async skarm() { steg++; logg.write(JSON.stringify({ steg, t: Date.now() - t0, cmd: 'skarm' }) + '\n'); return { bild: await skärmbild() }; },
    async tryck({ x, y }) {
      const [px, py] = med_jitter(x, y);
      const r = await handling('tryck', [x, y], async () => {
        const mål = await vid(px, py);
        if (profil.puls) await page.touchscreen.tap(px, py); else await page.mouse.click(px, py);
        return { mål };
      });
      return { bild: await skärmbild(), notis: r.notis };
    },
    async tryckpa({ text }) {
      const r = await handling('tryckpa', [text], async () => {
        const kandidater = page.locator('button, a, summary, [role=button], [role=tab], label, input').filter({ hasText: new RegExp(text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i') });
        const n = await kandidater.count();
        for (let i = 0; i < n; i++) {
          const el = kandidater.nth(i);
          if (!(await el.isVisible().catch(() => false))) continue;
          const b = await el.boundingBox();
          if (!b || b.x + b.width <= 0 || b.y + b.height <= 0 || b.x >= page.viewportSize().width || b.y >= page.viewportSize().height) continue;
          const [px, py] = med_jitter(b.x + b.width / 2, b.y + b.height / 2);
          const mål = await vid(px, py);
          if (profil.puls) await page.touchscreen.tap(px, py); else await page.mouse.click(px, py);
          return { mål };
        }
        throw new Error(`ingen synlig knapp eller länk med texten "${text}"`);
      });
      return { bild: await skärmbild(), notis: r.notis };
    },
    async svep({ x1, y1, x2, y2 }) {
      const r = await handling('svep', [x1, y1, x2, y2], async () => {
        const mål = await vid(x1, y1);
        if (profil.puls) await touchSvep(x1, y1, x2, y2);
        else { await page.mouse.move(x1, y1); await page.mouse.down(); await page.mouse.move(x2, y2, { steps: 12 }); await page.mouse.up(); }
        return { mål };
      });
      return { bild: await skärmbild(), notis: r.notis };
    },
    async rulla({ x, y, dy }) {
      const r = await handling('rulla', [x, y, dy], async () => { await page.mouse.move(x, y); await page.mouse.wheel(0, dy); return { mål: await vid(x, y) }; });
      return { bild: await skärmbild(), notis: r.notis };
    },
    async skriv({ text }) { const r = await handling('skriv', [text], async () => { await page.keyboard.type(text, { delay: 40 }); return {}; }); return { bild: await skärmbild(), notis: r.notis }; },
    async tangent({ tangent }) { const r = await handling('tangent', [tangent], async () => { await page.keyboard.press(tangent); return {}; }); return { bild: await skärmbild(), notis: r.notis }; },
    async bakat() { const r = await handling('bakat', [], async () => { await page.goBack(); return {}; }); return { bild: await skärmbild(), notis: r.notis }; },
    async ladda() { const r = await handling('ladda', [], async () => { await page.reload({ waitUntil: 'load' }); await page.waitForTimeout(4000); return {}; }); return { bild: await skärmbild(), notis: r.notis }; },
    async ga({ url }) {
      const r = await handling('ga', [url], async () => { const mål = url.startsWith('http') ? url : bas + url.replace(/^\//, ''); if (!mål.startsWith(bas)) throw new Error('bara sidans egen adress'); await page.goto(mål, { waitUntil: 'load' }); await page.waitForTimeout(4000); return {}; });
      return { bild: await skärmbild(), notis: r.notis };
    },
    async vanta({ ms }) { await page.waitForTimeout(Math.min(Number(ms) || 1000, 15000)); await skrivPauser(); return { bild: await skärmbild() }; },
    async fokus() { return { fokus: await page.evaluate(() => { const e = document.activeElement; if (!e || e === document.body) return 'ingenting har fokus'; return `${e.tagName.toLowerCase()} "${(e.getAttribute('aria-label') || e.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 60)}"`; }) }; },
    async trad() { return { trad: (await page.locator('body').ariaSnapshot().catch((e) => 'ej tillgängligt: ' + e.message)).slice(0, 12000) }; },
    async matt() { return { matt: await page.evaluate(mat, troskel) }; },
    async slut() {
      logg.end();
      await skrivPauser();
      const rader = fs.readFileSync(path.join(mattdir, 'handlingar.jsonl'), 'utf8').trim().split('\n').map((r) => JSON.parse(r));
      const sammanfattning = { enhet, språk, frö, jitter, handlingar: rader.length, möjliga_döda_klick: rader.filter((r) => r.möjligt_dött_klick).length, konsolfel: konsol.length, tid_s: Math.round((Date.now() - t0) / 1000), sista_mått: await page.evaluate(mat, troskel).catch(() => null) };
      fs.writeFileSync(path.join(mattdir, 'sammanfattning.json'), JSON.stringify(sammanfattning, null, 1));
      setTimeout(async () => { await browser.close().catch(() => {}); server.close(); process.exit(0); }, 200);
      return { slut: true, handlingar: rader.length };
    },
  };

  const styr = http.createServer(async (req, res) => {
    let body = '';
    for await (const c of req) body += c;
    try {
      const { cmd, ...a } = JSON.parse(body || '{}');
      if (bara_text && cmd === 'skarm') { res.end(JSON.stringify({ fel: 'den här körningen har ingen skärmbild; använd trad och fokus' })); return; }
      const f = kommandon[cmd];
      if (!f) { res.end(JSON.stringify({ fel: `okänt kommando ${cmd}` })); return; }
      const ut = await f(a);
      if (bara_text && ut.bild) delete ut.bild;
      res.end(JSON.stringify(ut));
    } catch (e) { res.end(JSON.stringify({ fel: String(e.message || e).split('\n')[0] })); }
  });
  await new Promise((r) => styr.listen(0, '127.0.0.1', r));
  fs.writeFileSync(path.join(run, 'daemon.json'), JSON.stringify({ port: styr.address().port, sajt: bas, enhet, vy: page.viewportSize() }));
}

// ---------- Klient ----------
async function klient(argv) {
  const [cmd, ...r] = argv;
  const run = process.env.UT_RUN || process.cwd();
  const d = JSON.parse(fs.readFileSync(path.join(run, 'daemon.json'), 'utf8'));
  const n = (s) => Number(s);
  const kartor = {
    skarm: () => ({}), tryck: () => ({ x: n(r[0]), y: n(r[1]) }), tryckpa: () => ({ text: r.join(' ') }),
    svep: () => ({ x1: n(r[0]), y1: n(r[1]), x2: n(r[2]), y2: n(r[3]) }), rulla: () => ({ x: n(r[0]), y: n(r[1]), dy: n(r[2]) }),
    skriv: () => ({ text: r.join(' ') }), tangent: () => ({ tangent: r[0] }), bakat: () => ({}), ladda: () => ({}), ga: () => ({ url: r[0] }),
    vanta: () => ({ ms: n(r[0]) }), fokus: () => ({}), trad: () => ({}), matt: () => ({}), slut: () => ({}),
  };
  if (!kartor[cmd]) { console.error('Kommandon: skarm | tryck X Y | tryckpa "text" | svep X1 Y1 X2 Y2 | rulla X Y DY | skriv "text" | tangent TANGENT | fokus | trad | bakat | ladda | vanta MS | slut'); process.exit(2); }
  const svar = await new Promise((ok, fel) => {
    const q = http.request({ host: '127.0.0.1', port: d.port, method: 'POST', timeout: 90000 }, (s) => { let b = ''; s.on('data', (c) => (b += c)); s.on('end', () => ok(JSON.parse(b))); });
    q.on('error', fel); q.end(JSON.stringify({ cmd, ...kartor[cmd]() }));
  });
  if (svar.fel) { console.log('FEL: ' + svar.fel); process.exit(1); }
  if (svar.notis) console.log('Obs: ' + svar.notis);
  if (svar.bild) console.log(`Skärmbild: ${svar.bild}  (skärmen är ${d.vy.width}×${d.vy.height} px; koordinater räknas från övre vänstra hörnet)`);
  for (const k of ['fokus', 'trad']) if (svar[k]) console.log(svar[k]);
  if (svar.matt) console.log(JSON.stringify(svar.matt, null, 1));
  if (svar.slut) console.log(`Klart. ${svar.handlingar} handlingar.`);
}

const [, , förstaArg, ...resten] = process.argv;
if (förstaArg === '--daemon') daemon(resten).catch((e) => { console.error(e); process.exit(1); });
else klient([förstaArg, ...resten]).catch((e) => { console.error('FEL: ' + e.message); process.exit(1); });
