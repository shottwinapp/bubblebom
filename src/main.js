import * as snd from './audio.js';
import { initUI, setResumable, show, showPause, store } from './ui.js';
import { t as tr } from './i18n.js';
import { ANIMALS, SPRITE, TRUNK, makeSprites, drawBackground, elephant, star, circle } from './art.js';

import { SCENES, bush } from './scenes.js';

// ---- Ayarlar: oyunun hissini değiştirmek için buraya bak (modlara özel olanlar scenes.js içinde) ----
const CFG = {
  fireEvery: 0.13,        // basılı tutarken baloncuk aralığı (sn)
  bubbleSpeed: 400,
  angles: [-1.25, 0.1],   // alttaki musluğun en yukarı ve en aşağı açısı (üsttekiler bunun aynası)
  visibleFirst: 1.2,      // hayvan ekranda bu kadar saniye görünmeden vurulamaz
  extraHits: 1,           // her hayvan için fazladan baloncuk (artır = zorlaşır)
  assist: 7,              // nişan yardımı (0 = kapalı)
  assistRange: 110,
  partyEvery: 10,         // kaç hayvanda bir kutlama (çok oyuncuda iki katı)
};
const H = 400;            // dünya yüksekliği sabit, genişlik ekrana göre değişir
const COLORS = [
  { main: '#7fb4e8', dark: '#5a90c9', ear: '#b9d8f7', btn: '#2279c4', deep: '#155388', tint: '#8fe0ff' },
  { main: '#f59ac0', dark: '#d9709d', ear: '#ffd0e2', btn: '#d23c80', deep: '#99245a', tint: '#ffb0e0' },
  { main: '#ffb45e', dark: '#e0893a', ear: '#ffdcae', btn: '#c7590a', deep: '#8f3d03', tint: '#ffd08a' },
  { main: '#b79be8', dark: '#9072c8', ear: '#dccdf8', btn: '#7a4cc9', deep: '#533091', tint: '#cdb0ff' },
];
// Hangi köşe (T/B = üst/alt, L/R = sol/sağ) hangi oyuncunun: [köşe, oyuncu]
const MODES = {
  1: [['BL', 0], ['BR', 0]],
  2: [['TL', 0], ['BL', 0], ['TR', 1], ['BR', 1]],
  3: [['BL', 0], ['BR', 1], ['TL', 2]],
  4: [['BL', 0], ['BR', 1], ['TL', 2], ['TR', 3]],
};

const $ = id => document.getElementById(id);
const app = $('app'), canvas = $('game'), ctx = canvas.getContext('2d');
const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

let W = 800, scale = 1, px = 1, rotated = false, sprites = null, bg = null;
let river = { l: 260, r: 540 };
let running = false, time = 0, spawnT = 0, total = 0, partyT = 0;
let targets = [], bubbles = [], bits = [], stars = [];
let scene = SCENES[0], demo = true, look = ''; // demo: menü arkasında hayvanlar gezinsin
let mode = 1, players = [], taps = []; // taps: musluklar

function setMode(n, scores = []) {
  mode = n;
  players = Array.from({ length: n }, (_, i) => ({ i, score: scores[i] || 0, bump: 0, sx: 0, sy: 0 }));
  taps = MODES[n].map(([corner, owner]) => ({
    corner, owner, top: corner[0] === 'T', dir: corner[1] === 'L' ? 1 : -1,
    pointer: null, held: false, knob: 0.5, angle: corner[0] === 'T' ? 0.57 : -0.57, cool: 0, puff: 0,
  }));
  total = players.reduce((s, p) => s + p.score, 0);
  stars = []; bits = []; partyT = 0;
  resetField();
}
function setScene(id) {
  scene = SCENES.find(s => s.id === id) || SCENES[0];
  store.set('scene', scene.id);
  resetField();
}
function resetField() {
  targets = []; bubbles = []; spawnT = scene.every;
  layout();
  scene.first.forEach(y => spawn(y));
  draw();
}

