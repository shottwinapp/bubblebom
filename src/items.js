// Konular: hayvanlar, meyveler, sebzeler, rakamlar, harfler. Çizimleri, 8 dilde adları ve okunuşları.
// Çizim ölçüsü: merkez (0,-8), yarıçap yaklaşık 27.
import { ANIMALS, circle, ellipse, line, both, eyes, smile, cheeks, INK } from './art.js';

const TAU = Math.PI * 2;
const RINGS = ['#ff6b6b', '#ffd43b', '#4dabf7', '#63e6be', '#b197fc', '#ff922b', '#ff8fb8'];
const path = (c, d, fill, stroke, w = 2) => {
  const p = new Path2D(d);
  if (fill) { c.fillStyle = fill; c.fill(p); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.stroke(p); }
};
const face = (c, y, h, gap = 9) => { eyes(c, y, gap, h, 3.4); smile(c, y + 7, 5, h); cheeks(c, y + 6, gap + 6); };
const leaf = (c, x, y, rot, len = 9, col = '#51a83c') => ellipse(c, x, y, len, len * 0.45, col, rot);
const stem = (c, x = 0, y = -34, col = '#7a5230') => line(c, [x, y, x + 1, y - 5, x + 4, y - 9], col, 4);

// ---- Hayvanlar ----
const MORE = [
  { name: 'zebra', body: '#f4f4f6', r: 35, hp: 2, head(c, h) {
    both(s => ellipse(c, s * 17, -36, 6, 11, '#3b3b46', s * 0.4));
    ellipse(c, 0, -12, 24, 27, '#fff');
    path(c, 'M-5 -44 Q0 -48 5 -44 L4 -28 Q0 -24 -4 -28 Z', '#3b3b46');
    both(s => { for (const [y, l] of [[-26, 9], [-10, 7]]) line(c, [s * 23, y, s * (23 - l), y + 3], '#3b3b46', 4.5); });
    eyes(c, -18, 10, h); ellipse(c, 0, 4, 17, 11, '#5a5a68');
    both(s => ellipse(c, s * 6, 1, 2.2, 3, '#26262e')); line(c, [-5, 8, 0, h ? 13 : 11, 5, 8], '#fff', 2.2);
  } },
  { name: 'cat', body: '#f2a65a', r: 34, hp: 2, head(c, h) {
    both(s => { path(c, `M${s * 8} -30 L${s * 25} -44 L${s * 26} -18 Z`, '#f2a65a'); path(c, `M${s * 13} -30 L${s * 22} -38 L${s * 23} -22 Z`, '#ffc9d6'); });
    circle(c, 0, -9, 26, '#f2a65a');
    for (const x of [-7, 0, 7]) line(c, [x, -33, x, -26], '#cf7a2c', 3.5);
    eyes(c, -13, 11, h); ellipse(c, 0, -3, 3.5, 2.6, '#e8637f'); smile(c, 0, 5, h);
    both(s => { line(c, [s * 14, -2, s * 30, -5], INK, 1.6); line(c, [s * 14, 2, s * 29, 4], INK, 1.6); });
  } },
  { name: 'dog', body: '#e3c199', r: 35, hp: 2, head(c, h) {
    circle(c, 0, -10, 26, '#e3c199'); both(s => ellipse(c, s * 25, -10, 9, 19, '#8a5a34', s * -0.2));
    ellipse(c, 10, -16, 10, 11, '#8a5a34'); eyes(c, -15, 10, h);
    ellipse(c, 0, 0, 13, 9, '#fff3e2'); ellipse(c, 0, -5, 5.5, 4, INK);
    if (h) ellipse(c, 0, 9, 4.5, 7, '#f0708a'); smile(c, -1, 5, h);
  } },
  { name: 'cow', body: '#fff', r: 36, hp: 3, head(c, h) {
    both(s => { path(c, `M${s * 12} -32 Q${s * 22} -36 ${s * 20} -47 Q${s * 9} -44 ${s * 6} -33 Z`, '#e8d3a2'); ellipse(c, s * 27, -20, 9, 6, '#3f3a42', s * 0.3); });
    ellipse(c, 0, -11, 24, 25, '#fff'); ellipse(c, -12, -21, 10, 12, '#3f3a42');
    circle(c, -10, -16, 5.5, '#fff'); eyes(c, -16, 10, h);
    ellipse(c, 0, 4, 20, 11, '#ffb8c6'); both(s => ellipse(c, s * 7, 1, 2.4, 3.2, '#b5607a')); smile(c, 6, 5, h);
  } },
  { name: 'sheep', body: '#fbf7ee', r: 36, hp: 2, head(c, h) {
    for (let i = 0; i < 11; i++) circle(c, Math.cos(i / 11 * TAU) * 22, -11 + Math.sin(i / 11 * TAU) * 21, 10, '#fbf7ee');
    both(s => ellipse(c, s * 22, -10, 9, 5, '#5d5260', s * 0.4));
    ellipse(c, 0, -7, 17, 20, '#75697a'); circle(c, 0, -28, 9, '#fbf7ee'); both(s => circle(c, s * 9, -25, 8, '#fbf7ee'));
    both(s => circle(c, s * 7, -11, 5, '#fff')); eyes(c, -11, 7, h, 3); line(c, [-4, 2, 0, h ? 8 : 5, 4, 2], '#fff', 2.4);
  } },
  { name: 'monkey', body: '#94603a', r: 36, hp: 2, head(c, h) {
    both(s => { circle(c, s * 26, -11, 10, '#94603a'); circle(c, s * 26, -11, 6, '#f2cfa4'); });
    circle(c, 0, -11, 26, '#94603a'); both(s => circle(c, s * 8, -14, 11, '#f2cfa4')); ellipse(c, 0, 1, 18, 12, '#f2cfa4');
    eyes(c, -14, 8, h); both(s => circle(c, s * 2.5, -4, 1.5, INK)); smile(c, 2, 7, h);
  } },
  { name: 'giraffe', body: '#ffd166', r: 36, hp: 2, head(c, h) {
    both(s => { line(c, [s * 8, -34, s * 9, -48], '#e0a83c', 4.5); circle(c, s * 9, -49, 4.5, '#8f5a2b'); ellipse(c, s * 24, -26, 10, 5, '#ffd166', s * -0.35); });
    ellipse(c, 0, -13, 21, 26, '#ffd166');
    for (const [x, y, r] of [[-12, -28, 5], [11, -30, 4.5], [0, -33, 3.5], [16, -8, 3.5], [-16, -10, 4]]) circle(c, x, y, r, '#c98a35');
    eyes(c, -18, 9, h); ellipse(c, 0, 3, 16, 11, '#ffe6ae'); both(s => ellipse(c, s * 5, 0, 1.8, 2.6, '#8f5a2b')); smile(c, 5, 5, h);
  } },
  { name: 'mouse', body: '#b7b9c6', r: 36, hp: 1, head(c, h) {
    both(s => { circle(c, s * 21, -29, 13, '#b7b9c6'); circle(c, s * 21, -29, 8, '#ffc2d0'); });
    path(c, 'M-24 -14 Q-22 -34 0 -34 Q22 -34 24 -14 Q22 8 0 15 Q-22 8 -24 -14 Z', '#b7b9c6');
    eyes(c, -14, 10, h); circle(c, 0, 4, 4.5, '#ff8aa5'); smile(c, 7, 4, h);
    both(s => { line(c, [s * 9, 3, s * 27, -1], INK, 1.5); line(c, [s * 9, 6, s * 26, 9], INK, 1.5); });
  } },
  { name: 'fox', body: '#ee7a34', r: 35, hp: 2, head(c, h) {
    both(s => { path(c, `M${s * 6} -28 L${s * 25} -46 L${s * 27} -16 Z`, '#ee7a34'); path(c, `M${s * 14} -29 L${s * 22} -38 L${s * 23} -22 Z`, '#4b3440'); });
    path(c, 'M-28 -18 Q-20 -36 0 -36 Q20 -36 28 -18 Q22 6 0 15 Q-22 6 -28 -18 Z', '#ee7a34');
    path(c, 'M-28 -17 Q-10 -14 0 2 Q10 -14 28 -17 Q22 6 0 15 Q-22 6 -28 -17 Z', '#fff');
    eyes(c, -16, 10, h); ellipse(c, 0, 9, 5, 4, INK); if (h) smile(c, -3, 4, h);
  } },
  { name: 'panda', body: '#fff', r: 35, hp: 3, head(c, h) {
    both(s => circle(c, s * 20, -30, 10, '#36333d')); circle(c, 0, -9, 27, '#fff');
    both(s => { ellipse(c, s * 11, -12, 8, 10, '#36333d', s * 0.4); circle(c, s * 10, -13, 4.6, '#fff'); }); eyes(c, -13, 10, h, 3);
    ellipse(c, 0, -2, 4.5, 3.2, INK); smile(c, 1, 5, h);
  } },
  { name: 'chicken', body: '#fff', r: 34, hp: 1, head(c, h) {
    for (const [x, y] of [[-8, -35], [0, -39], [8, -35]]) circle(c, x, y, 6.5, '#e8443f');
    circle(c, 0, -10, 25, '#fff'); eyes(c, -14, 10, h); cheeks(c, -4, 17);
    path(c, `M-8 -8 L8 -8 L0 ${h ? 6 : 3} Z`, '#ffa733'); both(s => ellipse(c, s * 3.5, 8, 3.8, 5.5, '#e8443f'));
  } },
  { name: 'owl', body: '#9b7653', r: 35, hp: 2, head(c, h) {
    both(s => path(c, `M${s * 6} -32 L${s * 24} -44 L${s * 25} -20 Z`, '#7b5a3c'));
    ellipse(c, 0, -9, 27, 26, '#9b7653'); both(s => { circle(c, s * 11, -13, 12, '#fff3d6'); if (!h) circle(c, s * 11, -13, 7.5, '#ffc83d'); });
    eyes(c, -13, 11, h, 4.5); path(c, 'M-5 -7 L5 -7 L0 4 Z', '#ff9b2f');
    for (const x of [-8, 0, 8]) line(c, [x - 3, 9, x, 12, x + 3, 9], '#e2c49a', 2.4);
  } },
];
const ORDER = ['zebra', 'lion', 'duck', 'frog', 'pig', 'bear', 'bunny', 'penguin', 'hippo', 'cat', 'dog', 'cow', 'sheep', 'monkey', 'giraffe', 'mouse', 'fox', 'panda', 'chicken', 'owl'];

