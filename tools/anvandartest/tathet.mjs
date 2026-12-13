#!/usr/bin/env node
// Täthetsmätning (#3502, steg 1: mät). Kompletterar kollisionskartan (kollisionskarta.mjs) med det den inte mäter:
//   a) överlapp mellan kluster (ringar med siffror), etiketter och medaljer på Alla händelser, per enhet, år och karta (glob/Platt)
//   b) hur stor del av ytan som kort, paneler, rader, kluster och etiketter täcker, per kategori
//   c) om bilderna på Visste du?-kortet tar plats från eller täcker faktatexten (tre lägen i mobilens ark)
//   d) om årtalsrutan bryts på två rader, särskilt vid f.Kr.
// Ren mätning: ändrar ingenting i sidan utom att den klickar som en besökare. Ingen agent i loopen.
//   node tools/anvandartest/tathet.mjs --site <byggd sida> --ut <mapp> [--enheter iphone13,ipad,dator] [--ar "1945,1325,1250 f.Kr."]  ("start" = inget hopp, sidan som vid ett första besök)
//        [--delar ab,c,d] [--lagen start,alla-händelser,alla-händelser-platt,alla-händelser+samtidigt]
// --ar tar år som i "Hoppa till år" ("1945", "2500 f.Kr."); skriv inom citationstecken om det innehåller blanksteg.
// Allt körs i Chromium (inte riktig Safari) och WebGL ritas utan grafikkort. Medaljerna på globen är WebGL och räknas inte;
// medaljerna i Platt karta ritas på en 2D-duk och fångas när de ritas (se medaljer nedan).
import { createRequire } from 'node:module';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { enhetsprofil } from './enheter.mjs';

const require = createRequire(import.meta.url);
const arg = (n, s) => { const i = process.argv.indexOf(`--${n}`); return i >= 0 ? process.argv[i + 1] : s; };
const site = path.resolve(arg('site'));
const ut = path.resolve(arg('ut'));
const enheter = arg('enheter', 'iphone13,ipad,dator').split(',');
const år = arg('ar', '1945,1325,1250 f.Kr.').split(',').map((s) => s.trim());
const delar = arg('delar', 'ab,c,d').split(',');
const lagen = arg('lagen', 'start,alla-händelser,alla-händelser-platt,alla-händelser+samtidigt').split(',');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml' };
fs.mkdirSync(path.join(ut, 'bild'), { recursive: true });

