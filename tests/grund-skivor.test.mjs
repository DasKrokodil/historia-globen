// Kartbotten i platsens karta (#2702, del av #1420): raderna med kind "grund" i data/bildlager.json, giltiga bounds, valet av skiva
// efter år och plats, att bilden bara ritas i platsens karta i Platt vy, och att den släpps när platsens karta stängs, året lämnar
// skivans period eller raden slås av (#1421, #1521). Körs med node --test 'tests/*.test.mjs'.
import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync, existsSync } from 'node:fs';
import { GroundLayer, groundRows, groundSliceFor, validBounds, boundsCover, entries, imageRows } from '../js/layers/images.js';
import { Z } from '../js/layers/registry.js';

const read = p => JSON.parse(readFileSync(new URL(`../${p}`, import.meta.url), 'utf8'));
const example = read('tests/fixtures/bildlager-exempel.json');
const slice = (over = {}) => ({ id: 'a', format: 'raster', file: 'a.png', from: 1600, to: 1700, bounds: [12, 55, 15, 57], review: 'source-checked', ...over });
const fakeImage = () => ({ complete: true, naturalWidth: 10, src: '' });
const fakeCtx = () => { const calls = []; return { calls, save() {}, restore() {}, set globalAlpha(v) {}, drawImage(...a) { calls.push(a.slice(1)); } }; };
// Platsernas rutor som placeBounds ger dem (ungefärliga, bara för testet)
const SKANE = { west: 12.45, south: 55.34, east: 14.58, north: 56.46 };
const OLAND = { west: 16.38, south: 56.19, east: 17.15, north: 57.37 };
const REGION = { region: true, unit: 1 };