// Muslukları köşelere, puanları yanlarına yerleştir
function placeTaps(inL, inR) {
  const big = mode === 1, size = big ? 1 : 0.82;
  for (const p of taps) {
    p.size = size;
    p.r = big ? 43 : 34;
    p.y0 = big ? 218 : p.top ? 46 : 260;   // tuşun gidebildiği en üst / en alt
    p.y1 = big ? 334 : p.top ? 134 : 346;
    const off = p.r + 18, gap = big ? 92 : 80;
    p.bx = p.dir > 0 ? inL + off : W - inR - off;
    p.x = p.bx + p.dir * gap;
    p.y = p.top ? 78 : 322;
    const pl = players[p.owner];
    if (mode === 1) { if (p.dir > 0) { pl.sx = p.x; pl.sy = 36; } }
    else { pl.sx = p.x; pl.sy = mode === 2 ? 200 : p.top ? 170 : 226; }
  }
}

// ---- Ekran ----
function layout() {
  const vw = window.innerWidth, vh = window.innerHeight;
  if (!vw || !vh) return;
  // Telefon dik duruyorsa (dönüş kilidi açıksa da) oyunu yan çevirerek göster
  rotated = vh > vw;
  const w = rotated ? vh : vw, h = rotated ? vw : vh;
  app.style.width = w + 'px';
  app.style.height = h + 'px';
  app.style.transform = rotated ? `translateX(${vw}px) rotate(90deg)` : 'none';

  const s = getComputedStyle($('safe'));
  const inset = side => parseFloat(s['padding' + side]) || 0;
  scale = h / H;
  W = w / scale;
  const inL = inset(rotated ? 'Top' : 'Left') / scale, inR = inset(rotated ? 'Bottom' : 'Right') / scale;

  const dpr = Math.min(window.devicePixelRatio || 1, 2); // eski telefonlarda akıcı kalsın
  const newPx = scale * dpr;
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);

  app.style.setProperty('--u', scale + 'px');

  placeTaps(inL, inR);
  const edge = Math.max(...taps.map(p => (p.dir > 0 ? p.x : W - p.x)));
  const old = river, half = Math.min(185, W / 2 - edge - 45);
  river = { l: W / 2 - half, r: W / 2 + half };
  for (const t of targets) t.x = river.l + (t.x - old.l) / (old.r - old.l) * (river.r - river.l);

  if (newPx !== px || look !== scene.look) { px = newPx; look = scene.look; sprites = makeSprites(px, COLORS.map(c => c.tint), look); }
  bg = document.createElement('canvas');
  bg.width = canvas.width; bg.height = canvas.height;
  const c = bg.getContext('2d');
  c.scale(px, px);
  const used = MODES[mode].map(m => m[0]);
  const trees = [['TL', inL + 34], ['TR', W - inR - 34]].filter(q => !used.includes(q[0])).map(q => [q[1], 84]);
  drawBackground(c, W, H, river.l, river.r, trees, scene.ground);
  draw();
}

// ---- Dokunma: ekran, musluklara göre bölgelere ayrılır ----
function toWorld(e) {
  return rotated
    ? { x: e.clientY / scale, y: (window.innerWidth - e.clientX) / scale }
    : { x: e.clientX / scale, y: e.clientY / scale };
}
function tapAt(w) {
  const side = taps.filter(p => p.dir === (w.x < W / 2 ? 1 : -1));
  return side.length === 1 ? side[0] : side.find(p => p.top === w.y < H / 2);
}
function aim(p, y) { p.knob = clamp((y - p.y0) / (p.y1 - p.y0), 0, 1); }

canvas.addEventListener('pointerdown', e => {
  if (!running) return;
  snd.unlock();
  const w = toWorld(e), p = tapAt(w);
  if (p.held) return;          // o musluk zaten basılı; ikinci parmak karıştırmasın
  p.pointer = e.pointerId; p.held = true;
  try { canvas.setPointerCapture(e.pointerId); } catch {}
  aim(p, w.y);
  if (p.cool <= 0) fire(p);    // kısa dokunuş da mutlaka baloncuk çıkarsın
});
canvas.addEventListener('pointermove', e => {
  const p = taps.find(q => q.held && q.pointer === e.pointerId);
  if (p) aim(p, toWorld(e).y);
});
const release = e => {
  snd.unlock();
  for (const p of taps) if (p.pointer === e.pointerId) { p.held = false; p.pointer = null; }
};
for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) canvas.addEventListener(n, release);
// iOS büyüteç, çift dokunma ve yakınlaştırma engeli
for (const n of ['touchstart', 'touchmove', 'touchend']) canvas.addEventListener(n, e => e.preventDefault(), { passive: false });
for (const n of ['gesturestart', 'contextmenu', 'dblclick']) document.addEventListener(n, e => e.preventDefault());

