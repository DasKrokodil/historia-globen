#!/usr/bin/env node
// Förbereder en persona-körning (förstudien docs/forstudier/2026-12-11-anvandartest-med-personaagenter.md, #3394):
//   node tools/anvandartest/forbered.mjs --persona docs/ux-review/personer/p1-maria.md --run <arbetsmapp> --site <byggd kopia av sidan> [--enhet iphone13] [--seed 1]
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
for (const f of ['ut.mjs', 'enheter.mjs', 'matt.mjs']) fs.copyFileSync(path.join(här, f), path.join(run, f));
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