const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
  const f = path.join(site, p);
  if (!f.startsWith(site) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-cache' }); fs.createReadStream(f).pipe(res);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const bas = `http://127.0.0.1:${server.address().port}/`;

// Samma hjälpare som kollisionskarta.mjs (kopierade, så att den filen förblir orörd): öppna en knapp som kan ligga i Meny eller Mer
async function klicka(page, sel) {
  const syns = async () => page.locator(sel).first().isVisible().catch(() => false);
  if (!(await syns())) for (const via of ['#more-toggle', '#btn-more']) {
    if (await page.locator(via).first().isVisible().catch(() => false)) { await page.locator(via).first().click({ timeout: 3000 }).catch(() => {}); await page.waitForTimeout(500); }
    if (await syns()) break;
  }
  if (!(await syns())) return false;
  await page.locator(sel).first().click({ timeout: 3000 }).catch(() => {});
  await page.waitForTimeout(900);
  return true;
}
// Året som en besökare sätter det: "Hoppa till år". Efteråt står sidans eget årtal i #year-big och #year-era.
async function hoppaTillÅr(page, text) {
  if (text === 'start') return true; // inget hopp: sidan som den står vid ett första besök (1325)
  if (!(await klicka(page, '#year-jump'))) return false;
  await page.locator('#jump-input').fill(text);
  await page.locator('#jump-input').press('Enter');
  await page.waitForTimeout(1200);
  return true;
}
async function allaHändelser(page) {
  if (!(await klicka(page, '#btn-layers'))) return false;
  const chip = page.locator('.view-chip[data-view="standard"]').first();
  if (!(await chip.isVisible().catch(() => false))) return false;
  await chip.click({ timeout: 3000 }).catch(() => {});
  await page.waitForTimeout(1200);
  await page.keyboard.press('Escape'); await page.waitForTimeout(500);
  if (await page.locator('#layer-menu').isVisible().catch(() => false)) { await page.locator('#btn-layers').click({ timeout: 3000 }).catch(() => {}); await page.waitForTimeout(600); }
  return (await page.locator('.view-chip[data-view="standard"][aria-pressed="true"]').count()) > 0;
}
const LÄGEN = {
  start: async () => true,
  'alla-händelser': (p) => allaHändelser(p),
  'alla-händelser-platt': async (p) => {
    if (!(await allaHändelser(p)) || !(await klicka(p, '#btn-flat'))) return false;
    await p.waitForTimeout(1500); return true;
  },
  'alla-händelser+samtidigt': async (p) => (await allaHändelser(p)) && (await klicka(p, '#btn-panel')),
};

// Fångar medaljerna som Platt karta ritar (2D-duk, drawImage med kvadratisk ruta); WebGL-medaljerna på globen går inte att fånga så.
const fånga = () => {
  window.__medaljer = { bild: 0, per: [] };
  const dI = CanvasRenderingContext2D.prototype.drawImage, cR = CanvasRenderingContext2D.prototype.clearRect;
  CanvasRenderingContext2D.prototype.clearRect = function (...a) {
    if (this.canvas?.id === 'flat-canvas') { window.__medaljer.bild++; window.__medaljer.per[window.__medaljer.bild] = []; }
    return cR.apply(this, a);
  };
  CanvasRenderingContext2D.prototype.drawImage = function (img, ...a) {
    if (this.canvas?.id === 'flat-canvas' && a.length === 4 && Math.abs(a[2] - a[3]) < 0.01 && a[2] >= 6 && a[2] <= 100) (window.__medaljer.per[window.__medaljer.bild] ??= []).push({ x: a[0], y: a[1], w: a[2], h: a[3] });
    return dI.call(this, img, ...a);
  };
};

// Körs i sidan. Mäter överlapp (a) och täckning (b). Ändrar ingenting.
function matTäthet() {
  const vw = window.innerWidth, vh = window.innerHeight;
  const synlig = (el) => { try { return el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }); } catch { return true; } };
  const rutaAv = (el) => { const r = el.getBoundingClientRect(); return { x0: r.left, y0: r.top, x1: r.right, y1: r.bottom }; };
  const klipp = (r) => ({ x0: Math.max(0, r.x0), y0: Math.max(0, r.y0), x1: Math.min(vw, r.x1), y1: Math.min(vh, r.y1) });
  const tom = (r) => r.x1 - r.x0 <= 1 || r.y1 - r.y0 <= 1;
  const rutor = (sel) => [...document.querySelectorAll(sel)].filter((el) => synlig(el)).map((el) => ({ el, r: rutaAv(el) })).filter(({ r }) => !tom(klipp(r)));
  const skär = (a, b) => { const w = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0), h = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0); return w > 4 && h > 4 ? w * h : 0; };
  const par = (A, B, samma) => { let n = 0; for (let i = 0; i < A.length; i++) for (let j = samma ? i + 1 : 0; j < B.length; j++) if (skär(A[i].r, B[j].r)) n++; return n; };
  // Andel av en grupps ytor som skärs av en annan grupp
  const delvis = (A, B) => A.filter((a) => B.some((b) => b !== a && !(b.el && a.el && (b.el.contains(a.el) || a.el.contains(b.el))) && skär(a.r, b.r))).length;

  const kluster = rutor('.gcluster');
  const symboler = rutor('.gorigin'); // rikenas och religionernas symboler (knappar på globen och kartan)
  const etiketter = rutor('.glabel').filter(({ el }) => Number(getComputedStyle(el).opacity) > 0.05);
  const medaljer = (window.__medaljer ? [...window.__medaljer.per].reverse().find((l) => l && l.length) ?? [] : []);
  const duk = document.getElementById('flat-canvas');
  const dukR = duk && synlig(duk) ? duk.getBoundingClientRect() : null;
  const med = dukR ? medaljer.map((m) => ({ el: null, r: { x0: dukR.left + m.x, y0: dukR.top + m.y, x1: dukR.left + m.x + m.w, y1: dukR.top + m.y + m.h } })).filter(({ r }) => !tom(klipp(r))) : [];

  // Fast ram: det som alltid ligger över kartan. Kort och paneler: det som öppnas och stängs.
  const GRUPPER = {
    'Visste du?-kortet': '#funfact', 'Samtidigt-panelen': '#panel', 'Faktaruta': '#detail', 'Fokusraden': '#focus-bar',
    'Just nu-raden': '#just-nu', 'Tillbaka-raden': '#jump-back', 'Turkort': '#tour-card', 'Teckenförklaringar': '#religion-legend, #empire-legend, #timeline-legend',
    'Kluster (ringar med siffror)': '.gcluster', 'Etiketter': '.glabel',
    'Fast ram: årtal, rubrik, knappar': '.brand, #year-jump, #year-segment, .top-actions > .chip-btn, .top-actions .action-group, #year-tip',
    'Fast ram: tidsreglage': '.timebar',
  };
  const N = 4, gw = Math.ceil(vw / N), gh = Math.ceil(vh / N);
  const rastra = (lista) => { const g = new Uint8Array(gw * gh); for (const { r } of lista) { const c = klipp(r); for (let y = Math.floor(c.y0 / N); y < Math.ceil(c.y1 / N); y++) for (let x = Math.floor(c.x0 / N); x < Math.ceil(c.x1 / N); x++) if (x >= 0 && y >= 0 && x < gw && y < gh) g[y * gw + x] = 1; } return g; };
  const andel = (g) => { let s = 0; for (const v of g) s += v; return Math.round((s / g.length) * 1000) / 10; };
  const täckning = {}, raster = {};
  for (const [namn, sel] of Object.entries(GRUPPER)) { const l = rutor(sel); if (l.length) { raster[namn] = rastra(l); täckning[namn] = andel(raster[namn]); } }
  const union = (namn) => { const g = new Uint8Array(gw * gh); for (const n of namn) if (raster[n]) for (let i = 0; i < g.length; i++) if (raster[n][i]) g[i] = 1; return g; };
  const kortNamn = ['Visste du?-kortet', 'Samtidigt-panelen', 'Faktaruta', 'Fokusraden', 'Just nu-raden', 'Tillbaka-raden', 'Turkort', 'Teckenförklaringar'];
  const ramNamn = ['Fast ram: årtal, rubrik, knappar', 'Fast ram: tidsreglage'];
  const kort = union(kortNamn), ram = union(ramNamn), kl = union(['Kluster (ringar med siffror)']), et = union(['Etiketter']);
  const allt = union(Object.keys(GRUPPER));
  const utanKluster = union([...kortNamn, ...ramNamn, 'Etiketter']);
  // Hur mycket av det som är kort/panel som ligger ovanpå kluster eller etiketter (de syns inte eller går inte att trycka på)
  const dolt = (lista, over) => lista.filter(({ el, r }) => { const c = klipp(r), cx = (c.x0 + c.x1) / 2, cy = (c.y0 + c.y1) / 2; const top = document.elementFromPoint(Math.min(vw - 1, Math.max(0, cx)), Math.min(vh - 1, Math.max(0, cy))); return top && top !== el && !el.contains(top) && !top.contains(el) && !!top.closest(over); }).length;
  // Klustrens träffyta (#3502): ett tryck 22 px från mitten åt fyra håll (elementFromPoint). Ytan är minst 44 px när trycket träffar klustret självt eller
  // något annat som medvetet ligger över (en grannklunga, en etikett, ett kort); den är för liten när bara globen eller kartans duk svarar.
  // Kluster vars mitt täcks av något annat, eller som ligger närmare kanten än 24 px, hoppas över.
  const träffyta = (() => {
    const ut = { provade: 0, hoppade: 0, riktningar_ok: 0, riktningar_totalt: 0, för_liten: [] };
    const bakgrund = (t) => !t || /^(canvas|body|html)$/i.test(t.tagName) || t.id === 'labels';
    for (const { el, r } of kluster) {
      const x = (r.x0 + r.x1) / 2, y = (r.y0 + r.y1) / 2;
      const mitt = document.elementFromPoint(Math.min(vw - 1, Math.max(0, x)), Math.min(vh - 1, Math.max(0, y)));
      if (x < 24 || y < 24 || x > vw - 24 || y > vh - 24 || (mitt !== el && !el.contains(mitt))) { ut.hoppade++; continue; }
      ut.provade++;
      for (const [namn, dx, dy] of [['uppåt', 0, -22], ['nedåt', 0, 22], ['vänster', -22, 0], ['höger', 22, 0]]) {
        ut.riktningar_totalt++;
        const t = document.elementFromPoint(x + dx, y + dy);
        if (t === el || el.contains(t) || !bakgrund(t)) ut.riktningar_ok++; else ut.för_liten.push(`${el.textContent}@${Math.round(r.x0)},${Math.round(r.y0)} ${namn}`);
      }
    }
    return ut;
  })();
  const medlemmar = kluster.map(({ el }) => Number(el.textContent) || 0);
  const kStorlek = kluster.map(({ r }) => Math.round(r.x1 - r.x0));
  const kortKartaRaster = union(kortNamn);
  return {
    vyn: `${vw}×${vh}`,
    kluster: { antal: kluster.length, händelser_i_kluster: medlemmar.reduce((a, b) => a + b, 0), största: Math.max(0, ...medlemmar), diameter_px: kStorlek.length ? `${Math.min(...kStorlek)}–${Math.max(...kStorlek)}` : null },
    träffyta_kluster: träffyta,
    etiketter: { antal: etiketter.length },
    medaljer: { antal: med.length, storlek_px: med.length ? `${Math.round(Math.min(...med.map(({ r }) => r.x1 - r.x0)))}–${Math.round(Math.max(...med.map(({ r }) => r.x1 - r.x0)))}` : null, fångade: !!window.__medaljer },
    överlapp: {
      kluster_kluster: par(kluster, kluster, true), kluster_etikett: par(kluster, etiketter), etikett_etikett: par(etiketter, etiketter, true),
      medalj_medalj: par(med, med, true), medalj_kluster: par(med, kluster), medalj_etikett: par(med, etiketter),
      kluster_som_överlappas: delvis(kluster, [...kluster, ...etiketter]), etiketter_som_överlappas: delvis(etiketter, [...kluster, ...etiketter, ...med]),
      symbol_symbol: par(symboler, symboler, true), symbol_kluster: par(symboler, kluster), symbol_etikett: par(symboler, etiketter), symbol_medalj: par(symboler, med),
    },
    symboler: { antal: symboler.length },
    under_kort: {
      // Kluster och etiketter vars mitt ligger under ett kort, en panel eller en rad (syns inte eller går inte att trycka på)
      kluster: dolt(kluster, '#funfact, #panel, #detail, #focus-bar, #just-nu, #jump-back, .timebar, .top-actions, .masthead, #tour-card'),
      etiketter: dolt(etiketter, '#funfact, #panel, #detail, #focus-bar, #just-nu, #jump-back, .timebar, .top-actions, .masthead, #tour-card'),
    },
    täckning_procent: { ...täckning, 'KORT OCH PANELER (union)': andel(kort), 'FAST RAM (union)': andel(ram), 'KLUSTER (union)': andel(kl), 'ETIKETTER (union)': andel(et), 'ALLT (union)': andel(allt), 'fri yta, utan kluster': Math.round((100 - andel(utanKluster)) * 10) / 10 },
    fri_yta_procent: Math.round((100 - andel(allt)) * 10) / 10,
    kort_i_övre_hälften: (() => { let s = 0, t = 0; for (let y = 0; y < Math.floor(gh / 2); y++) for (let x = 0; x < gw; x++) { t++; if (kortKartaRaster[y * gw + x]) s++; } return Math.round((s / t) * 1000) / 10; })(),
    rutor_kluster: kluster.slice(0, 40).map(({ r, el }) => `${el.textContent}@${Math.round(r.x0)},${Math.round(r.y0)}`),
    etiketttexter: etiketter.slice(0, 14).map(({ el }) => el.textContent.trim().slice(0, 40)),
  };
}

