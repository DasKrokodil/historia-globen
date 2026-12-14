// Tester för orkesterns versionskontroll: .github/scripts/orkesterversion.cjs.
// Körs med de andra funktionstesterna: node --test 'tests/*.test.mjs'
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';

const { kontrollera, forbered, oppnaPr, nyPin, tolka, installerad, nyaste } = createRequire(import.meta.url)('../.github/scripts/orkesterversion.cjs');

test('tolka: bara stabila versioner', () => {
  assert.deepEqual(tolka('v0.8.2'), [0, 8, 2]);
  assert.equal(tolka('v0.9.0-rc1'), null);
  assert.equal(tolka('main'), null);
});

test('nyaste: jämför siffror, inte text eller ordning', () => {
  assert.equal(nyaste(['v0.7.0', 'v0.10.0', 'v0.9.1', 'v1.0.0-rc1']), 'v0.10.0');
  assert.equal(nyaste(['foo']), null);
});

test('installerad: läser taggen ur projektets egen project.md', () => {
  assert.match(installerad(fs.readFileSync('.orchestra/project.md', 'utf8')), /^v\d+\.\d+\.\d+$/);
  assert.equal(installerad('ingen sådan rad'), null);
});

function falskGithub(taggar, oppna = []) {
  const gjort = [];
  const rest = {
    repos: { listTags: 'listTags' },
    issues: {
      listForRepo: 'listForRepo',
      create: async a => { gjort.push(['create', a]); return { data: { number: 99 } }; },
      update: async a => { gjort.push(['update', a]); },
      createComment: async a => { gjort.push(['comment', a]); },
    },
  };
  const paginate = async fn => (fn === 'listTags' ? taggar.map(name => ({ name })) : oppna);
  return { github: { rest, paginate }, gjort, context: { repo: { owner: 'o', repo: 'r' } } };
}

test('kontrollera: inget görs när installerad är nyaste', async () => {
  const inst = installerad(fs.readFileSync('.orchestra/project.md', 'utf8'));
  const g = falskGithub([inst, 'v0.1.0']);
  assert.match(await kontrollera(g), /Aktuell/);
  assert.equal(g.gjort.length, 0);
});

test('kontrollera: nyare version ger ett issue, och ett öppet issue uppdateras i stället för en dubblett', async () => {
  const g = falskGithub(['v99.0.0']);
  await kontrollera(g);
  assert.equal(g.gjort[0][0], 'create');
  assert.match(g.gjort[0][1].title, /\(v99\.0\.0\)$/);

  const titel = g.gjort[0][1].title.replace('v99.0.0', 'v98.0.0');
  const h = falskGithub(['v99.0.0'], [{ number: 7, title: titel }]);
  await kontrollera(h);
  assert.deepEqual(h.gjort.map(x => x[0]), ['update', 'comment']);

  const k = falskGithub(['v99.0.0'], [{ number: 7, title: g.gjort[0][1].title }]);
  assert.match(await kontrollera(k), /gäller redan/);
  assert.equal(k.gjort.length, 0);
});

function falskMedPr(taggar, prar = [], issues = []) {
  const g = falskGithub(taggar, issues);
  const gjort = g.gjort;
  g.github.rest.repos.listTags = 'listTags';
  g.github.rest.pulls = { list: 'listPulls', create: async a => { gjort.push(['pr', a]); return { data: { number: 123 } }; } };
  g.github.paginate = async fn => (fn === 'listTags' ? taggar.map(name => ({ name })) : fn === 'listPulls' ? prar : issues);
  return g;
}

test('nyPin: skriver om raden så att installerad() ger den nya taggen och nästa skrivning fungerar', () => {
  const text = fs.readFileSync('.orchestra/project.md', 'utf8');
  const forst = nyPin(text, 'v9.1.0', 'a'.repeat(40), '2030-01-02');
  assert.equal(installerad(forst), 'v9.1.0');
  assert.match(forst, /\(tidigare: v\d+\.\d+\.\d+, `[0-9a-f]{7}`\)/);
  assert.match(forst, /Slå ihop uppdateringar med \*\*Create a merge commit\*\*/);
  assert.equal(installerad(nyPin(forst, 'v9.2.0', 'b'.repeat(40), '2030-01-09')), 'v9.2.0');
  assert.throws(() => nyPin('ingen sådan rad', 'v1.0.0', 'c', 'd'));
});

test('forbered: aktuell version, ny version och redan öppen uppdateringspull request', async () => {
  const inst = installerad(fs.readFileSync('.orchestra/project.md', 'utf8'));
  assert.equal((await forbered(falskMedPr([inst]))).uppdatera, false);
  const ny = await forbered(falskMedPr(['v99.0.0']));
  assert.equal(ny.uppdatera, true);
  assert.equal(ny.senaste, 'v99.0.0');
  const samma = await forbered(falskMedPr(['v99.0.0'], [{ number: 5, head: { ref: 'orkester/uppdatera-v99.0.0' } }]));
  assert.equal(samma.uppdatera, false);
  assert.match(samma.skal, /gäller redan/);
  const aldre = await forbered(falskMedPr(['v99.0.0'], [{ number: 5, head: { ref: 'orkester/uppdatera-v98.0.0' } }]));
  assert.equal(aldre.uppdatera, false);
  assert.match(aldre.skal, /väntar/);
  const annan = await forbered(falskMedPr(['v99.0.0'], [{ number: 6, head: { ref: 'claude/issue-1-x' } }]));
  assert.equal(annan.uppdatera, true);
});

test('oppnaPr: pull request mot main, och Closes för ett öppet orkesterissue', async () => {
  const g = falskMedPr(['v99.0.0'], [], [{ number: 2218, title: 'Orkestern: ny version av dirigenten och orkestern finns (v98.0.0)' }]);
  await oppnaPr({ ...g, tagg: 'v99.0.0', inst: 'v0.8.2' });
  const [typ, a] = g.gjort.find(x => x[0] === 'pr');
  assert.equal(typ, 'pr');
  assert.equal(a.head, 'orkester/uppdatera-v99.0.0');
  assert.equal(a.base, 'main');
  assert.match(a.body, /Closes #2218/);
  assert.match(a.body, /Create a merge commit/);
  const h = falskMedPr(['v99.0.0']);
  await oppnaPr({ ...h, tagg: 'v99.0.0', inst: 'v0.8.2' });
  assert.doesNotMatch(h.gjort.find(x => x[0] === 'pr')[1].body, /Closes/);
});