// ---- Meyveler ----
const FRUITS = {
  apple(c, h) { stem(c); leaf(c, 12, -39, -0.5); both(s => circle(c, s * 10, -10, 19, '#e8433f')); ellipse(c, 0, 2, 20, 15, '#e8433f'); ellipse(c, -15, -18, 4, 7, '#ffffff70', 0.5); face(c, -10, h); },
  banana(c, h) { path(c, 'M-24 -34 Q-30 -36 -28 -29 Q-24 12 14 15 Q27 15 30 6 Q30 1 24 1 Q-6 0 -17 -32 Q-19 -36 -24 -34 Z', '#ffd93b', '#e0ab1c', 2); path(c, 'M-28 -29 Q-30 -36 -24 -36 L-18 -33 Z', '#7a5a2a'); c.save(); c.translate(-3, -2); c.rotate(0.65); face(c, -4, h, 7); c.restore(); },
  orange(c, h) { circle(c, 0, -8, 27, '#ff9a2e'); for (const [x, y] of [[-16, -22], [14, -25], [20, -6], [-20, -2], [6, 13], [-9, 12]]) circle(c, x, y, 1.4, '#d97612'); circle(c, 0, -34, 3, '#5c8a35'); leaf(c, 10, -37, -0.3); face(c, -11, h); },
  strawberry(c, h) { path(c, 'M0 -34 Q30 -38 27 -14 Q22 10 0 21 Q-22 10 -27 -14 Q-30 -38 0 -34 Z', '#ee3f4d'); for (const [x, y] of [[-18, -22], [18, -22], [-19, -7], [19, -7], [-10, 8], [10, 8], [0, 14], [0, -25]]) ellipse(c, x, y, 1.6, 2.5, '#ffe08a'); for (const r of [-0.9, -0.3, 0.3, 0.9]) leaf(c, Math.sin(r) * 13, -36 + Math.abs(r) * 4, r + (r > 0 ? 0.2 : -0.2), 10); face(c, -12, h); },
  grapes(c, h) { stem(c, 0, -36); leaf(c, 13, -37, -0.3, 11); for (const [y, n] of [[-26, 4], [-13, 3], [0, 2], [12, 1]]) for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * 14; circle(c, x, y, 9, '#8a4fc4'); circle(c, x - 3, y - 3, 2.4, '#c9a4ee'); } face(c, -15, h, 8); },
  watermelon(c, h) { path(c, 'M-34 -20 A34 34 0 0 0 34 -20 Z', '#3f9c46'); path(c, 'M-29 -20 A29 29 0 0 0 29 -20 Z', '#e9f7c9'); path(c, 'M-25 -20 A25 25 0 0 0 25 -20 Z', '#f4505a'); for (const [x, y] of [[-18, -14], [18, -14], [0, -16], [-8, 0], [8, 0]]) ellipse(c, x, y, 1.6, 2.6, '#3b2f3a'); face(c, -11, h, 8); },
  pear(c, h) { stem(c, 0, -38); leaf(c, 11, -42, -0.4); path(c, 'M0 -40 Q13 -40 13 -26 Q14 -17 23 -8 Q32 8 18 17 Q0 24 -18 17 Q-32 8 -23 -8 Q-14 -17 -13 -26 Q-13 -40 0 -40 Z', '#b9d53f'); face(c, -4, h); },
  cherry(c, h) { line(c, [-14, -8, -8, -32, 8, -42], '#5c8a35', 3); line(c, [15, -4, 14, -28, 8, -42], '#5c8a35', 3); leaf(c, 18, -40, 0.2, 11); circle(c, 16, 3, 14, '#c9233a'); circle(c, -12, 0, 18, '#e0304a'); c.save(); c.translate(-12, 5); face(c, -7, h, 6); c.restore(); circle(c, 20, -3, 3, '#ffffff80'); },
  lemon(c, h) { path(c, 'M-34 -8 Q-28 -12 -24 -20 Q0 -44 24 -20 Q28 -12 34 -8 Q28 -4 24 4 Q0 28 -24 4 Q-28 -4 -34 -8 Z', '#ffe23d', '#e8bf1e', 2); leaf(c, 20, -30, -0.6); face(c, -11, h); },
  pineapple(c, h) { for (const r of [-0.7, -0.35, 0, 0.35, 0.7]) ellipse(c, Math.sin(r) * 16, -36 - Math.cos(r) * 5, 4.5, 14, '#3f9c46', r); ellipse(c, 0, -4, 21, 26, '#ffc22e'); c.save(); c.beginPath(); c.ellipse(0, -4, 21, 26, 0, 0, TAU); c.clip(); for (let i = -4; i < 5; i++) { line(c, [i * 11 - 26, -32, i * 11 + 26, 24], '#dd9216', 1.6); line(c, [i * 11 + 26, -32, i * 11 - 26, 24], '#dd9216', 1.6); } c.restore(); ellipse(c, 0, -4, 15, 12, '#ffd25e'); face(c, -8, h, 8); },
  peach(c, h) { leaf(c, 13, -36, -0.4, 11); leaf(c, -12, -36, 0.4, 9); circle(c, 0, -8, 27, '#ffb07c'); ellipse(c, 12, -10, 14, 22, '#ff8f7a90'); line(c, [0, -34, -7, -24, -3, -20], '#e67a5c', 2.4); face(c, -9, h); },
  kiwi(c, h) { ellipse(c, 0, -8, 29, 26, '#8d6a3f'); ellipse(c, 0, -8, 25, 22, '#93c83e'); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; ellipse(c, Math.cos(a) * 17, -8 + Math.sin(a) * 15, 1.5, 2.6, INK, a + 1.57); } ellipse(c, 0, -8, 13, 11, '#e6f2b5'); face(c, -11, h, 6); },
  plum(c, h) { stem(c); leaf(c, 12, -38, -0.4); ellipse(c, 0, -8, 24, 27, '#7b3f98'); line(c, [2, -33, 14, -10, 6, 14], '#5f2b79', 2); ellipse(c, -12, -18, 4, 8, '#ffffff50', 0.4); face(c, -10, h); },
  mango(c, h) { stem(c, 10, -32); leaf(c, 22, -36, -0.2); path(c, 'M14 -34 Q34 -28 28 -4 Q20 18 -4 17 Q-32 14 -29 -7 Q-22 -26 -4 -28 Q4 -36 14 -34 Z', '#ffb52e'); ellipse(c, 15, -18, 11, 12, '#f2683c80'); face(c, -7, h); },
  coconut(c, h) { circle(c, 0, -8, 27, '#7d5233'); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; line(c, [Math.cos(a) * 21, -8 + Math.sin(a) * 21, Math.cos(a + 0.3) * 25, -8 + Math.sin(a + 0.3) * 25], '#a47a52', 2); } circle(c, 0, -8, 20, '#fffaf0'); circle(c, 0, -8, 15, '#eaf5f7'); face(c, -11, h, 7); },
  pomegranate(c, h) { path(c, 'M-8 -30 L-10 -43 L-4 -37 L0 -45 L4 -37 L10 -43 L8 -30 Z', '#c22d3f'); circle(c, 0, -7, 26, '#d63a4a'); path(c, 'M8 -24 Q26 -14 18 8 Q8 6 10 -8 Q4 -16 8 -24 Z', '#ffe3d0'); for (const [x, y] of [[13, -16], [18, -9], [14, -5], [17, 1]]) circle(c, x, y, 3, '#a8152f'); c.save(); c.translate(-7, 0); face(c, -10, h, 7); c.restore(); },
  fig(c, h) { path(c, 'M0 -44 Q5 -34 14 -24 Q30 -8 20 9 Q0 24 -20 9 Q-30 -8 -14 -24 Q-5 -34 0 -44 Z', '#6b4585'); for (const x of [-14, 14]) line(c, [x * 0.3, -32, x * 1.2, -10, x, 10], '#8d67a8', 2); face(c, -6, h); },
  apricot(c, h) { stem(c); leaf(c, -11, -38, 0.4); ellipse(c, 0, -8, 25, 25, '#ffae42'); line(c, [0, -32, 9, -20, 5, -2], '#e88a1f', 2.4); ellipse(c, 14, -2, 9, 12, '#ff7f4f60'); face(c, -8, h); },
  blueberry(c, h) { circle(c, 15, 4, 13, '#40559f'); circle(c, -15, 5, 12, '#40559f'); circle(c, 0, -11, 22, '#5570c4'); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; ellipse(c, Math.cos(a) * 6, -29 + Math.sin(a) * 3, 4, 2.6, '#2f3f80', a); } face(c, -12, h); },
  melon(c, h) { ellipse(c, 0, -8, 30, 25, '#f0cf6a'); for (const x of [-18, -6, 6, 18]) line(c, [x * 0.4, -32, x * 1.7, -8, x * 0.4, 16], '#c9a03c', 2); line(c, [0, -33, 1, -38, 6, -40], '#6f8a3a', 4); ellipse(c, 0, -5, 17, 12, '#f0cf6a'); face(c, -10, h); },
};

