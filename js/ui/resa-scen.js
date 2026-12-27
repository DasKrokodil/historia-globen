// Spelsidans bilder och guiden Tick (#472): det som visas överst på varje skärm. Bilderna är AI-genererade illustrationer av
// påhittade platser och figurer (images/resa/, docs/tidsresenaren-bilder.md). Tick säger bara hur spelet går till, aldrig fakta.
import { ui } from '../i18n.js';
import { node } from './resa-dom.js';

const img = (name, className, alt = '') => {
  const el = node('img', className);
  el.src = `images/resa/${name}.webp`;
  el.alt = alt;
  el.decoding = 'async';
  return el;
};

/** Maskinen har sex bildsteg (0 trasig, 5 hel); en kort resa har tre delar och hoppar över några steg. */
export const machineStep = (parts, need) => {
  const n = Math.min(Math.max(parts, 0), need);
  return need === 3 ? [0, 2, 3, 5][n] : Math.round((n / need) * 5);
};

const machine = (parts, need) => img(`maskin-${machineStep(parts, need)}`, 'spel-machine', ui('resa.parts', { n: parts, goal: need }));

/** Gnistor och mynt som flyger när en del sätts på plats. Bara pynt. */
function celebrate(child) {
  const box = node('div', 'spel-fest');
  box.append(child);
  for (let i = 0; i < 10; i++) {
    const s = node('span', i % 2 ? 'spel-gnista' : 'spel-mynt');
    s.setAttribute('aria-hidden', 'true');
    s.style.setProperty('--i', i);
    box.append(s);
  }
  return box;
}

function tick(pose, key) {
  const box = node('div', 'spel-tick');
  const bubble = node('p', 'spel-bubble');
  bubble.append(node('strong', null, 'Tick'), node('span', null, ui(key)));
  box.append(img(`tick-${pose}`, 'spel-guide'), bubble);
  return box;
}

const picture = (name, ...over) => {
  const box = node('div', 'spel-picture');
  box.append(img(name, 'spel-backdrop'), ...over);
  return box;
};

// Platsen ser olika ut beroende på tidsåldern. Den visas först när året är gissat, så att bilden inte avslöjar svaret.
const era = (age, ...over) => picture(age ? `tid-${age}` : 'torg', ...over);

const FRAMES = {
  intro: ({ school }) => [picture('titel'), tick('vinkar', school ? 'resa.tick.school' : 'resa.tick.intro')],
  guess: () => [img('maskin-0', 'spel-machine spel-landar'), tick('funderar', 'resa.tick.guess')],
  town: ({ parts, need, age }) => [era(age, machine(parts, need)), tick('pekar', 'resa.tick.town')],
  job: ({ theme, age }) => [era(age, img(`jobb-${theme}`, 'spel-person')), tick('glad', 'resa.tick.job')],
  result: ({ ok, parts, need }) => ok ? [celebrate(machine(parts, need)), tick('jublar', 'resa.tick.part')] : [tick('forvanad', 'resa.tick.miss')],
  market: () => [picture('torg'), tick('glad', 'resa.tick.market')],
  machine: ({ parts, need }) => [machine(parts, need), tick('pekar', 'resa.tick.machine')],
  extra: () => [tick('pekar', 'resa.tick.extra')],
  lodging: () => [tick('funderar', 'resa.tick.lodging')],
  finale: () => [tick('funderar', 'resa.tick.finale')],
  home: () => [img('maskin-5', 'spel-machine'), tick('jublar', 'resa.tick.home')],
  plain: () => [],
};

export function createScenery(sound) {
  return {
    frame: (name = 'plain', info = {}) => FRAMES[name](info),
    item: id => img(`sak-${id}`, 'spel-item'),
    fx: id => sound.fx(id),
    duck: on => sound.duck(on),
  };
}
