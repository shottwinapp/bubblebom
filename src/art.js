// Bütün çizimler kodla yapılır: her cihazda aynı görünür, telif sorunu yoktur.
const TAU = Math.PI * 2;
export const INK = '#3b2f3a';

export function circle(c, x, y, r, fill) { ellipse(c, x, y, r, r, fill); }
export function ellipse(c, x, y, rx, ry, fill, rot = 0) {
  c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fillStyle = fill; c.fill();
}
export function line(c, pts, color, w) {
  c.beginPath(); c.moveTo(pts[0], pts[1]);
  if (pts.length === 6) c.quadraticCurveTo(pts[2], pts[3], pts[4], pts[5]);
  else for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
  c.strokeStyle = color; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.stroke();
}
export const both = fn => { fn(-1); fn(1); };

export function eyes(c, y, gap, happy, r = 4) {
  both(s => {
    if (happy) line(c, [s * gap - 5, y + 2, s * gap, y - 6, s * gap + 5, y + 2], INK, 3);
    else { circle(c, s * gap, y, r, INK); circle(c, s * gap + 1.4, y - 1.5, r * 0.38, '#fff'); }
  });
}
export function smile(c, y, w, happy) {
  if (happy) {
    c.beginPath(); c.arc(0, y, w, 0, Math.PI); c.closePath(); c.fillStyle = '#a8324a'; c.fill();
  } else line(c, [-w, y, 0, y + w, w, y], INK, 2.6);
}
export const cheeks = (c, y, gap) => both(s => ellipse(c, s * gap, y, 5, 3.4, '#ff8fa388'));

// Her hayvan: head(c, mutlu mu), can simidi rengi, yarıçap, kaç baloncukta yakalanır
export const ANIMALS = [
  { name: 'duck', ring: '#ff6b6b', r: 33, hp: 1, head(c, h) {
    line(c, [0, -34, 4, -44, 9, -40], '#ffd43b', 5);
    circle(c, 0, -10, 25, '#ffd43b'); eyes(c, -15, 10, h);
    ellipse(c, 0, -2, 12, h ? 8 : 5.5, '#ff922b'); line(c, [-8, -2, 0, 1, 8, -2], '#d9660f', 2);
  } },
  { name: 'frog', ring: '#ffd43b', r: 34, hp: 1, head(c, h) {
    both(s => { circle(c, s * 14, -28, 10, '#69c14e'); circle(c, s * 14, -29, 7, '#fff'); });
    ellipse(c, 0, -8, 29, 22, '#69c14e');
    eyes(c, -29, 14, h); cheeks(c, -4, 20); smile(c, -5, 11, h);
  } },
  { name: 'pig', ring: '#4dabf7', r: 34, hp: 2, head(c, h) {
    both(s => ellipse(c, s * 18, -30, 8, 11, '#f783ac', s * 0.5));
    circle(c, 0, -9, 26, '#ffb3cb'); eyes(c, -16, 12, h);
    ellipse(c, 0, -5, 11, 8, '#f783ac'); both(s => ellipse(c, s * 4, -5, 2, 3, '#a84468'));
    smile(c, 6, 5, h);
  } },
  { name: 'bear', ring: '#63e6be', r: 35, hp: 2, head(c, h) {
    both(s => { circle(c, s * 19, -29, 10, '#a9713f'); circle(c, s * 19, -29, 5.5, '#e6b98a'); });
    circle(c, 0, -9, 27, '#a9713f'); eyes(c, -15, 11, h);
    ellipse(c, 0, -1, 13, 10, '#e6b98a'); ellipse(c, 0, -6, 5, 3.5, INK); smile(c, 0, 5, h);
  } },
  { name: 'bunny', ring: '#b197fc', r: 34, hp: 2, head(c, h) {
    both(s => { ellipse(c, s * 11, -41, 7.5, 19, '#fff', s * 0.18); ellipse(c, s * 11, -40, 3.5, 13, '#ffc2d4', s * 0.18); });
    circle(c, 0, -8, 25, '#fff'); eyes(c, -13, 10, h); cheeks(c, -3, 16);
    ellipse(c, 0, -5, 3.5, 2.6, '#ff7a9c'); smile(c, -1, 5, h);
  } },
  { name: 'penguin', ring: '#ff922b', r: 34, hp: 1, head(c, h) {
    circle(c, 0, -10, 27, '#3b4a6b'); both(s => ellipse(c, s * 8.5, -9, 12, 15, '#fff'));
    eyes(c, -13, 9, h); cheeks(c, -4, 15);
    ellipse(c, 0, -5, 6, h ? 6 : 4, '#ffa733');
  } },
  { name: 'lion', ring: '#4dabf7', r: 38, hp: 3, head(c, h) {
    for (let i = 0; i < 12; i++) circle(c, Math.cos(i / 12 * TAU) * 26, -11 + Math.sin(i / 12 * TAU) * 26, 9, '#e8772e');
    circle(c, 0, -11, 24, '#ffc857'); eyes(c, -16, 10, h);
    ellipse(c, 0, -4, 10, 7, '#fff0cf'); ellipse(c, 0, -8, 4.5, 3, INK); smile(c, -3, 5, h);
  } },
  { name: 'hippo', ring: '#ff8fb8', r: 40, hp: 3, head(c, h) {
    both(s => circle(c, s * 20, -36, 7, '#8d7fb8'));
    ellipse(c, 0, -16, 28, 23, '#a596d1'); eyes(c, -23, 11, h);
    ellipse(c, 0, 0, 31, 15, '#bfb2e3'); both(s => ellipse(c, s * 12, -6, 3, 4, '#74669f'));
    smile(c, 2, 8, h);
  } },
];