// Bilgisayarda denemek için: W/S + D (sol alt), yukarı/aşağı + sol ok (sağ alt)
const keys = new Set();
addEventListener('keydown', e => { if (running && e.key.startsWith('Arrow')) e.preventDefault(); keys.add(e.code); });
addEventListener('keyup', e => keys.delete(e.code));
function keyboard(dt) {
  const map = { BL: ['KeyW', 'KeyS', 'KeyD'], BR: ['ArrowUp', 'ArrowDown', 'ArrowLeft'] };
  for (const p of taps) {
    if (p.pointer !== null || !map[p.corner]) continue;
    const [u, d, f] = map[p.corner];
    if (keys.has(u)) p.knob = clamp(p.knob - dt, 0, 1);
    if (keys.has(d)) p.knob = clamp(p.knob + dt, 0, 1);
    p.held = keys.has(f);
  }
}

// ---- Oyun ----
function spawn(y) {
  const place = scene.spawn(river, targets, y || undefined);
  if (!place) return;
  const all = ANIMALS.map((_, i) => i), fresh = all.filter(i => !targets.some(t => t.kind === i));
  const pool = fresh.length ? fresh : all; // hepsi ekrandaysa tekrar serbest
  const kind = pool[Math.floor(Math.random() * pool.length)], a = ANIMALS[kind];
  targets.push({
    kind, r: Math.max(a.r, place.rMin || 0), hp: a.hp + CFG.extraHits, hits: 0, seen: 0, age: 0, on: false, s: 1, a: 1,
    ph: rand(0, 6), squash: 0, caught: 0, by: 0, ...place,
  });
}

const HOLD = 0.8, FLY = 2.1; // yakalanan hayvan: yerinde bekleme, toplam süre (sn)
function updateTargets(dt) {
  spawnT -= dt;
  if (spawnT <= 0 && targets.filter(t => !t.caught).length < scene.max(river)) { spawn(); spawnT = scene.every; }
  targets = targets.filter(t => {
    t.squash = Math.max(0, t.squash - dt * 5);
    if (!t.caught) {
      t.age += dt;
      const stays = scene.move(t, dt, river, targets);
      if (t.on) t.seen += dt;
      return stays;
    }
    // önce yerinde büyüsün ki çocuk kimi yakaladığını görsün, sonra uçsun
    t.caught += dt;
    if (t.caught > HOLD) { t.y -= 95 * dt; t.x += Math.sin(t.caught * 6) * 26 * dt; }
    return t.caught < FLY;
  });
}

function fire(p) {
  p.cool = CFG.fireEvery; p.puff = 1;
  const a = p.angle + rand(-0.05, 0.05);
  bubbles.push({
    x: p.x + p.dir * Math.cos(p.angle) * TRUNK * p.size, y: p.y + Math.sin(p.angle) * TRUNK * p.size,
    vx: p.dir * Math.cos(a) * CFG.bubbleSpeed, vy: Math.sin(a) * CFG.bubbleSpeed,
    r: rand(9, 15), age: 0, side: p.owner,
  });
  snd.blow(p.owner);
}

function splash(x, y, n, colors) {
  for (let i = 0; i < n; i++) {
    const a = rand(0, 6.28), v = rand(40, 150);
    bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 120, r: rand(2, 5), life: rand(0.3, 0.6), col: colors[i % colors.length] });
  }
}

