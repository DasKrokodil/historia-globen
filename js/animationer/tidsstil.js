// Tidsålderns bildteknik för slagen (#4925): samma skulpterade trupper och samma mark, men allt ritas som väggmålning (antiken), handskrift
// (medeltiden), kopparstick (tidigmodern tid), litografi (1800-talet), svartvitt foto (världskrigen) eller blekt färgfilm (efter 1945). Stilen är ett
// uttryck för tiden, inte en kopia av en bild. Den läggs i materialens skuggning, så att figurer, mark och föremål alltid hör ihop.
// Vilken stil ett slag har står i dess fil (style). Beslut: docs/beslut/2026-12-25-slag-stil-efter-tidsalder-4925.md
import { THREE } from '../globe.js';
import { yta } from '../figurer-ytor.js';

/** papper, blad (bladets kant), linje (konturens färg och bredd, 0 = ingen), rok (rökens två toner), sidor (sidornas färger). */
export const STILAR = {
  mural: { nr: 0, papper: '#d9c29a', blad: '#8d7350', linje: ['#3a1f16', 0.011], rok: ['#efe2c4', '#a58c68'], sidor: ['#a4432c', '#2f6470'], mark: { grass: '#a9a06a', sand: '#cfa470', earth: '#b98f5c', snow: '#e2dac6', sea: '#5f8f92' } },
  manuscript: { nr: 1, papper: '#eadcb8', blad: '#c9a85a', linje: ['#2a1a12', 0.012], rok: ['#f3ead2', '#b9a988'], sidor: ['#b3282d', '#24509a'], mark: { grass: '#8fa766', sand: '#e3d3a4', earth: '#bd9b68', snow: '#ece6d6', sea: '#5b86a8' } },
  engraving: { nr: 2, papper: '#e9dfc6', blad: '#d5c8a8', linje: ['#1d1713', 0.007], rok: ['#f0e8d4', '#8f8674'], sidor: ['#b0402f', '#2f659c'], mark: { grass: '#ded8b8', sand: '#e6d8b4', earth: '#dccba6', snow: '#eee8da', sea: '#cdd6cf' } },
  lithograph: { nr: 3, papper: '#e6d9bd', blad: '#efe6d0', linje: ['#2d2620', 0.004], rok: ['#efe7d6', '#8d8577'], sidor: ['#b5402f', '#2c5a92'], mark: { grass: '#9ea877', sand: '#d8bd8a', earth: '#b89a70', snow: '#e8e4da', sea: '#7f9fa6' } },
  photo: { nr: 4, papper: '#d8d3c8', blad: '#ece7da', linje: ['#111111', 0], rok: ['#dcd9d2', '#4b4946'], sidor: ['#8f897a', '#4d535c'], mark: { grass: '#7c7a70', sand: '#aaa498', earth: '#6f6a60', snow: '#d2d0ca', sea: '#343c42' } },
  film: { nr: 5, papper: '#d9cdb6', blad: '#efe9dc', linje: ['#111111', 0], rok: ['#d8cfc2', '#5b534b'], sidor: ['#8b8352', '#6c5a48'], mark: { grass: '#8a8a58', sand: '#cda873', earth: '#9a7a55', snow: '#dcdad4', sea: '#4f7d86' } },
};

