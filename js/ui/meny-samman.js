// Nya sidans Meny med färre rader (#5664 nr 12, docs/beslut/2027-01-01-menygenomgang-c1-5664.md): Språk och Större text ligger överst i Inställningar,
// Kom igång överst i Hjälp, Om projektet, Källor och Om dina uppgifter delar en flikrad under raden Om, och Dela och Skicka förslag ligger i ett eget kort.
// Knapparna är de gamla (samma id och samma lyssnare), de flyttas bara, så att allt som pekar på dem fungerar som förut. Gamla sidan (?vy=dagens) rörs inte.
import { LANG_INFO, ui } from '../i18n.js';
import { Help } from './help.js';

const el = (tag, klass, text) => { const n = document.createElement(tag); if (klass) n.className = klass; if (text !== undefined) n.textContent = text; return n; };
const ikon = id => { const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'), use = document.createElementNS(NS, 'use'); svg.setAttribute('class', 'icon'); svg.setAttribute('aria-hidden', 'true'); svg.setAttribute('focusable', 'false'); use.setAttribute('href', id); svg.append(use); return svg; };
const knapp = (id, text, symbol) => { const b = el('button', 'chip-btn'); b.type = 'button'; b.id = id; if (symbol) b.append(ikon(symbol)); b.append(text); return b; };

export function slaIhopMeny(app) {
  const $ = id => document.getElementById(id);
  const { help, settings, about, privacy, sources } = app.kort;
  const rader = $('mg-about-body');
  if (!rader) return;
  const meny = () => $('more-toggle').focus({ preventScroll: true });
  /** En knapp som inte syns (den gamla språkväljaren, raden i en stängd meny) lämnar fokus på Meny i stället för på ingenting. */
  const fokusTillMeny = b => { const egen = b.focus.bind(b); b.focus = opts => (b.getClientRects().length ? egen(opts) : meny()); };

  // Inställningar: Språk och Större text överst
  {
    const avsnitt = el('div', 'settings-rows inst-sprak');
    const sprak = knapp('menu-lang', `${ui('lang.label')}: ${LANG_INFO.name}`, '#i-sprak');
    sprak.setAttribute('aria-haspopup', 'true');
    sprak.addEventListener('click', () => { settings.close(false); $('btn-lang').click(); }); // språklistan öppnas och tar fokus
    const stor = $('settings').querySelector('input[data-big-text]').closest('label');
    avsnitt.append(el('div', 'layer-subheading', ui('settings.langText')), sprak, stor);
    $('settings').querySelector('.help-head').after(avsnitt);
    fokusTillMeny($('btn-lang'));
  }

  // Hjälp: Kom igång överst. Hjälpen stängs före introduktionen, så att den inte ligger kvar under den.
  {
    const rad = el('div', 'hjalp-intro');
    rad.append($('btn-intro'));
    $('help').querySelector('.help-head').after(rad);
    rad.addEventListener('click', () => help.close(false), true);
  }

  // Om: raden öppnar Om projektet, och de tre sidorna har samma flikrad överst (den enda flikraden flyttas till den sida som syns)
  const om = $('btn-about');
  {
    om.lastChild.textContent = ui('menu.about');
    om.dataset.i18n = 'menu.about';
    const flikar = el('nav', 'om-flikar');
    flikar.setAttribute('aria-label', ui('menu.about'));
    const omProjektet = knapp('om-flik-about', ui('about.title'));
    const [kallor, uppgifter] = [$('btn-sources'), $('btn-privacy')]; // hämtas före flytten: den lösa flikraden syns inte för getElementById
    flikar.append(omProjektet, kallor, uppgifter);
    $('about').querySelector('.help-head').after(flikar); // alltid i sidan, så att knapparna kan slås upp med sitt id innan Om har öppnats
    omProjektet.setAttribute('aria-current', 'true');
    omProjektet.addEventListener('click', () => about.open(true, om));
    // Fliken man står på gör ingenting; en annan flik stänger sidan man står på före sin egen knapps lyssnare
    flikar.addEventListener('click', e => {
      const flik = e.target.closest('button');
      if (!flik) return;
      if (flik.getAttribute('aria-current') === 'true') { e.stopPropagation(); return; }
      about.close(false);
      privacy.close(false);
      if (!$('sources-dialog').hidden) sources.hide(false);
    }, true);
    for (const [sida, huvud, flik] of [['about', '.help-head', omProjektet], ['sources-dialog', '.sheet-head', kallor], ['privacy', '.help-head', uppgifter]]) {
      const rot = $(sida);
      const visa = () => {
        if (rot.hidden) return;
        rot.querySelector(huvud).after(flikar);
        for (const b of flikar.children) b.toggleAttribute('aria-current', false);
        flik.setAttribute('aria-current', 'true');
      };
      new MutationObserver(visa).observe(rot, { attributes: true, attributeFilter: ['hidden'] });
      visa();
    }
  }

  // Dela och förslag: ett eget kort med de två gamla knapparna
  {
    const rad = knapp('btn-dela', ui('menu.shareFeedback'), '#i-dela');
    rad.setAttribute('aria-haspopup', 'dialog');
    rad.setAttribute('aria-expanded', 'false');
    rad.setAttribute('aria-controls', 'dela-kort');
    const kort = el('aside', 'help-card about-card dela-card');
    kort.id = 'dela-kort';
    kort.setAttribute('role', 'dialog');
    kort.setAttribute('aria-modal', 'false');
    kort.setAttribute('aria-labelledby', 'dela-title');
    kort.hidden = true;
    const huvud = el('div', 'help-head'), rubrik = el('h2', 'help-title', ui('menu.shareFeedback')), stang = el('button', 'panel-x', '×');
    rubrik.id = 'dela-title';
    stang.type = 'button'; stang.id = 'dela-close'; stang.setAttribute('aria-label', ui('common.close'));
    huvud.append(rubrik, stang);
    const val = el('div', 'dela-rader');
    val.append($('btn-share'), $('btn-feedback'));
    const fot = el('div', 'help-foot'), fotStang = el('button', 'chip-btn help-foot-close', ui('common.close'));
    fotStang.type = 'button'; fotStang.setAttribute('data-help-foot-close', '');
    fot.append(fotStang);
    kort.append(huvud, val, fot);
    $('about').after(kort);
    const card = new Help({ root: kort, button: rad, close: stang });
    fokusTillMeny(rad);
    app.surfaces.watch('dela', kort, 'dialog', refocus => card.close(refocus !== false), { opener: rad });
    // Dela kopierar länken och visar beskedet; kortet stängs då som menyn gjorde förut
    val.addEventListener('click', e => { if (e.target.closest('#btn-share')) { card.close(false); meny(); } });

    // Raderna i Menys andra grupp, i den här ordningen. Gruppen har ingen rubrik (den hette Om, men raden Om står nu i den).
    rader.append($('btn-settings'), $('btn-help'), om, rad);
    // Stödlänken syns bara under 360 px, där kaffekoppen inte ryms i toppraden (#5627): den får inte gömmas med sin gamla grupp
    rader.append($('btn-support'));
  }
  rader.removeAttribute('role');
  rader.removeAttribute('aria-labelledby');
  document.querySelector('#more-menu .menu-group[data-group="share"]')?.setAttribute('hidden', '');
}
