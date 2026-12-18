// Tidsdomänen på lager och fokustyper (#1513, #397): fältet `domains` är valfritt och utan det gäller posten människans historia,
// så inget befintligt lager eller ingen befintlig typ ändras. Ett lager för en annan domän är av, och Sök och följ listar
// bara typer som gäller i domänen. `domain` finns i tillståndet sedan #3777 (standard human), och jordens läge är avstängt för besökare, så registren läser standardvärdet.
import test from 'node:test';
import assert from 'node:assert/strict';
import { TIME_DOMAINS, DEFAULT_DOMAIN, timeDomain, appliesIn, domainsProblem, RESERVED_STATE_KEYS } from '../js/state.js';
import { LayerRegistry } from '../js/layers/registry.js';
import { createFocusTypes, focusTypeProblems } from '../js/focus/registry.js';
import { FOCUS_ENTRIES } from '../js/focus/index.js';

test('domänerna: människans historia är standard och okända värden räknas som den', () => {
  assert.equal(DEFAULT_DOMAIN, 'human');
  assert.ok(TIME_DOMAINS.includes('geologic'));
  assert.equal(timeDomain('geologic'), 'geologic');
  for (const v of [undefined, null, '', 'earth', 7]) assert.equal(timeDomain(v), DEFAULT_DOMAIN);
  assert.ok(!RESERVED_STATE_KEYS.includes('domain'), '`domain` är byggt i #3777 och inte längre bara reserverat');
});

test('appliesIn: en post utan domains gäller människans historia, en med domains gäller bara dem', () => {
  assert.equal(appliesIn({}), true);
  assert.equal(appliesIn({}, 'human'), true);
  assert.equal(appliesIn({}, 'geologic'), false);
  assert.equal(appliesIn({ domains: ['geologic'] }, 'human'), false);
  assert.equal(appliesIn({ domains: ['geologic'] }, 'geologic'), true);
  assert.equal(appliesIn({ domains: ['human', 'geologic'] }, 'geologic'), true);
  assert.equal(appliesIn({ domains: ['geologic'] }, 'okänd'), false, 'en okänd domän är standarden');
});

test('domainsProblem: bara en lista med kända domäner duger, ett saknat fält är inget fel', () => {
  assert.equal(domainsProblem({}), null);
  assert.equal(domainsProblem({ domains: ['human'] }), null);
  for (const bad of ['human', [], ['mars'], [1], {}]) assert.match(domainsProblem({ domains: bad }), /domains ska vara/);
});

function layers() {
  const reg = new LayerRegistry();
  const mk = (id, extra = {}) => { const layer = { enabled: undefined }; reg.add({ id, layer, enabled: s => !!s.layers[id], ...extra }); return layer; };
  return { reg, plain: mk('plain'), ancient: mk('ancient', { domains: ['geologic'] }), both: mk('both', { domains: ['human', 'geologic'] }) };
}
const state = extra => ({ on: {}, layers: { plain: true, ancient: true, both: true }, ...extra });

test('lagerregistret: utan domain i tillståndet är ett lager utan domains på som förut och ett för jordens historia av', () => {
  const { reg, plain, ancient, both } = layers();
  const s = state();
  reg.apply(s);
  assert.deepEqual(s.on, { plain: true, ancient: false, both: true });
  assert.equal(plain.enabled, true); assert.equal(ancient.enabled, false); assert.equal(both.enabled, true);
});

test('lagerregistret: i jordens historia är lagren utan domains av och lagret för domänen på, men bara om dess egna val är på', () => {
  const { reg, plain, ancient } = layers();
  const s = state({ domain: 'geologic' });
  reg.apply(s);
  assert.deepEqual(s.on, { plain: false, ancient: true, both: true });
  assert.equal(plain.enabled, false); assert.equal(ancient.enabled, true);
  const t = state({ domain: 'geologic', layers: { plain: true, ancient: false, both: true } });
  reg.apply(t);
  assert.equal(t.on.ancient, false, 'lagrets eget val gäller fortfarande');
});

test('lagerregistret: ett fel i domains kastas när lagret anmäls', () => {
  const reg = new LayerRegistry();
  assert.throws(() => reg.add({ id: 'x', domains: ['mars'] }), /Lagret x: domains ska vara/);
  assert.throws(() => reg.add({ id: 'y', domains: [] }), /domains ska vara/);
});

const post = (type, extra = {}) => ({ type, selectsBy: null, load: () => null, menu: () => [{ title: type }], ...extra });

test('fokustyper: Sök och följ listar bara typer som gäller i domänen', () => {
  const types = createFocusTypes([post('war'), post('route', { domains: ['geologic'] }), post('theme', { domains: ['human', 'geologic'] })]);
  assert.deepEqual(types.available().map(p => p.type), ['war', 'theme']);
  assert.deepEqual(types.available('geologic').map(p => p.type), ['route', 'theme']);
  assert.deepEqual(types.menu().map(g => g.title), ['war', 'theme']);
  assert.deepEqual(types.menu('geologic').map(g => g.title), ['route', 'theme']);
  assert.equal(types.all().length, 3, 'all() är oförändrad och ger alla');
  assert.equal(types.get('route').type, 'route', 'en typ som inte gäller kan fortfarande slås upp (gamla länkar)');
});

test('fokustyper: ett fel i domains syns i kontraktet', () => {
  assert.match(focusTypeProblems(post('war', { domains: ['mars'] })).join(' '), /domains ska vara/);
  assert.deepEqual(focusTypeProblems(post('war', { domains: ['geologic'] })), []);
});

test('de riktiga fokustyperna har inget domains än och gäller alla människans historia, så menyn är oförändrad', () => {
  const app = { $: () => ({ classList: { add() {} } }), data: {}, registry: { get: () => ({ add() {} }) }, narrow: { matches: false } };
  const posts = FOCUS_ENTRIES.map(entry => entry(app));
  assert.equal(posts.length, 6);
  for (const post of posts) assert.equal(post.domains, undefined, `${post.type}: domains hör till ett senare issue`);
  const types = createFocusTypes(posts);
  assert.deepEqual(types.available().map(p => p.type), types.all().map(p => p.type));
  assert.deepEqual(types.available('geologic'), [], 'ingen befintlig typ gäller i jordens historia');
});

test('lagerregistret: notInDomain ger Lager-raderna som inte gäller i domänen (grå rad med förklaring, #3779), och är tom i människans läge', () => {
  const reg = new LayerRegistry();
  const mk = (id, extra = {}) => reg.add({ id, layer: { enabled: undefined }, enabled: s => !!s.layers[id], menu: { label: id }, ...extra });
  mk('plain'); mk('ancient', { domains: ['geologic'] }); mk('both', { domains: ['human', 'geologic'] });
  reg.add({ id: 'utanMeny', layer: { enabled: undefined }, enabled: () => true }); // lager utan rad i Lager räknas inte
  assert.deepEqual([...reg.notInDomain({})], ['ancient'], 'utan domain i tillståndet: människans läge');
  assert.deepEqual([...reg.notInDomain({ domain: 'human' })], ['ancient']);
  assert.deepEqual([...reg.notInDomain({ domain: 'geologic' })].sort(), ['plain']);
});