// Uppdateras av tools/skog_skiva.py när en skiva är färdig.
const SKOG = [
  'skog-oland', 'skog-polen', 'skog-egypten', 'skog-island', 'skog-kenya',
  'skog-taiwan', 'skog-cypern', 'skog-danmark', 'skog-nederlanderna', 'skog-belgien',
  'skog-schweiz', 'skog-osterrike', 'skog-nordmakedonien', 'skog-albanien', 'skog-slovenien',
  'skog-bosnien-och-hercegovina', 'skog-moldavien', 'skog-serbien', 'skog-irland', 'skog-slovakien',
  'skog-litauen', 'skog-kroatien', 'skog-bulgarien', 'skog-estland', 'skog-tjeckien',
  'skog-ungern', 'skog-grekland', 'skog-lettland', 'skog-rumanien', 'skog-belarus',
  'skog-tyskland', 'skog-nigeria', 'skog-italien', 'skog-frankrike', 'skog-storbritannien',
  'skog-etiopien', 'skog-finland', 'skog-ukraina', 'skog-sverige', 'skog-montenegro',
  'skog-senegal', 'skog-ghana', 'skog-kamerun', 'skog-mauretanien', 'skog-skane',
  'skog-blekinge', 'skog-gotland', 'skog-halland', 'skog-smaland', 'skog-bohuslan',
  'skog-dalsland', 'skog-narke', 'skog-ostergotland', 'skog-vastergotland', 'skog-sodermanland',
  'skog-gastrikland', 'skog-uppland', 'skog-vastmanland', 'skog-halsingland', 'skog-harjedalen',
  'skog-medelpad', 'skog-varmland', 'skog-vasterbotten', 'skog-angermanland', 'skog-dalarna',
  'skog-jamtland', 'skog-norrbotten', 'skog-lappland', 'skog-belize', 'skog-kap-verde',
  'skog-haiti', 'skog-tonga', 'skog-ekvatorialguinea', 'skog-gambia', 'skog-guinea-bissau',
  'skog-sierra-leone', 'skog-armenien', 'skog-osttimor', 'skog-costa-rica', 'skog-bhutan',
  'skog-dominikanska-republiken', 'skog-sri-lanka', 'skog-israel', 'skog-guatemala', 'skog-surinam',
  'skog-liberia', 'skog-nicaragua', 'skog-jordanien', 'skog-palau', 'skog-forenade-arabemiraten',
  'skog-togo', 'skog-kambodja', 'skog-marshalloarna', 'skog-uruguay', 'skog-azerbajdzjan',
  'skog-uganda', 'skog-bangladesh', 'skog-sydkorea', 'skog-panama', 'skog-benin',
  'skog-honduras', 'skog-gabon', 'skog-elfenbenskusten', 'skog-bahamas', 'skog-vanuatu',
  'skog-syrien', 'skog-nordkorea', 'skog-eritrea', 'skog-georgien', 'skog-tunisien',
  'skog-guyana', 'skog-guinea', 'skog-malawi', 'skog-tadzjikistan', 'skog-zimbabwe',
  'skog-burkina-faso', 'skog-nepal', 'skog-laos', 'skog-kongo-brazzaville', 'skog-paraguay',
  'skog-botswana', 'skog-oman', 'skog-irak', 'skog-kuba', 'skog-kirgizistan',
  'skog-sydsudan', 'skog-tanzania', 'skog-salomonoarna', 'skog-zambia', 'skog-jemen',
  'skog-centralafrikanska-republiken', 'skog-bolivia', 'skog-madagaskar', 'skog-venezuela', 'skog-namibia',
  'skog-angola', 'skog-somalia', 'skog-turkmenistan', 'skog-afghanistan', 'skog-vietnam',
  'skog-thailand', 'skog-libyen', 'skog-pakistan', 'skog-marocko', 'skog-uzbekistan',
  'skog-turkiet', 'skog-nauru', 'skog-vatikanstaten', 'skog-grenada', 'skog-seychellerna',
  'skog-monaco', 'skog-barbados', 'skog-san-marino', 'skog-saint-kitts-och-nevis', 'skog-liechtenstein',
  'skog-singapore', 'skog-saint-lucia', 'skog-dominica', 'skog-bahrain', 'skog-andorra',
  'skog-malta', 'skog-mauritius', 'skog-saint-vincent-och-grenadinerna', 'skog-antigua-och-barbuda', 'skog-luxemburg',
  'skog-brunei', 'skog-komorerna', 'skog-samoa', 'skog-trinidad-och-tobago', 'skog-palestina',
  'skog-swaziland', 'skog-qatar', 'skog-sao-tome-och-principe', 'skog-libanon', 'skog-djibouti',
  'skog-kosovo', 'skog-kuwait', 'skog-rwanda', 'skog-jamaica', 'skog-burundi',
  'skog-lesotho', 'skog-el-salvador', 'skog-indien', 'skog-australien', 'skog-addis-abeba',
  'skog-alexandria', 'skog-ancash', 'skog-bagdad', 'skog-berlin', 'skog-bratislava-region',
  'skog-budapest', 'skog-chisinau', 'skog-delhi', 'skog-delstaten-mexiko', 'skog-distriktet-luxemburg',
  'skog-dublin', 'skog-fukuoka', 'skog-gauteng', 'skog-harjumaa', 'skog-havanna',
  'skog-istanbul', 'skog-kairo', 'skog-kantonen-geneve', 'skog-kiev', 'skog-kyoto',
  'skog-mexico-city', 'skog-nagasaki', 'skog-peking', 'skog-prag', 'skog-presov-region',
  'skog-qena', 'skog-schlesiens-vojvodskap', 'skog-seoul', 'skog-shefa', 'skog-sofia-stad',
  'skog-wien', 'skog-baden-wurttemberg', 'skog-bayern', 'skog-chiapas', 'skog-cusco',
  'skog-giza', 'skog-masoviens-vojvodskap', 'skog-nordrhein-westfalen', 'skog-nyland', 'skog-oaxaca',
  'skog-ohio', 'skog-puebla', 'skog-sachsen', 'skog-tasmanien', 'skog-tigray',
  'skog-veracruz', 'skog-zhejiang', 'skog-agadez', 'skog-al-wadi-al-jadid', 'skog-guangdong',
  'skog-henan', 'skog-hubei', 'skog-illinois', 'skog-kalifornien', 'skog-new-mexico',
  'skog-shaanxi', 'skog-shanxi', 'skog-victoria-australien',
];