// Skuggningen i skärmens koordinater: strecken och kornen är lika stora hur nära kameran än går. px är skärmpixlar per punkt
const GLSL = /* glsl */`
uniform float uPx; uniform vec3 uBlek;
float slh(vec2 p){ p = fract(p * vec2(0.1031, 0.1130)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float slb(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(slh(i), slh(i + vec2(1, 0)), f.x), mix(slh(i + vec2(0, 1)), slh(i + vec2(1, 1)), f.x), f.y); }
float slj(vec3 c){ return dot(c, vec3(0.299, 0.587, 0.114)); }
vec3 slstil(vec3 b, float l, vec2 p){
#if STIL == 0
  float t = l > 0.6 ? 1.02 : (l > 0.36 ? 0.92 : 0.78);
  vec3 c = b * t; float n = slb(p * 0.09) * 0.6 + slb(p * 0.31) * 0.4;
  return mix(c, vec3(0.86, 0.77, 0.61), 0.14 + 0.62 * smoothstep(0.54, 0.82, n)) * (0.95 + 0.08 * slh(floor(p)));
#elif STIL == 1
  float t = l > 0.52 ? 1.06 : 0.74, g = slj(b);
  b = clamp(mix(vec3(g), b, 1.45), 0.0, 1.0);
  return mix(b * t, vec3(0.92, 0.86, 0.72), 0.06 + 0.12 * slb(p * 0.22));
#elif STIL == 2
  float g = slj(b), L = clamp(g * 0.55 + l * 0.75 - 0.12, 0.0, 1.0), v = slb(p * 0.05);
  float a = 0.5 + 0.5 * sin((p.x * 0.8 + p.y + v * 5.0) * 2.35), q = 0.5 + 0.5 * sin((p.x - p.y * 0.8) * 2.35);
  float s = smoothstep(L - 0.12, L + 0.42, a) * smoothstep(0.92, 0.45, L) + 0.75 * smoothstep(L + 0.05, L + 0.5, q) * smoothstep(0.55, 0.25, L);
  vec3 ton = vec3(0.925, 0.885, 0.79) * mix(vec3(1.0), clamp(b / max(g, 0.2), 0.55, 1.45), 0.62) * (0.5 + 0.54 * smoothstep(0.12, 0.72, g));
  return mix(ton, vec3(0.13, 0.1, 0.085), clamp(s, 0.0, 1.0) * 0.8);
#elif STIL == 3
  float L = slj(b) * (0.52 + 0.8 * l), n = slh(floor(p * 1.7)) * 0.5 + slb(p * 0.9) * 0.5;
  vec3 ton = mix(vec3(0.93, 0.88, 0.77), b * 1.22, 0.7) * (0.8 + 0.28 * l);
  return mix(vec3(0.2, 0.17, 0.145), ton, clamp(smoothstep(n * 0.5 - 0.2, n * 0.5 + 0.34, L * 1.3) * 0.75 + 0.25, 0.0, 1.0));
#elif STIL == 4
  float g = slj(b) * (0.34 + 0.92 * l); g = smoothstep(0.02, 0.98, g * 1.04) * 0.93 + 0.045;
  return (g + (slh(floor(p * 1.1)) - 0.5) * 0.11) * vec3(1.0, 0.972, 0.915);
#else
  vec3 c = b * (0.48 + 0.66 * l); c = mix(vec3(slj(c)), c, 0.86) * 0.84 + vec3(0.115, 0.085, 0.075);
  return c + (slh(floor(p * 1.1)) - 0.5) * 0.055;
#endif
}`;

/** Hur mörkt det är: 0 dag, 1 natt. Scenen sätter värdet, alla material läser det. */
export const natt = { value: 0 };
/** Animationens tid i sekunder, för de små rörelserna i en trupp som står stilla. */
export const tid = { value: 0 };

/** Sidans fana: en trekant för den första sidan och en fyrkant för den andra, så att de skiljs åt utan färg. x, y är stångens fot och h höjden. */
function ritaFana(g, stil, sida, x, y, h) {
  const b = h * 0.62, t = y - h; g.save(); g.lineJoin = 'round';
  const duk = () => { g.beginPath(); if (sida) g.rect(x, t, b * 0.86, h * 0.5); else { g.moveTo(x, t); g.lineTo(x + b, t + h * 0.27); g.lineTo(x, t + h * 0.54); g.closePath(); } };
  g.strokeStyle = 'rgba(16,14,12,0.9)'; g.lineWidth = h * 0.16; g.beginPath(); g.moveTo(x, y); g.lineTo(x, t); g.stroke(); duk(); g.stroke();
  g.strokeStyle = '#f3ead6'; g.lineWidth = h * 0.075; g.beginPath(); g.moveTo(x, y); g.lineTo(x, t); g.stroke(); duk(); g.stroke(); g.fillStyle = STILAR[stil].sidor[sida]; g.fill(); g.restore();
}
export function fana(stil, sida, px) {
  const c = document.createElement('canvas'); c.width = Math.round(px * 0.9); c.height = px; ritaFana(c.getContext('2d'), stil, sida, px * 0.14, px * 0.94, px * 0.84); return c;
}

