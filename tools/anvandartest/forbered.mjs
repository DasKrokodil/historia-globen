#!/usr/bin/env node
// Förbereder en persona-körning (förstudien docs/forstudier/2026-12-11-anvandartest-med-personaagenter.md, #3394):
//   node tools/anvandartest/forbered.mjs --persona docs/ux-review/personer/p1-maria.md --run <arbetsmapp> --site <byggd kopia av sidan> [--enhet iphone13] [--seed 1]
// Front matter i personakortet: namn, enhet, budget, sprak, start, synfel, bara_text, lugn_rorelse, jitter, seed och pauslogg (ja = uppdraget får
// avsnittet "Pauslogg": personan ska trycka Spela, vänta en minut och logga varje paus; #3577).
// Skapar en arbetsmapp med UPPDRAG.md (agentreglerna + personakortet + kommandon), kopierar verktygen dit (personan ser alltså
// aldrig repots sökvägar) och startar webbläsaren. Personan får bara arbetsmappen.
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { enhetsprofil } from './enheter.mjs';

const här = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(här, '../..');
const arg = (n, s) => { const i = process.argv.indexOf(`--${n}`); return i >= 0 ? process.argv[i + 1] : s; };

// Avsnittet som läggs till i uppdraget när kortet har `pauslogg: ja` (#3577). Skrivet som personen själv, utan kunskap om hur sidan är byggd.
const PAUSLOGG = `
---

# Pauslogg (obligatorisk)

Den här gången räcker det inte att titta på sidan efter ett tryck. Du ska **faktiskt trycka på Spela och sedan vänta en hel minut**, utan att röra något annat. Vänta med \`./ut.mjs vanta 5000\` (fem sekunder åt gången, tolv gånger i rad) och titta på skärmbilden varje gång. Skärmbildens filnamn slutar på hur många millisekunder som gått sedan sidan öppnades (\`steg-007-052300.png\` = 52,3 sekunder): använd det som klockslag.

Varje gång det stannar eller något visas som förklarar att tiden står still (en paus) skriver du en rad i avsnittet **Pauslogg** i \`logg.md\`, med de här kolumnerna:

| klockslag (s) | vad som syntes (texten, och var på skärmen) | hur länge den stod (s) | hann jag läsa den? | vad var otydligt? |
|---|---|---|---|---|

- *Hur länge den stod:* skillnaden mellan klockslagen när du först såg den och när den var borta eller när du trycker vidare. Står den kvar hela tiden du tittar, skriv "stod kvar tills jag tryckte".
- *Hann jag läsa den:* ja eller nej, och varför. Skriv också om du hade velat ha längre tid, eller en väg att hålla kvar den.
- *Vad var otydligt:* text som är avklippt, knappar du inte vet vad de gör, rutor som ligger över kartan så att du inte ser var något hände, och om du är osäker på hur du går vidare eller tar dig ut.
- Räkna också hur många rutor som ligger över kartan när det är som mest, och skriv om du ser var på kartan det som pausen handlar om ligger.
- Glöm inte att skriva om något går vidare utan att du trycker, och om det går vidare medan du har en meny öppen.
`;

const kort = fs.readFileSync(path.resolve(arg('persona')), 'utf8');
const delar = kort.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
if (!delar) throw new Error('personakortet saknar front matter (--- … ---)');
const meta = Object.fromEntries(delar[1].split('\n').filter((r) => r.includes(':')).map((r) => { const i = r.indexOf(':'); return [r.slice(0, i).trim(), r.slice(i + 1).trim().replace(/^"(.*)"$/, '$1')]; }));
const run = path.resolve(arg('run'));
const site = path.resolve(arg('site'));
const enhet = arg('enhet', meta.enhet);
const frö = arg('seed', meta.seed || '1');
const profil = enhetsprofil(enhet);
const jitter = meta.jitter ?? (profil.puls ? '8' : '0');

fs.rmSync(run, { recursive: true, force: true });
fs.mkdirSync(run, { recursive: true });
for (const f of ['ut.mjs', 'enheter.mjs', 'matt.mjs', 'foljmatt.mjs', 'foljtolkning.mjs']) fs.copyFileSync(path.join(här, f), path.join(run, f));
fs.chmodSync(path.join(run, 'ut.mjs'), 0o755);

const agent = fs.readFileSync(path.join(repo, '.claude/agents/anvandare.md'), 'utf8').replace(/^---[\s\S]*?---\n/, '');
const uppdrag = `# Ditt uppdrag

${agent}

---

# Din enhet

${profil.beskrivning}. ${profil.puls ? 'Det är en pekskärm: du trycker med fingret, och träffen blir lite ungefärlig (en riktig tumme är inte exakt).' : 'Du använder mus och tangentbord.'}

# Dina kommandon

Kör dem i din arbetsmapp. Varje handling ger en ny skärmbild: öppna den med Read.

\`\`\`
./ut.mjs skarm                        # ta en skärmbild utan att göra något
./ut.mjs tryck X Y                    # tryck eller klicka på en punkt (pixlar från övre vänstra hörnet)
./ut.mjs tryckpa "text"               # tryck på en knapp eller länk som visar den texten
./ut.mjs svep X1 Y1 X2 Y2             # dra med fingret eller musen (snurra globen, dra i tidslinjen, dra ett ark)
./ut.mjs rulla X Y DY                 # rulla med mushjulet (DY positivt = nedåt)
./ut.mjs skriv "text"                 # skriv på tangentbordet
./ut.mjs tangent Enter                # tryck en tangent (Enter, Escape, Tab, ArrowLeft …)
./ut.mjs bakat                        # webbläsarens bakåtknapp
./ut.mjs ladda                        # ladda om sidan
./ut.mjs vanta 2000                   # vänta (ms)
./ut.mjs slut                         # när du är klar
\`\`\`

${delar[2].trim()}
${meta.pauslogg === 'ja' ? PAUSLOGG : ''}
---

Din budget: **${meta.budget || '30'} handlingar** (varje tryck, svep eller tangent räknas; skärmbilder utan handling räknas inte). Startsidan är redan öppen; ta en skärmbild först.
`;
fs.writeFileSync(path.join(run, 'UPPDRAG.md'), uppdrag);

const args = ['--daemon', '--run', run, '--site', site, '--enhet', enhet, '--seed', frö, '--jitter', jitter, '--sprak', meta.sprak || 'sv'];
if (meta.start) args.push('--start', meta.start);
if (meta.synfel) args.push('--synfel', meta.synfel);
if (meta.bara_text === 'ja') args.push('--bara-text');
if (meta.lugn_rorelse === 'ja') args.push('--lugn-rorelse');
const barn = spawn(process.execPath, [path.join(here_ut(), 'ut.mjs'), ...args], { detached: true, stdio: ['ignore', fs.openSync(path.join(run, 'daemon.log'), 'a'), fs.openSync(path.join(run, 'daemon.log'), 'a')] });
barn.unref();

function here_ut() { return här; }

for (let i = 0; i < 120; i++) {
  if (fs.existsSync(path.join(run, 'daemon.json'))) { console.log(`Redo: ${run} (${enhet}, ${meta.namn || ''})`); process.exit(0); }
  await new Promise((r) => setTimeout(r, 500));
}
console.error('Webbläsaren startade inte. Se ' + path.join(run, 'daemon.log'));
process.exit(1);