// Omgång 11–26 (terrang-2, #3018): 78 länder med ram på 5–15 grader, i den ordning de lades in (minst ram först)
const TERRANG_2 = [
  'terrang-belize', 'terrang-kap-verde', 'terrang-haiti', 'terrang-tonga', 'terrang-ekvatorialguinea',
  'terrang-gambia', 'terrang-guinea-bissau', 'terrang-sierra-leone', 'terrang-armenien', 'terrang-osttimor',
  'terrang-costa-rica', 'terrang-bhutan', 'terrang-dominikanska-republiken', 'terrang-sri-lanka', 'terrang-israel',
  'terrang-guatemala', 'terrang-surinam', 'terrang-liberia', 'terrang-nicaragua', 'terrang-jordanien',
  'terrang-palau', 'terrang-forenade-arabemiraten', 'terrang-togo', 'terrang-kambodja', 'terrang-marshalloarna',
  'terrang-uruguay', 'terrang-azerbajdzjan', 'terrang-uganda', 'terrang-bangladesh', 'terrang-sydkorea',
  'terrang-panama', 'terrang-benin', 'terrang-honduras', 'terrang-gabon', 'terrang-elfenbenskusten',
  'terrang-bahamas', 'terrang-vanuatu', 'terrang-syrien', 'terrang-nordkorea', 'terrang-eritrea',
  'terrang-georgien', 'terrang-tunisien', 'terrang-guyana', 'terrang-guinea', 'terrang-malawi',
  'terrang-tadzjikistan', 'terrang-zimbabwe', 'terrang-burkina-faso', 'terrang-nepal', 'terrang-laos',
  'terrang-kongo-brazzaville', 'terrang-paraguay', 'terrang-botswana', 'terrang-oman', 'terrang-irak',
  'terrang-kuba', 'terrang-kirgizistan', 'terrang-sydsudan', 'terrang-tanzania', 'terrang-salomonoarna',
  'terrang-zambia', 'terrang-jemen', 'terrang-centralafrikanska-republiken', 'terrang-bolivia', 'terrang-madagaskar',
  'terrang-venezuela', 'terrang-namibia', 'terrang-angola', 'terrang-somalia', 'terrang-turkmenistan',
  'terrang-afghanistan', 'terrang-vietnam', 'terrang-thailand', 'terrang-libyen', 'terrang-pakistan',
  'terrang-marocko', 'terrang-uzbekistan', 'terrang-turkiet',
];

// Små ramar under 5 grader med höjder från GEBCO (#3668).
const TERRANG_SMA = [
  'terrang-nauru', 'terrang-vatikanstaten', 'terrang-grenada', 'terrang-seychellerna',
  'terrang-monaco', 'terrang-barbados', 'terrang-san-marino',
  'terrang-saint-kitts-och-nevis', 'terrang-liechtenstein', 'terrang-singapore', 'terrang-saint-lucia',
  'terrang-dominica', 'terrang-bahrain', 'terrang-andorra', 'terrang-malta',
  'terrang-mauritius', 'terrang-saint-vincent-och-grenadinerna', 'terrang-antigua-och-barbuda', 'terrang-luxemburg',
  'terrang-brunei', 'terrang-komorerna', 'terrang-samoa', 'terrang-trinidad-och-tobago',
  'terrang-palestina', 'terrang-swaziland', 'terrang-qatar', 'terrang-sao-tome-och-principe',
  'terrang-libanon', 'terrang-djibouti', 'terrang-kosovo', 'terrang-kuwait',
  'terrang-rwanda', 'terrang-jamaica', 'terrang-burundi', 'terrang-lesotho',
  'terrang-el-salvador', 'terrang-indien', 'terrang-australien',
  'terrang-addis-abeba', 'terrang-alexandria', 'terrang-ancash', 'terrang-bagdad', 'terrang-berlin',
  'terrang-bratislava-region', 'terrang-budapest', 'terrang-chisinau', 'terrang-delhi', 'terrang-delstaten-mexiko',
  'terrang-distriktet-luxemburg', 'terrang-dublin', 'terrang-fukuoka', 'terrang-gauteng', 'terrang-harjumaa',
  'terrang-havanna', 'terrang-istanbul', 'terrang-kairo', 'terrang-kantonen-geneve', 'terrang-kiev',
  'terrang-kyoto', 'terrang-mexico-city', 'terrang-nagasaki', 'terrang-peking', 'terrang-prag',
  'terrang-presov-region', 'terrang-qena', 'terrang-schlesiens-vojvodskap', 'terrang-seoul', 'terrang-shefa',
  'terrang-sofia-stad', 'terrang-wien',
  'terrang-baden-wurttemberg', 'terrang-bayern', 'terrang-chiapas', 'terrang-cusco', 'terrang-giza',
  'terrang-masoviens-vojvodskap', 'terrang-nordrhein-westfalen', 'terrang-nyland', 'terrang-oaxaca', 'terrang-ohio',
  'terrang-puebla', 'terrang-sachsen', 'terrang-tasmanien', 'terrang-tigray', 'terrang-veracruz',
  'terrang-zhejiang',
  'terrang-agadez', 'terrang-al-wadi-al-jadid', 'terrang-guangdong', 'terrang-henan', 'terrang-hubei',
  'terrang-illinois', 'terrang-kalifornien', 'terrang-new-mexico', 'terrang-shaanxi', 'terrang-shanxi',
  'terrang-victoria-australien',
];

