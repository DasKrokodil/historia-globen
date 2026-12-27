// Tidsresenärens musik och ljudeffekter (#472): allt görs med WebAudio, inga ljudfiler. Stämningarna är påhittade och säger
// ingenting om hur det lät förr. Inget ljud före ett tryck; av-valet sparas (hg-resa-ljud).
const hz = m => 440 * Math.pow(2, (m - 69) / 12);

/* ---- byggstenar (fungerar i både AudioContext och OfflineAudioContext) ---- */
function tone(c, out, t, midi, dur, o = {}) {
  const { type = 'sine', gain = 0.2, attack = 0.008, glide = null, detune = 0 } = o;
  const osc = c.createOscillator(), g = c.createGain();
  osc.type = type; osc.detune.value = detune;
  osc.frequency.setValueAtTime(hz(midi), t);
  if (glide !== null) osc.frequency.exponentialRampToValueAtTime(hz(glide), t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(out);
  osc.start(t); osc.stop(t + dur + 0.02);
}
const noiseCache = new WeakMap();
function noise(c, out, t, dur, o = {}) {
  const { gain = 0.1, type = 'bandpass', freq = 2000, to = null, q = 1, attack = 0.005 } = o;
  let buf = noiseCache.get(c);
  if (!buf) {
    buf = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
    const d = buf.getChannelData(0);
    let s = 1234567;
    for (let i = 0; i < d.length; i++) { s = (s * 16807) % 2147483647; d[i] = s / 1073741823.5 - 1; }
    noiseCache.set(c, buf);
  }
  const src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
  src.buffer = buf; src.loop = true;
  f.type = type; f.Q.value = q; f.frequency.setValueAtTime(freq, t);
  if (to) f.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f).connect(g).connect(out);
  src.start(t); src.stop(t + dur + 0.02);
}
const marimba = (c, o, t, m, d, g) => { tone(c, o, t, m, d, { gain: g }); tone(c, o, t, m + 24, d * 0.25, { gain: g * 0.18 }); };
const pluck = (c, o, t, m, d, g) => { tone(c, o, t, m, d, { type: 'triangle', gain: g }); tone(c, o, t, m + 12, d * 0.4, { type: 'sine', gain: g * 0.25 }); };
const bell = (c, o, t, m, g) => [[0, 1, 2.6], [12.1, .45, 1.6], [19.2, .25, .9]].forEach(([i, a, d]) => tone(c, o, t, m + i, d, { gain: g * a }));

/* ---- musik. Egen komposition; ett steg = en åttondel ---- */
// Signaturmelodin: G-dur med lånat F, 16 takter (A A' B A''), cirka 33 s per varv.
const _ = null;
const A  = [67,_,74,71, _,72,74,_,   76,_,74,_, 71,69,_,_,   65,_,72,69, _,71,72,74,   71,_,_,67, _,_,62,64];
const A2 = [67,_,74,71, _,72,74,_,   76,_,79,_, 78,74,_,_,   77,_,76,72, _,69,71,72,   74,_,71,_, 67,_,_,_];
const B  = [76,_,_,72, 74,_,76,_,    74,_,71,_, _,67,69,71,  72,_,_,69, 71,_,72,_,     74,_,_,_,  _,69,71,73];
const A3 = [67,_,74,71, _,72,74,_,   76,_,74,_, 71,69,_,_,   65,_,69,72, _,76,74,71,   67,_,_,_,  _,_,_,_];
const MELODY = [...A, ...A2, ...B, ...A3];
// ett ackord (grundton + treklang) per takt
const G = [43,[59,62,67]], C = [48,[60,64,67]], F = [41,[60,65,69]], D = [38,[57,62,66]], Em = [40,[59,64,67]], Am = [45,[57,60,64]];
const CHORDS = [G,C,F,G,  G,Em,F,G,  C,G,Am,D,  G,C,F,G];

