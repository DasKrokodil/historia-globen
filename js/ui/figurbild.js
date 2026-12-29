// Figuren som stilla bild i kortet (#5334): när ett kort öppnas för en händelse med en 3D-figur (fältet figure, formerna i js/figurer.js)
// ritas samma figur en gång till en bild. Bilden är kortets stora bild när händelsen saknar egen (märkt "Illustration") och
// miniatyr bredvid rubriken. Ingen ny ritning görs: formen är den som står på klotet. Allt laddas först när ett sådant kort öppnas.
const bilder = new Map(); // form -> Promise<dataURL | null>; en bild per form

/** Ritar figuren till en PNG (800 × 600, genomskinlig bakgrund). null om formen saknas eller webbläsaren inte kan rita. */
export function figurBild(e) {
  const form = e?.figure;
  if (!form) return Promise.resolve(null);
  if (!bilder.has(form)) bilder.set(form, rita(e).catch(err => { console.warn('Figurbilden kunde inte ritas', form, err); return null; }));
  return bilder.get(form);
}

async function rita(e) {
  const [{ FORMER }, { gemensamStil }, { THREE }] = await Promise.all([import('../figurer.js'), import('../figurer-stil.js'), import('../globe.js')]);
  const bygg = FORMER[e.figure];
  if (!bygg) return null;
  const fig = new THREE.Group(), steg = bygg(fig, e, () => {});
  if (steg?.next) await new Promise((klar, fel) => { // generatorer byggs i små steg så att sidan inte hackar
    const arbeta = () => { try { for (const slut = performance.now() + 9; performance.now() < slut;) if (steg.next().done) return klar(); setTimeout(arbeta); } catch (err) { fel(err); } };
    arbeta();
  });
  gemensamStil(fig, e.figure);
  const [w, h] = [800, 600], canvas = document.createElement('canvas');
  const ren = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true }), scen = new THREE.Scene(), kam = new THREE.PerspectiveCamera(24, w / h, 0.1, 60);
  try {
    ren.setSize(w, h, false);
    const sol = new THREE.DirectionalLight(0xfff0d8, 3), mot = new THREE.DirectionalLight(0x9fb8d0, 1.1);
    sol.position.set(-2, 3, 3.5); mot.position.set(3, 1.5, -2);
    fig.rotation.y = 0.4;
    scen.add(new THREE.AmbientLight(0xffffff, 0.9), sol, mot, fig);
    const mitt = new THREE.Box3().setFromObject(fig), c = mitt.getCenter(new THREE.Vector3()), s = mitt.getSize(new THREE.Vector3());
    const avst = Math.max(s.y, s.x * h / w) * 0.56 / Math.tan(12 * Math.PI / 180) + s.z * 0.4;
    kam.position.set(c.x, c.y + avst * 0.16, c.z + avst); kam.lookAt(c);
    ren.render(scen, kam);
    return canvas.toDataURL('image/png');
  } finally {
    fig.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); });
    ren.dispose(); ren.forceContextLoss();
  }
}
