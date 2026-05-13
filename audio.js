// ===================== AUDIO SYSTEM =====================
let ac = null;
function getAC() {
  if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)();
  return ac;
}
function beep(freq, dur, type = 'square', vol = 0.15, delay = 0) {
  try {
    const a = getAC();
    const o = a.createOscillator(), g = a.createGain();
    o.connect(g); g.connect(a.destination);
    o.type = type; o.frequency.value = freq;
    const t = a.currentTime + delay;
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.start(t); o.stop(t + dur);
  } catch(e) {}
}

function sfxJump()    { beep(280,0.08); beep(400,0.08,undefined,undefined,0.07); }
function sfxCoin()    { beep(900,0.04); beep(1100,0.08,undefined,undefined,0.05); }
function sfxStomp()   { beep(80,0.1,'sawtooth',0.35); }
function sfxHurt()    { beep(120,0.25,'sawtooth',0.3); }
function sfxBox()     { beep(350,0.05); beep(550,0.08,undefined,undefined,0.06); }
function sfxVictory() {
  [523,659,784,1047,1319].forEach((f,i) => beep(f,0.3,'square',0.15,i*0.13));
}
function sfxReveal(color) {
  const base = color === 'blue' ? 300 : 350;
  for (let i = 0; i < 8; i++) beep(base + i*80, 0.4, 'square', 0.12, i*0.08);
}

// Simple background music
let musicInterval = null;
const MELODY = [
  [523,200],[587,200],[659,200],[698,200],[784,300],
  [698,200],[659,200],[587,400],[523,400],
  [659,200],[784,200],[880,200],[784,200],[659,300],
  [587,200],[523,600]
];
let melIdx = 0;
function startMusic() {
  if (musicInterval) return;
  function tick() {
    const [f, d] = MELODY[melIdx % MELODY.length];
    beep(f, d/1000 * 0.9, 'square', 0.06);
    melIdx++;
    musicInterval = setTimeout(tick, d);
  }
  tick();
}
function stopMusic() {
  if (musicInterval) { clearTimeout(musicInterval); musicInterval = null; }
}

// Dramatic suspense music
let suspenseInterval = null;
function startSuspenseMusic() {
  stopMusic();
  const notes = [220,233,247,220,196,208,220,196];
  let i = 0;
  function tick() {
    beep(notes[i % notes.length], 0.4, 'sine', 0.1);
    i++;
    suspenseInterval = setTimeout(tick, 350);
  }
  tick();
}
function stopSuspenseMusic() {
  if (suspenseInterval) { clearTimeout(suspenseInterval); suspenseInterval = null; }
}
