import test from 'node:test';
import assert from 'node:assert/strict';
import { createSurfaces } from '../js/surfaces.js';

function setup() {
  const log = [];
  const s = createSurfaces();
  for (const [id, group] of [['panel', 'sidopanel'], ['layers', 'meny'], ['focus', 'meny'], ['jump', 'popover'], ['range', 'popover']]) s.register(id, group, () => log.push(id));
  return { s, log };
}

test('en öppnad meny stänger den andra menyn, popoverna och sidopanelen, inte sig själv (#3518: Lager och Hoppa till år)', () => {
  const { s, log } = setup();
  s.opened('layers');
  assert.deepEqual(log.sort(), ['focus', 'jump', 'panel', 'range']);
});

test('en öppnad sidopanel stänger menyerna', () => {
  const { s, log } = setup();
  s.opened('panel');
  assert.deepEqual(log.sort(), ['focus', 'layers']);
});

test('closeGroup stänger gruppen, och except undantar en yta', () => {
  const { s, log } = setup();
  s.closeGroup('meny');
  assert.deepEqual(log.sort(), ['focus', 'layers']);
  log.length = 0;
  s.closeGroup('meny', 'focus');
  assert.deepEqual(log, ['layers']);
});

test('closeAll stänger menyerna, och sidopanelen bara när narrow är sann (#1141)', () => {
  const { s, log } = setup();
  s.closeAll({ narrow: false });
  assert.deepEqual(log.sort(), ['focus', 'layers']);
  log.length = 0;
  s.closeAll({ narrow: true });
  assert.deepEqual(log.sort(), ['focus', 'layers', 'panel']);
  log.length = 0;
  s.closeAll(); // utan argument stängs allt (turen och Hjälp-genvägen)
  assert.deepEqual(log.sort(), ['focus', 'layers', 'panel']);
});

test('en öppnad popover stänger den andra popovern, menyerna, sidopanelen och korten; closeAll rör inte popoverna (#1141, #3518, #4337)', () => {
  const { s, log } = setup();
  s.opened('range');
  assert.deepEqual(log.sort(), ['focus', 'jump', 'layers', 'panel'], 'registret tillåter att popovern stänger sidopanelen; villkoret för smal skärm ligger i stängaren (main.js)');
  log.length = 0;
  s.opened('jump');
  assert.deepEqual(log.sort(), ['focus', 'layers', 'panel', 'range']);
  log.length = 0;
  s.closeAll();
  assert.ok(!log.includes('jump') && !log.includes('range'), 'closeAll rör inte popoverna');
});

test('okänd yta eller grupp ger ett fel i stället för att tigas ihjäl', () => {
  const { s } = setup();
  assert.throws(() => s.opened('finns-inte'), /Okänd yta/);
  assert.throws(() => s.register('x', 'finns-inte', () => {}), /Okänd ytgrupp/);
});

// Dialoggruppen och Escape (#1323)
function dialogSetup() {
  const log = [], open = new Set();
  const s = createSurfaces();
  const add = (id, group, opts = {}) => s.register(id, group, () => { open.delete(id); log.push(id); }, { isOpen: () => open.has(id), ...opts });
  add('sources', 'dialog'); add('help', 'dialog'); add('jump', 'popover'); add('hunt', 'uppdrag'); add('tours', 'meny', { central: true }); add('layers', 'meny');
  const show = id => { open.add(id); s.opened(id); };
  return { s, log, open, show };
}

test('en öppnad dialog stänger de andra dialogerna men inga andra ytor, och pausar uppspelningen', () => {
  const { s, log, show } = dialogSetup();
  const paused = [];
  s.onDialogOpen = id => paused.push(id);
  show('help');
  show('sources');
  assert.deepEqual(log, ['help']);
  assert.deepEqual(paused, ['help', 'sources']);
  show('jump'); // en popover är ingen dialog: ingen paus
  assert.deepEqual(paused, ['help', 'sources']);
});

