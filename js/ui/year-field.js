// Skriv in år direkt (#5677, del av #5664): ett litet fält vid tidsreglaget. Enter hoppar dit, Esc avbryter. I människans läge står det i
// tidsraden och går genom Timeline som rutan Hoppa till år; i jordens läge står det vid nivåerna och tar miljoner år före nutid.
// På smal skärm är det en liten ruta som breddas när den får fokus (css .year-field). Beslut: docs/beslut/2027-01-01-ar-fat-5677.md.
import { ui, LANG } from '../i18n.js';
import { parseYearInput, formatYear, formatMa, BCE_TXT, CE_TXT } from '../model.js';
import { normaliseraEra, tolkaMa } from '../year-field-rules.js';
import { GEOLOGIC_MIN_MA, GEOLOGIC_MAX_MA } from '../state.js';

const oneStop = s => s.replace(/(?<!\.)\.\.(?!\.)/g, '.'); // årtalet slutar ofta på "f.Kr.": en punkt, inte två

/** Fältet självt. submit(text) ger { error } (inget ändrades), { note } (hoppet gjordes, med besked) eller {} (hoppet gjordes). */
function createField(host, { id, prefix, submit, msgBelow = false }) {
  const form = document.createElement('form');
  form.className = 'year-field';
  form.autocomplete = 'off';
  form.noValidate = true;
  const label = document.createElement('label');
  label.className = 'year-field-label';
  label.htmlFor = id;
  label.textContent = ui(`${prefix}.label`);
  const box = document.createElement('span');
  box.className = 'year-field-box';
  const input = document.createElement('input');
  Object.assign(input, { id, type: 'text', className: 'year-field-input', placeholder: ui(`${prefix}.placeholder`), title: ui(`${prefix}.hint`), enterKeyHint: 'go', spellcheck: false });
  input.setAttribute('aria-describedby', `${id}-msg`);
  const msg = document.createElement('p');
  msg.className = 'year-field-msg';
  msg.id = `${id}-msg`;
  msg.setAttribute('role', 'status');
  box.append(input);
  box.addEventListener('click', e => { if (e.target === box) input.focus(); }); // ytan runt rutan hör till den
  form.append(label, box);
  host.append(form);
  if (msgBelow) host.after(msg); else form.append(msg); // under raden: en rullande panel skulle klippa ett besked som svävar ovanför

  const say = (text, error = false) => {
    msg.textContent = text;
    msg.classList.toggle('is-error', error);
    if (error) input.setAttribute('aria-invalid', 'true'); else input.removeAttribute('aria-invalid');
  };
  const reset = () => { input.value = ''; say(''); };
  let jumping = false;
  form.addEventListener('submit', e => {
    e.preventDefault();
    if (input.disabled) return;
    jumping = true;
    let result;
    try { result = submit(input.value); } finally { jumping = false; }
    if (result.error) { say(result.error, true); input.select(); return; }
    input.value = '';
    say(result.note ?? '');
    if (matchMedia('(pointer: coarse)').matches) input.blur(); // telefonens tangentbord stängs så att klotet syns
  });
  input.addEventListener('input', () => say(''));
  // Före de andra Escape-lyssnarna (ytor, lägen), som annars skulle stänga något annat medan besökaren skriver
  window.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || e.target !== input) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (input.value || msg.textContent) reset(); else input.blur();
  }, true);
  document.addEventListener('pointerdown', e => { if (!form.contains(e.target)) say(''); });
  return {
    input,
    reset,
    /** Tiden har flyttats på annat sätt: det gamla beskedet gäller inte längre. */
    forget: () => { if (!jumping && msg.textContent) say(''); },
  };
}

/** Människans fält, sist i tidsraden. onJump(year) körs efter hoppet, som efter Hoppa till år. */
export function setupYearField({ host, timeline, store, onJump }) {
  const field = createField(host, {
    id: 'year-field', prefix: 'yearField',
    submit: text => {
      const parsed = parseYearInput(normaliseraEra(text, { bce: BCE_TXT, ce: CE_TXT }), 'ce');
      if (parsed.type === 'date') return { error: ui('yearField.date') };
      if (parsed.type === 'invalid') return { error: parsed.error === ui('jump.error.minusEra') ? parsed.error : ui('yearField.invalid') };
      let y = parsed.year;
      const notes = [];
      if (parsed.read === 'minus') notes.push(ui('jump.interpreted', { year: formatYear(y) }));
      if (parsed.read === 'zero') notes.push(ui('jump.noYearZero', { year: formatYear(y) }));
      // Det man får välja: lektionens år, det man följer (Fokus), annars hela tidslinjen
      const lock = timeline.lock?.();
      const range = lock?.from != null ? lock : timeline.focus ?? timeline.domain;
      const from = Math.floor(range.from), to = Math.floor(range.to - (timeline.focus?.fine ? 1e-6 : 0));
      if (y < from || y > to) {
        y = y < from ? from : to;
        notes.push(ui('yearField.clamped', { from: formatYear(from), to: formatYear(to), year: formatYear(y) }));
      }
      timeline.pause();
      timeline.year = y;
      onJump?.(y);
      return { note: oneStop(notes.join(' ')) };
    },
  });
  const syncLock = () => { field.input.disabled = timeline.locked; };
  timeline.addEventListener('lockchange', syncLock);
  timeline.addEventListener('change', field.forget);
  timeline.addEventListener('focuschange', field.reset);
  store.subscribe(({ type }) => { if (type === 'domain') field.reset(); });
  syncLock();
  return field;
}

/** Jordens fält, vid nivåerna i jordens reglage. Tiden sätts i tillståndet utan reglagets avrundning, som en länk med ma= gör. */
export function setupMaField({ host, player, store }) {
  const field = createField(host, {
    id: 'ma-field', prefix: 'yearField.ma', msgBelow: true,
    submit: text => {
      const parsed = tolkaMa(text, { lang: LANG, unit: ui('geo.unit') });
      if (parsed == null) return { error: ui('yearField.ma.invalid') };
      const ma = Math.min(GEOLOGIC_MAX_MA, Math.max(GEOLOGIC_MIN_MA, Number(parsed.toFixed(4))));
      const note = ma === parsed ? '' : oneStop(ui('yearField.ma.clamped', { from: formatMa(GEOLOGIC_MAX_MA), to: formatMa(GEOLOGIC_MIN_MA), value: formatMa(ma) }));
      player.pause();
      store.setDomain('geologic', { ma });
      return { note };
    },
  });
  store.subscribe(({ type }) => { if (type === 'domain') field.reset(); else if (type === 'ma') field.forget(); });
  return field;
}
