import * as snd from './audio.js';
import { ANIMALS, SPRITE, TRUNK, makeSprites, drawBackground, elephant, star, circle } from './art.js';

// ---- Ayarlar: oyunun hissini değiştirmek için buraya bak ----
const CFG = {
  maxTargets: 6,          // aynı anda nehirdeki hayvan
  spawnEvery: 0.55,       // saniye
  targetSpeed: [20, 36],  // hayvanların akış hızı
  fireEvery: 0.13,        // basılı tutarken baloncuk aralığı (sn)
  bubbleSpeed: 400,
  maxAngle: 1.0,          // radyan, yukarı/aşağı en fazla dönüş
  aimTravel: 95,          // parmağın tam dönüş için kayacağı mesafe
  assist: 7,              // nişan yardımı (0 = kapalı)
  assistRange: 110,
  partyEvery: 10,         // kaç hayvanda bir kutlama
};
const H = 400;            // dünya yüksekliği sabit, genişlik ekrana göre değişir
const COLORS = [
  { main: '#7fb4e8', dark: '#5a90c9', ear: '#b9d8f7', btn: '#2f8fe0', deep: '#1c68ab' },
  { main: '#f59ac0', dark: '#d9709d', ear: '#ffd0e2', btn: '#f0569a', deep: '#b93270' },
];

const $ = id => document.getElementById(id);
const app = $('app'), canvas = $('game'), ctx = canvas.getContext('2d');
const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

let W = 800, scale = 1, px = 1, rotated = false, sprites = null, bg = null;
let river = { l: 260, r: 540 };
let running = false, time = 0, spawnT = 0, total = 0, partyT = 0;
let targets = [], bubbles = [], bits = [], stars = [];
const players = [0, 1].map(i => ({
  i, dir: i ? -1 : 1, x: 0, y: H / 2, bx: 0, by: H / 2,
  pointer: null, held: false, knob: 0, angle: 0, cool: 0, puff: 0, score: 0, bump: 0,
}));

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

  const [a, b] = players;
  a.bx = inL + 60; b.bx = W - inR - 60;
  a.x = a.bx + 96; b.x = b.bx - 96;
  const old = river;
  const half = Math.min(185, W / 2 - Math.max(a.x, W - b.x) - 45);
  river = { l: W / 2 - half, r: W / 2 + half };
  for (const t of targets) t.x = river.l + (t.x - old.l) / (old.r - old.l) * (river.r - river.l);

  if (newPx !== px || !sprites) { px = newPx; sprites = makeSprites(px); }
  bg = document.createElement('canvas');
  bg.width = canvas.width; bg.height = canvas.height;
  const c = bg.getContext('2d');
  c.scale(px, px);
  drawBackground(c, W, H, river.l, river.r);
  draw();
}

// ---- Dokunma: ekranın sol yarısı sol oyuncu, sağ yarısı sağ oyuncu ----
function toWorld(e) {
  return rotated
    ? { x: e.clientY / scale, y: (window.innerWidth - e.clientX) / scale }
    : { x: e.clientX / scale, y: e.clientY / scale };
}
function aim(p, y) { p.knob = clamp((y - p.by) / CFG.aimTravel, -1, 1); }

canvas.addEventListener('pointerdown', e => {
  if (!running) return;
  snd.unlock();
  const w = toWorld(e), p = players[w.x < W / 2 ? 0 : 1];
  if (p.held) return;          // o taraf zaten basılı; ikinci parmak karıştırmasın
  p.pointer = e.pointerId; p.held = true;
  try { canvas.setPointerCapture(e.pointerId); } catch {}
  aim(p, w.y);
  if (p.cool <= 0) fire(p);    // kısa dokunuş da mutlaka baloncuk çıkarsın
});
canvas.addEventListener('pointermove', e => {
  const p = players.find(q => q.held && q.pointer === e.pointerId);
  if (p) aim(p, toWorld(e).y);
});
const release = e => {
  snd.unlock();
  for (const p of players) if (p.pointer === e.pointerId) { p.held = false; p.pointer = null; }
};
for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) canvas.addEventListener(n, release);
// iOS büyüteç, çift dokunma ve yakınlaştırma engeli
for (const n of ['touchstart', 'touchmove', 'touchend']) canvas.addEventListener(n, e => e.preventDefault(), { passive: false });
for (const n of ['gesturestart', 'contextmenu', 'dblclick']) document.addEventListener(n, e => e.preventDefault());

// Bilgisayarda denemek için: W/S + D (sol), yukarı/aşağı + sol ok (sağ)
const keys = new Set();
addEventListener('keydown', e => { if (e.key.startsWith('Arrow')) e.preventDefault(); keys.add(e.code); });
addEventListener('keyup', e => keys.delete(e.code));
function keyboard(dt) {
  const map = [['KeyW', 'KeyS', 'KeyD'], ['ArrowUp', 'ArrowDown', 'ArrowLeft']];
  players.forEach((p, i) => {
    if (p.pointer !== null) return;
    const [u, d, f] = map[i];
    if (keys.has(u)) p.knob = clamp(p.knob - 2 * dt, -1, 1);
    if (keys.has(d)) p.knob = clamp(p.knob + 2 * dt, -1, 1);
    p.held = keys.has(f);
  });
}