// ---- Sebzeler ----
const tuft = (c, y, col = '#51a83c') => { for (const r of [-0.6, 0, 0.6]) ellipse(c, Math.sin(r) * 11, y - Math.cos(r) * 9, 4, 11, col, r); };
const VEGS = {
  carrot(c, h) { tuft(c, -30); path(c, 'M-18 -30 Q0 -40 18 -30 Q22 -16 4 20 Q0 25 -4 20 Q-22 -16 -18 -30 Z', '#ff8a2b'); for (const [x, y, w] of [[-15, -5, 7], [9, 2, 6], [-8, 9, 6]]) line(c, [x, y, x + w, y + 1], '#d9660f', 2); face(c, -20, h, 7); },
  tomato(c, h) { ellipse(c, 0, -6, 29, 25, '#ea4335'); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU - 1.57; leaf(c, Math.cos(a) * 9, -28 + Math.sin(a) * 4, a, 9, '#3f8f3a'); } line(c, [0, -29, 1, -38], '#3f8f3a', 4); face(c, -9, h); },
  cucumber(c, h) { c.save(); c.translate(0, -8); c.rotate(0.6); ellipse(c, 0, 0, 15, 33, '#3f8f3a'); for (const [x, y] of [[-9, -18], [9, -14], [-11, 4], [10, 8], [-5, 20], [6, 22]]) circle(c, x, y, 1.6, '#8fcf6a'); circle(c, 0, -29, 3, '#e8d25a'); c.restore(); face(c, -11, h, 7); },
  potato(c, h) { path(c, 'M-26 -16 Q-18 -36 4 -32 Q30 -30 29 -6 Q28 18 2 16 Q-32 18 -26 -16 Z', '#cfa56b'); for (const [x, y] of [[-17, -20], [17, -22], [21, 2], [-16, 7], [5, 11]]) ellipse(c, x, y, 2.4, 1.6, '#9c7440'); face(c, -10, h); },
  onion(c, h) { line(c, [0, -32, 2, -40, -2, -46], '#b98a3a', 5); path(c, 'M0 -38 Q6 -28 20 -20 Q32 -6 20 9 Q0 22 -20 9 Q-32 -6 -20 -20 Q-6 -28 0 -38 Z', '#c97f3d'); for (const x of [-1, 1]) line(c, [0, -34, x * 26, -8, x * 6, 15], '#a3602a', 1.8); for (const x of [-5, 0, 5]) line(c, [x * 0.5, 15, x, 21], '#e8d3a2', 2); face(c, -8, h); },
  eggplant(c, h) { path(c, 'M-8 -30 Q10 -36 14 -20 Q30 -4 20 11 Q0 26 -18 10 Q-28 -8 -8 -30 Z', '#5e3a86'); path(c, 'M-14 -24 Q-10 -36 2 -36 Q16 -36 17 -22 Q9 -27 4 -20 Q-2 -28 -14 -24 Z', '#4f9b3f'); line(c, [2, -35, 4, -44], '#4f9b3f', 5); ellipse(c, -13, -4, 3, 8, '#ffffff50', 0.3); face(c, -8, h); },
  pepper(c, h) { line(c, [0, -31, 0, -38, 5, -43], '#3f8f3a', 5.5); both(s => ellipse(c, s * 13, -10, 15, 23, '#f2443c')); ellipse(c, 0, -8, 14, 25, '#f7584d'); ellipse(c, 0, -31, 13, 4.5, '#3f8f3a'); ellipse(c, -19, -18, 3, 7, '#ffffff60', 0.2); face(c, -12, h); },
  corn(c, h) { ellipse(c, 0, -14, 16, 29, '#ffd43b'); for (let y = -38; y < 6; y += 7) for (let x = -10; x <= 10; x += 6.6) circle(c, x, y, 1.8, '#e8ac17'); both(s => path(c, `M${s * 2} 19 Q${s * 27} 8 ${s * 23} -20 Q${s * 9} -10 ${s * 2} 19 Z`, '#5fb04a')); ellipse(c, 0, -16, 12, 11, '#ffdf6b'); face(c, -20, h, 6); },
  broccoli(c, h) { path(c, 'M-9 -6 L-11 18 Q0 23 11 18 L9 -6 Z', '#9ccc65'); for (const [x, y, r] of [[-19, -14, 12], [19, -14, 12], [-11, -28, 13], [11, -28, 13], [0, -16, 15]]) circle(c, x, y, r, '#3f9142'); for (const [x, y] of [[-20, -18], [-10, -34], [10, -34], [20, -18]]) circle(c, x, y, 4, '#5cb25a'); face(c, -17, h); },
  pea(c, h) { c.save(); c.translate(0, -8); c.rotate(-0.25); path(c, 'M-36 0 Q-18 -22 0 -22 Q18 -22 36 0 Q18 22 0 22 Q-18 22 -36 0 Z', '#4f9b3f'); path(c, 'M-30 0 Q-14 -14 0 -14 Q14 -14 30 0 Q14 14 0 14 Q-14 14 -30 0 Z', '#2f7a2f'); for (const [x, r] of [[-19, 8], [19, 8], [0, 13]]) circle(c, x, 0, r, '#93d455'); face(c, -3, h, 5); c.restore(); },
  mushroom(c, h) { path(c, 'M-12 -10 L-14 14 Q0 22 14 14 L12 -10 Z', '#fdf1dd'); path(c, 'M-30 -9 Q-28 -40 0 -40 Q28 -40 30 -9 Q0 -1 -30 -9 Z', '#d9534a'); for (const [x, y, r] of [[-15, -22, 5], [4, -31, 5], [18, -19, 4.5], [-1, -14, 3.5]]) circle(c, x, y, r, '#fff'); face(c, 2, h, 6); },
  pumpkin(c, h) { line(c, [0, -30, 0, -37, 6, -41], '#5c8a35', 6); both(s => { ellipse(c, s * 19, -7, 13, 20, '#e87a1c'); ellipse(c, s * 10, -7, 13, 23, '#f58c2a'); }); ellipse(c, 0, -7, 12, 24, '#ff9d3d'); face(c, -10, h); },
  garlic(c, h) { path(c, 'M-4 -44 L4 -44 Q4 -30 16 -22 Q32 -8 22 8 Q0 24 -22 8 Q-32 -8 -16 -22 Q-4 -30 -4 -44 Z', '#fbf6ee', '#d9cbb8', 2); both(s => line(c, [s * 3, -30, s * 20, -8, s * 8, 14], '#d9cbb8', 2)); face(c, -8, h, 8); },
  lettuce(c, h) { for (let i = 0; i < 11; i++) { const a = i / 11 * TAU; circle(c, Math.cos(a) * 21, -9 + Math.sin(a) * 19, 10, i % 2 ? '#7cc142' : '#92d152'); } ellipse(c, 0, -8, 21, 19, '#b4e36f'); both(s => line(c, [0, 10, s * 9, -8, s * 14, -21], '#dff5b5', 2)); face(c, -11, h); },
  radish(c, h) { tuft(c, -28); circle(c, 0, -9, 21, '#e8407a'); path(c, 'M-13 6 Q0 14 13 6 Q4 14 1 26 Q-4 14 -13 6 Z', '#fff'); face(c, -13, h, 8); },
  beet(c, h) { both(s => line(c, [0, -28, s * 9, -42], '#c22d5e', 3)); both(s => leaf(c, s * 13, -44, s * -0.9, 11)); circle(c, 0, -7, 24, '#8e2450'); path(c, 'M-8 14 Q0 18 8 14 Q3 20 1 27 Q-3 20 -8 14 Z', '#8e2450'); line(c, [-17, 0, 0, 9, 17, 0], '#b04a76', 2); face(c, -14, h, 8); },
  leek(c, h) { for (const r of [-0.55, 0.55, 0]) ellipse(c, Math.sin(r) * 20, -34 + Math.abs(r) * 8, 7, 18, r ? '#3f8f4a' : '#58a85c', r); path(c, 'M-10 -26 L10 -26 L11 12 Q0 22 -11 12 Z', '#f2f8e4'); path(c, 'M-10 -28 L10 -28 L10 -14 L-10 -14 Z', '#b9dd94'); for (const x of [-5, 0, 5]) line(c, [x, 16, x * 1.4, 23], '#d9cbb8', 1.8); face(c, -5, h, 5); },
  spinach(c, h) { for (const [x, r] of [[-15, -0.55], [15, 0.55], [0, 0]]) { line(c, [0, 20, x * 0.6, -6], '#9ccc65', 4); ellipse(c, x, -16, 13, 21, r ? '#2f7d3b' : '#3b9448', r); } line(c, [0, 4, 0, -30], '#7cc27f', 1.8); face(c, -18, h, 6); },
  cauliflower(c, h) { for (const [x, y, r] of [[-17, -14, 12], [17, -14, 12], [-9, -27, 12], [9, -27, 12], [0, -14, 16]]) circle(c, x, y, r, '#fff8e6'); for (const [x, y] of [[-18, -18], [-9, -32], [9, -32], [18, -18]]) circle(c, x, y, 4, '#efe2c2'); both(s => path(c, `M0 18 Q${s * 34} 16 ${s * 31} -14 Q${s * 18} -4 0 18 Z`, '#6cb84a')); face(c, -17, h); },
  zucchini(c, h) { c.save(); c.translate(0, -8); c.rotate(-0.7); path(c, 'M-10 -27 Q0 -31 10 -27 Q18 14 12 27 Q0 36 -12 27 Q-18 14 -10 -27 Z', '#7ab84a'); for (const x of [-7, 0, 7]) line(c, [x * 0.8, -24, x * 1.2, 26], '#a9d97c', 2); path(c, 'M-6 -27 L-4 -38 L5 -38 L6 -27 Z', '#4c7d2f'); c.restore(); face(c, -9, h, 7); },
};

