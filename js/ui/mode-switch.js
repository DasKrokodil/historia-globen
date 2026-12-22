// Lägesväxlaren (#1517, del av #1516): två knappar i huvudet, "Människans historia" och "Jordens historia", som byter tidsdomän
// (store.setDomain, #3777). Den ritar bara knapparna och skriver domänen; allt som hör till en domän (reglage, avstängda knappar,
// kartor) sköts av det som lyssnar på tillståndet. Växlaren finns bara när jordens läge är tillåtet (geologicAllowed i js/state.js).
import { ui } from '../i18n.js';

export const DEFAULT_EARTH_MA = 66; // tiden jordens läge öppnas på första gången (samma som förhandsvisningen)

/** onSwitch anropas efter ett byte som växlaren gjorde (adressen skriver då en egen post i historiken, så att Bakåt går tillbaka till det andra läget). */
export function mountModeSwitch({ store, host, startMa = DEFAULT_EARTH_MA, onSwitch = () => {} }) {
  const root = document.createElement('div');
  root.id = 'mode-switch';
  root.className = 'mode-switch';
  root.setAttribute('role', 'group');
  root.setAttribute('aria-label', ui('geo.switch.label'));
  let lastMa = startMa; // jordens tid vid senaste besöket, så att ett byte fram och tillbaka inte tappar den
  const buttons = [
    ['human', 'geo.switch.human'],
    ['geologic', 'geo.switch.earth'],
  ].map(([domain, key]) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.dataset.domain = domain;
    b.textContent = ui(key);
    b.addEventListener('click', () => {
      if (store.state.domain === domain) return;
      if (domain === 'geologic') store.setDomain('geologic', { ma: lastMa });
      else store.setDomain('human');
      onSwitch();
    });
    return b;
  });
  const sync = () => {
    if (store.state.domain === 'geologic' && typeof store.state.ma === 'number') lastMa = store.state.ma;
    for (const b of buttons) b.setAttribute('aria-pressed', String(b.dataset.domain === store.state.domain));
  };
  root.append(...buttons);
  host.append(root);
  store.subscribe(({ type }) => { if (type === 'domain' || type === 'ma') sync(); });
  sync();
  return { root, destroy: () => root.remove() };
}
