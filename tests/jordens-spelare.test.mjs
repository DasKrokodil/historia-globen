// Jordens spelare (#3778): sätta, stega och spela upp tiden i jordens läge, utan DOM och utan egen klocka.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createStore } from '../js/state.js';
import { buildGeologicScale } from '../js/jordens-skala.js';
import { GeologicPlayer } from '../js/jordens-spelare.js';

const json = path => JSON.parse(readFileSync(new URL(`../${path}`, import.meta.url), 'utf8'));
const S = buildGeologicScale(json('data/geologi.json'), json('data/forntida-kartsteg.json'));

// En klocka som körs för hand: schedule sparar återanropet, tick(ms) flyttar tiden och kör det.
function rig(ma = 100) {
  const store = createStore();
  store.setDomain('geologic', { ma });
  let t = 0, cb = null, changes = 0;
  const p = new GeologicPlayer(S, store, { schedule: f => { cb = f; return 1; }, cancel: () => { cb = null; }, now: () => t, onChange: () => { changes++; } });
  const tick = ms => { t += ms; const f = cb; cb = null; f?.(t); };
  return { store, p, tick, changes: () => changes, running: () => cb != null };
}

test('spelaren gör ingenting i människans läge', () => {
  const store = createStore();
  const p = new GeologicPlayer(S, store, { schedule: () => 1, cancel() {}, now: () => 0 });
  assert.equal(p.active, false);
  assert.equal(p.setMa(66), false);
  assert.equal(p.step(1, 10), false);
  assert.equal(p.play(), false);
  assert.equal(store.state.domain, 'human');
  assert.equal(store.state.ma, null);
});

test('setMa rundar efter upplösningen, klampar och säger om något ändrades', () => {
  const { store, p } = rig(100);
  assert.equal(p.setMa(300.4), true);
  assert.equal(store.state.ma, 300, 'steg 5 i fanerozoikum före kenozoikum');
  assert.equal(p.setMa(300.2), false, 'samma efter avrundning: inget ändras');
  assert.equal(p.setMa(12.3), true);
  assert.equal(store.state.ma, 12, 'steg 1 före kvartär');
  p.setMa(5000);
  assert.equal(store.state.ma, 4600, 'klampas till domänens gräns');
  p.setMa(-3);
  assert.equal(store.state.ma, 0);
  assert.equal(p.setMa(NaN), false);
  assert.equal(p.setMa('x'), false);
});

test('step: framåt minskar Ma, bakåt ökar det, storleken är en av stegknapparna', () => {
  const { store, p } = rig(100);
  assert.equal(p.step(1, 10), true);
  assert.equal(store.state.ma, 90);
  p.step(-1, 100);
  assert.equal(store.state.ma, 190);
  p.step(1, 12); // närmaste stegknapp
  assert.equal(store.state.ma, 180);
  p.setMa(100);
  p.step(1, 1);
  assert.equal(store.state.ma, 95, 'steget 1 är mindre än upplösningen (5): det blir upplösningens steg');
  p.setMa(1);
  p.step(1, 10);
  assert.equal(store.state.ma, 0, 'klampas vid i dag');
  assert.equal(p.step(1, 1), false, 'i dag: inget längre fram');
});

test('uppspelning: tiden går mot i dag med nivåns fart och stannar i dag', () => {
  const { store, p, tick, running } = rig(100);
  assert.equal(p.units.at(-1).id, 'cretaceous');
  assert.equal(p.currentSpeed, 5, 'period: 5 Ma per sekund som förvald fart');
  assert.equal(p.play(), true);
  assert.equal(p.playing, true);
  for (let i = 0; i < 4; i++) tick(250);
  assert.equal(store.state.ma, 95, 'fyra rutor om 250 ms med 5 Ma per sekund');
  tick(5000); // en lång paus klampas till 250 ms: 1,25 Ma
  assert.equal(store.state.ma, 95, '93,75 rundas till steget 5: en lång paus hoppar inte över tid');
  p.pause();
  assert.equal(running(), false);
  assert.equal(p.playing, false);
  const at = store.state.ma;
  tick(1000);
  assert.equal(store.state.ma, at, 'pausad: inget rör sig');
});

test('uppspelning når i dag och pausar; spelas den från i dag börjar den om från äldsta tiden', () => {
  const { store, p, tick } = rig(1.5);
  p.setSpeed(25);
  p.play();
  for (let i = 0; i < 20 && p.playing; i++) tick(250);
  assert.equal(store.state.ma, 0);
  assert.equal(p.playing, false);
  assert.equal(p.play(), true);
  assert.equal(store.state.ma, 4600, 'från i dag: börjar om från äldsta tiden');
  p.pause();
});

test('fart: en vald fart som nivån saknar ersätts av närmaste; byter nivå byter den förvalda', () => {
  const { p } = rig(100); // period
  p.setSpeed(7);
  assert.equal(p.currentSpeed, 5);
  p.setSpeed(30);
  assert.equal(p.currentSpeed, 25);
  p.setSpeed(0); p.setSpeed(-5); p.setSpeed('x');
  assert.equal(p.currentSpeed, 25, 'ogiltiga farter ignoreras');
  const eon = rig(2000).p; // proterozoikum: finaste nivå är period
  assert.ok(eon.currentSpeed > 0);
});

test('uppspelningen följer en tid som någon annan satt, och stannar om domänen byts', () => {
  const { store, p, tick } = rig(200);
  p.play();
  tick(1000);
  store.setDomain('geologic', { ma: 50 });
  tick(1000);
  assert.ok(store.state.ma < 50 && store.state.ma > 40, String(store.state.ma));
  store.setDomain('human');
  tick(1000);
  assert.equal(p.playing, false, 'domänbytet stoppar uppspelningen');
  assert.equal(store.state.domain, 'human');
});

test('kartsteg och enheter följer tiden', () => {
  const { p } = rig(66);
  assert.equal(p.mapStep.ma, 65);
  assert.deepEqual(p.units.map(u => u.level), ['eon', 'era', 'period']);
});

test('setLevel låter reglagets nivå styra farten (#1517), null går tillbaka till den finaste nivån vid tiden', () => {
  const { p } = rig(150); // jura: finaste nivån är period
  assert.equal(p.speeds.level, 'period');
  p.setLevel('eon');
  assert.equal(p.speeds.level, 'eon');
  assert.equal(p.currentSpeed, S.defaultSpeed.eon);
  p.setLevel('finns-inte');
  assert.equal(p.speeds.level, 'period', 'ett okänt värde tas bort');
  p.setLevel('era');
  p.setLevel(null);
  assert.equal(p.speeds.level, 'period');
});