// c) Visste du?-kortet: tar bilderna plats från texten, och täcker något texten? Körs i sidan, mäter kortet i det läge det står i.
function matKort() {
  const vw = window.innerWidth, vh = window.innerHeight;
  const kort = document.getElementById('funfact');
  if (!kort || kort.hidden || !kort.checkVisibility?.()) return { synligt: false };
  const klass = [...kort.classList].filter((c) => /^ff-(s-|has|sym|open)/.test(c)).join(' ');
  const R = (el) => { if (!el || !el.checkVisibility?.()) return null; const r = el.getBoundingClientRect(); return { x0: r.left, y0: r.top, x1: r.right, y1: r.bottom, w: Math.round(r.width), h: Math.round(r.height) }; };
  const skär = (a, b) => { if (!a || !b) return 0; const w = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0), h = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0); return w > 0 && h > 0 ? Math.round(w * h) : 0; };
  const text = document.getElementById('ff-text'), bilder = document.getElementById('ff-pics');
  const k = R(kort), t = R(text), b = R(bilder);
  const lh = text ? parseFloat(getComputedStyle(text).lineHeight) || parseFloat(getComputedStyle(text).fontSize) * 1.3 : 0;
  const totalRader = text ? Math.round(text.scrollHeight / lh) : 0, synligaRader = text && t ? Math.round(Math.min(text.clientHeight, text.scrollHeight) / lh) : 0;
  // Prov: hur många punkter i textens ruta svarar något annat än texten (en bild, tidsreglaget, en knapp)?
  let prov = 0, täckt = 0; const täcktAv = {};
  if (t) for (let i = 0; i < 12; i++) for (let j = 0; j < 3; j++) {
    const x = t.x0 + ((i + 0.5) / 12) * (t.x1 - t.x0), y = t.y0 + ((j + 0.5) / 3) * (t.y1 - t.y0);
    if (x < 0 || y < 0 || x >= vw || y >= vh) continue;
    prov++; const top = document.elementFromPoint(x, y);
    if (top && !text.contains(top) && !top.contains(text)) { täckt++; const n = top.id ? `#${top.id}` : `${top.tagName.toLowerCase()}.${String(top.className).split(' ')[0]}`; täcktAv[n] = (täcktAv[n] ?? 0) + 1; }
  }
  const pics = [...document.querySelectorAll('#ff-pics .ff-pic')].filter((el) => el.checkVisibility?.());
  const kapslar = pics.map((el) => R(el.querySelector('.ff-cap'))).filter(Boolean);
  const tid = R(document.querySelector('.timebar')), knappar = R(document.querySelector('.timebar .controls'));
  return {
    synligt: true, klass, kort: k, bilder: b, text: t,
    antal_bilder: pics.length, antal_bilder_med_foto: pics.filter((el) => el.querySelector('img:not(.ff-reserve-icon)') && !el.classList.contains('ff-reserve')).length,
    text_rader_totalt: totalRader, text_rader_synliga: synligaRader, text_avklippt: text ? text.scrollHeight > text.clientHeight + 1 : false,
    radklämma: text ? getComputedStyle(text).webkitLineClamp : null,
    bild_höjd_px: b?.h ?? 0, text_höjd_px: t?.h ?? 0, kort_höjd_px: k?.h ?? 0,
    bild_andel_av_kort: k && b ? Math.round((b.h / k.h) * 100) : 0,
    kortet_klippt_nedtill: k ? Math.round(Math.max(0, k.y1 - vh)) : 0, kort_scroll: kort.scrollHeight > kort.clientHeight + 1,
    överlapp_bild_text_px2: skär(b, t), överlapp_bildtexter_text_px2: kapslar.reduce((s, c) => s + skär(c, t), 0),
    prov_täckta: `${täckt}/${prov}`, text_synlig_procent: prov ? Math.round(((prov - täckt) / prov) * 100) : null, täcks_av: täcktAv,
    kort_scrolltop: Math.round(kort.scrollTop), knappraden_i_kortet: R(kort.querySelector('.ff-foot')),
    kort_över_tidsreglaget_px2: skär(k, tid), kort_över_knapprad_px2: skär(k, knappar),
    text_sista_rad_nedtill_px: t ? Math.round(vh - t.y1) : null,
    faktatext: text ? text.textContent.trim().slice(0, 60) : '',
  };
}