// ---- Adlar (sıra: ORDER, FRUITS, VEGS ile aynı) ----
const NAMES = {
  animals: {
    tr: 'Zebra,Aslan,Ördek,Kurbağa,Domuz,Ayı,Tavşan,Penguen,Su aygırı,Kedi,Köpek,İnek,Koyun,Maymun,Zürafa,Fare,Tilki,Panda,Tavuk,Baykuş',
    en: 'Zebra,Lion,Duck,Frog,Pig,Bear,Rabbit,Penguin,Hippo,Cat,Dog,Cow,Sheep,Monkey,Giraffe,Mouse,Fox,Panda,Chicken,Owl',
    de: 'Zebra,Löwe,Ente,Frosch,Schwein,Bär,Hase,Pinguin,Nilpferd,Katze,Hund,Kuh,Schaf,Affe,Giraffe,Maus,Fuchs,Panda,Huhn,Eule',
    fr: 'Zèbre,Lion,Canard,Grenouille,Cochon,Ours,Lapin,Pingouin,Hippopotame,Chat,Chien,Vache,Mouton,Singe,Girafe,Souris,Renard,Panda,Poule,Hibou',
    es: 'Cebra,León,Pato,Rana,Cerdo,Oso,Conejo,Pingüino,Hipopótamo,Gato,Perro,Vaca,Oveja,Mono,Jirafa,Ratón,Zorro,Panda,Gallina,Búho',
    it: 'Zebra,Leone,Anatra,Rana,Maiale,Orso,Coniglio,Pinguino,Ippopotamo,Gatto,Cane,Mucca,Pecora,Scimmia,Giraffa,Topo,Volpe,Panda,Gallina,Gufo',
    ru: 'Зебра,Лев,Утка,Лягушка,Свинья,Медведь,Кролик,Пингвин,Бегемот,Кошка,Собака,Корова,Овца,Обезьяна,Жираф,Мышь,Лиса,Панда,Курица,Сова',
    ar: 'حمار وحشي,أسد,بطة,ضفدع,خنزير,دب,أرنب,بطريق,فرس النهر,قطة,كلب,بقرة,خروف,قرد,زرافة,فأر,ثعلب,باندا,دجاجة,بومة',
  },
  fruits: {
    tr: 'Elma,Muz,Portakal,Çilek,Üzüm,Karpuz,Armut,Kiraz,Limon,Ananas,Şeftali,Kivi,Erik,Mango,Hindistan cevizi,Nar,İncir,Kayısı,Yaban mersini,Kavun',
    en: 'Apple,Banana,Orange,Strawberry,Grapes,Watermelon,Pear,Cherry,Lemon,Pineapple,Peach,Kiwi,Plum,Mango,Coconut,Pomegranate,Fig,Apricot,Blueberry,Melon',
    de: 'Apfel,Banane,Orange,Erdbeere,Trauben,Wassermelone,Birne,Kirsche,Zitrone,Ananas,Pfirsich,Kiwi,Pflaume,Mango,Kokosnuss,Granatapfel,Feige,Aprikose,Heidelbeere,Melone',
    fr: 'Pomme,Banane,Orange,Fraise,Raisin,Pastèque,Poire,Cerise,Citron,Ananas,Pêche,Kiwi,Prune,Mangue,Noix de coco,Grenade,Figue,Abricot,Myrtille,Melon',
    es: 'Manzana,Plátano,Naranja,Fresa,Uvas,Sandía,Pera,Cereza,Limón,Piña,Melocotón,Kiwi,Ciruela,Mango,Coco,Granada,Higo,Albaricoque,Arándano,Melón',
    it: 'Mela,Banana,Arancia,Fragola,Uva,Anguria,Pera,Ciliegia,Limone,Ananas,Pesca,Kiwi,Prugna,Mango,Cocco,Melograno,Fico,Albicocca,Mirtillo,Melone',
    ru: 'Яблоко,Банан,Апельсин,Клубника,Виноград,Арбуз,Груша,Вишня,Лимон,Ананас,Персик,Киви,Слива,Манго,Кокос,Гранат,Инжир,Абрикос,Черника,Дыня',
    ar: 'تفاحة,موزة,برتقالة,فراولة,عنب,بطيخ,كمثرى,كرز,ليمون,أناناس,خوخ,كيوي,برقوق,مانجو,جوز الهند,رمان,تين,مشمش,توت أزرق,شمام',
  },
  vegs: {
    tr: 'Havuç,Domates,Salatalık,Patates,Soğan,Patlıcan,Biber,Mısır,Brokoli,Bezelye,Mantar,Balkabağı,Sarımsak,Marul,Turp,Pancar,Pırasa,Ispanak,Karnabahar,Kabak',
    en: 'Carrot,Tomato,Cucumber,Potato,Onion,Eggplant,Pepper,Corn,Broccoli,Peas,Mushroom,Pumpkin,Garlic,Lettuce,Radish,Beetroot,Leek,Spinach,Cauliflower,Zucchini',
    de: 'Karotte,Tomate,Gurke,Kartoffel,Zwiebel,Aubergine,Paprika,Mais,Brokkoli,Erbsen,Pilz,Kürbis,Knoblauch,Salat,Radieschen,Rote Bete,Lauch,Spinat,Blumenkohl,Zucchini',
    fr: 'Carotte,Tomate,Concombre,Pomme de terre,Oignon,Aubergine,Poivron,Maïs,Brocoli,Petits pois,Champignon,Citrouille,Ail,Laitue,Radis,Betterave,Poireau,Épinard,Chou-fleur,Courgette',
    es: 'Zanahoria,Tomate,Pepino,Patata,Cebolla,Berenjena,Pimiento,Maíz,Brócoli,Guisantes,Seta,Calabaza,Ajo,Lechuga,Rábano,Remolacha,Puerro,Espinaca,Coliflor,Calabacín',
    it: 'Carota,Pomodoro,Cetriolo,Patata,Cipolla,Melanzana,Peperone,Mais,Broccolo,Piselli,Fungo,Zucca,Aglio,Lattuga,Ravanello,Barbabietola,Porro,Spinaci,Cavolfiore,Zucchina',
    ru: 'Морковь,Помидор,Огурец,Картофель,Лук,Баклажан,Перец,Кукуруза,Брокколи,Горох,Гриб,Тыква,Чеснок,Салат,Редис,Свёкла,Лук-порей,Шпинат,Цветная капуста,Кабачок',
    ar: 'جزر,طماطم,خيار,بطاطس,بصل,باذنجان,فلفل,ذرة,بروكلي,بازلاء,فطر,يقطين,ثوم,خس,فجل,شمندر,كراث,سبانخ,قرنبيط,كوسا',
  },
};
const ALPHABET = {
  tr: 'ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ', en: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', de: 'ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÜ', fr: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  es: 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ', it: 'ABCDEFGHILMNOPQRSTUVZ', ru: 'АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЫЭЮЯ', ar: 'ابتثجحخدذرزسشصضطظعغفقكلمنهوي',
};
// Tek harf bazı seslerde yanlış okunuyor; okunuşu bilinen dillerde harfin adı verilir
const SPELL = {
  tr: 'a,be,ce,çe,de,e,fe,ge,yumuşak ge,he,ı,i,je,ke,le,me,ne,o,ö,pe,re,se,şe,te,u,ü,ve,ye,ze',
  ar: 'ألف,باء,تاء,ثاء,جيم,حاء,خاء,دال,ذال,راء,زاي,سين,شين,صاد,ضاد,طاء,ظاء,عين,غين,فاء,قاف,كاف,لام,ميم,نون,هاء,واو,ياء',
};

