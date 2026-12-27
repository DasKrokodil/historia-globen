// Provläget Skojspråk (#1166, ?prova=latin): några få gränssnittsord byts mot latin. Orden och deras ordbokssidor står i
// data/prova-latin.json. Bara gränssnittet: händelser, fun facts och riken rörs inte. Utan provläget hämtas varken modul eller ordlista.
import { skrivOver, ui } from './i18n.js';

/** Nyckel → latinskt ord ur ordlistan. */
export const texterUr = doc => Object.fromEntries((doc?.ord ?? []).flatMap(o => (o.keys ?? []).map(k => [k, o.text])));

export async function createSkojlatin() {
  const svar = await fetch('data/prova-latin.json');
  if (!svar.ok) throw new Error(`prova-latin.json ${svar.status}`);
  skrivOver(texterUr(await svar.json()));
  const rad = document.createElement('span');
  rad.className = 'prova-latin-note';
  rad.textContent = ui('prova.latin.note');
  document.getElementById('prova-note')?.append(rad);
}