// d) Årtalsrutan: hur många rader, och i vilken ordning ligger siffran och tideräkningen?
function matÅrtal() {
  const vw = window.innerWidth;
  const stor = document.getElementById('year-big'), era = document.getElementById('year-era'), knapp = document.getElementById('year-jump');
  const R = (el) => { const r = el.getBoundingClientRect(); return { x0: r.left, y0: r.top, x1: r.right, y1: r.bottom, w: Math.round(r.width * 10) / 10, h: Math.round(r.height * 10) / 10 }; };
  const rader = (el) => { const rg = document.createRange(); rg.selectNodeContents(el); return new Set([...rg.getClientRects()].filter((r) => r.width > 0).map((r) => Math.round(r.top))).size; };
  const s = R(stor), e = R(era), k = R(knapp);
  const granne = [...document.querySelectorAll('.top-actions > *, .action-group, .top-actions .chip-btn')].filter((el) => el.checkVisibility?.() && el.getBoundingClientRect().left > k.x1 - 1 && el.getBoundingClientRect().top < k.y1 + 4 && el.getBoundingClientRect().bottom > k.y0 - 4).map((el) => el.getBoundingClientRect().left);
  const seg = document.getElementById('year-segment');
  return {
    siffra: stor.textContent.trim(), era: era.textContent.trim(), era_synlig: era.checkVisibility?.() ?? true,
    rader_i_siffran: rader(stor), rader_i_eran: rader(era),
    era_under_siffran: e.y0 >= s.y1 - 2 && e.w > 0, era_bredvid_siffran: e.w > 0 && e.y0 < s.y1 - 2,
    siffra_ruta: `${s.w}×${s.h}`, era_ruta: `${e.w}×${e.h}`, knapp_ruta: `${k.w}×${k.h}`,
    knapp_höger_kant_px: Math.round(k.x1), närmaste_granne_vänsterkant_px: granne.length ? Math.round(Math.min(...granne)) : null,
    luft_till_granne_px: granne.length ? Math.round(Math.min(...granne) - k.x1) : null,
    knapp_utanför_skärm: k.x1 > vw || k.x0 < 0,
    segment_text: seg && seg.checkVisibility?.() ? seg.textContent.trim().slice(0, 60) : '', segment_rader: seg && seg.checkVisibility?.() ? rader(seg) : 0,
    masthead_höjd_px: Math.round(document.querySelector('.masthead').getBoundingClientRect().height),
  };
}