function floaty(c, a, happy) {
  ellipse(c, 0, 24, 40, 15, a.ring);
  ellipse(c, 0, 19, 28, 8, '#00000030');
  a.head(c, happy);
  // simidin ön yarısı
  c.beginPath(); c.ellipse(0, 22, 40, 17, 0, 0, Math.PI); c.ellipse(0, 18, 29, 6, 0, Math.PI, 0, true);
  c.closePath(); c.fillStyle = a.ring; c.fill();
  c.save(); c.clip();
  for (const x of [-30, 0, 30]) line(c, [x, 18, x * 1.1, 44], '#ffffffb0', 9);
  c.restore();
}

// Kıyafet: ring = can simidi, plain = ayakta, balloon = sıcak hava balonu
const BODY = { duck: '#ffd43b', frog: '#69c14e', pig: '#ffb3cb', bear: '#a9713f', bunny: '#fff', penguin: '#3b4a6b', lion: '#ffc857', hippo: '#a596d1' };
// a: items.js içindeki herhangi bir öğe (hayvan, meyve, sebze, rakam, harf)
export function animal(c, a, happy, look) {
  if (look === 'ring') return floaty(c, a, happy);
  if (look === 'plain') {
    const col = a.body || BODY[a.name];
    if (!col) { // meyve, sebze, rakam, harf: gövde yok, sadece ayaklar
      ellipse(c, 0, 41, 27, 6, '#00000026');
      both(s => { line(c, [s * 8, 20, s * 9, 36], '#5a4a55', 4.5); ellipse(c, s * 12, 37, 9, 5, '#5a4a55'); });
      c.save(); c.translate(0, 10); a.head(c, happy); c.restore();
      return;
    }
    ellipse(c, 0, 41, 27, 6, '#00000026');
    both(s => ellipse(c, s * 11, 37, 10, 6, a.name === 'duck' || a.name === 'penguin' ? '#ff922b' : col));
    ellipse(c, 0, 20, 21, 20, col);
    ellipse(c, 0, 24, 13, 13, '#ffffff80');
    a.head(c, happy);
    return;
  }
  both(s => line(c, [s * 22, -14, s * 17, 32], '#8a6a4a', 2.5));
  circle(c, 0, -34, 33, a.ring);
  ellipse(c, 0, -34, 13, 33, '#ffffff70');
  ellipse(c, -15, -48, 6, 9, '#ffffff90', 0.6);
  c.save(); c.translate(0, 27); c.scale(0.72, 0.72);
  a.head(c, happy);
  c.beginPath(); c.roundRect ? c.roundRect(-29, 10, 58, 27, 9) : c.rect(-29, 10, 58, 27);
  c.fillStyle = '#c08a4e'; c.fill();
  line(c, [-27, 12, 27, 12], '#8f5f2c', 6); line(c, [-24, 24, 24, 24], '#a87538', 4);
  c.restore();
}