test('Escape stänger de centrala ytorna i gruppernas ordning när de har lika öppningstid (#1323, oförändrat vid lika)', () => {
  const { s, log, open } = dialogSetup();
  // Ytor som aldrig anropat opened() (som hos kod som sätter isOpen själv) har openedAt 0: då avgör gruppernas ordning, som förut
  for (const id of ['sources', 'jump', 'hunt']) open.add(id);
  assert.equal(s.escape(), true);
  assert.deepEqual(log, ['sources'], 'dialogen först');
  assert.equal(s.escape(), true);
  assert.deepEqual(log, ['sources', 'jump'], 'sedan årshoppet');
  assert.equal(s.escape(), true);
  assert.deepEqual(log, ['sources', 'jump', 'hunt'], 'sedan jakten');
  assert.equal(s.escape(), false, 'inget mer öppet');
  assert.equal(open.has('hunt'), false);
});

// Escape stänger den senast öppnade över alla grupper (#4336, S-01)
test('Escape stänger rutan som öppnades sist, också när den ligger i en lägre grupp: Lämna förslag, sedan Hoppa till år (#4336, S-01)', () => {
  const { s, log, show } = dialogSetup();
  show('sources'); show('jump'); show('hunt'); // en dialog, sedan en popover, sedan jakten: ingen stänger den andra
  assert.equal(s.escape(), true);
  assert.deepEqual(log, ['hunt'], 'jakten öppnades sist');
  assert.equal(s.escape(), true);
  assert.deepEqual(log, ['hunt', 'jump'], 'sedan årshoppet, som öppnades före jakten');
  assert.equal(s.escape(), true);
  assert.deepEqual(log, ['hunt', 'jump', 'sources'], 'sist dialogen, som öppnades först');
  assert.equal(s.escape(), false);
});

test('Escape stänger en meny som öppnades efter en dialog, och dialogen därefter (Hjälp, sedan Lager eller Teman) (#4336, S-01)', () => {
  const { s, log, show } = dialogSetup();
  show('help');
  show('layers'); // en meny stänger inte dialoger
  show('tours'); // och stänger Lager; Turer är en central meny
  assert.equal(s.escape(), true);
  assert.deepEqual(log, ['layers', 'tours'], 'Turer öppnades sist: Lager stängdes när Turer öppnades, och Escape stänger Turer');
  assert.equal(s.escape(), true);
  assert.deepEqual(log, ['layers', 'tours', 'help']);
});

test('en dialog som öppnas efter en popover stängs först av Escape (omvänd ordning mot S-01) (#4336)', () => {
  const { s, log, show } = dialogSetup();
  show('jump');
  show('help'); // en dialog stänger popovers (#3518): bara dialogen är öppen
  assert.deepEqual(log, ['jump']);
  assert.equal(s.escape(), true);
  assert.deepEqual(log, ['jump', 'help']);
});

test('en öppen bekräftelse stängs av Escape före allt annat, också före en yta som öppnades efter den (#4244, #4336)', () => {
  const s = createSurfaces(), open = new Set(), log = [];
  const add = (id, group) => s.register(id, group, () => { open.delete(id); log.push(id); }, { isOpen: () => open.has(id) });
  add('installningar', 'dialog'); add('glom', 'bekraftelse'); add('jump', 'popover');
  for (const id of ['installningar', 'glom', 'jump']) { open.add(id); s.opened(id); } // popovern stänger inte bekräftelsen eller dialogen (#3518)
  assert.deepEqual([...open], ['installningar', 'glom', 'jump']);
  assert.equal(s.escape(), true);
  assert.deepEqual(log, ['glom'], 'frågan först, fast årshoppet öppnades sist');
  assert.equal(s.escape(), true);
  assert.deepEqual(log, ['glom', 'jump'], 'sedan den senast öppnade av resten');
  assert.equal(s.escape(), true);
  assert.deepEqual(log, ['glom', 'jump', 'installningar']);
});