/** Lägger stilen på ett material. gang: trupper som går (aLiv: frö, lutning framåt, stöt framåt, levande eller föremål; aGang: fas, steglängd, hur mycket som syns (resten bleknar mot blek, markens färg), ryttare); mark: marken, vars egen textur redan är ritad i stilen. */
export function stila(material, stil, { gang = false, mark = false, kontur = 0, blek = '#ccbb99' } = {}) {
  const nr = STILAR[stil].nr;
  material.customProgramCacheKey = () => `slag-${nr}-${+gang}-${+mark}-${kontur > 0}`;
  material.onBeforeCompile = s => {
    s.uniforms.uPx = { value: Math.min(2, window.devicePixelRatio || 1) }; s.uniforms.uBlek = { value: new THREE.Color(blek).convertLinearToSRGB() }; s.uniforms.uKontur = { value: kontur };
    s.uniforms.uNatt = natt; s.uniforms.uTid = tid;
    if (gang) s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      attribute vec4 aGang; attribute vec4 aLiv; uniform float uTid; varying float vSyns; uniform float uKontur;`).replace('#include <begin_vertex>', `#include <begin_vertex>
      vSyns = aGang.z;
      ${kontur ? 'transformed += normalize(normal) * uKontur;' : ''}
      if (aLiv.w > 0.5) { // En levande kropp: ben med knän, en överkropp som lutar och vrider sig, och små rörelser även när den står stilla
        float hast = aGang.w, fas = aGang.x, st = aGang.y, fro = aLiv.x, still = 1.0 - min(1.0, st * 2.0), hoft = mix(0.72, 0.5, hast), larben = mix(0.34, 0.23, hast);
        float sida = clamp(position.x / 0.05, -1.0, 1.0), mitt = step(abs(position.x), mix(0.2, 0.13, hast)) * step(position.z, mix(0.2, 0.5, hast));
        float f = fas + hast * (position.z > 0.0 ? 0.0 : 2.5) + hast * sida * 0.35, hall = mix(sida, 1.0, hast), d = (hoft - transformed.y) * mitt;
        if (d > 0.0) {
          float a = sin(f) * hall * st * 0.95, b = max(0.0, cos(f) * hall) * st * 1.7, l = min(d, larben), e = d - l;
          transformed.z += sin(a) * l + sin(a - b) * e; transformed.y = hoft - cos(a) * l - cos(a - b) * e;
        }
        transformed.y += abs(cos(fas)) * 0.045 * st * (1.0 + hast);
        if (hast < 0.5) { // armarna med vapen och sköld: var och en håller sitt på sitt sätt, svänger i gången och höjer i striden
          float bort = abs(position.x), arm = smoothstep(0.165, 0.2, bort) * step(position.y < 0.74 ? 0.2 : 0.0, bort), h = position.x < 0.0 ? 1.0 : -1.0, fri = aLiv.w > 1.5 ? 0.12 : 1.0;
          float v = arm * fri * ((h > 0.0 ? fract(fro * 5.1) - 0.45 : (fract(fro * 9.7) - 0.5) * 0.6) * 0.5 + h * sin(fas) * st * 0.32 + 0.05 * sin(uTid * 1.1 + fro * 33.0) - max(0.0, aLiv.z) * (h > 0.0 ? 0.75 : 0.15)), ca = cos(v), sa = sin(v);
          vec2 q = transformed.yz - vec2(1.07, 0.0); transformed.yz = vec2(1.07, 0.0) + vec2(ca * q.x - sa * q.y, sa * q.x + ca * q.y);
        }
        float kropp = mix(0.74, 0.7, hast), u = max(0.0, transformed.y - kropp), over = smoothstep(kropp, kropp + 0.12, position.y) * (hast > 0.5 ? step(position.z, 0.22) + step(0.13, abs(position.x)) * step(0.22, position.z) : 1.0);
        float vrid = (sin(fas) * st * 0.3 * (1.0 - hast) + still * 0.16 * sin(uTid * 0.8 + fro * 41.0)) * over, c = cos(vrid), s = sin(vrid);
        transformed.xz = mat2(c, -s, s, c) * transformed.xz;
        float huvud = smoothstep(1.17, 1.24, position.y) * step(length(position.xz), 0.2) * (1.0 - hast), hv = huvud * 0.55 * sin(uTid * 0.55 + fro * 63.0), hc = cos(hv), hs = sin(hv);
        transformed.xz = mat2(hc, -hs, hs, hc) * transformed.xz;
        transformed.z += u * (aLiv.y + 0.03 * sin(uTid * 1.3 + fro * 17.0)) * over + aLiv.z * 0.2 * smoothstep(0.7, 1.05, position.y) * over;
        transformed.y -= u * abs(aLiv.y) * 0.3 * over;
        transformed.x += (0.02 * sin(uTid * 0.9 + fro * 29.0) * still + (fro - 0.5) * 0.05) * u * over;
      }
      #ifdef USE_COLOR
      vColor.rgb *= 0.8 + 0.4 * fract(aLiv.x * 7.3); vColor.rgb *= vec3(1.0 + 0.1 * (fract(aLiv.x * 13.7) - 0.5), 1.0, 1.0 - 0.14 * (fract(aLiv.x * 13.7) - 0.5)); // kläderna är inte nya och inte lika
      #endif
`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      #define STIL ${nr}
      uniform float uNatt;
      ${gang ? 'varying float vSyns;' : ''}${GLSL}`).replace('#include <dithering_fragment>', `
      vec2 slp = gl_FragCoord.xy / uPx;
      ${gang ? 'if (vSyns < 0.02) discard;' : ''}
      ${kontur ? '' : `vec3 slf = pow(max(diffuseColor.rgb, 0.0), vec3(0.4545));
      float sll = dot(normalize(normal), normalize(vec3(-0.5, 0.72, 0.5))) * 0.5 + 0.5;
      ${mark ? `gl_FragColor.rgb = ${nr >= 4 ? 'slstil(slf, 0.62 + (sll - 0.62) * 1.5, slp)' : nr === 2 ? 'mix(slf, slstil(slf, 0.72 + (sll - 0.8) * 1.6, slp), 0.55)' : 'slf * (0.93 + (sll - 0.8) * 0.9)'};` : 'gl_FragColor.rgb = slstil(slf, sll, slp);'}`}
      ${gang ? 'gl_FragColor.rgb = mix(uBlek, gl_FragColor.rgb, vSyns);' : ''}
      gl_FragColor.rgb *= mix(vec3(1.0), vec3(0.36, 0.42, 0.62), uNatt);`);
  };
  return material;
}

