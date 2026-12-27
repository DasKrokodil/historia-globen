// Synligt besked när något som hämtas inte går att läsa in (#5050, F-13, F-14, F-15): ett rike, en lagerbild, en tur.
// Förut stod felet bara i konsolen (ibland femton gånger) och besökaren såg bara att något saknades. Nu visas en rad
// med en knapp Försök igen; samma nyckel visas en gång, och raden försvinner när det gick bra eller besökaren stänger den.
import { ui } from '../i18n.js';
import { say } from './status.js';

const failures = new Map(); // nyckel -> { text, retry }
let box = null;

function render() {
  if (!box) {
    box = document.createElement('div');
    box.id = 'data-fel';
    box.className = 'data-fel';
    box.setAttribute('role', 'alert');
    (document.getElementById('app') ?? document.body).append(box);
  }
  box.replaceChildren();
  for (const [key, f] of failures) {
    const row = document.createElement('p');
    row.className = 'data-fel-rad';
    row.append(f.text);
    if (f.retry) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'link-btn'; b.textContent = ui('common.retry');
      b.addEventListener('click', () => { clearFailure(key); f.retry(); });
      row.append(' ', b);
    }
    const x = document.createElement('button');
    x.type = 'button'; x.className = 'data-fel-stang'; x.textContent = '×'; x.setAttribute('aria-label', ui('common.close'));
    x.addEventListener('click', () => clearFailure(key));
    row.append(x);
    box.append(row);
  }
  box.hidden = !failures.size;
}

/** Visar ett besked (en gång per nyckel) med valfri knapp Försök igen. Ger true första gången nyckeln visas. */
export function reportFailure(key, text, retry = null) {
  const first = !failures.has(key);
  failures.set(key, { text, retry });
  render();
  if (first) say(text, 'datafel', { priority: 1 });
  return first;
}

/** Tar bort beskedet när det som misslyckades har gått bra. */
export function clearFailure(key) {
  if (failures.delete(key)) render();
}

/** Har nyckeln redan visats och inte stängts? */
export const hasFailure = key => failures.has(key);
