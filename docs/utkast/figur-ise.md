# Huvudbyggnaden i Ise: utkast till 3D-figur (#4981)

Uttagen ur #5034 2026-12-25 efter granskning. Naikū är en levande helgedom, och allmänheten får enligt Wikipedia inte komma längre än att den ser byggnadernas stråtak bakom staketen. Källan beskriver dagens byggnad, inte den från år 690. DasKrokodil avgör om figuren ska med. Läses inte av sidan.

För att lägga tillbaka den: koden i `js/figurer-seder.js`, namnet i `schemas/event.schema.json`, `"figure": "raised-thatched-shrine"` på händelsen `ise-helgedomen-byggs-om` och raden nedan i beslutsfilen.

## Raden i beslutsfilen

| `raised-thatched-shrine` | huvudbyggnaden i Naikū (Ise 690) | https://en.wikipedia.org/wiki/Ise_Grand_Shrine | cypress, stolpar direkt i marken, 10,9 × 5,5 m, upphöjt golv, veranda runt om, trappa till en enda dörr, inga fönster, tak av vass med tio tvärstockar, gavelspröt som är platta upptill, två fristående stolpar | höjderna, räcket, metallen i ändarna och trappans form. Källan beskriver dagens byggnad, inte den från år 690. Staketen är utelämnade |

## Koden