test('bounds är giltiga bara som fyra tal, väst < öst inom ±180 och syd < nord inom ±90', () => {
  assert.equal(validBounds([12, 55, 15, 57]), true);
  assert.equal(validBounds([-180, -90, 180, 90]), true);
  for (const bad of [undefined, null, [12, 55, 15], [12, 55, 15, 57, 0], [15, 55, 12, 57], [12, 57, 15, 55], [170, 0, -170, 10],
    [12, -91, 15, 57], [12, 55, 15, 91], [-181, 0, 0, 1], [12, 55, 'x', 57], [12, 55, NaN, 57], [12, 55, 15, Infinity]]) {
    assert.equal(validBounds(bad), false, JSON.stringify(bad));
  }
});

test('bara rader med kind grund, label och regionala rasterskivor som inte är utkast blir kartbottnar', () => {
  const rows = groundRows(example);
  assert.deepEqual(rows.map(r => r.id), ['exempel-grund']);
  assert.deepEqual(rows[0].slices.map(s => s.id), ['exempel-grund-skane', 'exempel-grund-oland'], 'vektorskivan hoppas över');
  assert.deepEqual(imageRows(example).map(r => r.id), ['exempel-kallkarta'], 'grund-rader blir inga vanliga bildlager');
  const doc = rows => ({ layers: rows });
  const label = { sv: 'Märkt' };
  assert.deepEqual(groundRows(doc([{ id: 'x', kind: 'grund', slices: [slice()] }])), [], 'utan label ingen kartbotten');
  assert.deepEqual(groundRows(doc([{ id: 'x', kind: 'grund', label, slices: [slice({ bounds: undefined })] }])), [], 'en världsskiva läses inte än (#1420)');
  assert.deepEqual(groundRows(doc([{ id: 'x', kind: 'grund', label, slices: [slice({ review: 'draft' })] }])), [], 'utkast visas inte');
  assert.deepEqual(groundRows(doc([{ id: 'x', kind: 'grund', label, slices: [slice({ bounds: [15, 55, 12, 57] })] }])), [], 'ogiltig ruta hoppas över');
  assert.deepEqual(groundRows(null), []);
  // Den riktiga filen har en kartbotten, terrängpiloten (#2703): skivor för Öland, Polen, Egypten, Cypern, Island, Kenya och Taiwan, sedan omgång 1 (#3018) Danmark, Nederländerna, Belgien, Schweiz och Österrike och omgång 2 Nordmakedonien, Albanien, Slovenien, Bosnien och Hercegovina och Moldavien, omgång 3 Serbien, Irland, Slovakien, Litauen och Kroatien, omgång 4 Bulgarien, Estland, Tjeckien och Ungern, omgång 5 Grekland och Lettland, omgång 7 Rumänien, Belarus, Tyskland, Nigeria och Italien, omgång 8 Frankrike, Storbritannien, Etiopien, Finland och Ukraina, omgång 9 Sverige och Montenegro, omgång 10 Senegal, Ghana, Kamerun och Mauretanien, och därefter 78 länder med ram på 5–15 grader (terrang-2, #3018)
  const real = groundRows(read('data/bildlager.json'));
  assert.deepEqual(real.map(r => r.id), ['terrang', 'skog']);
  // Skogen (#3022): dagens skog ur ESA WorldCover inbakad i reliefen, först för Öland, med eget märke på kartytan och samma ram som terrängskivan
  const skog = real.find(r => r.id === 'skog');
  assert.deepEqual(skog.slices.map(x => x.id), SKOG);
  assert.ok(SKOG.includes('skog-oland'));
  const ordning = real[0].slices.map(x => x.id.replace(/^terrang-/, 'skog-'));
  assert.deepEqual(SKOG, ordning.filter(id => SKOG.includes(id)), 'samma ordning som terrängskivorna');
  for (const skiva of skog.slices) {
    const terr = real[0].slices[ordning.indexOf(skiva.id)];
    assert.deepEqual(skiva.bounds, terr.bounds, skiva.id);
    assert.deepEqual(skiva.sources, ['esa-worldcover-2021']);
    assert.equal(Math.max(skiva.width, skiva.height), Math.min(800, Math.max(terr.width, terr.height)));
    assert.ok(!skiva.small && existsSync(new URL(`../${skiva.file}`, import.meta.url)), skiva.id);
  }
  for (const lang of ['sv', 'en', 'de', 'es', 'fr']) assert.ok(skog.badge?.[lang] && skog.label?.[lang] && skog.name?.[lang] && skog.note?.[lang], `skog saknar text på ${lang}`);
  assert.match(skog.label.sv, /i dag \(2021\)/, 'märkningen säger att skogen är dagens');
  assert.deepEqual(real[0].slices.map(x => x.id), ['terrang-oland', 'terrang-polen', 'terrang-egypten', 'terrang-island', 'terrang-kenya', 'terrang-taiwan', 'terrang-cypern',
    'terrang-danmark', 'terrang-nederlanderna', 'terrang-belgien', 'terrang-schweiz', 'terrang-osterrike',
    'terrang-nordmakedonien', 'terrang-albanien', 'terrang-slovenien', 'terrang-bosnien-och-hercegovina', 'terrang-moldavien',
    'terrang-serbien', 'terrang-irland', 'terrang-slovakien', 'terrang-litauen', 'terrang-kroatien',
    'terrang-bulgarien', 'terrang-estland', 'terrang-tjeckien', 'terrang-ungern', 'terrang-grekland', 'terrang-lettland',
    'terrang-rumanien', 'terrang-belarus', 'terrang-tyskland', 'terrang-nigeria', 'terrang-italien',
    'terrang-frankrike', 'terrang-storbritannien', 'terrang-etiopien', 'terrang-finland', 'terrang-ukraina',
    'terrang-sverige', 'terrang-montenegro',
    'terrang-senegal', 'terrang-ghana', 'terrang-kamerun', 'terrang-mauretanien',
    'terrang-skane', 'terrang-blekinge', 'terrang-gotland', 'terrang-halland', 'terrang-smaland', 'terrang-bohuslan',
    'terrang-dalsland', 'terrang-narke', 'terrang-ostergotland', 'terrang-vastergotland', 'terrang-sodermanland',
    'terrang-gastrikland', 'terrang-uppland', 'terrang-vastmanland', 'terrang-halsingland', 'terrang-harjedalen',
    'terrang-medelpad', 'terrang-varmland', 'terrang-vasterbotten', 'terrang-angermanland', 'terrang-dalarna',
    'terrang-jamtland', 'terrang-norrbotten', 'terrang-lappland', ...TERRANG_2, ...TERRANG_SMA]);
  for (const x of real[0].slices) {
    const ratio = (x.bounds[2] - x.bounds[0]) / (x.bounds[3] - x.bounds[1]);
    assert.ok(Math.abs(x.width / x.height / ratio - 1) < 0.005, `${x.id}: bildens form följer bounds (lika många bildpunkter per grad i båda led)`);
  }
  for (const x of real[0].slices) {
    const mx = (x.bounds[2] - x.bounds[0]) * 0.1, my = (x.bounds[3] - x.bounds[1]) * 0.1; // en tiondel av rutan, så att också smala landskap får en giltig ruta inuti
    assert.equal(groundSliceFor([x], 1680, { west: x.bounds[0] + mx, south: x.bounds[1] + my, east: x.bounds[2] - mx, north: x.bounds[3] - my }), x, `${x.id} gäller alla år`);
  }
});

