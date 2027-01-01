// Provläget ?prova=figurer (#4723): för stycken utan inspelning spelar datorn några takter ur en fri notutgåva med WebAudio. Inga ljudfiler
// och inget nytt beroende. Noterna står som data i data/prova-noter.json och källan i data/sources.json. Ljudet startar bara på besökarens
// tryck, ett i taget, och tystnar när kortet stängs eller byts. Knappen och raden visas av musikHtml i js/musik.js.
import { t } from './model.js';
import { ui } from './i18n.js';

const ANSATS = 0.02, SLAPP = 0.06, STYRKA = 0.07; // sekunder, sekunder, ton för ton (fyra stämmor ger aldrig översteg)

export const frekvens = midi => 440 * 2 ** ((midi - 69) / 12);

/** Utdragets längd i sekunder. */
export const langd = u => u.bars * u.beatsPerBar * 60 / u.bpm;

/** Lägger alla toner i ljudgrafen från tiden start. Tar vilken ljudkontext som helst, så att den kan provas med OfflineAudioContext. */
export function schemalagg(ctx, utdrag, start = 0) {
  const ut = ctx.createBiquadFilter();
  ut.type = 'lowpass'; ut.frequency.value = 2200; // mjukar upp sågtanden
  ut.connect(ctx.destination);
  const slag = 60 / utdrag.bpm;
  for (const [fran, slagLang, midi] of utdrag.voices.flat()) {
    const s = start + fran * slag, e = s + slagLang * slag * 0.9; // liten paus mellan tonerna
    const ton = ctx.createOscillator(), vol = ctx.createGain();
    ton.type = 'sawtooth'; ton.frequency.value = frekvens(midi);
    vol.gain.setValueAtTime(0, s);
    vol.gain.linearRampToValueAtTime(STYRKA, s + ANSATS);
    vol.gain.setValueAtTime(STYRKA, e - SLAPP);
    vol.gain.linearRampToValueAtTime(0, e);
    ton.connect(vol).connect(ut);
    ton.start(s); ton.stop(e);
  }
}

/** Hämtar utdragen och kopplar knapparna i faktarutan. Ger en funktion stycke → { html, source } (null när noter saknas för stycket). */
export async function startaNoter(kort, esc) {
  const svar = await fetch('data/prova-noter.json');
  if (!svar.ok) throw new Error(`data/prova-noter.json: ${svar.status}`);
  const utdrag = new Map((await svar.json()).excerpts.map(u => [u.piece, u]));
  let spelar = null; // { knapp, ctx, klar }

  const satt = (knapp, pa) => {
    const text = ui(pa ? 'prova.musik.synthStop' : 'prova.musik.synthPlay');
    knapp.dataset.spelar = String(pa);
    knapp.textContent = text;
    knapp.setAttribute('aria-label', `${text}: ${knapp.dataset.titel}`);
  };
  const tyst = () => {
    if (!spelar) return;
    const { knapp, ctx, klar } = spelar;
    spelar = null;
    clearTimeout(klar);
    ctx.close().catch(() => { /* redan stängd */ });
    satt(knapp, false);
  };

  kort.addEventListener('click', e => {
    const knapp = e.target.closest?.('[data-noter]'), u = knapp && utdrag.get(knapp.dataset.noter);
    if (!u) return;
    if (spelar?.knapp === knapp) { tyst(); return; }
    tyst();
    for (const a of document.querySelectorAll('audio')) a.pause();
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    ctx.resume().catch(() => { /* webbläsaren släpper ljudet vid nästa tryck */ });
    schemalagg(ctx, u, ctx.currentTime + 0.05);
    spelar = { knapp, ctx, klar: setTimeout(tyst, (langd(u) + 0.3) * 1000) };
    satt(knapp, true);
  });
  document.addEventListener('play', tyst, true); // en inspelning startar (play bubblar inte)
  new MutationObserver(() => { if (spelar && (kort.hidden || !spelar.knapp.isConnected)) tyst(); })
    .observe(kort, { attributes: true, attributeFilter: ['hidden'], childList: true, subtree: true });
  return stycke => {
    const u = utdrag.get(stycke.id);
    return u ? { html: noterHtml(u, stycke, esc), source: u.source } : null;
  };
}

/** Knappen och raden före den. Står på sidans språk; titeln är styckets namn. */
export function noterHtml(utdrag, stycke, esc) {
  const titel = t(stycke.title), spela = ui('prova.musik.synthPlay'), id = `musik-${esc(stycke.id)}-u`;
  return `<p class="meta" id="${id}">${esc(ui('prova.musik.synth', { n: utdrag.bars }))}</p>
    <button type="button" class="chip-btn musik-noter" data-noter="${esc(stycke.id)}" data-titel="${esc(titel)}" data-spelar="false" aria-label="${esc(`${spela}: ${titel}`)}" aria-describedby="${id}">${esc(spela)}</button>`;
}
