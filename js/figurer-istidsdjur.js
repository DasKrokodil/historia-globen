// Utdöda djur som bara används i animationerna om arters utbredning (#4965): jättehjort och grottbjörn.
// Kännetecknen följer skelettfynd (se docs/beslut/2026-12-25-utbredning-arter-4965.md); pälsens färg är en gissning. Nosen åt +x, marken i y = 0.
import { kedja, brus } from './jordens-skulptur.js';
import { hex, skulpt } from './figurer-skulpt.js';
import { ben, pals, par, prick, profil } from './figurer-djur.js';

const HORN = 0x9a8262, HOV = 0x3a322b, MORK = 0x2c2520;

export const istidsdjur = {
  // Jättehjort: hög manke med puckel, långa ben och skovelhorn som är bredare än kroppen är lång. Huvudet är vridet så att hornen syns också från sidan.
  'giant-deer': fig => {
    const v = 0.75, c = Math.cos(v), s = Math.sin(v), topp = [0, 1.0, 0.5];
    const h = (ut, upp, fram, r, bredd) => [topp[0] + ut * c + fram * s, topp[1] + upp, topp[2] - ut * s + fram * c, r, bredd]; // hornens egna mått: utåt, uppåt, framåt
    const horn = d => [
      kedja([h(d * 0.035, 0.03, -0.01, 0.02), h(d * 0.13, 0.05, -0.05, 0.02), h(d * 0.24, 0.1, -0.06, 0.026)], { k: 0.012, del: 'horn' }),
      ...[[0.3, 0.13, 0.62, 0.3], [0.31, 0.17, 0.56, 0.42], [0.3, 0.2, 0.46, 0.5], [0.27, 0.2, 0.36, 0.52]].map(([x0, y0, x1, y1]) => kedja([h(d * 0.22, 0.1, -0.06, 0.028), h(d * x0, y0, -0.05, 0.036), h(d * (x0 + x1) / 2, (y0 + y1) / 2, -0.035, 0.034), h(d * (x0 + (x1 - x0) * 0.78), y0 + (y1 - y0) * 0.78, -0.01, 0.022), h(d * x1, y1, 0.02, 0.005)], { k: 0.02, del: 'horn' })),
      kedja([h(d * 0.07, 0.045, -0.02, 0.016), h(d * 0.1, 0.07, 0.07, 0.012), h(d * 0.11, 0.12, 0.13, 0.004)], { k: 0.01, del: 'horn' }),
      kedja([h(d * 0.34, 0.12, -0.05, 0.02), h(d * 0.5, 0.13, 0.0, 0.014), h(d * 0.62, 0.18, 0.04, 0.004)], { k: 0.012, del: 'horn' }),
    ];
    return skulpt(profil(fig), {
      former: [
        kedja([[0, 0.63, -0.36, 0.115, 0.95], [0, 0.61, -0.16, 0.13, 0.92], [0, 0.61, 0.06, 0.145, 0.88], [0, 0.66, 0.22, 0.13, 0.82]], { k: 0.05 }),
        kedja([[0, 0.67, -0.04, 0.07, 0.95], [0, 0.735, 0.12, 0.085, 0.85], [0, 0.74, 0.22, 0.075, 0.85]], { k: 0.09 }),
        kedja([[0, 0.66, 0.24, 0.13, 0.75], [0, 0.78, 0.36, 0.1, 0.75], [0, 0.92, 0.46, 0.07, 0.85]], { k: 0.07 }),
        kedja([[0, 0.98, 0.49, 0.054, 0.9], [s * 0.1, 0.94, 0.49 + c * 0.1, 0.044, 0.85], [s * 0.2, 0.885, 0.49 + c * 0.2, 0.034, 0.95]], { k: 0.025 }),
        prick(s * 0.222, 0.892, 0.49 + c * 0.222, 0.017),
        ...par(d => [prick(d * 0.043 * c + s * 0.06, 0.985, 0.49 - d * 0.043 * s + c * 0.06, 0.009), kedja([h(d * 0.04, 0.005, -0.03, 0.013), h(d * 0.085, 0.0, -0.05, 0.02, 0.7), h(d * 0.125, 0.01, -0.06, 0.005)], { k: 0.01 })]),
        ...par(horn),
        ...par(d => [...ben(d * 0.085, [[0.55, 0.2, 0.08], [0.34, 0.21, 0.036], [0.2, 0.21, 0.023], [0.07, 0.21, 0.02]], 'kropp', 'hov', 0.026), ...ben(d * 0.09, [[0.58, -0.35, 0.098], [0.38, -0.36, 0.045], [0.25, -0.42, 0.025], [0.07, -0.4, 0.021]], 'kropp', 'hov', 0.026)]),
        kedja([[0, 0.68, -0.47, 0.025], [0, 0.6, -0.495, 0.018], [0, 0.55, -0.49, 0.006]], { k: 0.015 }),
      ],
      // Mörkare rygg och hals med mjuk övergång: tolkat ur grottmålningar, inte belagt i skelettet
      farger: { kropp: q => { const m = Math.min(1, Math.max(0, (q.y - 0.68) / 0.12)) * Math.min(1, Math.max(0, (0.97 - q.y) / 0.06)); return hex(0x92795a).map((w, i) => (w + (hex(0x5a4734)[i] - w) * m) * (0.86 + 0.28 * brus(q.x * 34, q.y * 12, q.z * 34))); }, horn: q => hex(HORN).map(w => w * (0.82 + 0.36 * brus(q.x * 26, q.y * 26, q.z * 26))), hov: HOV, mork: MORK },
    });
  },
  // Grottbjörn: stort huvud med brant panna, framkroppen högre än bakdelen, korta kraftiga ben med breda tassar
  'cave-bear': fig => skulpt(profil(fig), {
    former: [
      kedja([[0, 0.44, -0.4, 0.18, 0.95], [0, 0.47, -0.16, 0.215, 0.95], [0, 0.53, 0.1, 0.215, 0.92], [0, 0.55, 0.26, 0.17, 0.92]], { k: 0.06 }),
      kedja([[0, 0.7, 0.06, 0.07, 1.1], [0, 0.72, 0.2, 0.08, 1.1]], { k: 0.07 }),
      kedja([[0, 0.55, 0.28, 0.16, 0.9], [0, 0.57, 0.42, 0.13, 0.95]], { k: 0.05 }),
      kedja([[0, 0.61, 0.5, 0.122, 0.98], [0, 0.655, 0.545, 0.085, 1.05]], { k: 0.04 }),
      kedja([[0, 0.555, 0.58, 0.082, 0.95], [0, 0.535, 0.67, 0.064, 0.92], [0, 0.525, 0.735, 0.05, 0.95]], { k: 0.035, del: 'nos' }),
      prick(0, 0.55, 0.778, 0.022), kedja([[0, 0.485, 0.56, 0.06, 0.95], [0, 0.482, 0.69, 0.032, 0.9]], { k: 0.03, del: 'nos' }),
      ...par(d => [prick(d * 0.062, 0.63, 0.612, 0.012), kedja([[d * 0.085, 0.7, 0.47, 0.035, 0.9], [d * 0.1, 0.745, 0.46, 0.028, 0.9]], { k: 0.014 }),
        kedja([[d * 0.12, 0.46, 0.22, 0.125, 0.85], [d * 0.14, 0.26, 0.23, 0.088], [d * 0.145, 0.09, 0.23, 0.072]], { k: 0.035 }), kedja([[d * 0.145, 0.045, 0.23, 0.058, 1.1], [d * 0.145, 0.035, 0.32, 0.045, 1.25]], { k: 0.02, del: 'tass' }),
        kedja([[d * 0.12, 0.4, -0.38, 0.155, 0.8], [d * 0.14, 0.22, -0.36, 0.092], [d * 0.14, 0.08, -0.42, 0.066]], { k: 0.035 }), kedja([[d * 0.14, 0.045, -0.43, 0.055, 1.1], [d * 0.14, 0.035, -0.31, 0.045, 1.25]], { k: 0.02, del: 'tass' }),
        ...[-1, 0, 1].map(i => kedja([[d * 0.145 + i * 0.032, 0.035, 0.36, 0.012], [d * 0.145 + i * 0.034, 0.015, 0.405, 0.004]], { k: 0.004, del: 'mork' }))]),
      kedja([[0, 0.5, -0.57, 0.035], [0, 0.44, -0.61, 0.02]], { k: 0.02 }),
    ],
    farger: { kropp: pals(0x5f4937, 0.42, 34), nos: pals(0x7a634c, 0.25, 30), tass: 0x45362a, mork: MORK },
  }),
};