test('skogskartan väljer platsens egen skiva även när ett landskap ryms i Sverige (#3660)', async () => {
  const { placeBounds } = await import('../js/place-geo.js');
  const places = read('data/platser.json').places;
  const skog = groundRows(read('data/bildlager.json')).find(r => r.id === 'skog').slices;
  const svenska = places.filter(p => p.id === 'sverige' || (p.type === 'landskap' && p.partOf === 'sverige'));
  assert.equal(svenska.length, 26);
  for (const plats of svenska) {
    const ram = placeBounds(plats);
    for (const ar of [1827, 2021]) {
      assert.equal(groundSliceFor(skog, ar, ram)?.id, `skog-${plats.id}`, `${plats.id} år ${ar}`);
    }
  }
});

test('varje terrängskiva väljs för sin egen plats och täcker hela platsens ruta, också där grannarnas rutor överlappar delvis (#3018)', async () => {
  const { placeBounds } = await import('../js/place-geo.js');
  const places = read('data/platser.json').places;
  const slices = groundRows(read('data/bildlager.json')).find(r => r.id === 'terrang').slices;
  assert.ok(slices.length >= 243);
  for (const x of slices) {
    const id = x.id.replace(/^terrang-/, '');
    const place = places.find(p => p.id === id);
    assert.ok(place, `${x.id}: platsen ${id} finns i data/platser.json`);
    const b = placeBounds(place);
    if (id === 'australien') {
      // Skivan är fastlandet och Tasmanien (#4015); Macquarieön (54,7° S) i landets gräns ligger utanför för att skivan ska bli skarp
      assert.ok(boundsCover(x.bounds, b) >= 0.75 && boundsCover(x.bounds, { west: 112.9, south: -43.7, east: 153.7, north: -10.0 }) === 1, `${x.id}: skivan täcker fastlandet och Tasmanien`);
    } else {
      assert.equal(boundsCover(x.bounds, b), 1, `${x.id}: skivan täcker hela rutan för ${id}`);
    }
    assert.equal(groundSliceFor(slices, 1900, b)?.id, x.id, `${x.id}: väljs för ${id}, inte för en granne`);
    assert.ok(existsSync(new URL(`../${x.file}`, import.meta.url)), `${x.file} finns`);
    if (x.small) assert.ok(existsSync(new URL(`../${x.small.file}`, import.meta.url)) && x.small.width < x.width, `${x.small.file} finns och är mindre`);
  }
  // Inga identiska rutor, men delvis överlapp förekommer (Schweiz och Österrike)
  const key = x => x.bounds.join(',');
  assert.equal(new Set(slices.map(key)).size, slices.length, 'inga identiska rutor');
  const sz = slices.find(x => x.id === 'terrang-schweiz').bounds, oe = slices.find(x => x.id === 'terrang-osterrike').bounds;
  assert.ok(sz[0] < oe[2] && oe[0] < sz[2] && !(sz[0] >= oe[0] && sz[2] <= oe[2]), 'Schweiz och Österrike överlappar delvis');
});