const INKS = ['#e03e3e', '#2279c4', '#2b8a3e', '#7a4cc9', '#d9580d', '#c2307a', '#0c7f86'];
const glyph = (text, i) => (c) => {
  c.save(); c.font = `800 ${text.length > 1 ? 46 : 58}px ui-rounded, "Arial Rounded MT Bold", system-ui, sans-serif`;
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  c.lineWidth = 13; c.strokeStyle = '#fff'; c.strokeText(text, 0, -8);
  c.lineWidth = 3; c.strokeStyle = '#00000022'; c.strokeText(text, 0, -6);
  c.fillStyle = INKS[i % INKS.length]; c.fillText(text, 0, -8); c.restore();
};

const cache = {};
function all(topic, lang) {
  const key = topic === 'letters' ? topic + lang : topic;
  if (cache[key]) return cache[key];
  const base = (id, i, o) => ({ topic, id, i, ring: RINGS[i % RINGS.length], r: 34, hp: 2, ...o });
  if (topic === 'animals') {
    const by = Object.fromEntries([...ANIMALS, ...MORE].map(a => [a.name, a]));
    return cache[key] = ORDER.map((n, i) => base(n, i, by[n]));
  }
  if (topic === 'numbers') return cache[key] = Array.from({ length: 21 }, (_, i) => base(String(i), i, { head: glyph(String(i), i) }));
  if (topic === 'letters') return cache[key] = [...ALPHABET[lang]].map((l, i) => base(l, i, { lang, head: glyph(l, i) }));
  return cache[key] = Object.entries(topic === 'fruits' ? FRUITS : VEGS).map(([n, head], i) => base(n, i, { head }));
}