const TRACKS = {
  theme: { bpm: 116, steps: MELODY.length, play(c, o, i, t, e) {
    const [root, chord] = CHORDS[Math.floor(i / 8)], s = i % 8;
    if (MELODY[i] !== null) marimba(c, o, t, MELODY[i], 0.55, 0.17);
    if (s === 0) pluck(c, o, t, root, 0.6, 0.20);
    if (s === 4) pluck(c, o, t, root + 7, 0.5, 0.15);
    if (s === 2 || s === 6) chord.forEach(n => tone(c, o, t, n, 0.16, { type: 'triangle', gain: 0.035 }));
    noise(c, o, t, s % 2 ? 0.07 : 0.035, { type: 'highpass', freq: 6000, gain: s % 2 ? 0.035 : 0.018 });
  } },
  // Forntid: liggande kvint, ramtrumma, gles pentaton flöjt, vind
  early: { bpm: 76, steps: 64, play(c, o, i, t, e) {
    if (i % 16 === 0) { [38, 45].forEach(n => tone(c, o, t, n, e * 17, { type: 'triangle', gain: 0.09, attack: 1.2 }));
      noise(c, o, t, e * 16, { freq: 350, to: 750, q: 2, gain: 0.05, attack: 2.5 }); }
    if ([0, 3, 6].includes(i % 8)) { tone(c, o, t, 40, 0.28, { gain: i % 8 ? 0.11 : 0.2, glide: 31 });
      noise(c, o, t, 0.06, { freq: 900, gain: 0.04 }); }
    const flute = { 4:[69,3], 8:[72,2], 10:[74,5], 26:[76,2], 28:[74,2], 30:[69,6], 44:[67,3], 48:[69,2], 50:[72,3], 54:[69,7] }[i];
    if (flute) { tone(c, o, t, flute[0], e * flute[1], { gain: 0.11, attack: 0.09 });
      noise(c, o, t, e * flute[1], { freq: hz(flute[0]) * 2, q: 8, gain: 0.03, attack: 0.06 }); }
  } },
  // Mellantid: dorisk lutfigur i tretakt, bordun och fjärran klocka
  middle: { bpm: 92, steps: 48, play(c, o, i, t, e) {
    const roots = [50, 50, 48, 50, 53, 48, 45, 50], r = roots[Math.floor(i / 6)];
    pluck(c, o, t, r + [0, 7, 12, 16, 12, 7][i % 6] - (i % 6 === 3 && (r === 50 || r === 45) ? 1 : 0), 0.7, i % 6 ? 0.085 : 0.15);
    if (i % 12 === 0) tone(c, o, t, 38, e * 12.5, { type: 'triangle', gain: 0.07, attack: 0.6 });
    if (i === 0 || i === 24) bell(c, o, t, 74, 0.06);
    const song = { 6:[69,4], 10:[71,2], 12:[72,6], 18:[69,6], 30:[72,3], 33:[74,3], 36:[72,2], 38:[71,4], 42:[69,6] }[i];
    if (song) tone(c, o, t, song[0], e * song[1], { type: 'triangle', gain: 0.07, attack: 0.05 });
  } },
  // Nyare tid: mjukt elpiano, urverk och gående bas
  late: { bpm: 100, steps: 64, play(c, o, i, t, e) {
    const prog = [[48,[64,67,71,74]], [45,[60,64,67,71]], [50,[60,64,65,69]], [43,[59,62,65,69]]];
    const [root, ch] = prog[Math.floor(i / 16) % 4], s = i % 16;
    if (s === 0 || s === 7) ch.forEach((n, k) => tone(c, o, t + k * 0.012, n, s ? 0.5 : 1.6, { gain: 0.045 }));
    if (s % 4 === 0) pluck(c, o, t, root + [0, 7, 9, 7][s / 4], 0.45, 0.14);
    if (i % 2 === 0) noise(c, o, t, 0.025, { freq: i % 4 ? 2600 : 3600, q: 12, gain: 0.09 });
    if (s === 10) marimba(c, o, t, ch[3] + 12, 0.6, 0.05);
    if (s === 12) marimba(c, o, t, ch[2] + 12, 0.8, 0.05);
  } },
};

