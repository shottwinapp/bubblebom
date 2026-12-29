import * as snd from './audio.js';
import { initUI, prefs, setResumable, setTopic, show, showPause, store } from './ui.js';
import { t as tr, getLang } from './i18n.js';
import { makeSet, restoreSet, nameOf, spoken } from './items.js';
import { SPRITE, TRUNK, makeSprites, drawBackground, elephant, star, circle } from './art.js';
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
  starsPerSticker: 5,     // kaç yıldızda bir çıkartma kazanılır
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
let board = [], boardTopic = 'animals', boardLang = 'tr'; // bu oyunun çıkartma şablonu (herkeste aynı)
let pool = [];                    // ekranda gezen öğeler; oyunda şablonla aynı
let queue = [], reveal = null;    // kazanılan çıkartmalar sırayla ortada gösterilir
let winner = null;

function newBoard() {
  boardTopic = prefs.topic; boardLang = getLang();
  pool = board = makeSet(boardTopic, prefs.count, boardLang);
}
function setMode(n, scores = []) {
  mode = n;
  players = Array.from({ length: n }, (_, i) => ({ i, score: scores[i] || 0, bump: 0, sx: 0, sy: 0,
    got: Math.min(board.length, Math.floor((scores[i] || 0) / CFG.starsPerSticker)), // yapışan çıkartma sayısı
  }));
  taps = MODES[n].map(([corner, owner]) => ({
    corner, owner, top: corner[0] === 'T', dir: corner[1] === 'L' ? 1 : -1,
    pointer: null, held: false, knob: 0.5, angle: corner[0] === 'T' ? 0.57 : -0.57, cool: 0, puff: 0,
  }));
  total = players.reduce((s, p) => s + p.score, 0);
  stars = []; bits = []; partyT = 0; queue = []; reveal = null; winner = null;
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
    p.y = big ? 322 : p.top ? 50 : 350;
  }
}
// Her oyuncunun çıkartma tahtası, kendi musluğunun arkasındaki boşlukta
function placeBoards(inL) {
  for (const pl of players) {
    const p = taps.find(q => q.owner === pl.i), left = p.dir > 0, m = p.r + 10;
    const x0 = left ? (mode === 1 ? inL + 10 : p.bx + m) : river.r + 22, x1 = left ? river.l - 22 : p.bx - m;
    let y0 = 203, y1 = 306;
    if (mode === 1) { y0 = 10; y1 = 164; }
    else if (mode === 2) y0 = 94;
    else if (p.top) { y0 = 94; y1 = 197; }
    else if (!taps.some(q => q.dir === p.dir && q.top)) y0 = 100;
    pl.box = { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
    pl.sx = x0 + 12; pl.sy = y0 + 13;
    // en büyük kareleri veren satır/sütun sayısı
    const w = pl.box.w - 8, h = pl.box.h - 28, n = board.length;
    pl.cell = 0;
    for (let cols = 1; cols <= n; cols++) {
      const rows = Math.ceil(n / cols), cell = Math.min(w / cols, h / rows);
      if (cell > pl.cell) Object.assign(pl, { cell, cols, rows });
    }
    pl.image = null;
  }
}
function slot(pl, i) {
  const b = pl.box, row = Math.floor(i / pl.cols), inRow = Math.min(pl.cols, board.length - row * pl.cols);
  return { x: b.x + b.w / 2 + (i % pl.cols - (inRow - 1) / 2) * pl.cell, y: b.y + 24 + (b.h - 28) / 2 + (row - (pl.rows - 1) / 2) * pl.cell };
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
  const old = river, half = clamp(W / 2 - edge - (mode === 1 ? 45 : 70), 88, mode === 1 ? 185 : 150);
  river = { l: W / 2 - half, r: W / 2 + half };
  placeBoards(inL);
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
  if (p.cool <= 0 && !reveal && !winner) fire(p);    // kısa dokunuş da mutlaka baloncuk çıkarsın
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
  const fresh = pool.filter(o => !targets.some(t => t.item === o));
  const from = fresh.length ? fresh : pool; // hepsi ekrandaysa tekrar serbest
  const a = from[Math.floor(Math.random() * from.length)];
  targets.push({
    item: a, r: Math.max(a.r, place.rMin || 0), hp: a.hp + CFG.extraHits, hits: 0, seen: 0, age: 0, on: false, s: 1, a: 1,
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
  const n = p.score / CFG.starsPerSticker;
  if (Number.isInteger(n) && n <= board.length) queue.push({ p, i: n - 1, at: time });
}

// ---- Çıkartma: ortada büyükçe görünür, adı okunur, sahibinin tahtasına uçup yapışır ----
const SHOW = [1.5, 4], FLIGHT = 0.7; // ortada en az / en çok bekleme, uçuş süresi (sn)
function startReveal() {
  const q = queue.shift(), item = board[q.i];
  const me = reveal = { ...q, item, t: 0, fly: 0, said: false };
  letBubblesPop();
  snd.stick();
  snd.say(spoken(item, getLang()), () => { me.said = true; });
}
function letBubblesPop() { for (const b of bubbles) splash(b.x, b.y, 2, ['#ffffffb0']); bubbles = []; }
function updateReveal(dt) {
  const v = reveal;
  v.t += dt;
  if (!v.fly && ((v.said && v.t > SHOW[0]) || v.t > SHOW[1])) v.fly = 0.0001;
  if (!v.fly) return;
  v.fly += dt / FLIGHT;
  if (v.fly < 1) return;
  const at = slot(v.p, v.i);
  v.p.got = v.i + 1; v.p.image = null; v.p.bump = 1;
  splash(at.x, at.y, 12, ['#fff', '#ffe066', COLORS[v.p.i].main]);
  snd.stick();
  reveal = null;
  if (v.p.got >= board.length) win(v.p);
}
function win(p) {
  winner = p; queue = []; partyT = 3.5;
  letGo(); snd.party();
  store.set('game', ''); setResumable(false);
  for (let i = 0; i < 90; i++) bits.push({
    x: rand(0, W), y: rand(-160, -5), vx: rand(-20, 20), vy: rand(90, 190), g: 0, r: rand(4, 7), life: rand(2.6, 4),
    col: ['#ff6b6b', '#ffd43b', '#69db7c', '#4dabf7', '#da77f2'][i % 5],
  });
}
function updateBits(dt) {
  for (const b of bits) { b.life -= dt; b.vy += b.g * dt; b.x += b.vx * dt; b.y += b.vy * dt; }
  bits = bits.filter(b => b.life > 0);
  for (const s of stars) { s.t += dt * 1.5; if (s.t >= 1) players[s.side].bump = 1; }
  stars = stars.filter(s => s.t < 1);
}

function update(dt) {
  time += dt;
  keyboard(dt);
  partyT = Math.max(0, partyT - dt);
  for (const p of players) p.bump = Math.max(0, p.bump - dt * 3);
  updateBits(dt);
  if (winner) { if (partyT <= 0) finish(); return; }
  if (!reveal && queue.length && time - queue[0].at > 0.8) startReveal(); // önce yıldız yerine varsın
  if (reveal) { updateReveal(dt); return; }                    // herkes çıkartmayı izlesin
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

}

// ---- Çizim ----
function sprite(img, x, y, sx, sy = sx, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sx, sy);
  ctx.drawImage(img, -SPRITE / 2, -SPRITE / 2, SPRITE, SPRITE);
  ctx.restore();
}

function drawRainbow() {
  const a = Math.min(1, partyT, (3.5 - partyT) * 3);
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

// Tahta resmi yalnızca yeni çıkartma yapışınca veya ekran değişince yeniden çizilir
function boardImage(p) {
  const b = p.box, cv = document.createElement('canvas'), c = cv.getContext('2d'), col = COLORS[p.i];
  cv.width = Math.ceil(b.w * px); cv.height = Math.ceil(b.h * px);
  c.scale(px, px);
  const round = (x, y, w, h, q) => { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, q) : c.rect(x, y, w, h); };
  round(1.5, 1.5, b.w - 3, b.h - 3, 10); c.fillStyle = '#fffdf4e8'; c.fill(); c.strokeStyle = col.btn; c.lineWidth = 3; c.stroke();
  board.forEach((o, i) => {
    const at = slot(p, i), x = at.x - b.x, y = at.y - b.y, s = p.cell, has = i < p.got;
    if (has) { round(x - s * 0.47, y - s * 0.47, s * 0.94, s * 0.94, s * 0.22); c.fillStyle = col.ear; c.fill(); }
    const m = document.createElement('canvas'), q = m.getContext('2d'); m.width = m.height = Math.ceil(s * px);
    q.scale(px, px); q.translate(s / 2, s / 2); q.scale(s / 82, s / 82); q.translate(0, 13);
    o.head(q, true);
    if (!has) { // boş yer: gölgesi
      q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#b9b3a4'; q.fillRect(0, 0, m.width, m.height);
    }
    c.drawImage(m, x - s / 2, y - s / 2, s, s);
  });
  return cv;
}
function drawBoard(p) {
  const b = p.box;
  if (!p.image) p.image = boardImage(p);
  ctx.drawImage(p.image, b.x, b.y, b.w, b.h);
  // sıradaki çıkartmaya kalan yıldızlar ve toplam puan
  const n = CFG.starsPerSticker, gap = Math.min(14, (b.w - 38) / n), full = p.got >= board.length ? n : p.score % n;
  for (let i = 0; i < n; i++) {
    const on = i < full, r = gap * 0.5 * (on && i === full - 1 ? 1 + p.bump * 0.6 : 1);
    if (on) star(ctx, p.sx + i * gap, p.sy, r); else circle(ctx, p.sx + i * gap, p.sy, gap * 0.22, '#cfc8b6');
  }
  label(p.score, b.x + b.w - 7, p.sy + 1, 15, COLORS[p.i].deep, 'right');
}

function drawReveal() {
  const v = reveal, col = COLORS[v.p.i], pop = Math.min(1, v.t * 4), f = clamp(v.fly, 0, 1), e = f * f * (3 - 2 * f);
  const at = slot(v.p, v.i), big = 3 * (pop + Math.sin(pop * Math.PI) * 0.15);
  const x = W / 2 + (at.x - W / 2) * e, y = 180 + (at.y - 180) * e - Math.sin(e * Math.PI) * 40, s = big + (v.p.cell / 82 - big) * e;
  ctx.save();
  ctx.globalAlpha = pop * (1 - f);
  ctx.fillStyle = '#0b3a5a80'; ctx.fillRect(0, 0, W, H);
  circle(ctx, W / 2, 180, 128, col.btn); circle(ctx, W / 2, 180, 118, '#fffdf4');
  const name = nameOf(v.item, getLang());
  if (name !== v.item.id) label(name, W / 2, 350, 40, col.deep, 'center');
  ctx.globalAlpha = 1;
  ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(Math.sin(v.t * 5) * 0.05 * (1 - f)); ctx.translate(0, 13);
  v.item.head(ctx, true);
  ctx.restore();
}

function drawTarget(t) {
  if (t.a <= 0) return;
  const q = Math.sin(t.squash * Math.PI) * 0.14, s = t.s;
  ctx.globalAlpha = t.a;
  sprite(sprites.item(t.item, false), t.x, t.y + Math.sin(time * 2 + t.ph) * 3, s * (1 + q), s * (1 - q), Math.sin(time * 1.6 + t.ph) * 0.07);
  // üstünde biriken köpükler: kaç kez vurulduğu görünsün
  for (let i = 0; i < t.hits; i++) sprite(sprites.bubbles[0], t.x + [-27, 27, 0, -14][i] * s, t.y + [8, 2, 20, -30][i] * s, 0.24);
  ctx.globalAlpha = 1;
}
function drawCaught(t) {
  const k = Math.min(1, t.caught * 5), grow = t.s * (1 + 0.2 * Math.min(1, t.caught * 3));
  ctx.globalAlpha = clamp((FLY - t.caught) * 2.5, 0, 1);
  sprite(sprites.item(t.item, true), t.x, t.y, (1 - 0.12 * k) * grow, undefined, Math.sin(t.caught * 7) * 0.15);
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
  players.forEach(drawBoard);
  for (const p of taps) elephant(ctx, p.x, p.y, p.dir, p.size, p.angle, p.puff, COLORS[p.owner]);
  for (const b of bubbles) sprite(sprites.bubbles[b.side], b.x, b.y, b.r / 58 * Math.min(1, 0.4 + b.age * 5));
  for (const b of bits) { ctx.globalAlpha = Math.min(1, b.life * 3); circle(ctx, b.x, b.y, b.r, b.col); }
  ctx.globalAlpha = 1;
  for (const s of stars) {
    const p = players[s.side], e = s.t * s.t * (3 - 2 * s.t);
    star(ctx, s.x0 + (p.sx + 20 - s.x0) * e, s.y0 + (p.sy - s.y0) * e - Math.sin(e * Math.PI) * 40, 18);
  }
  taps.forEach(drawTap);
  if (reveal) drawReveal();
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
function save() {
  if (winner) return;
  store.set('game', JSON.stringify({ mode, scores: players.map(p => p.score), topic: boardTopic, lang: boardLang, ids: board.map(o => o.id) }));
}
function loadSaved() {
  try {
    const g = JSON.parse(store.get('game'));
    const set = restoreSet(g.topic, g.ids, g.lang), max = set.length * CFG.starsPerSticker;
    if (MODES[g.mode] && g.scores.length === g.mode && g.scores.every(n => Number.isInteger(n) && n >= 0 && n < max)) return { ...g, set };
  } catch {}
  return null;
}
function play() {
  if (pool !== board) { pool = board; setTopic(boardTopic); resetField(); } // menüde başka konuya bakılmış olabilir
  snd.primeSpeech();
  show(null);
  running = true; demo = false;
  // Android geri tuşu oyundan çıkarmasın, durdurma penceresini açsın
  if (!history.state?.playing) history.pushState({ playing: true }, '');
  save(); setResumable(true);
  keepAwake(); goFullscreen();
}
function result() {
  showPause(players.map(p => ({ score: p.score, got: p.got })), COLORS, board.length, winner && winner.i);
}
function pause() {
  if (!running) return;
  if (winner) { finish(); return; }
  running = false;
  if (reveal) reveal.said = true;
  letGo(); snd.hush(); save();
  result();
}
function finish() { running = false; partyT = 0; result(); }
function letGo() { for (const p of taps) { p.held = false; p.pointer = null; } keys.clear(); }

scene = SCENES.find(s => s.id === store.get('scene')) || SCENES[0];
initUI({
  colors: COLORS,
  onPlayers: n => { newBoard(); setMode(n); play(); },
  onAgain: () => { newBoard(); setMode(mode); play(); },
  onTopic: () => { pool = makeSet(prefs.topic, prefs.count, getLang()); resetField(); },
  onResume: play,
  onPause: pause,
  onHome: () => { if (winner) { newBoard(); setMode(mode); } demo = true; show('home'); },
  scenes: SCENES, scene: scene.id, onScene: setScene,
});
addEventListener('popstate', pause);
addEventListener('blur', letGo);
document.addEventListener('visibilitychange', () => {
  letGo();
  if (document.hidden) { if (running) save(); snd.hush(); snd.suspend(); }
  else { snd.unlock(true); if (running) keepAwake(); }
});

const iOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
$('hint').hidden = !iOS || standalone;
let installEvent = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvent = e; $('install').hidden = false; });
$('install').addEventListener('gate-ok', () => { installEvent?.prompt(); $('install').hidden = true; });

addEventListener('resize', layout);
addEventListener('orientationchange', () => setTimeout(layout, 300)); // iOS ölçüleri geç günceller
const saved = loadSaved();
if (saved) { boardTopic = saved.topic; boardLang = saved.lang; pool = board = saved.set; setTopic(boardTopic); } else newBoard();
setMode(saved?.mode || 1, saved?.scores);
setResumable(!!saved);
requestAnimationFrame(frame);

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
if (new URLSearchParams(location.search).has('debug')) {
  window.game = { CFG, update, draw, state: () => ({ W, river, rotated, total, mode, scene, look, demo, players, taps, targets, bubbles, bits, running, board, pool, queue, reveal, winner }) };
}