```js
  // Huvudbyggnaden i Naikū, i meter: 10,9 × 5,5, golv på stolpar, veranda runt om, trappa till en enda dörr, stråtak med tio tvärstockar, platta gavelspröt och två fristående stolpar
  *'raised-thatched-shrine'(ut) {
    const fig = new THREE.Group(), CYP = 0xc2a06a, MORKT = 0x9d7d4e, STRA = 0x8f7748, GULD = 0xb79a4c, B = 10.9, D = 5.5, G = 2.2, V = 3.4, NOCK = 9.2;
    for (let i = 0; i < 4; i++) for (const z of [-D / 2, 0, D / 2]) ror(fig, [-B / 2 + i * B / 3, 0, z], [-B / 2 + i * B / 3, G + (z ? V : 0.1), z], 0.26, CYP);
    yield;
    balk(fig, [B + 2.6, 0.22, D + 2.6], CYP, [0, G, 0]);
    for (let i = 0; i < 16; i++) for (const z of [-1, 1]) ror(fig, [(i / 15 - 0.5) * (B + 2.3), 0, z * (D / 2 + 1.1)], [(i / 15 - 0.5) * (B + 2.3), G, z * (D / 2 + 1.1)], 0.09, MORKT);
    yield;
    for (const [w, d, x, z] of [[B, 0.14, 0, -D / 2], [0.14, D, -B / 2, 0], [0.14, D, B / 2, 0], [B, 0.14, 0, D / 2]]) for (let k = 0; k < 8; k++) balk(fig, [w - 0.02 * (k % 2), V / 8 - 0.03, d], k % 2 ? CYP : 0xb8965f, [x, G + 0.2 + (k + 0.5) * V / 8, z]);
    yield;
    for (const x of [-0.62, 0.62]) balk(fig, [1.16, 2.5, 0.12], 0xcdae78, [x, G + 1.45, D / 2 + 0.12]);
    for (const x of [-1.35, 1.35]) balk(fig, [0.2, 2.8, 0.24], MORKT, [x, G + 1.55, D / 2 + 0.14]);
    balk(fig, [2.9, 0.2, 0.24], MORKT, [0, G + 2.95, D / 2 + 0.14]);
    for (const y of [0.55, 0.95]) { for (const z of [-1, 1]) for (const [a, b] of z > 0 ? [[-1, -0.24], [0.24, 1]] : [[-1, 1]]) ror(fig, [a * (B / 2 + 1.15), G + y, z * (D / 2 + 1.15)], [b * (B / 2 + 1.15), G + y, z * (D / 2 + 1.15)], 0.06, CYP); for (const x of [-1, 1]) ror(fig, [x * (B / 2 + 1.15), G + y, -D / 2 - 1.15], [x * (B / 2 + 1.15), G + y, D / 2 + 1.15], 0.06, CYP); }
    yield;
    for (let k = 0; k < 9; k++) balk(fig, [2.7, 0.14, 0.42], k % 2 ? CYP : 0xb8965f, [0, (k + 0.5) * G / 9, D / 2 + 4.6 - k * 0.38]);
    for (const x of [-1.45, 1.45]) ror(fig, [x, 0.1, D / 2 + 4.8], [x, G, D / 2 + 1.2], 0.12, MORKT);
    yield;
    const L = B / 2 + 1.7, y0 = G + V - 0.5, ut2 = D / 2 + 1.7, tj = 0.62; // stråtaket: svagt välvt, med tjock kant
    for (const z of [-1, 1]) {
      const p = (u, t, inre) => [u * L, y0 + (NOCK - y0) * t + 0.35 * sin(t * PI) - (inre ? tj : 0), z * ut2 * (1 - t)];
      nat(fig, Array.from({ length: 41 }, (_, i) => Array.from({ length: 21 }, (_, j) => p(i / 20 - 1, j / 20))), (i, j) => [STRA, 0.82 + 0.26 * brus(i * 2.3, j * 0.5, z)]);
      nat(fig, Array.from({ length: 21 }, (_, i) => Array.from({ length: 11 }, (_, j) => p(i / 10 - 1, j / 10, true))), () => [0x6d5a37]);
      nat(fig, Array.from({ length: 41 }, (_, i) => [p(i / 20 - 1, 0), p(i / 20 - 1, 0, true)]), i => [i % 2 ? 0x9b8353 : 0x87703f]);
      for (const u of [-1, 1]) nat(fig, Array.from({ length: 21 }, (_, j) => [p(u, j / 20), p(u, j / 20, true)]), j => [j % 2 ? 0x9b8353 : 0x87703f]);
      yield;
    }
    for (const x of [-1, 1]) { // gavlarna, de fristående stolparna och spröten som är platta upptill
      nat(fig, Array.from({ length: 9 }, (_, i) => { const v = i / 4 - 1; return [[x * B / 2, G + V, v * D / 2], [x * B / 2, G + V + (NOCK - G - V - 0.7) * (1 - abs(v)), v * D / 2]]; }), () => [CYP]);
      ror(fig, [x * (B / 2 + 0.95), 0, 0], [x * (B / 2 + 0.95), NOCK - 0.5, 0], 0.32, CYP);
      for (const z of [-1, 1]) { const m = balk(fig, [0.16, 9.8, 0.36], 0xcdae78, [0, 0, 0]), lut = Math.atan2(ut2, NOCK - y0); m.rotation.x = z * -lut; m.position.set(x * (L + 0.1) + z * 0.09, y0 + 4.9 * cos(lut) - 0.1, z * (ut2 - 4.9 * sin(lut))); balk(fig, [0.2, 0.14, 0.5], GULD, [x * (L + 0.1) + z * 0.09, y0 + 9.8 * cos(lut) - 0.1, z * (ut2 - 9.8 * sin(lut))]); }
    }
    yield;
    balk(fig, [2 * L - 0.2, 0.34, 1], MORKT, [0, NOCK + 0.1, 0]);
    for (let k = 0; k < 10; k++) { const x = (k - 4.5) * 1.18; ror(fig, [x, NOCK + 0.52, -1.1], [x, NOCK + 0.52, 1.1], 0.27, 0xcdae78); for (const z of [-1, 1]) ror(fig, [x, NOCK + 0.52, z * 1.1], [x, NOCK + 0.52, z * 1.16], 0.28, GULD); }
    yield;
    yield* fardig(ut, fig, 1.4 / 15.4);
  },
```
