// Tidsresenären (#472): den lilla hjälpen för att bygga element, delas av rutan och småspelen.
export const node = (tag, className, text) => {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text != null) el.textContent = text;
  return el;
};

const SVG = 'http://www.w3.org/2000/svg';
// Spelets egna ikoner, ritade i kod (inga bildfiler): linjer i currentColor
const PATHS = {
  board: 'M4 4h16v16H4z M7 8h10 M7 12h10 M7 16h6',
  market: 'M3 9l2-5h14l2 5 M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0 M5 12v8h14v-8 M10 20v-5h4v5',
  machine: 'M6 3h12 M6 21h12 M7 3c0 5 5 6 5 9s-5 4-5 9 M17 3c0 5-5 6-5 9s5 4 5 9',
  coin: 'M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18 M12 7l1.6 3.4 3.4 1.6-3.4 1.6L12 17l-1.6-3.4L7 12l3.4-1.6z',
  gear: 'M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 1 0 0-7 M12 2v3 M12 19v3 M2 12h3 M19 12h3 M4.9 4.9L7 7 M17 17l2.1 2.1 M19.1 4.9L17 7 M7 17l-2.1 2.1',
  play: 'M8 5l11 7-11 7z',
  agent: 'M12 3a3.5 3.5 0 1 0 0 7 3.5 3.5 0 1 0 0-7 M5 21c0-5 3-8 7-8s7 3 7 8z',
  door: 'M6 21V3h12v18 M4 21h16 M14 12h1',
};

export function icon(name) {
  const svg = document.createElementNS(SVG, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('class', `resa-icon resa-icon-${name}`);
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  const path = document.createElementNS(SVG, 'path');
  path.setAttribute('d', PATHS[name]);
  svg.append(path);
  return svg;
}