/* ---- effekter: (ctx, utgång, starttid) ---- */
const FX = {
  coin:    { len: 0.5, play(c, o, t) { tone(c,o,t,83,0.09,{type:'square',gain:0.07}); tone(c,o,t+0.07,88,0.4,{type:'square',gain:0.07}); tone(c,o,t+0.07,100,0.3,{gain:0.08}); } },
  correct: { len: 0.8, play(c, o, t) { [72,76,79,84].forEach((n,k) => marimba(c,o,t+k*0.08,n,0.45,0.2)); } },
  wrong:   { len: 0.6, play(c, o, t) { tone(c,o,t,57,0.2,{type:'triangle',gain:0.2}); tone(c,o,t+0.18,53,0.38,{type:'triangle',gain:0.2,glide:52}); } },
  jump:    { len: 1.8, play(c, o, t) {
    noise(c,o,t,1.4,{freq:200,to:6000,q:4,gain:0.22,attack:0.9});
    tone(c,o,t,45,1.3,{type:'triangle',gain:0.12,attack:0.5,glide:81});
    tone(c,o,t,45,1.3,{type:'triangle',gain:0.10,attack:0.5,glide:81,detune:18});
    [86,91,93,98].forEach((n,k) => bell(c,o,t+1.15+k*0.05,n,0.06)); } },
  part:    { len: 2.2, play(c, o, t) {
    noise(c,o,t,0.12,{freq:1800,q:3,gain:0.25}); tone(c,o,t,52,0.2,{type:'square',gain:0.06});
    [[67,0.2],[71,0.34],[74,0.48]].forEach(([n,d]) => marimba(c,o,t+d,n,0.35,0.18));
    bell(c,o,t+0.66,79,0.16); [59,62,67].forEach(n => tone(c,o,t+0.66,n,1.2,{type:'triangle',gain:0.06})); } },
  button:  { len: 0.1, play(c, o, t) { tone(c,o,t,79,0.05,{type:'triangle',gain:0.1,attack:0.003}); } },
};

/* ---- mixer: musik och effekter -> huvudvolym -> kompressor ---- */
function mixer(c, level) {
  const master = c.createGain(), comp = c.createDynamicsCompressor(), music = c.createGain(), fx = c.createGain();
  comp.threshold.value = -12; comp.knee.value = 6; comp.ratio.value = 8; comp.attack.value = 0.003; comp.release.value = 0.2;
  master.gain.value = level; music.gain.value = 0.85; fx.gain.value = 1.25;
  music.connect(master); fx.connect(master); master.connect(comp).connect(c.destination);
  return { master, music, fx };
}

const KEY = 'hg-resa-ljud';

export function createSound() {
  let off = false, ctx = null, bus = null, current = null, wanted = 'theme';
  try { off = localStorage.getItem(KEY) === 'off'; } catch { /* lagringen är blockerad */ }
  const Ctx = globalThis.AudioContext ?? globalThis.webkitAudioContext;

  function stop() {
    if (!current) return;
    const { timer, gain } = current;
    clearInterval(timer);
    gain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.12);
    setTimeout(() => gain.disconnect(), 900);
    current = null;
  }

  function start() {
    if (off || !ctx || current?.id === wanted) return;
    stop();
    const track = TRACKS[wanted], gain = ctx.createGain(), e = 30 / track.bpm;
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(1, ctx.currentTime + 0.4);
    gain.connect(bus.music);
    let step = 0, next = ctx.currentTime + 0.06;
    const tick = () => {
      if (next < ctx.currentTime) next = ctx.currentTime + 0.05; // efter en paus: spela inte ikapp
      while (next < ctx.currentTime + 0.25) { track.play(ctx, gain, step, next, e); step = (step + 1) % track.steps; next += e; }
    };
    tick();
    current = { id: wanted, gain, timer: setInterval(tick, 60) };
  }

  /** Får bara anropas ur ett tryck eller en knapptryckning. */
  function unlock() {
    if (off || !Ctx) return;
    if (!ctx) { ctx = new Ctx(); bus = mixer(ctx, 0.36); }
    if (ctx.state !== 'running') ctx.resume();
    start();
  }

  document.addEventListener('visibilitychange', () => { if (ctx) document.hidden ? ctx.suspend() : ctx.resume(); });

  return {
    get off() { return off; },
    unlock,
    toggle() {
      off = !off;
      try { localStorage.setItem(KEY, off ? 'off' : 'on'); } catch { /* lagringen är blockerad */ }
      if (off) stop(); else unlock();
      return off;
    },
    music(id) { wanted = id; start(); },
    /** Sänk musiken medan ett språkklipp spelas. */
    duck(on) { if (ctx) bus.music.gain.setTargetAtTime(on ? 0.12 : 0.85, ctx.currentTime, 0.1); },
    fx(id) {
      if (off || !ctx) return;
      FX[id].play(ctx, bus.fx, ctx.currentTime + 0.01);
    },
  };
}