const { chromium } = require('playwright');
let browser = await chromium.launch();
const resultat = { ab: [], c: [], d: [] };
// Sparar efter varje rad, och startar om webbläsaren om den dött (en hårt belastad maskin kan döda den): inget mätt går förlorat
const spara = () => fs.writeFileSync(path.join(ut, 'tathet.json'), JSON.stringify(resultat, null, 1));
const filnamn = (...d) => d.join('--').replace(/[^a-zåäö0-9+-]/gi, '_');
const ny = async (enhet, fånga_medaljer = true) => {
  const profil = enhetsprofil(enhet);
  if (!browser.isConnected()) browser = await chromium.launch();
  let ctx;
  try { ctx = await browser.newContext({ ...profil.ctx, locale: 'sv-SE' }); } catch { browser = await chromium.launch(); ctx = await browser.newContext({ ...profil.ctx, locale: 'sv-SE' }); }
  if (fånga_medaljer) await ctx.addInitScript(fånga);
  const page = await ctx.newPage();
  const konsol = [];
  page.on('console', (m) => { if (m.type() === 'error') konsol.push(m.text().slice(0, 160)); });
  page.on('pageerror', (e) => konsol.push('SIDFEL ' + e.message.slice(0, 160)));
  return { ctx, page, konsol };
};
const öppna = async (page) => { await page.goto(bas, { waitUntil: 'load' }); await page.waitForTimeout(3500); };