function catchTarget(t, side) {
  t.caught = 0.001; t.by = side;
  const p = players[side];
  p.score++; total++;
  stars.push({ x0: t.x, y0: t.y, side, t: 0 });
  splash(t.x, t.y, 14, ['#fff', '#bdf0ff', '#ffe066']);
  snd.caught(total);
  if (total % (CFG.partyEvery * (mode > 1 ? 2 : 1)) === 0) {
    partyT = 3;
    snd.party();
    for (let i = 0; i < 70; i++) bits.push({
      x: rand(0, W), y: rand(-120, -5), vx: rand(-20, 20), vy: rand(90, 190), g: 0, r: rand(4, 7), life: rand(2.2, 3.4),
      col: ['#ff6b6b', '#ffd43b', '#69db7c', '#4dabf7', '#da77f2'][i % 5],
    });
  }
}

function update(dt) {
  time += dt;
  keyboard(dt);
  partyT = Math.max(0, partyT - dt);
  for (const p of players) p.bump = Math.max(0, p.bump - dt * 3);
  const [up, down] = CFG.angles;
  for (const p of taps) {
    const want = p.top ? -down + (down - up) * p.knob : up + (down - up) * p.knob;
    p.angle += (want - p.angle) * Math.min(1, dt * 16);
    p.cool -= dt;
    p.puff = Math.max(0, p.puff - dt * 7);
    if (p.held && p.cool <= 0) fire(p);
  }

  updateTargets(dt);

  // Sadece ekranda iyice görünmüş hayvanlar vurulabilir
  const visible = t => !t.caught && t.on && t.seen >= CFG.visibleFirst && t.y > 0 && t.y < H;
  for (const b of bubbles) {
    b.age += dt;
    const live = targets.filter(visible);
    // Nişan yardımı: yakındaki hayvana doğru hafifçe kıvrıl
    let best = null, bd = CFG.assistRange;
    for (const t of live) {
      const d = Math.hypot(t.x - b.x, t.y - b.y);
      if ((t.x - b.x) * b.vx > 0 && d < bd) { bd = d; best = t; }
    }
    if (best) b.vy += (best.y - b.y) * CFG.assist * dt * 6;
    b.vy = clamp(b.vy, -CFG.bubbleSpeed, CFG.bubbleSpeed);
    b.x += b.vx * dt;
    b.y += (b.vy + Math.sin(b.age * 14 + b.r) * 22) * dt;
    const t = live.find(q => Math.hypot(q.x - b.x, q.y - b.y) < q.r * q.s + b.r);
    if (t) {
      b.dead = true; t.hp--; t.hits++; t.squash = 1;
      splash(b.x, b.y, 5, ['#fff', '#d6f6ff']);
      snd.hit();
      if (t.hp <= 0) catchTarget(t, b.side);
    } else if (b.y < -20 || b.y > H + 20 || (b.vx > 0 ? b.x > river.r + 10 : b.x < river.l - 10)) {
      b.dead = true;
      splash(b.x, b.y, 3, ['#ffffffb0']);
    }
  }
  bubbles = bubbles.filter(b => !b.dead);

  for (const s of stars) {
    s.t += dt * 1.5;
    if (s.t >= 1) players[s.side].bump = 1;
  }
  stars = stars.filter(s => s.t < 1);
  for (const b of bits) { b.life -= dt; b.vy += b.g * dt; b.x += b.vx * dt; b.y += b.vy * dt; }
  bits = bits.filter(b => b.life > 0);
}

// ---- Çizim ----
function sprite(img, x, y, sx, sy = sx, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sx, sy);
  ctx.drawImage(img, -SPRITE / 2, -SPRITE / 2, SPRITE, SPRITE);
  ctx.restore();
}

function drawRainbow() {
  const a = Math.min(1, partyT, (3 - partyT) * 3);
  ctx.save(); ctx.globalAlpha = a * 0.75; ctx.lineWidth = 13;
  ['#ff6b6b', '#ffa94d', '#ffe066', '#69db7c', '#4dabf7', '#b197fc'].forEach((c, i) => {
    ctx.beginPath(); ctx.arc(W / 2, H * 0.95, 320 - i * 13, Math.PI, Math.PI * 2); ctx.strokeStyle = c; ctx.stroke();
  });
  ctx.restore();
}