// ---- Oyun ----
function spawn(y = -55) {
  for (let tries = 0; tries < 8; tries++) {
    const x = rand(river.l + 45, river.r - 45);
    if (targets.some(t => !t.caught && Math.hypot(t.x - x, t.y - y) < 92)) continue;
    const all = ANIMALS.map((_, i) => i), fresh = all.filter(i => !targets.some(t => t.kind === i));
    const pool = fresh.length ? fresh : all; // hepsi ekrandaysa tekrar serbest
    const kind = pool[Math.floor(Math.random() * pool.length)];
    const a = ANIMALS[kind];
    targets.push({ kind, x, y, r: a.r, hp: a.hp, v: rand(...CFG.targetSpeed), settle: rand(30, 230), ph: rand(0, 6), squash: 0, caught: 0, by: 0 });
    return;
  }
}

function fire(p) {
  p.cool = CFG.fireEvery; p.puff = 1;
  const a = p.angle + rand(-0.05, 0.05);
  bubbles.push({
    x: p.x + p.dir * Math.cos(p.angle) * TRUNK, y: p.y + Math.sin(p.angle) * TRUNK,
    vx: p.dir * Math.cos(a) * CFG.bubbleSpeed, vy: Math.sin(a) * CFG.bubbleSpeed,
    r: rand(9, 15), age: 0, side: p.i,
  });
  snd.blow(p.i);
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
  if (total % CFG.partyEvery === 0) {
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
  for (const p of players) {
    p.angle += (p.knob * CFG.maxAngle - p.angle) * Math.min(1, dt * 16);
    p.cool -= dt;
    p.puff = Math.max(0, p.puff - dt * 7);
    p.bump = Math.max(0, p.bump - dt * 3);
    if (p.held && p.cool <= 0) fire(p);
  }

  spawnT -= dt;
  if (spawnT <= 0 && targets.filter(t => !t.caught).length < CFG.maxTargets) { spawn(); spawnT = CFG.spawnEvery; }

  for (const t of targets) {
    t.squash = Math.max(0, t.squash - dt * 5);
    if (t.caught) { t.caught += dt; t.y -= 75 * dt; t.x += Math.sin(t.caught * 6) * 26 * dt; }
    else {
      // Kendi durağına kadar hızlı gelsin (önü doluysa beklesin), sonra yavaş aksın
      const clear = !targets.some(o => o !== t && !o.caught && o.y > t.y && Math.hypot(o.x - t.x, o.y - t.y) < 95);
      t.y += t.v * (t.y < t.settle && clear ? 4 : 1) * dt;
    }
  }
  targets = targets.filter(t => t.caught < 1.5 && t.y < H + 60);

  for (const b of bubbles) {
    b.age += dt;
    const live = targets.filter(t => !t.caught && t.y > -30 && t.y < H + 30);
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
    const t = live.find(q => Math.hypot(q.x - b.x, q.y - b.y) < q.r + b.r);
    if (t) {
      b.dead = true; t.hp--; t.squash = 1;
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

function drawWater() {
  ctx.strokeStyle = '#ffffff70'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  const w = river.r - river.l;
  ctx.beginPath();
  for (let i = 0; i < 12; i++) {
    const x = river.l + 26 + ((i * 0.618) % 1) * (w - 70);
    const y = (i * 71 + time * (26 + i % 3 * 6)) % (H + 40) - 20;
    ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 9, y + 7, x + 18, y); ctx.quadraticCurveTo(x + 27, y - 7, x + 36, y);
  }
  ctx.stroke();
}

function drawRainbow() {
  const a = Math.min(1, partyT, (3 - partyT) * 3);
  ctx.save(); ctx.globalAlpha = a * 0.75; ctx.lineWidth = 13;
  ['#ff6b6b', '#ffa94d', '#ffe066', '#69db7c', '#4dabf7', '#b197fc'].forEach((c, i) => {
    ctx.beginPath(); ctx.arc(W / 2, H * 0.95, 320 - i * 13, Math.PI, Math.PI * 2); ctx.strokeStyle = c; ctx.stroke();
  });
  ctx.restore();
}

function drawButton(p) {
  const col = COLORS[p.i], travel = 62, y = p.by + p.knob * travel, x = p.bx, r = 43;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, p.by - travel); ctx.lineTo(x, p.by + travel);
  ctx.strokeStyle = '#ffffff66'; ctx.lineWidth = 96; ctx.stroke();
  // yukarı/aşağı okları
  ctx.strokeStyle = '#ffffffe0'; ctx.lineWidth = 7; ctx.lineJoin = 'round';
  for (const s of [-1, 1]) {
    const ay = p.by + s * 90;
    ctx.beginPath(); ctx.moveTo(x - 12, ay - s * 6); ctx.lineTo(x, ay + s * 6); ctx.lineTo(x + 12, ay - s * 6); ctx.stroke();
  }
  const push = p.held ? 5 : 0;
  circle(ctx, x, y + 6, r, col.deep);
  circle(ctx, x, y + push, r, col.btn);
  sprite(sprites.bubbles[p.i], x - 5, y + push + 4, 0.36);
  sprite(sprites.bubbles[p.i], x + 17, y + push - 16, 0.17);
}

function drawScore(p) {
  const s = 1 + p.bump * 0.35;
  ctx.save(); ctx.translate(p.x, 36); ctx.scale(s, s);
  star(ctx, -20, 0, 18);
  ctx.font = '700 32px ui-rounded, "Arial Rounded MT Bold", system-ui, sans-serif';
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  ctx.lineWidth = 7; ctx.strokeStyle = '#fff'; ctx.strokeText(p.score, 5, 2);
  ctx.fillStyle = COLORS[p.i].deep; ctx.fillText(p.score, 5, 2);
  ctx.restore();
}

function draw() {
  if (!bg) return;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(bg, 0, 0);
  ctx.setTransform(px, 0, 0, px, 0, 0);
  drawWater();
  if (partyT > 0) drawRainbow();

  for (const t of targets) {
    if (t.caught) {
      const k = Math.min(1, t.caught * 5);
      ctx.globalAlpha = clamp((1.5 - t.caught) * 2.5, 0, 1);
      sprite(sprites.animals[t.kind][1], t.x, t.y, 1 - 0.12 * k, undefined, Math.sin(t.caught * 7) * 0.15);
      sprite(sprites.bubbles[t.by], t.x, t.y, 0.95 * k);
      ctx.globalAlpha = 1;
    } else {
      const q = Math.sin(t.squash * Math.PI) * 0.14;
      sprite(sprites.animals[t.kind][0], t.x, t.y + Math.sin(time * 2 + t.ph) * 3, 1 + q, 1 - q, Math.sin(time * 1.6 + t.ph) * 0.07);
    }
  }
  for (const p of players) elephant(ctx, p.x, p.y, p.dir, p.angle, p.puff, COLORS[p.i]);
  for (const b of bubbles) sprite(sprites.bubbles[b.side], b.x, b.y, b.r / 58 * Math.min(1, 0.4 + b.age * 5));
  for (const b of bits) { ctx.globalAlpha = Math.min(1, b.life * 3); circle(ctx, b.x, b.y, b.r, b.col); }
  ctx.globalAlpha = 1;
  for (const s of stars) {
    const p = players[s.side], e = s.t * s.t * (3 - 2 * s.t);
    star(ctx, s.x0 + (p.x - 20 - s.x0) * e, s.y0 + (36 - s.y0) * e - Math.sin(e * Math.PI) * 40, 18);
  }
  for (const p of players) { drawButton(p); drawScore(p); }
}

let last = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000 || 0);
  last = now;
  if (running) { update(dt); draw(); snd.music(); }
  requestAnimationFrame(frame);
}

