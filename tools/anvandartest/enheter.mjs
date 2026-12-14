// Enhetsprofiler för användartestet (förstudien docs/forstudier/2026-12-11-anvandartest-med-personaagenter.md, avsnitt 5).
// Allt körs i Chromium via Playwrights profiler: det är INTE riktig Safari eller Firefox.
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);

export function enhetsprofil(namn) {
  const { devices } = require('playwright');
  const mobil = (d, dpr) => ({ ...d, deviceScaleFactor: dpr });
  const profiler = {
    // Mobil
    iphone13: { beskrivning: 'iPhone 13, stående (390×664 synlig yta)', puls: true, ctx: mobil(devices['iPhone 13'], 2) },
    'iphone13-liggande': { beskrivning: 'iPhone 13, liggande', puls: true, ctx: mobil(devices['iPhone 13 landscape'], 2) },
    android: { beskrivning: 'Liten Android, 360×740', puls: true, ctx: { viewport: { width: 360, height: 740 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, userAgent: 'Mozilla/5.0 (Linux; Android 13; Pixel) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Mobile Safari/537.36' } },
    // Följ en plats och spela (#3577, underlag docs/ux-review/2026-12-13-folj-plats-spela.md): en iPhone med Safaris verktygsfält synlig, stående
    // 393×660, och liggande 852×340 (inte Playwrights 734×343 eller 750×342, som ligger under brytpunkten 761 px: den breda layouten nås då aldrig)
    iphone14pro: { beskrivning: 'iPhone 14 Pro i Safari, stående (393×660 synlig yta)', puls: true, ctx: mobil({ ...devices['iPhone 13'], viewport: { width: 393, height: 660 }, screen: { width: 393, height: 852 } }, 2) },
    'iphone14pro-liggande': { beskrivning: 'iPhone 14 Pro i Safari, liggande (852×340 synlig yta)', puls: true, ctx: mobil({ ...devices['iPhone 13'], viewport: { width: 852, height: 340 }, screen: { width: 852, height: 393 } }, 2) },
    mobil400: { beskrivning: 'Mobil 400×800 (pekskärm), måttet som regressionsmätningen använder', puls: true, ctx: { viewport: { width: 400, height: 800 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true } },
    // Surfplatta
    ipad: { beskrivning: 'iPad stående (810×1080)', puls: true, ctx: { ...devices['iPad (gen 7)'], deviceScaleFactor: 1 } },
    'ipad-liggande': { beskrivning: 'iPad liggande (1080×810)', puls: true, ctx: { ...devices['iPad (gen 7) landscape'], deviceScaleFactor: 1 } },
    ipadpro11: { beskrivning: 'iPad Pro 11, stående (834×1194)', puls: true, ctx: { ...devices['iPad Pro 11'], deviceScaleFactor: 1 } },
    // Dator
    dator: { beskrivning: 'Dator 1440×900', puls: false, ctx: { viewport: { width: 1440, height: 900 } } },
    dator1280: { beskrivning: 'Dator 1280×800', puls: false, ctx: { viewport: { width: 1280, height: 800 } } },
    dator125: { beskrivning: 'Dator 1280×800 med sidzoom 125 % (1024×640 CSS-px)', puls: false, ctx: { viewport: { width: 1024, height: 640 } } },
    dator1366: { beskrivning: 'Skolbärbar 1366×768', puls: false, ctx: { viewport: { width: 1366, height: 768 } } },
    projektor: { beskrivning: 'Projektor 1920×1080', puls: false, ctx: { viewport: { width: 1920, height: 1080 } } },
    zoom200: { beskrivning: '200 % zoom av 1280×800 (640×400 CSS-px)', puls: false, ctx: { viewport: { width: 640, height: 400 } } },
  };
  const p = profiler[namn];
  if (!p) throw new Error(`okänd enhet "${namn}". Finns: ${Object.keys(profiler).join(', ')}`);
  return p;
}

export const ENHETSNAMN = ['mobil400', 'iphone13', 'iphone14pro', 'iphone14pro-liggande', 'iphone13-liggande', 'android', 'ipad', 'ipad-liggande', 'ipadpro11', 'dator', 'dator1280', 'dator125', 'dator1366', 'projektor', 'zoom200'];