test('täckningen är andelen av platsens ruta som skivan täcker, också förbi datumlinjen', () => {
  assert.equal(boundsCover([12, 55, 15, 57], SKANE), 1);
  assert.equal(boundsCover([16, 56, 18, 58], SKANE), 0);
  const half = boundsCover([13.515, 55, 15, 57], SKANE);
  assert.ok(Math.abs(half - 0.5) < 1e-6, `halva Skåne: ${half}`);
  // En plats vars ruta räknas runt sin mitt (östra kanten 182 = 178 W): skivan på andra sidan räknas ett varv bort
  assert.equal(boundsCover([-180, -20, -175, -15], { west: 178, south: -19, east: 182, north: -16 }), 0.5);
  assert.equal(boundsCover([12, 55, 15, 57], null), 0);
});

test('skivan väljs efter år och plats: mest täckning, sedan den vars mitt ligger närmast platsens mitt, och ingen som inte når platsen', () => {
  const skane = slice({ id: 'skane', bounds: [12.3, 55.2, 14.7, 56.6] });
  const oland = slice({ id: 'oland', bounds: [16.2, 56.0, 17.3, 57.5] });
  const sverige = slice({ id: 'sverige', bounds: [10, 55, 25, 70] });
  const halv = slice({ id: 'halv', bounds: [13.5, 55, 15, 57] });
  const senare = slice({ id: 'senare', from: 1701, to: undefined, bounds: [12.3, 55.2, 14.7, 56.6] });
  const all = [sverige, halv, oland, skane, senare];
  assert.equal(groundSliceFor(all, 1650, SKANE).id, 'skane', 'hela Skåne i skivan med mitten närmast Skåne');
  assert.equal(groundSliceFor(all, 1650, OLAND).id, 'oland');
  assert.equal(groundSliceFor([sverige, halv], 1650, SKANE).id, 'sverige', 'hel täckning före halv, fast rutan är större');
  assert.equal(groundSliceFor([halv], 1650, SKANE).id, 'halv', 'en skiva som når en del av platsen duger när ingen annan finns');
  assert.equal(groundSliceFor(all, 1800, SKANE).id, 'senare', 'to som saknas betyder tills vidare');
  assert.equal(groundSliceFor(all, 1599, SKANE), null, 'före alla skivor');
  assert.equal(groundSliceFor([oland], 1650, SKANE), null, 'en skiva som inte når platsen väljs inte');
  assert.equal(groundSliceFor(all, 1650, null), null, 'utan öppen platsens karta ingen skiva');
  assert.equal(groundSliceFor(all, null, SKANE), null);
});

