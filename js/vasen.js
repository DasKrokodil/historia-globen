// Provläget Väsen (?prova=vasen, #5019): figurer ur folktro och sägner står på klotet, oberoende av årtalet. Ett tryck öppnar ett kort med
// berättelsen, varifrån den kommer och källorna. Listan över alla väsen är vägen för tangentbord och skärmläsare. Texterna och platserna
// kommer ur data/prova-vasen.json, figurerna ur js/figurer-vasen.js. Utan provläget hämtas ingenting.
import { THREE, R, latLonToVec3 } from './globe.js';
import { t, REVIEW, reviewLabel, loadReligions, loadSources } from './model.js';
import { relationsFor } from './religion-card.js';
import { ui } from './i18n.js';
import { provaRad } from './prova.js';
import { omradeVal } from './ui/omrade-val.js';
import { vasen } from './figurer-vasen.js';
import { KARTSTEG } from './figurer-vasen-yta.js';
import { MARK, markskugga, stallPaMarken } from './figurer-mark.js';
import { gestaltPoster, traffar, lasGestalter } from './gestalter.js';

const STORST = 60, MINST = 34, ANDEL = 0.12, TATT = 0.95, LJUS = 1.5; // figurens bredd i px, och som andel av klotets radie; TATT är minsta avståndet mellan två, i figurbredder, annars väntar den ena tills man zoomar in; LJUS lyfter färgerna mot kartans dova ljus
const TRYCK_MIN = 44, VRID = 0.5;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const u = k => ui(`prova.vasen.${k}`);

