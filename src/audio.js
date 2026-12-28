// Tüm sesler Web Audio ile üretilir; ses dosyası yok.
let ctx = null, master = null, muted = false;

export function unlock(onlyResume) {
  if (onlyResume === true && !ctx) return;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  if (!ctx) {
    // iOS: sessiz anahtarı açıkken de oyun sesi duyulsun
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch {}
    ctx = new AC();
    const limiter = ctx.createDynamicsCompressor();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.5;
    master.connect(limiter).connect(ctx.destination);
  }
  if (ctx.state !== 'running') ctx.resume().catch(() => {});
}

export function suspend() { if (ctx && ctx.state === 'running') ctx.suspend().catch(() => {}); }

export function setMuted(m) {
  muted = m;
  if (master) master.gain.value = m ? 0 : 0.5;
}

function tone(from, to, dur, vol, { type = 'sine', delay = 0 } = {}) {
  if (!ctx || ctx.state !== 'running' || muted) return;
  const t = ctx.currentTime + delay;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(from, t);
  o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(master);
  o.start(t);
  o.stop(t + dur + 0.02);
}

const SCALE = [523, 587, 659, 784, 880, 1047];
let lastBlow = 0;
export const blow = i => {
  if (!ctx || ctx.currentTime - lastBlow < 0.075) return; // çok musluk birlikteyken gürültü olmasın
  lastBlow = ctx.currentTime;
  const f = (310 + i * 45) * (0.9 + Math.random() * 0.3);
  tone(f, f * 1.7, 0.09, 0.09);
};
export const hit = () => tone(900, 380, 0.08, 0.22);
export const caught = n => {
  const i = n % 4;
  tone(SCALE[i], SCALE[i], 0.16, 0.3, { type: 'triangle' });
  tone(SCALE[i + 2], SCALE[i + 2], 0.28, 0.3, { type: 'triangle', delay: 0.1 });
};
export const party = () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) =>
  tone(f, f, 0.24, 0.32, { type: 'triangle', delay: 0.25 + i * 0.13 }));

// ---- Arka plan müziği: bu oyun için yazılmış 8 ölçülük neşeli döngü ----
// Sayılar MIDI notası, 0 = es; her adım sekizlik nota.
const MELODY = [
  76, 0, 79, 76, 72, 0, 74, 0,   77, 0, 81, 77, 72, 0, 0, 0,
  74, 76, 77, 74, 79, 0, 71, 0,  72, 0, 76, 0, 79, 0, 0, 0,
  81, 0, 79, 76, 72, 0, 76, 0,   77, 79, 81, 0, 77, 0, 72, 0,
  74, 0, 79, 77, 76, 0, 74, 0,   72, 0, 67, 0, 72, 0, 0, 0,
];
const CHORDS = [[48, 64, 67], [53, 65, 69], [55, 62, 67], [48, 64, 67], [57, 64, 69], [53, 65, 69], [55, 62, 65], [48, 64, 67]];
const STEP = 60 / 108 / 2;
const MUSIC = 0.11; // müzik yüksekliği; efektlerin altında kalmalı
const hz = n => 440 * 2 ** ((n - 69) / 12);
let step = 0, nextAt = 0;

// Her karede çağrılır, önümüzdeki çeyrek saniyenin notalarını sıraya koyar
export function music() {
  if (!ctx || ctx.state !== 'running') return;
  if (nextAt < ctx.currentTime) nextAt = ctx.currentTime + 0.05;
  while (nextAt < ctx.currentTime + 0.25) {
    const delay = nextAt - ctx.currentTime, n = MELODY[step], i = step % 8, ch = CHORDS[step >> 3];
    if (n) {
      tone(hz(n), hz(n), 0.42, MUSIC, { delay });
      tone(hz(n + 12), hz(n + 12), 0.14, MUSIC * 0.3, { delay }); // ksilofon tınısı
    }
    if (i === 0 || i === 4) tone(hz(ch[0]), hz(ch[0]), 0.4, MUSIC * 0.9, { type: 'triangle', delay });
    if (i === 2 || i === 6) for (const c of ch.slice(1)) tone(hz(c), hz(c), 0.18, MUSIC * 0.35, { type: 'triangle', delay });
    step = (step + 1) % MELODY.length;
    nextAt += STEP;
  }
}