test('vid lika täckning väljs skivan vars mitt ligger närmast platsen, också när en grann-skiva är mindre (#3342)', () => {
  // Som Litauen och Lettland: grannens ruta är mindre men täcker hela platsens ruta, och platsens egen skiva är större och centrerad på platsen
  const granne = slice({ id: 'granne', bounds: [18, 52.2, 29.7, 58.1] });
  const egen = slice({ id: 'egen', bounds: [17.4, 53.7, 31.8, 60.0] });
  const plats = { west: 21.0, south: 55.7, east: 28.2, north: 58.0 };
  assert.equal(boundsCover(granne.bounds, plats), 1);
  assert.equal(boundsCover(egen.bounds, plats), 1);
  assert.equal(groundSliceFor([granne, egen], 1650, plats).id, 'egen');
  assert.equal(groundSliceFor([egen, granne], 1650, plats).id, 'egen', 'ordningen spelar ingen roll');
  // Över datumlinjen: platsens mitt räknas runt samma varv som skivans
  const ostlig = slice({ id: 'ostlig', bounds: [172, -20, 180, -10] }), vastlig = slice({ id: 'vastlig', bounds: [-180, -20, -170, -10] });
  assert.equal(groundSliceFor([vastlig, ostlig], 1650, { west: 178, south: -19, east: 182, north: -16 }).id, 'ostlig', 'lika täckning (halva rutan var), östra skivans mitt (176) ligger närmare än den västra (−175 = 185)');
});

test('kartbotten ritas bara i platsens karta i Platt vy, i skivans ruta på den stora bilden', () => {
  const layer = new GroundLayer([slice({ bounds: [0, 0, 36, 18] })], fakeImage);
  layer.enabled = true;
  layer.setPlace({ west: 10, south: 5, east: 20, north: 10 });
  layer.update(1650);
  for (const view of [null, { region: true }, { sharp: true, unit: 1 }]) {
    const ctx = fakeCtx();
    layer.drawOverlay(ctx, 360, 180, view);
    assert.deepEqual(ctx.calls, [], `ingen ritning med view ${JSON.stringify(view)}`);
  }
  const ctx = fakeCtx();
  layer.drawOverlay(ctx, 3600, 1800, REGION);
  assert.deepEqual(ctx.calls, [[1800, 720, 360, 180]]);
});

