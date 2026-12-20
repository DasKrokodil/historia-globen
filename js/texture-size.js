// Jordtexturens storlek (#4248, beslut #390): den ekvirektangulära canvasen (arkitekturbeslut 4) används som förut, bara bredden väljs här.
// 4096 × 2048 på vanliga enheter, 2048 × 1024 på telefoner (smal, stående skärm) och på svaga enheter (högst 4 processorkärnor eller
// högst 4 GB minne enligt webbläsaren). Platt vy behåller alltid 4096, eftersom den visar kartan stor. Ren funktion utan three.js,
// så att den går att prova i Node (tests/texture-size.test.mjs).
export const GLOBE_TEXTURE = 4096;
export const SMALL_GLOBE_TEXTURE = 2048;

/** Svag enhet: webbläsaren uppger högst 4 kärnor (hardwareConcurrency) eller högst 4 GB (deviceMemory, som Chrome rundar och begränsar uppåt till 8). Okända värden räknas inte. */
export function isWeakDevice(nav = typeof navigator === 'undefined' ? {} : navigator) {
  const cores = Number(nav.hardwareConcurrency), memory = Number(nav.deviceMemory);
  return (cores > 0 && cores <= 4) || (memory > 0 && memory <= 4);
}

/**
 * Tvingad storlek för prov och jämförelse: ?textur=2048 eller ?textur=4096 i adressen (en liten testparameter, den ändrar inget annat).
 * Ger 2048, 4096 eller null när parametern saknas eller har ett annat värde.
 */
export function forcedTextureWidth(search = typeof location === 'undefined' ? '' : location.search) {
  const v = new URLSearchParams(search).get('textur');
  return v === String(SMALL_GLOBE_TEXTURE) ? SMALL_GLOBE_TEXTURE : v === String(GLOBE_TEXTURE) ? GLOBE_TEXTURE : null;
}

/** Bredden på texturen: Platt vy alltid 4096; annars den tvingade storleken, annars 2048 på telefon eller svag enhet och 4096 på övriga. */
export function textureWidth({ flat = false, mobile = false, weak = false, forced = null } = {}) {
  if (flat) return GLOBE_TEXTURE;
  if (forced) return forced;
  return mobile || weak ? SMALL_GLOBE_TEXTURE : GLOBE_TEXTURE;
}