if (delar.includes('ab')) {
  for (const enhet of enheter) for (const y of år) {
    const { ctx, page, konsol } = await ny(enhet);
    for (const läge of lagen) {
      const rad = { enhet, år: y, läge };
      try {
        // Läget 'start' först i varje ny kontext: valet av Alla händelser sparas i localStorage (hg-vy) och ska inte gälla det
        await öppna(page);
        konsol.length = 0;
        rad.år_satt = await hoppaTillÅr(page, y);
        rad.nådd = await LÄGEN[läge](page);
        if (rad.nådd) {
          await page.waitForTimeout(1200);
          rad.mått = await page.evaluate(matTäthet);
          rad.konsolfel = [...konsol];
          const bild = `${filnamn(enhet, y, läge)}.png`;
          await page.screenshot({ path: path.join(ut, 'bild', bild) });
          rad.bild = `bild/${bild}`;
        }
      } catch (e) { rad.nådd = false; rad.fel = String(e.message).split('\n')[0]; }
      resultat.ab.push(rad); spara();
      process.stdout.write(`ab ${enhet} ${y} ${läge}: ${rad.nådd ? 'ok' : 'ej nådd'}\n`);
    }
    await ctx.close().catch(() => {});
  }
}

if (delar.includes('c')) {
  for (const enhet of enheter) for (const y of år) {
    const { ctx, page } = await ny(enhet, false);
    try {
      await öppna(page);
      await hoppaTillÅr(page, y);
      await page.waitForTimeout(1500);
      const smal = await page.evaluate(() => matchMedia('(max-width: 760px)').matches);
      const ursprung = await page.evaluate(() => { const k = document.getElementById('funfact'); return k.hidden ? 'dold' : ([...k.classList].find((c) => /^ff-s-/.test(c))?.slice(5) ?? 'kort'); });
      resultat.c.push({ enhet, år: y, läge: 'ursprung', ursprung, mått: await page.evaluate(matKort) });
      const lägen = smal ? ['closed', 'half', 'full'] : ['kort'];
      for (const l of lägen) {
        const rad = { enhet, år: y, läge: l, smal };
        if (smal) {
          // Handtaget stegar closed → half → full → closed; ställ in läget som besökaren gör
          for (let i = 0; i < 4; i++) {
            const nu = await page.evaluate(() => [...document.getElementById('funfact').classList].find((c) => /^ff-s-/.test(c))?.slice(5));
            if (nu === l) break;
            await page.locator('#ff-handle').click({ timeout: 3000 }).catch(() => {}); await page.waitForTimeout(700);
          }
        }
        // Stega genom de första fyra korten för året (Nästa), så att mer än ett kort mäts
        for (let kortnr = 0; kortnr < 4; kortnr++) {
          const m = await page.evaluate(matKort);
          const r2 = { ...rad, kortnr, mått: m };
          if (kortnr === 0 && m.synligt) { const bild = `${filnamn(enhet, y, 'kort', l)}.png`; await page.screenshot({ path: path.join(ut, 'bild', bild) }); r2.bild = `bild/${bild}`; }
          resultat.c.push(r2); spara();
          const nästa = page.locator('#ff-next');
          if (!(await nästa.isVisible().catch(() => false))) break;
          await nästa.click({ timeout: 3000 }).catch(() => {}); await page.waitForTimeout(700);
        }
        process.stdout.write(`c ${enhet} ${y} ${l}\n`);
        // Tillbaka till första kortet
        await öppna(page); await hoppaTillÅr(page, y); await page.waitForTimeout(1500);
      }
    } catch (e) { resultat.c.push({ enhet, år: y, fel: String(e.message).split('\n')[0] }); }
    await ctx.close().catch(() => {});
  }
}