test('modalOpen och onStateChange: en modal dialog blockerar medan den är öppen, och dialog säger om någon dialog är öppen (#4336, S-02, S-08)', () => {
  const s = createSurfaces(), open = new Set(), seen = [];
  const add = (id, group, opts = {}) => s.register(id, group, () => open.delete(id), { isOpen: () => open.has(id), ...opts });
  add('help', 'dialog'); add('feedback', 'dialog', { modal: true }); add('jump', 'popover'); add('panel', 'sidopanel');
  s.onStateChange = st => seen.push(st);
  assert.equal(s.modalOpen(), false);
  open.add('help'); s.opened('help');
  assert.deepEqual(seen, [{ dialog: true, modal: false }], 'Hjälp är en dialog men inte modal');
  open.add('feedback'); s.opened('feedback'); // stänger Hjälp (bara en dialog åt gången)
  assert.equal(s.modalOpen(), true);
  assert.deepEqual(seen.at(-1), { dialog: true, modal: true });
  s.sync(); s.sync();
  assert.equal(seen.length, 2, 'sync utan ändring meddelar inget');
  open.delete('feedback'); s.sync(); // formuläret stängs av egen kod
  assert.deepEqual(seen.at(-1), { dialog: false, modal: false });
  open.add('jump'); s.opened('jump');
  assert.equal(seen.length, 3, 'en popover är varken dialog eller modal');
});

test('Escape släpper det modala läget innan fokus går tillbaka till knappen (#4336, S-02)', () => {
  const s = createSurfaces(), open = new Set(['feedback']), seen = [];
  let modalWhenFocused = null;
  const opener = { isConnected: true, offsetParent: {}, focus: () => { modalWhenFocused = s.modalOpen(); } };
  s.register('feedback', 'dialog', () => open.delete('feedback'), { isOpen: () => open.has('feedback'), modal: true, opener });
  s.onStateChange = st => seen.push(st);
  s.sync();
  assert.equal(s.escape(), true);
  assert.equal(modalWhenFocused, false, 'knappen i den blockerade toppraden skulle inte ta emot fokus');
  assert.deepEqual(seen, [{ dialog: true, modal: true }, { dialog: false, modal: false }]);
});

test('Escape tar bara med menyer som är anmälda som centrala', () => {
  const { s, log, show } = dialogSetup();
  show('layers');
  assert.equal(s.escape(), false, 'Lager har en egen Escape-lyssnare');
  show('tours'); // en öppnad meny stänger de andra menyerna
  assert.deepEqual(log, ['layers']);
  assert.equal(s.escape(), true);
  assert.deepEqual(log, ['layers', 'tours']);
});

test('anyOpen säger om någon yta i gruppen är öppen, och opener får fokus efter Escape', () => {
  const log = [], open = new Set(['x']);
  const s = createSurfaces();
  let focused = 0;
  const opener = { isConnected: true, offsetParent: {}, focus: () => focused++ };
  s.register('x', 'dialog', () => open.delete('x'), { isOpen: () => open.has('x'), opener });
  assert.equal(s.anyOpen('dialog'), true);
  s.escape();
  assert.equal(s.anyOpen('dialog'), false);
  assert.equal(focused, 1);
  assert.deepEqual(log, []);
});

test('en öppnad meny, panel, popover, dialog eller jakt stänger raden om en trasig länk, men raden stänger inget (#1324)', () => {
  for (const [id, group] of [['meny', 'meny'], ['panel', 'sidopanel'], ['popover', 'popover'], ['dialog', 'dialog'], ['jakt', 'uppdrag']]) {
    const log = [];
    const s = createSurfaces();
    s.register('besked', 'besked', () => log.push('besked'));
    s.register(id, group, () => log.push(id));
    s.opened(id);
    assert.ok(log.includes('besked'), `${group} stängde inte beskedet`);
  }
  const log = [];
  const s = createSurfaces();
  for (const [id, group] of [['panel', 'sidopanel'], ['layers', 'meny'], ['jump', 'popover'], ['hjalp', 'dialog'], ['besked', 'besked']]) s.register(id, group, () => log.push(id));
  s.opened('besked');
  assert.deepEqual(log, [], 'beskedet öppnades och stängde en annan yta');
});

