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
let step = 0, nextAt = 0, ducked = 1; // ducked: müzik kısma katsayısı

// Her karede çağrılır, önümüzdeki çeyrek saniyenin notalarını sıraya koyar
export function music() {
  if (!ctx || ctx.state !== 'running') return;
  if (nextAt < ctx.currentTime) nextAt = ctx.currentTime + 0.05;
  while (nextAt < ctx.currentTime + 0.25) {
    const vol = MUSIC * ducked, delay = nextAt - ctx.currentTime, n = MELODY[step], i = step % 8, ch = CHORDS[step >> 3];
    if (n) {
      tone(hz(n), hz(n), 0.42, vol, { delay });
      tone(hz(n + 12), hz(n + 12), 0.14, vol * 0.3, { delay }); // ksilofon tınısı
    }
    if (i === 0 || i === 4) tone(hz(ch[0]), hz(ch[0]), 0.4, vol * 0.9, { type: 'triangle', delay });
    if (i === 2 || i === 6) for (const c of ch.slice(1)) tone(hz(c), hz(c), 0.18, vol * 0.35, { type: 'triangle', delay });
    step = (step + 1) % MELODY.length;
    nextAt += STEP;
  }
}

// ---- Sesli okuma: cihazın kendi sesiyle, seçili dilde ----
const LOCALE = { tr: 'tr-TR', en: 'en-US', de: 'de-DE', fr: 'fr-FR', es: 'es-ES', it: 'it-IT', ru: 'ru-RU', ar: 'ar-SA' };
const synth = window.speechSynthesis;
let primed = false, current = null; // current: bazı tarayıcılar okunan nesneyi erken siler
synth?.getVoices(); // liste geç dolar, önceden iste

// iOS ilk okumayı ancak bir dokunuş sırasında kabul eder
export function primeSpeech() {
  if (primed || !synth) return;
  primed = true;
  const u = new SpeechSynthesisUtterance(' ');
  u.volume = 0;
  synth.speak(u);
}
export function hush() { ducked = 1; synth?.cancel(); }
// done: okuma bitince veya okunamıyorsa çağrılır
export function say({ text, lang }, done) {
  if (!synth || muted) return done();
  const voices = synth.getVoices(), mine = voices.filter(v => v.lang.toLowerCase().startsWith(lang));
  if (voices.length && !mine.length) return done(); // bu dilde ses yok: yanlış aksanla okutma
  synth.cancel();
  const u = current = new SpeechSynthesisUtterance(text);
  u.lang = LOCALE[lang];
  const v = mine.find(x => x.localService && x.lang.replace('_', '-') === u.lang) || mine.find(x => x.localService) || mine[0];
  if (v) u.voice = v;
  u.rate = 0.85; u.pitch = 1.15;
  ducked = 0.25; // okurken müzik kısılsın
  u.onend = u.onerror = () => { if (current === u) { ducked = 1; done(); } };
  synth.speak(u);
}
export const stick = () => { tone(700, 1100, 0.1, 0.25); tone(1320, 1320, 0.22, 0.22, { type: 'triangle', delay: 0.09 }); };
