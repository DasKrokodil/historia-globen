// Besked om en trasig länk (#1324): en rad som säger vad i adressen som inte gick att öppna (en tur, något att följa, ett år).
// Raden fyller i det som js/url-state.js (decodeProblems) och js/controllers/address.js (det som saknas i datan) har samlat i
// felkanalen: en lista med { kind, why, value }. Sidan öppnas som förut; raden är bara en förklaring.
//
// - Samma plats och utseende som Fokus-beskedet (#focus-notice, .focus-notice i css/style.css). Statusraden (#link-notice,
//   role="status") finns hela tiden, så skärmläsaren läser upp texten när kortet visas; fokus flyttas aldrig dit.
// - Texten från adressen skrivs som text (textContent), aldrig som HTML, och kapas (cleanName).
// - Raden stängs av Stäng, Escape (stängregistret, js/surfaces.js, gruppen "besked"), nästa handling (tryck, hjul, en tangent
//   utom Tab och tillägg), ett nytt år, uppspelning, Bakåt/Framåt, en öppnad meny, panel eller dialog (CLOSES i js/surfaces.js)
//   och efter LINK_NOTICE_MS om ingen annan handling kommer.
import { ui } from '../i18n.js';

/** Hur länge raden ligger kvar om ingen annan handling kommer: 30 s (WCAG 2.2.1); Stäng och varje handling stänger den förr. */
export const LINK_NOTICE_MS = 30000;
/** Längsta namn som visas ur adressen, i tecken. */
export const NAME_MAX = 40;

/** Ui-nyckeln för ett problem ur felkanalen. */
export function noticeKey({ kind, why }) {
  if (kind === 'compare') return `compare.blocked.${why}`; // jämförelsen i länken fick inte börja (#3550): 'narrow', 'flat' eller 'mode'
  if (kind === 'tour') return why === 'fetch' ? 'link.tourFetch' : 'link.noTour';
  if (kind === 'focus') return 'link.noFocus';
  if (kind === 'mission') return 'link.noMission'; // elevuppdraget u= finns inte (#5108, F-39)
  if (kind === 'tag') return 'link.noTag'; // urvalet g= finns inte (#5108, F-39)
  if (kind === 'year' && why === 'missing') return 'link.noYear'; // adressen har andra delar men inget år (#5108, F-38)
  return 'link.badYear';
}

/** Namnet ur adressen som kort, ofarlig text: styrtecken och riktningstecken bort, blanksteg ihop, högst NAME_MAX tecken. */
export function cleanName(value) {
  const text = String(value ?? '').replace(/[\u0000-\u001f\u007f-\u009f​-‏‪-‮⁦-⁩﻿]/g, ' ').replace(/\s+/g, ' ').trim();
  const chars = [...text];
  return chars.length > NAME_MAX ? `${chars.slice(0, NAME_MAX - 1).join('')}…` : text;
}

/** Raden för en lista med problem: en mening per problem, ett problem per slag (den första gäller). */
export function noticeText(problems, say = ui) {
  const seen = new Set();
  return (problems ?? []).filter(p => !seen.has(p.kind) && seen.add(p.kind))
    .map(p => say(noticeKey(p), { name: cleanName(p.value) })).join(' ');
}

export function createLinkNotice(app, { schedule = setTimeout, cancel = clearTimeout } = {}) {
  const { $, timeline, surfaces } = app;
  const region = $('link-notice'), card = $('link-notice-card'), text = $('link-notice-text'), close = $('link-notice-close'), act = $('link-notice-action'), backBtn = $('link-notice-back');
  let action = null; // en valfri knapp i raden (#1572), till exempel Starta om turen
  let backAction = null; // en andra valfri knapp (#4208): Tillbaka till året man stod på före en tur eller lektion
  let timer = null;
  let after = null; // körs en gång när raden stängs eller ersätts (#5664: Visste du?-kortet väntar på det)
  let shown = 0; // räknar visningarna, så att en uppskjuten stängning inte tar ett besked som kommit efter

  function hide() {
    if (timer != null) cancel(timer);
    timer = null;
    if (card.hidden) return;
    const done = after; after = null;
    // Fokus på Stäng flyttas till årskontrollen, så att tangentbordet inte tappar sin plats
    if (card.contains(document.activeElement)) $('year-jump')?.focus({ preventScroll: true });
    card.hidden = true;
    text.textContent = '';
    action = null; act.hidden = true; act.textContent = '';
    backAction = null; backBtn.hidden = true; backBtn.textContent = '';
    done?.();
  }

  /**
   * Visar en text i raden (#1454: också besked från andra delar, till exempel varför Enter inte öppnar en plats). ms: hur länge den ligger
   * kvar. action: { label, run } lägger en knapp i raden; back: { label, run } en andra, före den (Tillbaka till {året}, #4208). announce: false när texten redan sägs på statusraden (#screen-reader-status), så att skärmläsaren inte läser den två gånger;
   * raden är då en live-region som är avstängd tills nästa visning (som alltid sätter om den).
   */
  function showText(line, { ms = LINK_NOTICE_MS, announce = true, action: extra = null, back = null, onHide = null } = {}) {
    hide();
    if (!line) return;
    after = onHide;
    if (back) { backAction = back.run; backBtn.textContent = back.label; backBtn.hidden = false; } // Tillbaka först, så att den kommer före Starta om i läsordningen
    if (extra) { action = extra.run; act.textContent = extra.label; act.hidden = false; }
    region.setAttribute('aria-live', announce ? 'polite' : 'off');
    text.textContent = line;
    card.hidden = false; // stängregistret märker det (watch) och stänger det som en ny yta stänger
    timer = schedule(hide, ms);
    shown++;
  }

  /** Visar raden för problemen, och döljer den om listan är tom. Ersätter en rad som redan visas. */
  function show(problems) {
    const line = noticeText(problems);
    if (!line) hide();
    else showText(line);
  }

  close.addEventListener('click', hide);
  act.addEventListener('click', () => { const run = action; hide(); run?.(); });
  backBtn.addEventListener('click', () => { const run = backAction; hide(); run?.(); });
  surfaces.watch('link-notice', card, 'besked', () => hide());

  const dismiss = event => { if (!card.hidden && !card.contains(event.target)) hide(); };
  document.addEventListener('pointerdown', dismiss, true);
  document.addEventListener('wheel', dismiss, { capture: true, passive: true });
  document.addEventListener('keydown', event => {
    if (!['Tab', 'Shift', 'Control', 'Alt', 'Meta', 'Escape'].includes(event.key)) dismiss(event); // Escape stängs av stängregistret
  }, true);
  timeline.addEventListener('change', hide);
  timeline.addEventListener('playstate', () => { if (timeline.playing) hide(); });
  // Bakåt stänger raden, utom när popstate är markeringen som js/controllers/back.js själv tog bort när en meny stängdes (#5447: beskedet om
  // Jämför två tider försvann direkt). back.js lyssnar efter denna, så frågan ställs först när alla popstate-lyssnare är klara.
  window.addEventListener('popstate', () => {
    const before = shown;
    setTimeout(() => { if (shown === before && !app.back?.ownPop) hide(); }, 0);
  });
  return { show, showText, hide };
}