test('Escape stänger raden om en trasig länk, efter dialoger, popovers och jakten (#1324)', () => {
  const closed = [];
  const open = { besked: true, dialog: true };
  const s = createSurfaces();
  s.register('besked', 'besked', () => { open.besked = false; closed.push('besked'); }, { isOpen: () => open.besked });
  s.register('hjalp', 'dialog', () => { open.dialog = false; closed.push('hjalp'); }, { isOpen: () => open.dialog });
  assert.equal(s.escape(), true);
  assert.deepEqual(closed, ['hjalp'], 'dialogen först');
  assert.equal(s.escape(), true);
  assert.deepEqual(closed, ['hjalp', 'besked']);
  assert.equal(s.escape(), false);
});

// Platskortet och Samtidigt-panelen (#1865): en yta åt gången, den som öppnas sist vinner
function kortSetup() {
  const log = [], open = new Set();
  const s = createSurfaces();
  const add = (id, group, opts = {}) => s.register(id, group, () => { open.delete(id); log.push(id); }, { isOpen: () => open.has(id), ...opts });
  add('panel', 'sidopanel'); add('place-card', 'kort', { central: false }); add('layers', 'meny'); add('help', 'dialog');
  const show = id => { open.add(id); s.opened(id); };
  return { s, log, open, show };
}

test('en öppnad sidopanel stänger platskortet, och ett öppnat platskort stänger sidopanelen (#1865)', () => {
  const { log, open, show } = kortSetup();
  show('place-card');
  show('panel');
  assert.deepEqual(log, ['place-card']);
  assert.deepEqual([...open], ['panel']);
  log.length = 0;
  show('place-card');
  assert.deepEqual(log, ['panel']);
  assert.deepEqual([...open], ['place-card']);
});

test('platskortet rörs inte av closeGroup("sidopanel") eller closeAll, som en vald händelse och menyerna anropar (#1865)', () => {
  const { s, log, show } = kortSetup();
  show('place-card');
  s.closeGroup('sidopanel');
  s.closeAll();
  assert.ok(!log.includes('place-card'));
});

test('ett platskort stänger inte menyer eller dialoger, och Escape tar inte med det (lyssnaren ligger i panelen, #1865)', () => {
  const { s, log, show } = kortSetup();
  show('layers');
  show('place-card');
  assert.ok(!log.includes('layers') && !log.includes('help'));
  assert.equal(s.escape(), false); // inget centralt öppet: panel.js stänger kortet
});

// Stängregeln (#3495): en dialog ligger överst och ensam, och registret ersätter den handskrivna listan OVERLAY_IDS
test('en öppnad dialog stänger sidopanelen och platskortet, och close får dialogens id (#3495)', () => {
  const { log, open, show } = kortSetup();
  show('panel');
  show('help');
  assert.deepEqual(log, ['panel']);
  log.length = 0;
  open.delete('help');
  show('place-card');
  show('help');
  assert.deepEqual(log, ['place-card'], 'dialogen stängde platskortet');
  assert.ok(open.has('help') && !open.has('place-card') && !open.has('panel'));
  assert.ok(!log.includes('layers'), 'menyerna rörs inte av en dialog');
});

test('platskortet kan stå kvar när dialogen öppnades inifrån kortet: close får dialogens id och openerOf ger knappen (#3495, #2471)', () => {
  const s = createSurfaces();
  const card = { contains: el => el === inside };
  const inside = { id: 'ordlankar' };
  let cardOpen = true, helpOpener = inside;
  s.register('place-card', 'kort', (refocus, by) => { if (by && card.contains(s.openerOf(by))) return; cardOpen = false; }, { isOpen: () => cardOpen, central: false });
  s.register('help', 'dialog', () => {}, { isOpen: () => true, opener: () => helpOpener });
  s.opened('help');
  assert.equal(cardOpen, true, 'Hjälp från kortet låter kortet stå kvar');
  helpOpener = { id: 'btn-help' };
  s.opened('help');
  assert.equal(cardOpen, false, 'Hjälp från knappen stänger kortet');
});

