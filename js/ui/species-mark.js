// Artens märke (#3722, del av #1877): en form och en bokstav, så att identiteten aldrig bärs av färg ensam. Artfärgerna har bara 1,0–1,8:1
// kontrast mot land och hav (beslutet 2026-12-15), så märket ska synas även i svartvitt och med färgblindhetsfilter: bokstaven är mörk på
// den ljusa formen, och formen har en mörk kant. Formerna är de åtta i data/arter.json (marker.shape): ingen form delas av två arter.
const SHAPES = {
  circle: '<circle cx="12" cy="12" r="10"/>',
  triangle: '<path d="M12 2.5 22.5 21h-21z"/>',
  square: '<rect x="3" y="3" width="18" height="18" rx="2"/>',
  diamond: '<path d="M12 1 23 12 12 23 1 12z"/>',
  hexagon: '<path d="M12 1.5 21.5 6.75v10.5L12 22.5 2.5 17.25V6.75z"/>',
  cross: '<path d="M9 2h6v7h7v6h-7v7H9v-7H2V9h7z"/>',
  star: '<path d="M12.0 1.9 15.9 7.6 22.5 9.5 18.3 14.9 18.5 21.8 12.0 19.5 5.5 21.8 5.7 14.9 1.5 9.5 8.1 7.6z"/>',
  ring: '<circle cx="12" cy="12" r="8.5" fill="none" stroke-width="3.4"/>',
};
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/** Märkets SVG som text. marker = { letter, shape }, color = artens färg. Dekorativt (aria-hidden): artens namn står alltid bredvid. */
export function speciesMark(marker, color, size = 28) {
  const shape = SHAPES[marker?.shape] ?? SHAPES.circle;
  const ring = marker?.shape === 'ring';
  return `<svg class="species-mark" viewBox="0 0 24 24" width="${size}" height="${size}" aria-hidden="true" focusable="false">
    <g fill="${esc(color)}" stroke="${ring ? esc(color) : 'var(--night, #0b1118)'}" stroke-width="${ring ? 3.4 : 1.4}" stroke-linejoin="round">${shape}</g>
    <text x="12" y="16.2" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-weight="700" font-size="11.5" fill="${ring ? esc(color) : 'var(--night, #0b1118)'}">${esc(marker?.letter ?? '')}</text></svg>`;
}
