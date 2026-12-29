// Startvakten (#5050, F-03, F-12): visar ett begripligt besked med knappen Försök igen när globen inte startar,
// i stället för "Laddar globen…" för evigt eller rå teknisk text. Vanligt skript (inte modul) som läses före
// js/main.js, så att den fungerar även när three.js, main.js eller en grunddatafil inte går att läsa in.
// Texterna ligger här och inte i data/ui/*.json eftersom de ska synas även när just de filerna inte laddas;
// de är de samma fem språken och samma val av språk som js/i18n.js (?lang=, sparat val, webbläsarens språk).
(function () {
  // Startskalet är nya sidan direkt (#5280 e): före js/main.js sätts klassen nya-skal på <html>, och css/style.css göms då det gamla skalets knappar
  // (Händelser, Språk, stegknappar, Tecken) tills sidan har startat. Året visas bara när adressen har ett vanligt positivt årtal; annars väntar det på js.
  try {
    const q = location.search, h = location.hash;
    if (!/[?&]vy=dagens(&|$)/.test(q) && !/[?&]prova=([^&]*,)?av(,|&|$)/.test(q)) {
      document.documentElement.classList.add('nya-skal');
      const y = /[#&]y=(\d{1,4})(?!\d)/.exec(h), big = document.getElementById('year-big');
      if (y && big && !/[#&]y=\d+[^&]*[a-z-]/i.test(h)) big.textContent = String(Number(y[1])); else document.documentElement.classList.add('nya-skal-utan-ar');
    }
  } catch (e) { /* skalet får vara som förut */ }
  const TEXT = {
    sv: { slow: 'Det tar längre tid än vanligt att starta globen. Kontrollera nätverket och försök igen.', data: 'Globen kunde inte starta eftersom en datafil inte gick att läsa in. Kontrollera nätverket och försök igen.', retry: 'Försök igen' },
    en: { slow: 'The globe is taking longer than usual to start. Check your connection and try again.', data: 'The globe could not start because a data file could not be loaded. Check your connection and try again.', retry: 'Try again' },
    de: { slow: 'Der Globus braucht länger als üblich zum Starten. Prüfen Sie Ihre Verbindung und versuchen Sie es erneut.', data: 'Der Globus konnte nicht starten, weil eine Datendatei nicht geladen werden konnte. Prüfen Sie Ihre Verbindung und versuchen Sie es erneut.', retry: 'Erneut versuchen' },
    es: { slow: 'El globo tarda más de lo habitual en arrancar. Compruebe su conexión e inténtelo de nuevo.', data: 'El globo no pudo arrancar porque no se pudo cargar un archivo de datos. Compruebe su conexión e inténtelo de nuevo.', retry: 'Reintentar' },
    fr: { slow: 'Le globe met plus de temps que d’habitude à démarrer. Vérifiez votre connexion et réessayez.', data: 'Le globe n’a pas pu démarrer, car un fichier de données n’a pas pu être chargé. Vérifiez votre connexion et réessayez.', retry: 'Réessayer' },
  };
  const LIMIT_MS = window.__hgStartGrans || 25000; // provet kortar tiden via window.__hgStartGrans

  function lang() {
    let chosen = null;
    try { chosen = new URLSearchParams(location.search).get('lang') || localStorage.getItem('hg-lang'); } catch (e) { /* sparat val saknas */ }
    if (chosen && TEXT[chosen]) return chosen;
    const tags = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language];
    for (const tag of tags) { const id = String(tag || '').slice(0, 2).toLowerCase(); if (TEXT[id]) return id; }
    return 'sv';
  }

  /** Visar felbeskedet i Laddar-rutan. kind: 'slow' (tidsgräns) eller 'data' (en fil gick inte att läsa). Gör inget när globen redan har startat. */
  function show(kind) {
    const box = document.getElementById('loading');
    if (!box || box.hidden && !box.dataset.fel) return;
    const tx = TEXT[lang()];
    const fail = document.getElementById('loading-fel');
    if (!fail) return;
    clearTimeout(timer); // en datafil som saknas får inte skrivas över av tidsgränstexten (#5099)
    fail.querySelector('p').textContent = kind === 'data' ? tx.data : tx.slow;
    fail.querySelector('button').textContent = tx.retry;
    const spin = document.getElementById('loading-text');
    if (spin) spin.hidden = true;
    fail.hidden = false;
    box.hidden = false;
    box.dataset.fel = kind;
    // Resten av gränssnittet ligger kvar bakom rutan men ska inte gå att trycka på eller tabba till (#5099)
    for (const el of box.parentNode.children) if (el !== box && !el.dataset.inertFore) { el.dataset.inertFore = el.inert ? '1' : '0'; el.inert = true; }
  }

  window.hgStartFel = show;
  const timer = setTimeout(() => show('slow'), LIMIT_MS);
  window.hgStartKlar = () => {
    clearTimeout(timer);
    const box = document.getElementById('loading');
    if (box) for (const el of box.parentNode.children) if (el.dataset.inertFore) { el.inert = el.dataset.inertFore === '1'; delete el.dataset.inertFore; } // globen kom ändå: gränssnittet är åter tryckbart
  };
  document.addEventListener('DOMContentLoaded', () => {
    const btn = document.getElementById('loading-retry');
    if (btn) btn.addEventListener('click', () => location.reload());
  });
})();