// ---------- Bladet: marken och marginalen, ritade i stilen ----------
const fyll = (g, w, h, r, n, gor) => { for (let i = 0; i < n; i++) gor(r() * w, r() * h, r, i); };
const rgba = (hex, a) => { const c = parseInt(hex.slice(1), 16); return `rgba(${c >> 16},${(c >> 8) & 255},${c & 255},${a})`; };

/**
 * Markens textur. bild: { x0, y0, x1, y1 } är marken i canvasens bildpunkter innanför marginalen; xy gör om skissens enheter till bildpunkter;
 * vatten: ytor och floder. Kanten är ojämn och tonar ut, så att bladet inte ser ut som en bricka.
 */
export function blad(stil, { W, H, kant, underlag, xy, enhet, terrang, fro = 7 }) {
  const S = STILAR[stil], farg = S.mark[underlag] ?? S.mark.earth;
  return yta(W, H, (g, w, h, r) => {
    const x0 = kant, y0 = kant, b = w - 2 * kant, d = h - 2 * kant;
    g.fillStyle = S.papper; g.fillRect(0, 0, w, h);
    fyll(g, w, h, r, 900, (x, y) => { g.fillStyle = r() > 0.5 ? rgba(S.blad, 0.05) : 'rgba(255,250,235,0.05)'; const s = 10 + 60 * r(); g.beginPath(); g.ellipse(x, y, s, s * 0.6, r() * 3, 0, 7); g.fill(); });
    g.save(); g.beginPath(); g.rect(x0, y0, b, d); g.clip();
    if (S.nr === 2) { g.fillStyle = rgba(farg, 0.75); g.fillRect(x0, y0, b, d); } else { g.fillStyle = farg; g.fillRect(x0, y0, b, d); }
    // Bakåt (norrut) blir marken ljusare, som i en bild med djup
    const djup = g.createLinearGradient(0, y0, 0, y0 + d); djup.addColorStop(0, rgba(S.papper, 0.5)); djup.addColorStop(0.45, rgba(S.papper, 0.08)); djup.addColorStop(1, 'rgba(30,20,10,0.12)'); g.fillStyle = djup; g.fillRect(x0, y0, b, d);
    MARK[S.nr](g, { x0, y0, b, d, r, S, farg, underlag });
    for (const t of terrang) vatten(g, S, t, xy, enhet, r, underlag);
    g.restore();
    RAM[S.nr](g, { w, h, x0, y0, b, d, r, S, kant });
    // Ytterkanten: riven eller flagnad
    g.globalCompositeOperation = 'destination-out'; const hack = S.nr === 0 ? 26 : S.nr < 3 ? 7 : 0;
    if (hack) for (let i = 0; i < 520; i++) { const v = r() * 4, s = hack * (0.3 + r()) * (S.nr === 0 && r() > 0.93 ? 2.4 : 1), [x, y] = v < 1 ? [v * w, 0] : v < 2 ? [w, (v - 1) * h] : v < 3 ? [(v - 2) * w, h] : [0, (v - 3) * h]; g.beginPath(); g.ellipse(x, y, s, s * (0.5 + r()), r() * 3, 0, 7); g.fill(); }
  }, fro);
}
const HAV = u => u === 'sea';
/** Markens mönster per stil. */
const MARK = [
  // Väggmålning: puts med fläckar, sprickor och tuvor av tre penseldrag
  (g, { x0, y0, b, d, r, S, underlag }) => {
    fyll(g, b, d, r, 420, (x, y) => { g.fillStyle = r() > 0.5 ? rgba(S.papper, 0.12) : 'rgba(90,50,25,0.07)'; const s = 8 + 46 * r(); g.beginPath(); g.ellipse(x0 + x, y0 + y, s, s * 0.45, r() * 3, 0, 7); g.fill(); });
    g.lineCap = 'round';
    if (HAV(underlag)) for (let y = y0 + 16; y < y0 + d; y += 26) { g.strokeStyle = 'rgba(232,222,190,0.34)'; g.lineWidth = 3; g.beginPath(); for (let x = x0; x <= x0 + b; x += 6) g.lineTo(x, y + 6 * Math.sin(x / 13 + y)); g.stroke(); }
    else fyll(g, b, d, r, 130, (x, y) => { g.strokeStyle = underlag === 'grass' ? 'rgba(74,84,40,0.55)' : 'rgba(110,62,30,0.4)'; g.lineWidth = 2.6; for (const k of [-1, 0, 1]) { g.beginPath(); g.moveTo(x0 + x + k * 2, y0 + y); g.quadraticCurveTo(x0 + x + k * 5, y0 + y - 9, x0 + x + k * 11, y0 + y - 15 - 4 * r()); g.stroke(); } });
    g.strokeStyle = 'rgba(70,42,24,0.38)'; g.lineWidth = 1.3;
    for (let i = 0; i < 13; i++) { let x = x0 + r() * b, y = y0 + r() * d, v = r() * 7; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 16; k++) { v += (r() - 0.5) * 1.3; x += Math.cos(v) * 17; y += Math.sin(v) * 13; g.lineTo(x, y); } g.stroke(); }
  },
  // Handskrift: jämn färg, tuvor med blad och små blommor
  (g, { x0, y0, b, d, r, underlag }) => {
    fyll(g, b, d, r, 260, (x, y) => { g.fillStyle = r() > 0.5 ? 'rgba(255,246,214,0.08)' : 'rgba(60,50,20,0.06)'; const s = 12 + 40 * r(); g.beginPath(); g.ellipse(x0 + x, y0 + y, s, s * 0.4, 0, 0, 7); g.fill(); });
    if (HAV(underlag)) for (let y = y0 + 12; y < y0 + d; y += 22) for (let x = x0 + (y % 44 > 22 ? 0 : 16); x < x0 + b; x += 32) { g.strokeStyle = 'rgba(238,236,214,0.6)'; g.lineWidth = 2.2; g.beginPath(); g.arc(x, y, 12, Math.PI * 1.05, Math.PI * 1.95); g.stroke(); }
    else fyll(g, b, d, r, 190, (x, y) => { g.strokeStyle = underlag === 'grass' ? 'rgba(48,78,34,0.72)' : 'rgba(104,78,38,0.5)'; g.lineWidth = 2; for (const k of [-2, -1, 0, 1, 2]) { g.beginPath(); g.moveTo(x0 + x, y0 + y); g.quadraticCurveTo(x0 + x + k * 3, y0 + y - 8, x0 + x + k * 6, y0 + y - 12 + Math.abs(k) * 2); g.stroke(); } if (r() > 0.72 && underlag === 'grass') { g.fillStyle = r() > 0.5 ? '#c8453b' : '#f0e6c8'; g.beginPath(); g.arc(x0 + x, y0 + y - 13, 3, 0, 7); g.fill(); } });
  },
  // Kopparstick: korta parallella streck och tuvor i svart
  (g, { x0, y0, b, d, r, underlag }) => {
    g.strokeStyle = 'rgba(34,26,20,0.62)'; g.lineWidth = 1.1;
    if (HAV(underlag)) for (let y = y0 + 6; y < y0 + d; y += 7) { g.beginPath(); let pa = false; for (let x = x0; x < x0 + b; x += 5) { const yy = y + 1.8 * Math.sin(x / 19 + y * 1.7); if (r() > 0.94) pa = !pa; if (pa) g.lineTo(x, yy); else g.moveTo(x, yy); } g.stroke(); }
    else {
      fyll(g, b, d, r, 520, (x, y) => { const n = 4 + r() * 7 | 0, l = 12 + 22 * r(); for (let k = 0; k < n; k++) { g.beginPath(); g.moveTo(x0 + x + k * 1.5, y0 + y + k * 4); g.lineTo(x0 + x + l + k * 1.5 + r() * 6, y0 + y + k * 4 - 2); g.stroke(); } });
      if (underlag !== 'sand') fyll(g, b, d, r, 170, (x, y) => { for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(x0 + x + k, y0 + y); g.lineTo(x0 + x + k * 4, y0 + y - 9 - 3 * r()); g.stroke(); } });
    }
  },
  // Litografi: krita i två toner
  (g, { x0, y0, b, d, r, underlag }) => {
    fyll(g, b, d, r, 700, (x, y) => { g.fillStyle = r() > 0.5 ? 'rgba(236,226,200,0.13)' : 'rgba(62,54,40,0.09)'; const s = 14 + 60 * r(); g.beginPath(); g.ellipse(x0 + x, y0 + y, s, s * 0.3, 0, 0, 7); g.fill(); });
    fyll(g, b, d, r, 26000, (x, y) => { g.fillStyle = r() > 0.55 ? 'rgba(46,38,30,0.24)' : 'rgba(246,238,216,0.2)'; g.fillRect(x0 + x, y0 + y, 1.6, 1.6); });
    fyll(g, b, d, r, HAV(underlag) ? 900 : 520, (x, y) => { g.strokeStyle = `rgba(52,46,32,${0.2 + 0.25 * r()})`; g.lineWidth = 1.6; g.beginPath(); if (HAV(underlag)) { g.moveTo(x0 + x, y0 + y); g.quadraticCurveTo(x0 + x + 14, y0 + y - 5, x0 + x + 30, y0 + y); } else { g.moveTo(x0 + x, y0 + y); g.lineTo(x0 + x + (r() - 0.5) * 8, y0 + y - 8 - 7 * r()); } g.stroke(); });
  },
  // Foto och film: mark med fläckar, grus och spår
  ...[0, 1].map(() => (g, { x0, y0, b, d, r, underlag }) => {
    fyll(g, b, d, r, 1500, (x, y) => { const s = 6 + 70 * r() * r(); g.fillStyle = r() > 0.52 ? 'rgba(236,228,208,0.09)' : 'rgba(24,20,14,0.1)'; g.beginPath(); g.ellipse(x0 + x, y0 + y, s, s * 0.45, r() * 0.6, 0, 7); g.fill(); });
    fyll(g, b, d, r, 15000, (x, y) => { g.fillStyle = r() > 0.5 ? 'rgba(20,16,12,0.2)' : 'rgba(240,232,214,0.16)'; const s = 0.8 + 2.4 * r() * r(); g.fillRect(x0 + x, y0 + y, s * 1.6, s); });
    if (HAV(underlag)) fyll(g, b, d, r, 2600, (x, y) => { g.strokeStyle = r() > 0.55 ? `rgba(220,226,224,${0.07 + 0.16 * r()})` : 'rgba(10,18,24,0.16)'; g.lineWidth = 1 + r() * 1.6; g.beginPath(); g.moveTo(x0 + x, y0 + y); g.quadraticCurveTo(x0 + x + 10, y0 + y - 4, x0 + x + 12 + 26 * r(), y0 + y); g.stroke(); });
  }),
];
/** Vatten, vägar och murars grund i terrängen, i samma teknik. */
function vatten(g, S, t, xy, enhet, r, underlag) {
  const linje = (p, bredd, stil) => { g.strokeStyle = stil; g.lineWidth = bredd; g.lineJoin = g.lineCap = 'round'; g.beginPath(); p.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](...xy(q))); g.stroke(); };
  const mjukt = p => p.flatMap((q, i) => (i && i < p.length - 1 ? [0.25, 0.5, 0.75].map(u => { const a = p[i - 1].map((v, k) => (v + q[k]) / 2), c = p[i + 1].map((v, k) => (v + q[k]) / 2); return a.map((v, k) => (1 - u) ** 2 * v + 2 * u * (1 - u) * q[k] + u * u * c[k]); }) : [q]));
  const bla = S.mark.sea, bl = S.linje[0];
  if (t.kind === 'river') {
    const p = mjukt(t.points), b = (t.width ?? 3) * enhet;
    linje(p, b + 5, rgba(bl, S.nr < 3 ? 0.75 : 0.25)); linje(p, b, bla);
    for (const k of [-0.22, 0.2]) linje(p.map(([x, y], i) => [x + k * (t.width ?? 3) * 0.7, y + k * (t.width ?? 3) * 0.7 + 0.25 * Math.sin(i * 2.1)]), 1.8, S.nr === 2 ? rgba(bl, 0.55) : 'rgba(240,236,214,0.42)');
  } else if (t.kind === 'line') linje(mjukt(t.points), (t.width ?? 1.6) * enhet, rgba(S.nr === 2 ? '#f2ead4' : '#d8c496', 0.62));
  else if (t.kind === 'trench') { // skyttegrav: en mörk, bruten linje med uppkastad jord på båda sidor
    const p = t.points.flatMap((q, i) => { if (!i) return [q]; const a = t.points[i - 1], n = Math.max(2, Math.round(Math.hypot(q[0] - a[0], q[1] - a[1]) / 3.2)); return Array.from({ length: n }, (_, k) => { const u = (k + 1) / n, v = (k % 2 ? 0.8 : -0.8); return [a[0] + (q[0] - a[0]) * u, a[1] + (q[1] - a[1]) * u + v]; }); }), b = (t.width ?? 1.2) * enhet;
    linje(p, b * 2.3, rgba(S.mark.sand, 0.55)); linje(p, b, 'rgba(26,22,18,0.9)'); linje(p.map(([x, y]) => [x, y - 0.25]), b * 0.35, 'rgba(110,100,84,0.6)');
  } else if (t.kind === 'area') {
    const ytan = () => { g.beginPath(); t.points.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](...xy(q))); g.closePath(); };
    ytan(); g.fillStyle = t.ground ? S.mark[t.ground] : bla; g.fill(); g.strokeStyle = rgba(bl, S.nr < 3 ? 0.7 : 0.3); g.lineWidth = 3; g.stroke();
    if (!t.ground || t.ground !== underlag) { g.save(); ytan(); g.clip(); const X = t.points.map(q => xy(q)[0]), Y = t.points.map(q => xy(q)[1]), x0 = Math.min(...X), y0 = Math.min(...Y); MARK[S.nr](g, { x0, y0, b: Math.max(...X) - x0, d: Math.max(...Y) - y0, r, S, farg: bla, underlag: t.ground ?? 'sea' }); g.restore(); }
  }
}
/** Marginalen per stil. */
const RAM = [
  // Bård av band och trappsteg
  (g, { x0, y0, b, d }) => { for (const [u, c, l] of [[6, '#6a3423', 10], [17, '#d9c29a', 9], [27, '#2f6470', 8]]) { g.strokeStyle = c; g.lineWidth = l; g.strokeRect(x0 - u, y0 - u, b + 2 * u, d + 2 * u); } },
  // Guldram med slinga i marginalen
  (g, { x0, y0, b, d, r, w, h, kant }) => {
    g.strokeStyle = '#2a1a12'; g.lineWidth = 15; g.strokeRect(x0 - 6, y0 - 6, b + 12, d + 12); g.strokeStyle = '#c79a35'; g.lineWidth = 10; g.strokeRect(x0 - 6, y0 - 6, b + 12, d + 12); g.strokeStyle = 'rgba(255,238,170,0.8)'; g.lineWidth = 2; g.strokeRect(x0 - 8, y0 - 8, b + 16, d + 16);
    const slinga = (ax, ay, bx, by) => { const l = Math.hypot(bx - ax, by - ay), n = Math.round(l / 5), [ux, uy] = [(bx - ax) / l, (by - ay) / l], pa = i => { const s = i / n * l, q = Math.sin(s / 38) * kant * 0.17; return [ax + ux * s - uy * q, ay + uy * s + ux * q]; };
      g.strokeStyle = '#3f5a35'; g.lineWidth = 2.6; g.beginPath(); for (let i = 0; i <= n; i++) g.lineTo(...pa(i)); g.stroke();
      for (let i = 4; i < n; i += 6) { const [x, y] = pa(i), sid = i % 12 ? 1 : -1, v = Math.atan2(uy, ux) + sid * 1.2; g.fillStyle = ['#24509a', '#b3282d', '#4e7a3c', '#c79a35'][(i / 6 | 0) % 4]; g.strokeStyle = '#2a1a12'; g.lineWidth = 1.2; g.beginPath(); g.ellipse(x + Math.cos(v) * 11, y + Math.sin(v) * 11, 8, 4.2, v, 0, 7); g.fill(); g.stroke(); } };
    const m = kant * 0.42; slinga(m, m, w - m, m); slinga(w - m, m, w - m, h - m); slinga(w - m, h - m, m, h - m); slinga(m, h - m, m, m);
  },
  // Plåtens avtryck och dubbla linjer
  (g, { x0, y0, b, d }) => { g.strokeStyle = 'rgba(29,23,19,0.85)'; g.lineWidth = 3; g.strokeRect(x0 - 2, y0 - 2, b + 4, d + 4); g.lineWidth = 1.2; g.strokeRect(x0 - 10, y0 - 10, b + 20, d + 20); g.strokeStyle = 'rgba(120,105,80,0.35)'; g.lineWidth = 6; g.strokeRect(x0 - 30, y0 - 30, b + 60, d + 60); },
  // En tunn tonplatta, papperet utanför
  (g, { x0, y0, b, d }) => { g.strokeStyle = 'rgba(45,38,32,0.7)'; g.lineWidth = 2; g.strokeRect(x0 - 1, y0 - 1, b + 2, d + 2); },
  // Fotopapper: vit kant och mörkare hörn
  ...['12,10,8', '40,18,8'].map(c => (g, { x0, y0, b, d }) => { const v = g.createRadialGradient(x0 + b / 2, y0 + d / 2, d * 0.45, x0 + b / 2, y0 + d / 2, b * 0.62); v.addColorStop(0, `rgba(${c},0)`); v.addColorStop(1, `rgba(${c},0.5)`); g.fillStyle = v; g.fillRect(x0, y0, b, d); }),
];

