// Bütün çizimler kodla yapılır: her cihazda aynı görünür, telif sorunu yoktur.
const TAU = Math.PI * 2;
const INK = '#3b2f3a';

export function circle(c, x, y, r, fill) { ellipse(c, x, y, r, r, fill); }
export function ellipse(c, x, y, rx, ry, fill, rot = 0) {
  c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fillStyle = fill; c.fill();
}
function line(c, pts, color, w) {
  c.beginPath(); c.moveTo(pts[0], pts[1]);
  if (pts.length === 6) c.quadraticCurveTo(pts[2], pts[3], pts[4], pts[5]);
  else for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
  c.strokeStyle = color; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.stroke();
}
const both = fn => { fn(-1); fn(1); };

function eyes(c, y, gap, happy, r = 4) {
  both(s => {
    if (happy) line(c, [s * gap - 5, y + 2, s * gap, y - 6, s * gap + 5, y + 2], INK, 3);
    else { circle(c, s * gap, y, r, INK); circle(c, s * gap + 1.4, y - 1.5, r * 0.38, '#fff'); }
  });
}
function smile(c, y, w, happy) {
  if (happy) {
    c.beginPath(); c.arc(0, y, w, 0, Math.PI); c.closePath(); c.fillStyle = '#a8324a'; c.fill();
  } else line(c, [-w, y, 0, y + w, w, y], INK, 2.6);
}
const cheeks = (c, y, gap) => both(s => ellipse(c, s * gap, y, 5, 3.4, '#ff8fa388'));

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

// Hayvanları bir kez resme çevir, her karede sadece resmi bas (eski telefonlar için)
export const SPRITE = 130;
export function makeSprites(px) {
  const make = draw => {
    const cv = document.createElement('canvas');
    cv.width = cv.height = Math.ceil(SPRITE * px);
    const c = cv.getContext('2d');
    c.scale(px, px); c.translate(SPRITE / 2, SPRITE / 2 + 8);
    draw(c);
    return cv;
  };
  return {
    animals: ANIMALS.map(a => [false, true].map(h => make(c => floaty(c, a, h)))),
    bubbles: ['#8fe0ff', '#ffb8e6'].map(col => make(c => {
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
export function elephant(c, x, y, dir, angle, puff, col) {
  c.save(); c.translate(x, y); c.scale(dir, 1);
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

// Sabit arka plan: çimen, kum, nehir, ağaçlar, çiçekler
export function drawBackground(c, W, H, riverL, riverR) {
  c.fillStyle = '#8fd66b'; c.fillRect(0, 0, W, H);
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 70; i++) ellipse(c, rnd() * W, rnd() * H, 14 + rnd() * 30, 6 + rnd() * 12, '#7fca5c80');
  const river = pad => {
    c.beginPath();
    for (let y = -10; y <= H + 10; y += 10) c.lineTo(riverL - pad + Math.sin(y / 42) * 7, y);
    for (let y = H + 10; y >= -10; y -= 10) c.lineTo(riverR + pad + Math.sin(y / 37 + 2) * 7, y);
    c.closePath();
  };
  river(16); c.fillStyle = '#f4dfa0'; c.fill();
  river(4); c.fillStyle = '#d8f5ff'; c.fill();
  const g = c.createLinearGradient(riverL, 0, riverR, 0);
  g.addColorStop(0, '#62c8f0'); g.addColorStop(0.5, '#36a9e1'); g.addColorStop(1, '#62c8f0');
  river(0); c.fillStyle = g; c.fill();

  const tree = (x, y, s) => {
    ellipse(c, x, y + 4 * s, 24 * s, 7 * s, '#00000022');
    c.fillStyle = '#9a6a3d'; c.fillRect(x - 5 * s, y - 20 * s, 10 * s, 24 * s);
    for (const [dx, dy, r] of [[-15, -32, 17], [15, -32, 17], [0, -48, 20], [0, -30, 18]]) circle(c, x + dx * s, y + dy * s, r * s, '#4fae4a');
    for (const [dx, dy] of [[-12, -36], [12, -30], [2, -50]]) circle(c, x + dx * s, y + dy * s, 3.6 * s, '#ff6b6b');
  };
  const flower = (x, y, col) => {
    for (let i = 0; i < 5; i++) circle(c, x + Math.cos(i / 5 * TAU) * 5, y + Math.sin(i / 5 * TAU) * 5, 4, col);
    circle(c, x, y, 3.4, '#ffd43b');
  };
  for (const [x0, x1, right] of [[0, riverL - 30, false], [riverR + 30, W, true]]) {
    const w = x1 - x0, at = f => x0 + w * (right ? 1 - f : f);
    tree(at(0.2), 74, 1); tree(at(0.72), H - 14, 0.9);
    for (let i = 0; i < 9; i++) {
      const y = i % 3 === 1 ? 66 + rnd() * 24 : H - 15 - rnd() * 60;
      flower(x0 + 12 + rnd() * (w - 24), y, ['#fff', '#ff9ecb', '#c5a3ff'][i % 3]);
    }
  }
}
