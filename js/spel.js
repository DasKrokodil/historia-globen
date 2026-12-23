// Startar Tidsresenärens egna sida, spel.html (#472). Bara i bygget för dev, som provlägena (#4458): sidan kopieras inte till
// produktionen, och i källträdet (PROVLAGE = false) skickas man till globen.
import { PROVLAGE } from './prova-bygge.js';
import { loadAll, loadSources } from './model.js';
import { applyStatic, ui } from './i18n.js';
import { TimeTravel } from './ui/resa.js';
import { createSound } from './ui/resa-ljudfx.js';
import { createScenery } from './ui/resa-scen.js';

async function start() {
  applyStatic();
  const sound = createSound();
  const toggle = document.getElementById('spel-sound');
  const label = () => {
    toggle.textContent = ui(sound.off ? 'resa.soundOff' : 'resa.soundOn');
    toggle.setAttribute('aria-pressed', String(!sound.off));
  };
  label();
  toggle.addEventListener('click', () => { sound.toggle(); label(); });
  // Ljudet får börja först vid ett tryck
  document.addEventListener('click', e => {
    if (e.target.closest('#spel-sound')) return;
    sound.unlock();
    if (e.target.closest('#resa button')) sound.fx('button');
  }, true);

  const data = await loadAll();
  await loadSources().catch(err => console.warn(err));
  // Spelet vrider globen och ställer årtalet; här finns ingen globe, men årtalet styr musiken för tiden man är i
  const timeline = {
    set year(y) {
      sound.music(y >= new Date().getFullYear() ? 'theme' : y <= 499 ? 'early' : y <= 1499 ? 'middle' : 'late');
    },
  };
  const game = new TimeTravel(document.getElementById('spel-main'), data, { globe: { flyTo() {} }, timeline, art: createScenery(sound) });
  game.close = () => location.assign('./');
  game.root.setAttribute('role', 'region');
  await game.open();
}

if (PROVLAGE) start().catch(err => console.warn(err));
else location.replace('./');