/** Röken i stilen: tecknade moln med kontur i de tryckta stilarna, mjuk rök i foto och film. */
export const rok = (stil, fro) => yta(128, 128, (g, w, h, r) => {
  const S = STILAR[stil], bollar = Array.from({ length: 13 }, () => { const v = r() * 6.28, u = Math.sqrt(r()) * w * 0.24; return [w / 2 + Math.cos(v) * u, h / 2 + Math.sin(v) * u * 0.8, w * (0.1 + 0.09 * r())]; });
  if (S.nr < 3) {
    g.fillStyle = S.linje[0]; for (const [x, y, s] of bollar) { g.beginPath(); g.arc(x, y, s + 2.2, 0, 7); g.fill(); }
    for (const [x, y, s] of bollar) { g.fillStyle = S.rok[0]; g.beginPath(); g.arc(x, y, s, 0, 7); g.fill(); }
    g.strokeStyle = S.rok[1]; g.lineWidth = S.nr === 2 ? 1.2 : 2; for (const [x, y, s] of bollar) { g.beginPath(); g.arc(x, y, s * 0.7, 0.3, 2.2); g.stroke(); if (S.nr === 2) { g.beginPath(); g.arc(x, y, s * 0.45, 0.3, 2); g.stroke(); } }
  } else for (let i = 0; i < 44; i++) { const [x, y, s] = bollar[i % 13], q = g.createRadialGradient(x, y, 0, x, y, s * 1.5); q.addColorStop(0, rgba(S.rok[y > h * 0.55 ? 1 : 0], 0.3)); q.addColorStop(1, rgba(S.rok[0], 0)); g.fillStyle = q; g.fillRect(0, 0, w, h); }
}, fro);
export const STILNAMN = Object.keys(STILAR);
