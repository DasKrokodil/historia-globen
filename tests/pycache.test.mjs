// Kompilerade Python-filer ska aldrig checkas in (#4230).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';

test('inga __pycache__ eller .pyc är incheckade', () => {
  let filer;
  try {
    filer = execFileSync('git', ['ls-files'], { encoding: 'utf8' }).split('\n');
  } catch {
    return; // inte en git-arbetskopia (till exempel en uppackad leverans)
  }
  const traff = filer.filter((f) => /(^|\/)__pycache__\//.test(f) || /\.pyc$/.test(f));
  assert.deepEqual(traff, [], 'Ta bort med: git rm -r --cached <sökväg>');
});