// Her öğeyi ilk gerektiğinde bir kez resme çevir, sonra sadece resmi bas (eski telefonlar için)
export const SPRITE = 130;
export function makeSprites(px, tints, look) {
  px = Math.min(px, 3);
  const make = draw => {
    const cv = document.createElement('canvas');
    cv.width = cv.height = Math.ceil(SPRITE * px);
    const c = cv.getContext('2d');
    c.scale(px, px); c.translate(SPRITE / 2, SPRITE / 2 + 8);
    draw(c);
    return cv;
  };
  const cache = new Map();
  return {
    item(a, happy) {
      const key = `${a.topic}/${a.id}/${happy}`;
      if (!cache.has(key)) cache.set(key, make(c => animal(c, a, happy, look)));
      return cache.get(key);
    },
    bubbles: tints.map(col => make(c => {
      c.translate(0, -8);
      const g = c.createRadialGradient(-14, -16, 6, 0, 0, 58);
      g.addColorStop(0, '#ffffff30'); g.addColorStop(0.7, col + '55'); g.addColorStop(1, col + 'e6');
      circle(c, 0, 0, 58, g);
      c.beginPath(); c.arc(0, 0, 57, 0, TAU); c.strokeStyle = '#ffffffd0'; c.lineWidth = 4; c.stroke();
      ellipse(c, -24, -28, 15, 8, '#ffffffe6', -0.7); circle(c, 26, 28, 5, '#ffffffb0');
    })),
  };
}

export function star(c, x, y, r, fill = '#ffd43b') {
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.5 : r;
    c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q);
  }
  c.closePath(); c.fillStyle = fill; c.fill();
  c.strokeStyle = '#e8932a'; c.lineWidth = r * 0.14; c.lineJoin = 'round'; c.stroke();
}

// Fil: hortumuyla baloncuk sıkar. dir=1 sağa bakar (sol oyuncu), dir=-1 sola bakar.
export const TRUNK = 64;
export function elephant(c, x, y, dir, size, angle, puff, col) {
  c.save(); c.translate(x, y); c.scale(dir * size, size);
  ellipse(c, 0, 40, 44, 12, '#00000022');
  ellipse(c, -24, -2, 23, 30, col.dark); ellipse(c, -22, 0, 15, 21, col.ear);
  ellipse(c, -2, 24, 26, 20, col.main);
  circle(c, 0, -4, 31, col.main);
  const tx = Math.cos(angle) * TRUNK, ty = Math.sin(angle) * TRUNK;
  line(c, [20, 4, 42, 4 + ty * 0.25, tx, ty], col.dark, 21);
  line(c, [20, 4, 42, 4 + ty * 0.25, tx, ty], col.main, 16);
  circle(c, tx, ty, 11 + puff * 4, col.dark); circle(c, tx, ty, 6 + puff * 4, '#40364f');
  circle(c, 8, -14, 5, INK); circle(c, 9.8, -16, 2, '#fff');
  ellipse(c, 2, 1, 6, 4, '#ff8fa388');
  c.restore();
}

export function tree(c, x, y, s) {
  ellipse(c, x, y + 4 * s, 24 * s, 7 * s, '#00000022');
  c.fillStyle = '#9a6a3d'; c.fillRect(x - 5 * s, y - 20 * s, 10 * s, 24 * s);
  for (const [dx, dy, r] of [[-15, -32, 17], [15, -32, 17], [0, -48, 20], [0, -30, 18]]) circle(c, x + dx * s, y + dy * s, r * s, '#4fae4a');
  for (const [dx, dy] of [[-12, -36], [12, -30], [2, -50]]) circle(c, x + dx * s, y + dy * s, 3.6 * s, '#ff6b6b');
}

// Sabit arka plan: çimen, seçili modun zemini, ağaçlar, çiçekler
// trees: [x, y] listesi (musluk olmayan köşeler)
export function drawBackground(c, W, H, riverL, riverR, trees, ground) {
  c.fillStyle = '#8fd66b'; c.fillRect(0, 0, W, H);
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 70; i++) ellipse(c, rnd() * W, rnd() * H, 14 + rnd() * 30, 6 + rnd() * 12, '#7fca5c80');
  ground(c, W, { l: riverL, r: riverR }); // orta alanı seçili mod çizer (scenes.js)

  const flower = (x, y, col) => {
    for (let i = 0; i < 5; i++) circle(c, x + Math.cos(i / 5 * TAU) * 5, y + Math.sin(i / 5 * TAU) * 5, 4, col);
    circle(c, x, y, 3.4, '#ffd43b');
  };
  for (const [x, y] of trees) tree(c, x, y, 1);
  for (const [x0, x1] of [[8, riverL - 30], [riverR + 30, W - 8]]) {
    for (let i = 0; i < 8; i++) flower(x0 + rnd() * (x1 - x0), 15 + (i + rnd()) * (H - 30) / 8, ['#fff', '#ff9ecb', '#c5a3ff'][i % 3]);
  }
}