if (delar.includes('d')) {
  const årtal = ['1325', '2500 f.Kr.', '10000 f.Kr.', '100000 f.Kr.', '2025'];
  for (const enhet of [...new Set([...enheter, 'android'])]) {
    const { ctx, page } = await ny(enhet, false);
    try {
      await öppna(page);
      for (const y of årtal) {
        const rad = { enhet, år: y };
        rad.satt = await hoppaTillÅr(page, y);
        await page.waitForTimeout(600);
        rad.mått = await page.evaluate(matÅrtal);
        const bild = `${filnamn(enhet, 'artal', y)}.png`;
        await page.screenshot({ path: path.join(ut, 'bild', bild), clip: { x: 0, y: 0, width: page.viewportSize().width, height: Math.min(page.viewportSize().height, 170) } });
        rad.bild = `bild/${bild}`;
        resultat.d.push(rad); spara();
        process.stdout.write(`d ${enhet} ${y}: ${rad.mått.siffra} ${rad.mått.era}\n`);
      }
    } catch (e) { resultat.d.push({ enhet, fel: String(e.message).split('\n')[0] }); }
    await ctx.close().catch(() => {});
  }
}

await browser.close().catch(() => {}); server.close();
spara();
console.log('Klart: ' + path.join(ut, 'tathet.json'));