// Stängregeln del 3 (#3522): händelsekortet står i gruppen kort, och en öppnad meny eller dialog stänger korten, så att inget kort står kvar
// bakom med ett täckt kryss. Turkortet är inte med (läget tur): det finns ingen yta som en meny skulle stänga
test('en öppnad meny stänger korten (händelsekortet och platskortet), och close får menyns id (#3522)', () => {
  const s = createSurfaces();
  const open = new Set(['event-card', 'place-card']), by = {};
  for (const id of ['event-card', 'place-card']) s.register(id, 'kort', (refocus, who) => { open.delete(id); by[id] = who; }, { isOpen: () => open.has(id), central: false });
  s.register('layers', 'meny', () => open.delete('layers'), { isOpen: () => open.has('layers') });
  open.add('layers'); s.opened('layers');
  assert.deepEqual([...open], ['layers'], 'Lager stängde båda korten');
  assert.deepEqual(by, { 'event-card': 'layers', 'place-card': 'layers' });
});

test('en öppnad dialog stänger händelsekortet, utom när dialogen öppnades inifrån kortet (#3522)', () => {
  const s = createSurfaces();
  const inside = { id: 'om-kallorna-i-kortet' }, card = { contains: el => el === inside };
  let cardOpen = true, opener = inside;
  s.register('event-card', 'kort', (refocus, by) => { if (by && card.contains(s.openerOf(by))) return; cardOpen = false; }, { isOpen: () => cardOpen, central: false });
  s.register('sources', 'dialog', () => {}, { isOpen: () => true, opener: () => opener });
  s.opened('sources');
  assert.equal(cardOpen, true, 'Källor från kortet låter kortet stå kvar');
  opener = { id: 'btn-sources' };
  s.opened('sources');
  assert.equal(cardOpen, false, 'Källor från Mer stänger kortet');
});

test('händelsekortet stänger inget och tas inte med i det centrala Escape; anyOpen("kort") ser det (#3522)', () => {
  const s = createSurfaces();
  const log = [], open = new Set(['layers', 'panel']);
  for (const [id, g] of [['layers', 'meny'], ['panel', 'sidopanel'], ['help', 'dialog']]) s.register(id, g, () => { open.delete(id); log.push(id); }, { isOpen: () => open.has(id) });
  s.register('event-card', 'kort', () => { open.delete('event-card'); log.push('event-card'); }, { isOpen: () => open.has('event-card'), central: false });
  open.add('event-card');
  assert.equal(s.anyOpen('kort'), true);
  assert.deepEqual(log, [], 'kortet anropar inte opened() och stänger inget');
  open.delete('layers');
  assert.equal(s.escape(), false, 'Escape för kortet ligger i panel.js, inte i registret');
  assert.ok(open.has('event-card'));
});

test('anyOpen() utan grupp säger om någon anmäld yta är öppen, och list() visar ytorna (#3495)', () => {
  const s = createSurfaces();
  const open = new Set();
  for (const [id, group] of [['lang', 'meny'], ['help', 'dialog'], ['panel', 'sidopanel'], ['route-pop', 'popover']]) s.register(id, group, () => open.delete(id), { isOpen: () => open.has(id), central: true });
  s.register('utan', 'meny', () => {}); // utan isOpen räknas inte
  assert.equal(s.anyOpen(), false);
  open.add('lang');
  assert.equal(s.anyOpen(), true, 'en öppen meny räknas (förut saknades Språk i OVERLAY_IDS)');
  assert.equal(s.anyOpen('dialog'), false);
  assert.deepEqual(s.list().map(m => `${m.id}:${m.group}:${m.open}`), ['lang:meny:true', 'help:dialog:false', 'panel:sidopanel:false', 'route-pop:popover:false', 'utan:meny:null']);
  assert.equal(s.escape(), true, 'en central meny stängs av Escape');
  assert.equal(s.anyOpen(), false);
});

