// A4-affisch från Platt vy (#485). Kartan kommer från samma ekvirektangulära
// canvasar som klotet använder; DOM-etiketterna ersätts av en kort händelselista.

import { formatEventTime, formatYear, t } from '../model.js';
import { selectEventsForYear } from '../date-events.js';
import { posterCitation } from './citation.js';
import { ui } from '../i18n.js';

const WIDTH = 3508;  // A4 liggande, 300 dpi
const HEIGHT = 2480;
const MAP_WIDTH = 3200;
const MAP_HEIGHT = MAP_WIDTH / 2; // samma 2:1-proportion som baseCanvas och overlayCanvas
const MAP_X = (WIDTH - MAP_WIDTH) / 2;
const MAP_Y = 40;
const MARGIN = 120;
const MAX_EVENTS = 8;
const COLORS = {
  background: '#101924', text: '#f1eadc', muted: '#c8c0b0', accent: '#d0a85f', line: '#8a7551',
};

/**
 * De viktigaste händelserna som pågår ett helt valt år. Funktionen är medvetet
 * ren: #483 kan flytta den till ett gemensamt datumurval utan att exportkoden
 * eller main.js får egen datumlogik.
 */
export function selectPosterEvents(year, events) {
  return selectEventsForYear(year, events).slice(0, MAX_EVENTS);
}

function drawText(ctx, text, x, y, size, weight = '400', align = 'left') {
  ctx.font = `${weight} ${size}px Instrument Sans, sans-serif`;
  ctx.textAlign = align;
  ctx.fillText(text, x, y);
}

function drawWrappedText(ctx, text, x, y, width, size, lineHeight) {
  const words = text.split(/\s+/);
  const lines = [];
  let line = '';
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(next).width > width) { lines.push(line); line = word; } else line = next;
  }
  if (line) lines.push(line);
  lines.forEach((row, index) => drawText(ctx, row, x, y + index * lineHeight, size));
  return lines.length;
}

/**
 * Märkningen av en annan grundkarta än dagens (#1420) som en rad på affischen: rubriken (radens label), skivans rubrik och osäkerhet,
 * och licensen. Tom när grundkartan är dagens. Samma anmärkning (baseNote i js/base-map.js) som står i teckenförklaringen.
 */
export function baseMapNoteText(note) {
  if (!note) return '';
  return [note.title, note.text, note.credit].filter(Boolean).join(' · ');
}

/** Skapar affischbilden, men laddar inte ned den. Exporteras för att kunna testas utan DOM-etiketter. mapNote: märkningen av grundkartan (#1420), tom för dagens. */
export function createPoster({ baseCanvas, overlayCanvas, year, events, srcById = {}, mapNote = '' }) {
  const canvas = document.createElement('canvas');
  canvas.width = WIDTH; canvas.height = HEIGHT;
  const ctx = canvas.getContext('2d');
  const listed = selectPosterEvents(year, events);

  ctx.fillStyle = COLORS.background;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ctx.drawImage(baseCanvas, MAP_X, MAP_Y, MAP_WIDTH, MAP_HEIGHT);
  ctx.drawImage(overlayCanvas, MAP_X, MAP_Y, MAP_WIDTH, MAP_HEIGHT);
  ctx.fillStyle = COLORS.muted;
  ctx.fillRect(MAP_X, MAP_Y + MAP_HEIGHT, MAP_WIDTH, 3);

  let y = MAP_Y + MAP_HEIGHT + 160;
  ctx.fillStyle = COLORS.accent;
  drawText(ctx, formatYear(year), MARGIN, y, 140, '600');
  y += 72;
  ctx.fillStyle = COLORS.text;
  drawText(ctx, ui('poster.title'), MARGIN, y, 64, '600');
  y += 48;
  ctx.fillStyle = COLORS.muted;
  drawText(ctx, ui('poster.legend'), MARGIN, y, 32);
  if (mapNote) {
    // Kartan är inte dagens: märkningen står alltid på affischen, med text och inte bara färg (#129, #1420)
    y += 44;
    ctx.fillStyle = COLORS.accent;
    drawWrappedText(ctx, mapNote, MARGIN, y, WIDTH - MARGIN * 2, 30, 38);
  }

  const listTop = y + 70;
  const columnCount = listed.length > 4 ? 2 : 1;
  const rows = Math.max(1, Math.ceil(listed.length / columnCount));
  const listBottom = HEIGHT - 230;
  const rowHeight = Math.floor((listBottom - listTop) / rows);
  const columnWidth = (WIDTH - MARGIN * 2) / columnCount;
  ctx.fillStyle = COLORS.text;
  for (const [index, event] of listed.entries()) {
    const column = Math.floor(index / rows);
    const row = index % rows;
    const x = MARGIN + column * columnWidth;
    const rowY = listTop + row * rowHeight;
    drawText(ctx, `${formatEventTime(event)} · ${t(event.title)}`, x, rowY + 48, 48);
    ctx.fillStyle = COLORS.muted;
    drawText(ctx, t(event.place), x, rowY + 82, 30);
    ctx.fillStyle = COLORS.text;
  }
  if (!listed.length) drawText(ctx, ui('poster.empty'), MARGIN, listTop + 48, 48);

  ctx.fillStyle = COLORS.muted;
  ctx.font = `400 18px Instrument Sans, sans-serif`;
  const citationLines = drawWrappedText(ctx, posterCitation(listed, srcById), MARGIN, HEIGHT - 174, WIDTH - MARGIN * 2, 18, 24);
  const divider = HEIGHT - 174 + citationLines * 24 + 16;
  ctx.strokeStyle = COLORS.line;
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(MARGIN, divider); ctx.lineTo(WIDTH - MARGIN, divider); ctx.stroke();
  drawText(ctx, ui('poster.sources'), MARGIN, HEIGHT - 42, 22);
  drawText(ctx, ui('poster.website'), WIDTH / 2, HEIGHT - 42, 22, '400', 'center');
  drawText(ctx, ui('poster.license'), WIDTH - MARGIN, HEIGHT - 42, 22, '400', 'right');
  return { canvas, events: listed };
}

/** Sparar en A4-affisch som PNG utan server eller beroende. */
export function downloadPoster(options) {
  const { canvas, events } = createPoster(options);
  const prefix = ui('poster.filename');
  const filename = `${prefix}-${options.year}.png`;
  return new Promise((resolve, reject) => {
    canvas.toBlob(blob => {
      if (!blob) { reject(new Error(ui('poster.error'))); return; }
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url; link.download = filename;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 0);
      resolve({ filename, eventCount: events.length, canvas });
    }, 'image/png');
  });
}