test('bilden laddas först när platsens karta är öppen och släpps när den stängs, året lämnar skivan eller raden slås av', () => {
  const made = [], changes = [];
  const layer = new GroundLayer([slice({ id: 'skane', file: 'skane.png' }), slice({ id: 'oland', file: 'oland.png', bounds: [16, 56, 18, 58] })],
    () => { const i = fakeImage(); made.push(i); return i; });
  layer.onActive = x => changes.push(x?.id ?? null);
  layer.enabled = true;
  layer.update(1650);
  assert.equal(layer.held, 0, 'utan platsens karta laddas ingenting');
  layer.setPlace(SKANE);
  assert.deepEqual([...layer.images.keys()], ['skane.png']);
  layer.update(1660);
  assert.equal(made.length, 1, 'samma skiva laddas inte om');
  layer.setPlace(OLAND);
  assert.deepEqual([...layer.images.keys()], ['oland.png'], 'en annan plats byter bild');
  assert.equal(made[0].src, '', 'den förra bilden töms');
  layer.update(1750);
  assert.equal(layer.held, 0, 'ett år utan skiva håller ingen bild');
  layer.update(1650);
  layer.enabled = false;
  layer.update(1650);
  assert.equal(layer.held, 0, 'en avslagen rad håller ingen bild');
  layer.enabled = true;
  layer.update(1650);
  assert.equal(layer.held, 1);
  layer.setPlace(null);
  assert.equal(layer.held, 0, 'platsens karta stängs: bilden släpps direkt');
  assert.equal(made.at(-1).src, '');
  const ctx = fakeCtx();
  layer.drawOverlay(ctx, 360, 180, REGION);
  assert.deepEqual(ctx.calls, [], 'och ingenting ritas');
  assert.deepEqual(changes, ['skane', 'oland', null, 'oland', null, 'oland', null], 'märkningen får veta varje byte');
});

test('varje kartbotten blir en avslagen rad i Lager som ritas under alla lager och i platsens karta', () => {
  const list = entries({ data: { imageLayers: example }, refreshSoon() {} });
  assert.deepEqual(list.map(e => e.id), ['exempel-kallkarta', 'exempel-grund']);
  const g = list[1];
  assert.equal(g.ground, true);
  assert.equal(g.region, true, 'ritas i regionvyns skarpa karta');
  assert.equal(g.menu.on, false, 'aldrig förval');
  assert.ok(g.z < Math.min(...Object.entries(Z).filter(([k]) => k !== 'ground').map(([, v]) => v)), 'under alla andra lager');
  assert.equal(g.enabled({ layers: { 'exempel-grund': true } }), true);
  assert.deepEqual(g.coverage({ areaYear: 1650 }).span.from, 1600);
});

test('smal skärm laddar skivans mindre bild och bara en storlek hålls i minnet (#2703)', () => {
  const made = [];
  const make = () => { const im = fakeImage(); made.push(im); return im; };
  const big = slice({ id: 'stor', file: 'stor.webp', small: { file: 'liten.webp', width: 10, height: 10 }, from: -99999, to: undefined });
  let narrow = true;
  const layer = new GroundLayer([big], make, () => narrow);
  layer.enabled = true;
  layer.update(1680);
  layer.setPlace(SKANE);
  assert.equal(layer.file, 'liten.webp');
  assert.deepEqual([...layer.images.keys()], ['liten.webp']);
  narrow = false;
  layer.update(1680);
  assert.equal(layer.file, 'stor.webp');
  assert.deepEqual([...layer.images.keys()], ['stor.webp'], 'den andra storleken släpps');
  const ctx = fakeCtx();
  layer.drawOverlay(ctx, 4096, 2048, REGION);
  assert.equal(ctx.calls.length, 1);
  layer.setPlace(null);
  assert.equal(layer.held, 0);
});

test('Ölands skiva ligger inom Polens och väljs för Öland; Polen får sin egen (#2703, nästlade rutor)', () => {
  const [row] = groundRows(read('data/bildlager.json'));
  const pick = place => groundSliceFor(row.slices, 1680, place)?.id;
  assert.equal(pick({ west: 16.38, south: 56.19, east: 17.15, north: 57.37 }), 'terrang-oland');
  assert.equal(pick({ west: 14.1, south: 49.0, east: 24.2, north: 54.8 }), 'terrang-polen');
});