const FONT = 'ui-rounded, "Arial Rounded MT Bold", system-ui, sans-serif';
function label(text, x, y, size, color, align) {
  ctx.font = `700 ${size}px ${FONT}`;
  ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  ctx.lineWidth = size * 0.26; ctx.strokeStyle = '#fff'; ctx.strokeText(text, x, y);
  ctx.fillStyle = color; ctx.fillText(text, x, y);
}

function drawTap(p) {
  const col = COLORS[p.owner], y = p.y0 + p.knob * (p.y1 - p.y0), x = p.bx, r = p.r;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(x, p.y0); ctx.lineTo(x, p.y1);
  ctx.strokeStyle = '#ffffff70'; ctx.lineWidth = r * 2 + 10; ctx.stroke();
  // yukarı/aşağı okları
  ctx.strokeStyle = col.btn; ctx.lineWidth = 6;
  for (const [ay, s] of [[p.y0 - r * 0.6, -1], [p.y1 + r * 0.6, 1]]) {
    ctx.beginPath(); ctx.moveTo(x - 10, ay - s * 5); ctx.lineTo(x, ay + s * 5); ctx.lineTo(x + 10, ay - s * 5); ctx.stroke();
  }
  const push = p.held ? 4 : 0, k = r / 43;
  circle(ctx, x, y + 5, r, col.deep);
  circle(ctx, x, y + push, r, col.btn);
  sprite(sprites.bubbles[p.owner], x - 5 * k, y + push + 4 * k, 0.36 * k);
  sprite(sprites.bubbles[p.owner], x + 17 * k, y + push - 16 * k, 0.17 * k);
  if (mode > 1) label(`${tr('player')} ${p.owner + 1}`, x, p.y1 + r + 11, 13, col.deep, 'center');
}

function drawScore(p) {
  const s = (mode === 1 ? 1 : 0.85) * (1 + p.bump * 0.35);
  ctx.save(); ctx.translate(p.sx, p.sy); ctx.scale(s, s);
  star(ctx, -26, 0, 18);
  label(p.score, -1, 2, 32, COLORS[p.i].deep, 'left');
  ctx.restore();
}

function drawTarget(t) {
  if (t.a <= 0) return;
  const q = Math.sin(t.squash * Math.PI) * 0.14, s = t.s;
  ctx.globalAlpha = t.a;
  sprite(sprites.animals[t.kind][0], t.x, t.y + Math.sin(time * 2 + t.ph) * 3, s * (1 + q), s * (1 - q), Math.sin(time * 1.6 + t.ph) * 0.07);
  // üstünde biriken köpükler: kaç kez vurulduğu görünsün
  for (let i = 0; i < t.hits; i++) sprite(sprites.bubbles[0], t.x + [-27, 27, 0, -14][i] * s, t.y + [8, 2, 20, -30][i] * s, 0.24);
  ctx.globalAlpha = 1;
}
function drawCaught(t) {
  const k = Math.min(1, t.caught * 5), grow = t.s * (1 + 0.2 * Math.min(1, t.caught * 3));
  ctx.globalAlpha = clamp((FLY - t.caught) * 2.5, 0, 1);
  sprite(sprites.animals[t.kind][1], t.x, t.y, (1 - 0.12 * k) * grow, undefined, Math.sin(t.caught * 7) * 0.15);
  sprite(sprites.bubbles[t.by], t.x, t.y, 0.95 * k * grow);
  ctx.globalAlpha = 1;
}