export async function createVasen(app) {
  const { globe } = app, svar = await fetch('data/prova-vasen.json');
  if (!svar.ok) throw new Error(`prova-vasen.json ${svar.status}`);
  const { beings, intros = [] } = await svar.json();
  const poster = beings.filter(b => vasen[b.figure]).map(b => ({ b, normal: latLonToVec3(b.lat, b.lon).normalize(), mesh: null }));
  const grupp = new THREE.Group();
  globe.group.add(grupp);
  // Två rader i Lager (#5140, #5485): folktron (vasen) och gudarna och hjältarna (mytologi, group "myt"). Listan går att öppna när någon av dem är på.
  let knapp = null;
  const synk = () => { if (knapp) knapp.hidden = !(folk.pa() || myter.pa()); globe.invalidate(); };
  const folk = omradeVal(app, 'vasen', synk), myter = omradeVal(app, 'mytologi', synk);
  const omradet = b => (b.group === 'myt' ? myter : folk);

  /** Bygger en figur i små steg, så att kartan inte hackar. steg: nätets täthet, utan värde den fina. Ger null när lever() säger nej. */
  async function bygg(form, steg = null, lever = () => true) {
    const fig = new THREE.Group();
    if (steg) fig.userData.steg = steg;
    const g = vasen[form](fig);
    for (let klar = false; !klar;) { for (const slut = performance.now() + 8; !klar && performance.now() < slut;) klar = g.next().done; await new Promise(r => setTimeout(r)); if (!lever()) return null; }
    return fig;
  }
  // Figurer i turerna (#5485, docs/beslut/2026-12-30-figurer-i-turer-5485.md): ett tursteg med fältet figur ställer väsendet vid stegets
  // markör, också när området är avslaget. Turens figurer står ingen annanstans medan turen pågår.
  function turen() {
    const tp = app.tour;
    if (!tp?.active) return null;
    const steg = tp.ending || tp.huntHidden ? null : tp.step;
    return { ids: new Set(tp.tour.steps.map(s => s.figur).filter(Boolean)), id: steg?.figur ?? null, steg };
  }
  const turnot = Object.assign(document.createElement('p'), { className: 'tour-figurnot', hidden: true });
  turnot.append(Object.assign(document.createElement('span'), { textContent: u('tourNote') }), ' ',
    Object.assign(document.createElement('button'), { type: 'button', className: 'link-btn', textContent: u('about'), onclick: () => kort(poster.find(p => p.b.id === turnot.dataset.figur)) }));
  document.getElementById('tour-figure')?.before(turnot);
  // Gudar och gestalter (#5598): mytologiernas namn och turer kommer ur data/amnen.json. Turens första steg får en knapp till mytologin
  const mytologier = new Map(), turMyt = new Map(); // id → { sv, en, … }; turens id → mytologins id
  const mytNamn = id => t(mytologier.get(id)) || u(`brief.${id}`);
  const amnenKlara = fetch('data/amnen.json').then(r => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
    .then(doc => { for (const m of doc.amnen.flatMap(a => a.mytologier ?? [])) { mytologier.set(m.id, m.namn); turMyt.set(m.tur, m.id); } globe.invalidate(); })
    .catch(err => console.warn('Väsen: data/amnen.json kunde inte läsas', err));
  const turgudar = Object.assign(document.createElement('p'), { className: 'tour-gestalter', hidden: true });
  turgudar.append(Object.assign(document.createElement('button'), { type: 'button', className: 'link-btn', textContent: u('charsTour'), onclick: () => mytologi(turgudar.dataset.myt) }));
  document.getElementById('tour-text')?.after(turgudar);

  (async () => {
    for (const kvar = [...poster]; kvar.length;) {
      const mitt = globe.camera.position.clone().applyQuaternion(globe.group.getWorldQuaternion(new THREE.Quaternion()).invert()); // det som syns byggs först
      kvar.sort((a, b) => a.normal.dot(mitt) - b.normal.dot(mitt));
      const vantar = kvar.findIndex(o => o.b.id === turen()?.id); // turstegets figur går före
      const [p] = kvar.splice(vantar < 0 ? kvar.length - 1 : vantar, 1);
      let fig;
      try { fig = await bygg(p.b.figure, KARTSTEG); } catch (err) { console.error('Figuren kunde inte byggas', p.b.figure, err); p.fel = true; globe.invalidate(); continue; }
      p.hojd = new THREE.Box3().setFromObject(fig).max.y;
      p.skugga = markskugga(fig, VRID); p.mesh = fig;
      fig.traverse(o => o.material?.color.multiplyScalar(LJUS));
      fig.visible = p.skugga.visible = false;
      grupp.add(p.skugga, fig);
      globe.invalidate();
    }
  })();

  let vald = null; // väsendet som besökaren bad att få se: det får plats först, så att en granne inte döljer det
  function rita() {
    const in1 = globe.group.getWorldQuaternion(new THREE.Quaternion()).invert(), skarmUpp = new THREE.Vector3(0, 1, 0).applyQuaternion(in1), kamera = globe.camera.position.clone().applyQuaternion(in1);
    const tan = Math.tan(globe.camera.fov * Math.PI / 360), h = globe.canvas.clientHeight || 1, z = globe.camera.position.z;
    const px = 2 * tan * Math.max(0.3, z - R) / h, bredd = px * Math.max(MINST, Math.min(STORST, ANDEL * R * h / (2 * tan * z))), tagna = [];
    const tp = app.tour, mytId = tp?.active && tp.index === 0 && !tp.ending && intros.some(i => i.id === turMyt.get(tp.tour.id)) ? turMyt.get(tp.tour.id) : '';
    if (turgudar.hidden === !!mytId) turgudar.hidden = !mytId;
    if (mytId) turgudar.dataset.myt = mytId;
    const tur = turen(), iSteget = tur?.id ? poster.find(p => p.b.id === tur.id) : null, forst = iSteget ?? vald;
    // Figuren byggs några sekunder efter att steget börjat (#5722): då står "Figuren laddas", och raden om tolkningen först när figuren finns
    const medNot = !!iSteget && !iSteget.fel;
    if (turnot.hidden === medNot) turnot.hidden = !medNot;
    if (medNot) {
      turnot.dataset.figur = iSteget.b.id;
      const laddar = String(!iSteget.mesh);
      if (turnot.dataset.laddar !== laddar) {
        turnot.dataset.laddar = laddar;
        turnot.querySelector('span').textContent = u(iSteget.mesh ? 'tourNote' : 'loading');
        turnot.querySelector('button').hidden = !iSteget.mesh;
      }
    }
    let turfigur = '';
    for (const p of forst ? [forst, ...poster.filter(o => o !== forst)] : poster) {
      if (!p.mesh) continue;
      const stegets = p === iSteget, { mark, camera } = stegets ? tur.steg : {};
      const normal = stegets ? latLonToVec3(mark.lat ?? camera.lat, mark.lon ?? camera.lon).normalize() : p.normal;
      p.mesh.visible = p.skugga.visible = (stegets || (!tur?.ids.has(p.b.id) && omradet(p.b).pa())) && globe.markerGroup.visible && !globe.regionOpen && globe.project(normal.clone().multiplyScalar(MARK)).facing > 0.08;
      if (!p.mesh.visible) continue;
      // Skulle två täcka varandra flyttas den senare i listan en kort väg, så att den blir kvar i sitt land. Finns ingen plats visas den när man zoomar in
      p.plats = normal.clone().multiplyScalar(MARK); p.bredd = bredd / px;
      const hoger = skarmUpp.clone().cross(normal).normalize();
      let q = globe.project(p.plats);
      let fick = false;
      const fri = o => tagna.every(a => Math.hypot(a.x - o.x, a.y - o.y) >= p.bredd * TATT);
      for (const steg of [0, 0.3, -0.3, 0.6, -0.6]) {
        const ny = normal.clone().multiplyScalar(MARK).addScaledVector(hoger, bredd * steg).setLength(MARK), o = globe.project(ny);
        if (fri(o)) { p.plats = ny; q = o; fick = true; break; }
      }
      if (!fick) { p.mesh.visible = p.skugga.visible = false; continue; }
      tagna.push(q);
      if (stegets) turfigur = p.b.id;
      stallPaMarken(p.mesh, p.skugga, { plats: p.plats, mot: kamera.clone().sub(p.plats).normalize(), skarmUpp, bredd, hojd: 1, vrid: VRID });
    }
    globe.canvas.dataset.vasen = tagna.length; // för webbläsarprovet
    globe.canvas.dataset.vasenPunkter = rutor().map(r => `${r.p.b.id}:${((r.fot.x + r.topp.x) / 2).toFixed(0)},${((r.fot.y + r.topp.y) / 2).toFixed(0)}`).join(' '); // var figurerna står
    globe.canvas.dataset.turfigur = turfigur;
    const ruta = turfigur ? rutor().find(o => o.p === iSteget) : null; // figurens ruta på skärmen: vänster, överkant, höger, underkant
    globe.canvas.dataset.turruta = ruta ? [ruta.x - ruta.b / 2, ruta.y - ruta.h, ruta.x + ruta.b / 2, ruta.y].map(Math.round).join() : '';
  }
  globe.onFrame(rita);

  /** Figurernas fot, topp och ruta på skärmen. vid() ger väsendet under en punkt: närmast linjen från foten till toppen. */
  const rutor = () => poster.filter(p => p.mesh?.visible && p.plats).map(p => {
    const fot = globe.project(p.plats), topp = globe.project(new THREE.Vector3(0, p.hojd, 0).applyQuaternion(p.mesh.quaternion).multiplyScalar(p.mesh.scale.x).add(p.mesh.position));
    return { s: { e: { id: `vasen:${p.b.id}` } }, p, fot, topp, x: (fot.x + topp.x) / 2, y: Math.max(fot.y, topp.y), b: p.bredd + Math.abs(topp.x - fot.x), h: Math.max(p.bredd * 0.5, Math.abs(topp.y - fot.y)) };
  });
  // Klusterringarna (controllers/labels.js) flyttas ner under figurerna, som i provläget 3D-figurer. Är båda påslagna räknas båda
  const andra = app.figurer;
  app.figurer = { ...andra, har: id => andra?.har(id) ?? false, rutor: () => [...(andra?.rutor() ?? []), ...rutor()] };
  function vid(clientX, clientY) {
    const r = globe.canvas.getBoundingClientRect(), x = clientX - r.left, y = clientY - r.top;
    return rutor().map(({ p, fot, topp }) => {
      const dx = topp.x - fot.x, dy = topp.y - fot.y, a = Math.max(0, Math.min(1, ((x - fot.x) * dx + (y - fot.y) * dy) / (dx * dx + dy * dy || 1)));
      return { p, d: Math.hypot(x - fot.x - a * dx, y - fot.y - a * dy) };
    }).filter(o => o.d <= Math.max(TRYCK_MIN, o.p.bredd) / 2).sort((a, b) => a.d - b.d)[0]?.p ?? null;
  }
  const klick = globe.onClick;
  globe.onClick = (x, y, typ) => { const p = vid(x, y); if (p) kort(p); else klick?.(x, y, typ); };

  /** Kortets stora bild: figuren i den fina versionen, ritad en gång och sparad som bild. */
  const bilder = new Map();
  async function bild(form, lever) {
    if (bilder.has(form)) return bilder.get(form);
    const fig = await bygg(form, null, lever);
    if (!fig) return null;
    const [w, h] = [1000, 640], ren = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }), scen = new THREE.Scene(), kam = new THREE.PerspectiveCamera(24, w / h, 0.1, 30);
    ren.setSize(w, h, false);
    const sol = new THREE.DirectionalLight(0xfff0d8, 3), mot = new THREE.DirectionalLight(0x9fb8d0, 1.1);
    sol.position.set(-2, 3, 3.5); mot.position.set(3, 1.5, -2);
    fig.rotation.y = 0.4;
    scen.add(new THREE.AmbientLight(0xffffff, 0.9), sol, mot, fig);
    const mitt = new THREE.Box3().setFromObject(fig), c = mitt.getCenter(new THREE.Vector3()), s = mitt.getSize(new THREE.Vector3()), avst = Math.max(s.y, s.x * h / w) * 0.56 / Math.tan(12 * Math.PI / 180) + s.z * 0.4;
    kam.position.set(c.x, c.y + avst * 0.16, c.z + avst); kam.lookAt(c);
    ren.render(scen, kam);
    const url = ren.domElement.toDataURL('image/png');
    fig.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); });
    ren.dispose(); ren.forceContextLoss();
    bilder.set(form, url);
    return url;
  }

  // ---------- Kortet och listan ----------
  const dialog = document.createElement('dialog');
  dialog.id = 'prova-vasen'; dialog.className = 'prova-myt prova-vasen'; dialog.setAttribute('aria-labelledby', 'prova-vasen-titel');
  document.body.append(dialog);
  let oppnare = null, oppet = null; // oppet: väsendet vars kort visas
  const huvud = (alla, myt = false) => `<header><h2 id="prova-vasen-titel">${esc(u(myt ? 'myth' : 'title'))}</h2>${alla ? `<button type="button" data-alla>${esc(u('all'))}</button>` : ''}<button type="button" data-stang>${esc(ui('common.close'))}</button></header>`;
  function visa(html) {
    dialog.innerHTML = html;
    dialog.querySelector('[data-stang]').addEventListener('click', () => dialog.close());
    if (dialog.open) return;
    oppnare = document.activeElement;
    app.timeline.pause(); app.surfaces.opened('prova-vasen'); dialog.showModal(); globe.setPaused(true);
  }
  const kallor = b => `<p class="prova-myt-kallor">${esc(ui('detail.source'))} ${b.sources.map(s => `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title)}</a>`).join(', ')}</p>`;
  const granskad = b => { const rv = REVIEW[b.review] ?? REVIEW.draft; return `<p><span class="review-badge ${rv.cls}">${esc(reviewLabel(b.review, 'Texten'))}</span></p>`; };
  /** Mytologin i korthet (#5485): öppen från start, går att fälla ihop. Styckena skiljs åt med tom rad i datan. */
  const korthet = i => `<details class="prova-vasen-korthet" data-korthet="${esc(i.id)}" open><summary><h4>${esc(u(`brief.${i.id}`))}</h4></summary>${bokbild(i.picture)}${t(i.text).split('\n\n').map(s => `<p>${esc(s)}</p>`).join('')}<h5>${esc(u('known'))}</h5><p>${esc(t(i.known))}</p><div data-beslaktat="${esc(i.id)}"></div>${kallor(i)}${granskad(i)}</details>`;
  const vasenrad = ({ b }) => `<li><button type="button" data-id="${esc(b.id)}"><b>${esc(t(b.name))}</b><small>${esc(t(b.place))}</small></button></li>`;
  const ul = l => (l.length ? `<ul>${l.map(vasenrad).join('')}</ul>` : '');
  const mytVasen = poster.filter(p => p.b.group === 'myt');
  // Gudar och gestalter (#5598, docs/beslut/2026-12-31-gudar-och-gestalter-5598.md): de tre med figur först, sedan korten utan plats på klotet.
  const gestalter = gestaltPoster(intros, beings);
  const gestaltrad = (g, medMyt = false) => `<li><button type="button" ${g.being ? `data-id="${esc(g.id)}"` : `data-gestalt="${esc(g.key)}"`}><b>${esc(t(g.name))}</b><small>${esc([t(g.who), medMyt ? mytNamn(g.myt) : ''].filter(Boolean).join(' · '))}</small></button></li>`;
  /** En mytologi: inledningen och dess gudar och gestalter. I vyn för en enda mytologi står gestalterna först, så att man ser dem utan att rulla. */
  function avsnitt(i, gudarForst = false) {
    const l = gestalter.filter(g => g.myt === i.id);
    const rader = (l.length ? `<section class="prova-vasen-gestalter" data-gestalter="${esc(i.id)}"><h4 id="gestalter-${esc(i.id)}">${esc(u('chars'))}</h4><ul aria-labelledby="gestalter-${esc(i.id)}">${l.map(g => gestaltrad(g)).join('')}</ul></section>` : '');
    return gudarForst ? rader + korthet(i) : korthet(i) + rader;
  }
  const sokfalt = () => `<div class="prova-vasen-sok"><label for="prova-vasen-sok">${esc(u('charsSearch'))}</label><input type="search" id="prova-vasen-sok" autocomplete="off" spellcheck="false" enterkeyhint="search"></div><p class="sr-only" role="status" data-sokstatus></p><div data-traffar hidden></div>`;
  function kopplaRader(rot) {
    for (const k of rot.querySelectorAll('[data-id]')) k.addEventListener('click', () => kort(poster.find(p => p.b.id === k.dataset.id)));
    for (const k of rot.querySelectorAll('[data-gestalt]')) k.addEventListener('click', () => gestalt(k.dataset.gestalt));
  }
  /** Sökfältet i listan: med träffar visas bara träffarna, annars mytologierna som förut. */
  function kopplaSok() {
    const falt = dialog.querySelector('#prova-vasen-sok'), ut = dialog.querySelector('[data-traffar]'), resten = dialog.querySelector('[data-mytologier]'), status = dialog.querySelector('[data-sokstatus]');
    falt.addEventListener('input', () => {
      const soker = !!falt.value.trim(), l = soker ? traffar(gestalter, falt.value) : [];
      const tomt = u(dialog.querySelector('[data-mytologi]') ? 'charsNone' : 'charsNoneAll'); // utan träff ligger mytologierna kvar under texten (#5722)
      const text = !soker ? '' : l.length ? ui('focus.results', { count: l.length }) : tomt;
      ut.hidden = !soker; resten.hidden = soker && l.length > 0; status.textContent = text;
      ut.innerHTML = l.length ? `<ul aria-label="${esc(u('chars'))}">${l.map(g => gestaltrad(g, true)).join('')}</ul>` : soker ? `<p>${esc(text)}</p>` : '';
      kopplaRader(ut);
    });
  }
  function lista() {
    oppet = null;
    const utan = mytVasen.filter(p => !intros.some(i => i.beings.includes(p.b.id)));
    visa(`${huvud(false)}<div class="prova-myt-text"><p>${esc(u('intro'))}</p>${ul(poster.filter(p => p.b.group !== 'myt'))}<h3>${esc(u('myth'))}</h3><p>${esc(u('mythIntro'))}</p><p>${esc(u('charsSelection'))}</p>${sokfalt()}<div data-mytologier>${intros.map(i => avsnitt(i)).join('')}${ul(utan)}</div></div>`);
    kopplaRader(dialog); kopplaSok();
    beslaktat();
  }
  /** En enda mytologi, från ämnesarket, turens första steg eller ett kort: inledningen och gestalterna. */
  function mytologi(id) {
    const i = intros.find(o => o.id === id);
    if (!i) return lista();
    oppet = null;
    visa(`${huvud(true, true)}<div class="prova-myt-text" data-mytologi="${esc(id)}"><h3 tabindex="-1">${esc(mytNamn(id))}</h3><p>${esc(u('charsSelection'))}</p>${sokfalt()}<div data-mytologier>${avsnitt(i, true)}</div></div>`);
    dialog.querySelector('[data-alla]').addEventListener('click', lista);
    kopplaRader(dialog); kopplaSok();
    dialog.querySelector('h3').focus({ preventScroll: true });
    amnenKlara.then(() => { const h = dialog.querySelector('[data-mytologi] > h3'); if (h?.parentElement.dataset.mytologi === id) h.textContent = mytNamn(id); });
    beslaktat();
  }
  const tillMyt = id => `<button type="button" data-till-myt="${esc(id)}">${esc(ui('prova.vasen.charsMore', { name: mytNamn(id) }))}</button>`;
  const kopplaTillMyt = () => dialog.querySelector('[data-till-myt]')?.addEventListener('click', e => mytologi(e.currentTarget.dataset.tillMyt));
  /** Kortet för en gestalt utan figur. Texterna hämtas ur data/gestalter/<mytologi>.json först när ett kort öppnas. */
  async function gestalt(key) {
    const g = gestalter.find(o => o.key === key);
    if (!g) return;
    oppet = key;
    visa(`${huvud(true, true)}<article class="prova-myt-text" data-gestaltkort="${esc(key)}"><h3 tabindex="-1">${esc(t(g.name))}</h3><p>${esc(t(g.who))}</p><div data-text aria-busy="true"></div>${tillMyt(g.myt)}</article>`);
    dialog.querySelector('[data-alla]').addEventListener('click', lista);
    kopplaTillMyt();
    dialog.querySelector('h3').focus({ preventScroll: true });
    const ram = dialog.querySelector('[data-text]');
    let c = null;
    try { c = (await lasGestalter(g.myt)).get(g.id); if (!c) throw new Error(`${key} saknas i filen`); }
    catch (err) { console.warn('Väsen: gestaltens text kunde inte läsas', err); }
    if (!ram.isConnected) return;
    ram.removeAttribute('aria-busy');
    if (!c) {
      ram.innerHTML = `<p role="alert">${esc(ui('detail.loadFailed'))}</p><button type="button">${esc(ui('common.retry'))}</button>`;
      ram.querySelector('button').addEventListener('click', () => gestalt(key));
      return;
    }
    ram.innerHTML = `<h4>${esc(u('tale'))}</h4><p>${esc(t(c.tale))}</p><h4>${esc(u('origin'))}</h4><p>${esc(t(c.origin))}</p><h4>${esc(u('home'))}</h4><p>${esc(t(c.home))}</p>${c.note ? `<p><em>${esc(t(c.note))}</em></p>` : ''}${kallor(c)}${granskad(c)}`;
  }
  /** Besläktat (#5603): mytologins samband med andra ur data/religions.json, som läses först när listan har öppnats. */
  async function beslaktat() {
    let doc, srcById;
    try { [doc, srcById] = await Promise.all([loadReligions(), loadSources()]); } catch (err) { console.warn('Väsen: Besläktat kunde inte läsas', err); return; }
    for (const plats of dialog.querySelectorAll('[data-beslaktat]')) {
      const rel = relationsFor(doc, { myth: plats.dataset.beslaktat });
      if (rel.length) plats.innerHTML = `<h5>${esc(ui('facts.related'))}</h5>${rel.map(x => `<p><b>${esc(t(x.title))}.</b> ${x.status ? `<em>${esc(ui(`story.takeaway.${x.status}`))}.</em> ` : ''}${esc(t(x.text))}</p>${kallor({ sources: x.sources.map(id => srcById[id]).filter(Boolean) })}`).join('')}`;
    }
  }
  /** Den gamla bilden ur en bok eller handskrift, med upphovsperson, licens och länk till filsidan. */
  const bokbild = p => (p ? `<figure class="prova-vasen-bok"><img src="${esc(p.file)}" width="${p.width}" height="${p.height}" alt="${esc(t(p.caption))}" loading="lazy"><figcaption>${esc(t(p.caption))} <a href="${esc(p.url)}" target="_blank" rel="noopener">${esc(p.credit)}</a>, ${esc(p.license)}</figcaption></figure>` : '');
  function kort({ b }) {
    oppet = b.id;
    visa(`${huvud(true, b.group === 'myt')}<article class="prova-myt-text"><div class="prova-vasen-bild" data-bild><p class="prova-vasen-laddar" role="status">${esc(u('loading'))}</p></div><p class="prova-myt-tid">${esc(t(b.place))}</p><h3 tabindex="-1">${esc(t(b.name))}</h3><p class="detail-figur-not">${esc(ui('detail.figStill'))}</p>
      <h4>${esc(u('tale'))}</h4><p>${esc(t(b.tale))}</p><h4>${esc(u('origin'))}</h4><p>${esc(t(b.origin))}</p>${b.note ? `<p><em>${esc(t(b.note))}</em></p>` : ''}${bokbild(b.picture)}
      ${kallor(b)}
      ${granskad(b)}${b.group === 'myt' && intros.some(i => i.beings.includes(b.id)) ? tillMyt(intros.find(i => i.beings.includes(b.id)).id) : ''}${turen()?.ids.has(b.id) ? '' : `<button type="button" data-glob>${esc(u('show'))}</button>`}</article>`);
    dialog.querySelector('[data-alla]').addEventListener('click', lista);
    kopplaTillMyt();
    dialog.querySelector('[data-glob]')?.addEventListener('click', () => { dialog.close(); omradet(b).satt(true); vald = poster.find(p => p.b.id === b.id); globe.flyTo(b.lat, b.lon, app.layers.calm ? 1 : 900, { force: true }); });
    dialog.querySelector('h3').focus({ preventScroll: true });
    const ram = dialog.querySelector('[data-bild]');
    bild(b.figure, () => oppet === b.id).then(url => { if (url && ram.isConnected) ram.replaceChildren(Object.assign(new Image(), { src: url, alt: ui('prova.vasen.alt', { name: t(b.name) }) })); })
      .catch(err => { ram.remove(); console.error('Kortets bild kunde inte ritas', err); });
  }
  dialog.addEventListener('close', () => { oppet = null; dialog.replaceChildren(); globe.setPaused(false); if (oppnare?.isConnected) oppnare.focus({ preventScroll: true }); oppnare = null; });
  dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
  // Sök (#5510): väsendena hittas på sina namn när området är påslaget, och ett tryck öppnar kortet. Gudarna och gestalterna (#5598) är texter att läsa
  // och hittas alltid, också när figurerna är släckta
  app.focusMenu.searchOnly.set('Väsen', () => poster.filter(p => p.b.group !== 'myt' && folk.pa())
    .map(({ b }) => ({ key: `vasen:${b.id}`, label: t(b.name), terms: Object.values(b.name), sub: t(b.place), color: 'var(--brass)' })));
  app.focusMenu.searchOnly.set('Gestalter', () => gestalter
    .map(g => ({ key: g.being ? `vasen:${g.id}` : `gestalt:${g.key}`, label: t(g.name), terms: Object.values(g.name), sub: `${t(g.who)} · ${mytNamn(g.myt)}`, color: 'var(--brass)' })));
  const valj = app.focusMenu.onPick;
  app.focusMenu.onPick = key => (key.startsWith('vasen:') ? kort(poster.find(p => `vasen:${p.b.id}` === key)) : key.startsWith('gestalt:') ? gestalt(key.slice(8)) : valj(key));
  app.surfaces.register('prova-vasen', 'dialog', () => dialog.close(), { isOpen: () => dialog.open, modal: true });
  knapp = Object.assign(document.createElement('button'), { type: 'button', id: 'vasen-lista-knapp', className: 'link-btn prova-off', textContent: u('open'), onclick: lista });
  knapp.hidden = !(folk.pa() || myter.pa());
  provaRad()?.append(knapp);
  globe.invalidate();
  app.vasen = { lista, mytologi, gestalt, kort: id => kort(poster.find(p => p.b.id === id)) };
  document.dispatchEvent(new CustomEvent('vasen-klar')); // ämnesarket visar Läs vid mytologierna (js/amnen-ark.js)
  return app.vasen;
}
