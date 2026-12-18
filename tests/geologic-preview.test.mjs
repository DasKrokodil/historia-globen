// Den dolda förhandsvisningen av jordens läge (#3778): flaggan ?geologi=1 och tiden ur &ma=. Själva monteringen prövas i webbläsaren.
import test from 'node:test';
import assert from 'node:assert/strict';
import { geologicPreview, previewMa, DEFAULT_PREVIEW_MA } from '../js/geologic-preview.js';

test('förhandsvisningen kräver ?geologi=1 i adressen', () => {
  assert.equal(geologicPreview('?geologi=1'), true);
  assert.equal(geologicPreview('?a=b&geologi=1&ma=252'), true);
  for (const s of ['', '?geologi=0', '?geologi=10', '?xgeologi=1', '?geologi', null, undefined]) assert.equal(geologicPreview(s), false, String(s));
});

test('tiden i förhandsvisningen ur &ma= ligger inom domänen, annars 66', () => {
  assert.equal(previewMa('?geologi=1&ma=252'), 252);
  assert.equal(previewMa('?geologi=1&ma=0.5'), 0.5);
  assert.equal(previewMa('?geologi=1&ma=99999'), 4600);
  assert.equal(previewMa('?geologi=1&ma=-3'), 0);
  for (const s of ['?geologi=1', '?geologi=1&ma=', '?geologi=1&ma=abc', '']) assert.equal(previewMa(s), DEFAULT_PREVIEW_MA, s);
});