// Stängregeln del 3 (#3518): Lager och Hoppa till år stänger varandra, och en dialog stänger rullgardinerna
function oppnaSetup() {
  const log = [], open = new Set();
  const s = createSurfaces();
  const add = (id, group) => s.register(id, group, () => { open.delete(id); log.push(id); }, { isOpen: () => open.has(id), central: true });
  add('layers', 'meny'); add('viewmenu', 'meny'); add('extra', 'meny'); add('jump', 'popover'); add('range', 'popover'); add('help', 'dialog'); add('sources', 'dialog'); add('panel', 'sidopanel');
  const show = id => { open.add(id); s.opened(id); };
  return { s, log, open, show };
}

test('Lager och Hoppa till år är aldrig öppna samtidigt, i vilken ordning de än öppnas (#3518)', () => {
  const { open, show } = oppnaSetup();
  show('layers');
  show('jump');
  assert.deepEqual([...open], ['jump'], 'årshoppet stängde inte Lager');
  show('layers');
  assert.deepEqual([...open], ['layers'], 'Lager stängde inte årshoppet');
  show('range');
  assert.deepEqual([...open], ['range'], 'intervallformuläret stängde inte Lager');
});

test('en öppnad dialog stänger öppna rullgardiner (Lager, Mer) och popovers, inte bara andra dialoger (#3518)', () => {
  const { open, show } = oppnaSetup();
  for (const dialog of ['help', 'sources']) {
    open.add('layers'); open.add('extra'); open.add('jump'); // uppe samtidigt (som med skript): dialogen ska stänga alla tre
    show(dialog);
    assert.deepEqual([...open], [dialog], `${dialog} lämnade en rullgardin eller popover öppen`);
    open.clear();
  }
});

test('Meny och Mer anmäler sig som öppnade: de stänger Hoppa till år och andra menyer men inte sig själva (#3533)', () => {
  for (const meny of ['viewmenu', 'extra']) {
    const { open, show, log } = oppnaSetup();
    open.add('jump'); open.add('layers'); open.add(meny === 'viewmenu' ? 'extra' : 'viewmenu');
    show(meny);
    assert.deepEqual([...open], [meny], `${meny} lämnade en popover eller en annan meny öppen`);
    assert.ok(!log.includes(meny), `${meny} stängde sig själv när den öppnades`);
  }
  // Mobil: Lager öppnas ur Meny; Lager stänger Meny (som förut, #1167) och Meny stänger Lager när den öppnas igen, utan slinga
  const { open, show, log } = oppnaSetup();
  show('viewmenu');
  show('layers');
  assert.deepEqual([...open], ['layers']);
  assert.deepEqual(log, ['viewmenu']);
  show('viewmenu');
  assert.deepEqual([...open], ['viewmenu']);
  assert.deepEqual(log, ['viewmenu', 'layers']);
});

test('CLOSES.popover tar med sidopanelen och korten (#4337); groupOf säger vilken grupp som öppnades, så att stängaren kan välja', async () => {
  const { CLOSES, createSurfaces } = await import('../js/surfaces.js');
  assert.ok(CLOSES.popover.includes('sidopanel') && CLOSES.popover.includes('kort'));
  assert.ok(!CLOSES.sidopanel.includes('popover') && !CLOSES.kort.includes('popover'), 'oförändrat: panelen och korten stänger inte popoverna');
  const s = createSurfaces();
  s.register('jump', 'popover', () => {});
  s.register('panel', 'sidopanel', () => {});
  assert.equal(s.groupOf('jump'), 'popover');
  assert.equal(s.groupOf('panel'), 'sidopanel');
  assert.equal(s.groupOf('finns-inte'), null);
  assert.equal(s.groupOf(undefined), null);
});

