// Första telegrafkabeln över Atlanten 1858. Ändpunkterna kommer ur data/routes/transport.json; loppet mellan dem är okänt i datan och
// därför streckat, precis som på sajten i dag. Ljuspunktens fart är en illustration.
import { starta, THREE, farg, mjuk, kl, bage, sken } from './skiss.js';
starta({
  id: 'atlantkabeln-1858', dag: '16 AUGUSTI 1858', langd: 10, extraKallor: [],
  not: 'Kabelns verkliga lopp är inte utritat i källan, därför är linjen streckad och dragen direkt mellan ändpunkterna.',
  vy(s) { s.kamera(s.lage === 'vila' && s.smal() ? 44 : 47, -32, s.smal() ? 1.25 : 1.75); },
  async bygg(s) {
    const [a, b] = s.data.linjer['atlantkabeln-1858-linje'].path, pa = bage(a, b, 0.004), N = 34, streck = [];
    const matt = farg('--parchment-dim'), lampa = farg('--lamp'), mork = farg('--night');
    for (let i = 0; i < N; i++) {
      const k = new THREE.CatmullRomCurve3([0, 0.33, 0.66].map(u => pa((i + u) / (N - 0.34))));
      const under = new THREE.Mesh(new THREE.TubeGeometry(k, 4, 1, 6), new THREE.MeshBasicMaterial({ color: mork, transparent: true, opacity: 0.6, depthWrite: false })), m = new THREE.Mesh(new THREE.TubeGeometry(k, 4, 1, 6), new THREE.MeshBasicMaterial({ color: matt, transparent: true, depthWrite: false }));
      m.userData.k = under.userData.k = k; under.renderOrder = 2; m.renderOrder = 3; s.grupp.add(under, m); streck.push([m, under]);
    }
    let senastPx = 0;
    const tjock = () => { if (Math.abs(s.px / senastPx - 1) < 0.02) return; senastPx = s.px; for (const [m, u] of streck) { m.geometry.dispose(); u.geometry.dispose(); m.geometry = new THREE.TubeGeometry(m.userData.k, 4, 1.5 * s.px, 6); u.geometry = new THREE.TubeGeometry(m.userData.k, 4, 3 * s.px, 6); } };
    const parla = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), new THREE.MeshBasicMaterial({ color: farg('--parchment'), transparent: true })), glod = sken(lampa); parla.renderOrder = 7; s.grupp.add(parla, glod);
    const eV = s.etikett(a, '<b>Valentia Island</b>', { dx: s.smal() ? -6 : 12, dy: -20 }), eN = s.etikett(b, '<b>Newfoundland</b>', { dx: -12, dy: -20 });
    if (s.smal()) { eV.dx = 40; eN.dx = -40; }
    return t => {
      tjock();
      const vila = s.lage === 'vila', forsta = kl((t - 0.9) / 2.8), andra = kl((t - 4.6) / 2.8), i2 = t > 4.2, styrka = i2 ? 0.42 : 1, f = i2 ? andra : forsta, gar = f > 0 && f < 1;
      parla.visible = glod.visible = gar && !vila;
      const p = pa(f); parla.position.copy(p); glod.position.copy(p); parla.scale.setScalar((i2 ? 3 : 4.5) * s.px); glod.scale.setScalar((i2 ? 34 : 62) * s.px);
      const kanter = mjuk(0, 0.06, f) * (1 - mjuk(0.94, 1, f)); glod.material.opacity = 0.95 * styrka * kanter; parla.material.opacity = (i2 ? 0.6 : 1) * kanter;
      const slackt = mjuk(7.8, 9.2, t), tant = vila && t === 0 ? 0.6 : mjuk(0, 0.8, t) * 0.4 + 0.6;
      streck.forEach(([m, u], i) => {
        const x = i / (N - 1), efter = gar ? Math.exp(-(((f - x) / 0.16) ** 2)) * (x < f ? 1 : 0.2) * styrka : 0;
        m.material.color.copy(matt).lerp(lampa, efter); m.material.opacity = (tant + 0.4 * efter) * (1 - 0.55 * slackt); u.material.opacity = 0.6 * (1 - 0.4 * slackt);
      });
      eV.tand(t > 0 && t > 0.5 && t < 7.8); eN.tand(forsta >= 1 && t < 7.8);
      s.sag({ illu: 'Ljusets fart är en illustration, inte signalens verkliga hastighet.', ...(t >= 7.8 ? { tid: 'Tre veckor senare', rad: 'Kabeln är förstörd. 1866 kommer en förbindelse som håller.' } : t > 4.2 ? { tid: 'Veckorna efter', rad: 'Signalen blir snabbt sämre.' } : { tid: '16 augusti 1858', rad: forsta >= 1 ? 'De första meddelandena har gått genom kabeln på Atlantens botten.' : 'De första meddelandena går genom kabeln, bland dem drottning Victorias gratulation till president Buchanan.' }) });
    };
  },
});