// ---- Başlangıç, ses, ekranı açık tutma ----
const standalone = matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches || navigator.standalone === true;
let wake = null;
async function keepAwake() {
  try { wake = await navigator.wakeLock?.request('screen'); } catch {}
}
$('play').addEventListener('click', async () => {
  snd.unlock();
  $('start').hidden = true;
  running = true;
  keepAwake();
  if (matchMedia('(pointer: coarse)').matches) {
    try {
      if (!standalone) await document.documentElement.requestFullscreen?.({ navigationUI: 'hide' });
      await screen.orientation?.lock?.('landscape');
    } catch {} // iPhone Safari desteklemez; oyun yine çalışır
  }
});

let muted = false;
try { muted = localStorage.getItem('bb-muted') === '1'; } catch {}
function showSound() {
  $('sound').textContent = muted ? '🔇' : '🔊';
  $('sound').setAttribute('aria-label', muted ? 'Sesi aç' : 'Sesi kapat');
  snd.setMuted(muted);
}
$('sound').addEventListener('click', () => {
  muted = !muted;
  try { localStorage.setItem('bb-muted', muted ? '1' : '0'); } catch {}
  showSound();
});
showSound();

function letGo() { for (const p of players) { p.held = false; p.pointer = null; } keys.clear(); }
addEventListener('blur', letGo);
document.addEventListener('visibilitychange', () => {
  letGo();
  if (document.hidden) snd.suspend();
  else if (running) { snd.unlock(); keepAwake(); }
});

const iOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
if (iOS && !standalone) $('hint').textContent = 'Tam ekran için: Paylaş → Ana Ekrana Ekle';
let installEvent = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvent = e; $('install').hidden = false; });
$('install').addEventListener('click', () => { installEvent?.prompt(); $('install').hidden = true; });

addEventListener('resize', layout);
addEventListener('orientationchange', () => setTimeout(layout, 300)); // iOS ölçüleri geç günceller
layout();
[70, 190, 310].forEach(y => spawn(y));
draw();
requestAnimationFrame(frame);

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
if (new URLSearchParams(location.search).has('debug')) {
  window.game = { CFG, players, update, draw, state: () => ({ W, river, rotated, total, targets, bubbles, bits, running }) };
}