test('popoverLeavesReaders: årshoppet och intervallet stänger panel och kort bara på smal skärm, kartans rutor aldrig (#4337)', async () => {
  const fs = await import('node:fs');
  const main = fs.readFileSync(new URL('../js/main.js', import.meta.url), 'utf8');
  const { createSurfaces } = await import('../js/surfaces.js');
  assert.match(main, /\(max-width: 760px\), \(max-height: 480px\) and \(orientation: landscape\)/, 'liggande telefon är med i villkoret');
  assert.match(main, /surfaces\.popoverLeavesReaders\(by, smalSkarm\.matches\)/, 'stängarna i main.js använder villkoret');
  for (const [smal, by, stangs] of [[true, 'jump', true], [true, 'range', true], [false, 'jump', false], [false, 'range', false], [true, 'cluster-list', false], [true, 'empire-pop', false], [false, 'route-pop', false], [true, 'layers', true], [false, 'dialog', true], [true, undefined, true], [false, undefined, true]]) {
    const s = createSurfaces();
    for (const id of ['jump', 'range', 'cluster-list', 'empire-pop', 'route-pop']) s.register(id, 'popover', () => {});
    s.register('layers', 'meny', () => {});
    s.register('dialog', 'dialog', () => {});
    let panelStangd = false, kortStangt = false;
    s.register('panel', 'sidopanel', (refocus, from) => { if (!s.popoverLeavesReaders(from, smal)) panelStangd = true; });
    s.register('place-card', 'kort', (refocus, from) => { if (!s.popoverLeavesReaders(from, smal)) kortStangt = true; });
    assert.equal(!s.popoverLeavesReaders(by, smal), stangs, `smal=${smal} by=${by}`);
    if (by) { s.opened(by); assert.equal(panelStangd, stangs, `panel: smal=${smal} by=${by}`); assert.equal(kortStangt, stangs, `kort: smal=${smal} by=${by}`); }
  }
});

test('CLOSES: meny och popover stänger varandra och dialog stänger meny och popover; sidopanelen stänger inte popovers (#3518)', async () => {
  const { CLOSES } = await import('../js/surfaces.js');
  assert.ok(CLOSES.meny.includes('popover') && CLOSES.popover.includes('meny'));
  assert.ok(CLOSES.dialog.includes('meny') && CLOSES.dialog.includes('popover'));
  assert.ok(CLOSES.dialog.includes('dialog') && CLOSES.dialog.includes('sidopanel') && CLOSES.dialog.includes('kort') && CLOSES.dialog.includes('besked'));
  assert.ok(!CLOSES.sidopanel.includes('popover'), 'oförändrat: Samtidigt stänger inte rutorna på kartan');
  assert.ok(!CLOSES.dialog.includes('uppdrag'), 'oförändrat: jakten står kvar');
});

test('bekräftelsen i en dialog: Escape avbryter den först och lämnar dialogen öppen, och en öppnad dialog stänger den (#4244)', async () => {
  const { CLOSES, createSurfaces } = await import('../js/surfaces.js');
  assert.deepEqual(CLOSES.bekraftelse, [], 'en bekräftelse stänger inget annat');
  assert.ok(CLOSES.dialog.includes('bekraftelse') && CLOSES.meny.includes('bekraftelse'));
  const s = createSurfaces(), open = { dialog: true, fraga: true }, log = [];
  s.register('installningar', 'dialog', () => { open.dialog = false; log.push('dialog'); }, { isOpen: () => open.dialog });
  s.register('glom', 'bekraftelse', () => { open.fraga = false; log.push('fraga'); }, { isOpen: () => open.fraga });
  assert.equal(s.escape(), true);
  assert.deepEqual(log, ['fraga'], 'första Escape stänger bara frågan');
  assert.equal(open.dialog, true);
  assert.equal(s.escape(), true);
  assert.deepEqual(log, ['fraga', 'dialog']);
  open.fraga = true; log.length = 0;
  s.opened('installningar'); // en dialog som öppnas stänger frågan
  assert.deepEqual(log, ['fraga']);
});
