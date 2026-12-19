// Alla anrop av formatYear (#3779): en fil som skriver ett människoår får inte tillkomma utan att någon har bedömt att anropet inte kan nås i
// jordens läge (stängt av av domänvakten, stoppat läge eller ett lager som inte gäller där); också formatYearCount och andra former räknas. Listan ligger i tests/formatyear-inventering.json.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const inventory = JSON.parse(fs.readFileSync(path.join(root, 'tests', 'formatyear-inventering.json'), 'utf8')).filer;

function jsFiles(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => (e.isDirectory() ? jsFiles(path.join(dir, e.name)) : e.name.endsWith('.js') ? [path.join(dir, e.name)] : []));
}
const callers = jsFiles(path.join(root, 'js')).map(f => path.relative(root, f).split(path.sep).join('/')).filter(f => /formatYear/.test(fs.readFileSync(path.join(root, f), 'utf8'))).sort();

test('varje fil med formatYear står i inventeringen med en förklaring (#3779)', () => {
  const missing = callers.filter(f => !inventory[f]);
  assert.deepEqual(missing, [], `ny fil med formatYear: lägg den i tests/formatyear-inventering.json med skälet till att anropet inte kan nås i jordens läge (eller använd formatMa): ${missing.join(', ')}`);
});

test('inventeringen har inga filer som inte längre anropar formatYear', () => {
  const stale = Object.keys(inventory).filter(f => !callers.includes(f));
  assert.deepEqual(stale, [], `ta bort ur tests/formatyear-inventering.json: ${stale.join(', ')}`);
});