function draw() {
  if (!bg) return;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(bg, 0, 0);
  ctx.setTransform(px, 0, 0, px, 0, 0);
  scene.live(ctx, river, time);
  if (partyT > 0) drawRainbow();

  const live = targets.filter(t => !t.caught);
  if (scene.spots) {
    // çalılar arkadan öne: önce hayvan, sonra önündeki çalı
    scene.spots(river).forEach((p, i) => {
      const t = live.find(q => q.spot === i);
      if (t) drawTarget(t);
      bush(ctx, p.x, p.y, t && t.age < 0.8 ? Math.sin(t.age * 40) * 0.09 : 0);
    });
  } else live.forEach(drawTarget);
  for (const t of targets) if (t.caught) drawCaught(t);
  for (const p of taps) elephant(ctx, p.x, p.y, p.dir, p.size, p.angle, p.puff, COLORS[p.owner]);
  for (const b of bubbles) sprite(sprites.bubbles[b.side], b.x, b.y, b.r / 58 * Math.min(1, 0.4 + b.age * 5));
  for (const b of bits) { ctx.globalAlpha = Math.min(1, b.life * 3); circle(ctx, b.x, b.y, b.r, b.col); }
  ctx.globalAlpha = 1;
  for (const s of stars) {
    const p = players[s.side], e = s.t * s.t * (3 - 2 * s.t);
    star(ctx, s.x0 + (p.sx - 26 - s.x0) * e, s.y0 + (p.sy - s.y0) * e - Math.sin(e * Math.PI) * 40, 18);
  }
  taps.forEach(drawTap);
  players.forEach(drawScore);
}

let last = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000 || 0);
  last = now;
  if (running) update(dt); else { time += dt; if (demo) updateTargets(dt); }
  draw();
  snd.music();
  requestAnimationFrame(frame);
}

// ---- Başlangıç, ses, ekranı açık tutma ----
const standalone = matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches || navigator.standalone === true;
let wake = null;
async function keepAwake() {
  try { wake = await navigator.wakeLock?.request('screen'); } catch {}
}
async function goFullscreen() {
  if (!matchMedia('(pointer: coarse)').matches) return;
  try {
    if (!standalone && !document.fullscreenElement) await document.documentElement.requestFullscreen?.({ navigationUI: 'hide' });
    await screen.orientation?.lock?.('landscape');
  } catch {} // iPhone Safari desteklemez; oyun yine çalışır
}

// ---- Oyunun durumu: başla, durdur, devam et ----
function save() { store.set('game', JSON.stringify({ mode, scores: players.map(p => p.score) })); }
function loadSaved() {
  try {
    const g = JSON.parse(store.get('game'));
    if (MODES[g.mode] && g.scores.length === g.mode && g.scores.every(n => Number.isInteger(n) && n >= 0)) return g;
  } catch {}
  return null;
}
function play() {
  show(null);
  running = true; demo = false;
  // Android geri tuşu oyundan çıkarmasın, durdurma penceresini açsın
  if (!history.state?.playing) history.pushState({ playing: true }, '');
  save(); setResumable(true);
  keepAwake(); goFullscreen();
}
function pause() {
  if (!running) return;
  running = false;
  letGo(); save();
  showPause(players.map(p => p.score), COLORS);
}
function letGo() { for (const p of taps) { p.held = false; p.pointer = null; } keys.clear(); }

scene = SCENES.find(s => s.id === store.get('scene')) || SCENES[0];
initUI({
  colors: COLORS,
  onPlayers: n => { setMode(n); play(); },
  onResume: play,
  onPause: pause,
  onHome: () => { demo = true; show('home'); },
  scenes: SCENES, scene: scene.id, onScene: setScene,
});
addEventListener('popstate', pause);
addEventListener('blur', letGo);
document.addEventListener('visibilitychange', () => {
  letGo();
  if (document.hidden) { if (running) save(); snd.suspend(); }
  else { snd.unlock(true); if (running) keepAwake(); }
});

const iOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
$('hint').hidden = !iOS || standalone;
let installEvent = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvent = e; $('install').hidden = false; });
$('install').addEventListener('click', () => { installEvent?.prompt(); $('install').hidden = true; });

addEventListener('resize', layout);
addEventListener('orientationchange', () => setTimeout(layout, 300)); // iOS ölçüleri geç günceller
const saved = loadSaved();
setMode(saved?.mode || 1, saved?.scores);
setResumable(!!saved);
requestAnimationFrame(frame);

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
if (new URLSearchParams(location.search).has('debug')) {
  window.game = { CFG, update, draw, state: () => ({ W, river, rotated, total, mode, scene, look, demo, players, taps, targets, bubbles, bits, running }) };
}