export const TOPICS = ['animals', 'fruits', 'vegs', 'numbers', 'letters'];
export const COUNTS = [5, 10, 15, 20];

// Bir oyunun çıkartmaları. Rakamlar 0'dan sayıya kadar sırayla; diğerleri rastgele seçilir.
export function makeSet(topic, count, lang) {
  const list = all(topic, lang);
  if (topic === 'numbers') return list.slice(0, count + 1);
  const pick = [...list];
  for (let i = pick.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pick[i], pick[j]] = [pick[j], pick[i]]; }
  const set = pick.slice(0, count);
  return topic === 'letters' ? set.sort((a, b) => a.i - b.i) : set;
}
export function restoreSet(topic, ids, lang) {
  if (!TOPICS.includes(topic) || !Object.hasOwn(ALPHABET, lang) || !Array.isArray(ids) || !ids.length) return null;
  const set = ids.map(id => all(topic, lang).find(o => o.id === id));
  return set.every(Boolean) ? set : null;
}
export const nameOf = (o, lang) => NAMES[o.topic] ? NAMES[o.topic][lang].split(',')[o.i] : o.id;
// { text, lang }: sesli okunacak metin
export function spoken(o, lang) {
  if (o.topic !== 'letters') return { text: nameOf(o, lang), lang };
  return { text: SPELL[o.lang] ? SPELL[o.lang].split(',')[o.i] : o.id.toLowerCase(), lang: o.lang };
}
export const sample = (topic, lang) => {
  const l = all(topic, lang);
  return { animals: [0, 1, 9], fruits: [0, 1, 3], vegs: [0, 8, 1], numbers: [1, 2, 3], letters: [0, 1, 2] }[topic].map(i => l[i]);
};
export { all as allItems };
