// Oyun modları. Her mod: zemini nasıl çizilir, hayvanlar nereden gelir ve nasıl hareket eder.
// area = { l, r }: iki kıyı arasındaki oyun alanı. Hayvan alanları: s ölçek, a saydamlık, on vurulabilir mi.
import { circle, ellipse } from './art.js';

const H = 400, TAU = Math.PI * 2;
const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function band(c, area, pad) { // iki kıyı arası, dalgalı kenarlı şerit
  c.beginPath();
  for (let y = -10; y <= H + 10; y += 10) c.lineTo(area.l - pad + Math.sin(y / 42) * 7, y);
  for (let y = H + 10; y >= -10; y -= 10) c.lineTo(area.r + pad + Math.sin(y / 37 + 2) * 7, y);
  c.closePath();
}
// Üstten (dir=1) ya da alttan (dir=-1) gelen hayvanlar: durağına kadar hızlı, sonra yavaş
function drift(t, dt, targets, dir) {
  const clear = !targets.some(o => o !== t && !o.caught && (o.y - t.y) * dir > 0 && Math.hypot(o.x - t.x, o.y - t.y) < 95);
  t.y += dir * t.v * ((t.settle - t.y) * dir > 0 && clear ? 4 : 1) * dt;
}
function placeX(area, targets, y, space) {
  for (let i = 0; i < 8; i++) {
    const x = rand(area.l + 45, area.r - 45);
    if (!targets.some(t => !t.caught && Math.hypot(t.x - x, t.y - y) < space)) return x;
  }
  return null;
}

const river = {
  id: 'river', look: 'ring', every: 0.55, max: () => 6, first: [90, 200, 310],
  ground(c, W, area) {
    band(c, area, 16); c.fillStyle = '#f4dfa0'; c.fill();
    band(c, area, 4); c.fillStyle = '#d8f5ff'; c.fill();
    const g = c.createLinearGradient(area.l, 0, area.r, 0);
    g.addColorStop(0, '#62c8f0'); g.addColorStop(0.5, '#36a9e1'); g.addColorStop(1, '#62c8f0');
    band(c, area, 0); c.fillStyle = g; c.fill();
  },
  live(c, area, time) {
    c.strokeStyle = '#ffffff70'; c.lineWidth = 4; c.lineCap = 'round';
    c.beginPath();
    for (let i = 0; i < 12; i++) {
      const x = area.l + 26 + ((i * 0.618) % 1) * (area.r - area.l - 70);
      const y = (i * 71 + time * (26 + i % 3 * 6)) % (H + 40) - 20;
      c.moveTo(x, y); c.quadraticCurveTo(x + 9, y + 7, x + 18, y); c.quadraticCurveTo(x + 27, y - 7, x + 36, y);
    }
    c.stroke();
  },
  spawn(area, targets, y = -55) {
    const x = placeX(area, targets, y, 92);
    return x === null ? null : { x, y, v: rand(20, 36), settle: rand(70, 290) };
  },
  move(t, dt, area, targets) {
    drift(t, dt, targets, 1);
    t.on = t.y > 30;
    return t.y < H + 60;
  },
};

const pondR = area => Math.min(88, (area.r - area.l) * 0.27);
const spring = {
  id: 'spring', look: 'plain', every: 0.7, max: () => 6, first: [0, 0],
  life: 11, // saniye: vurulmayan hayvan bu süre sonunda solup gider
  ground(c, W, area) {
    const x = (area.l + area.r) / 2, y = H / 2, r = pondR(area);
    ellipse(c, x, y, r * 1.9, 185, '#a6e07f');
    for (let i = 0; i < 16; i++) {
      const a = i / 16 * TAU, q = i % 2 ? 11 : 14;
      ellipse(c, x + Math.cos(a) * (r + 9), y + Math.sin(a) * (r + 9), q + 3, q, i % 3 ? '#b9bcc9' : '#9fa3b4');
    }
    circle(c, x, y, r + 3, '#d8f5ff');
    const g = c.createRadialGradient(x, y, 8, x, y, r);
    g.addColorStop(0, '#7fd8f8'); g.addColorStop(1, '#2f9fd8');
    circle(c, x, y, r, g);
  },
  live(c, area, time) {
    const x = (area.l + area.r) / 2, y = H / 2, r = pondR(area);
    c.lineWidth = 3;
    for (let i = 0; i < 3; i++) {
      const k = (time * 0.4 + i / 3) % 1;
      c.beginPath(); c.arc(x, y, 8 + k * (r - 12), 0, TAU);
      c.strokeStyle = `rgba(255,255,255,${(0.65 * (1 - k)).toFixed(3)})`; c.stroke();
    }
    for (let i = 0; i < 14; i++) { // fıskiye damlaları
      const k = (time * 0.9 + i * 0.37) % 1, a = i * 2.4;
      circle(c, x + Math.cos(a) * k * r * 0.6, y + Math.sin(a) * k * r * 0.35 - Math.sin(k * Math.PI) * 48, 5 - k * 2, '#e6f9ff');
    }
  },
  spawn(area) {
    return { x: (area.l + area.r) / 2, y: H / 2, head: rand(0, TAU), s: 0.15 };
  },
  move(t, dt, area, targets) {
    t.s = Math.min(0.8, 0.15 + t.age * 1.3);
    t.head += Math.sin(t.age * 1.7 + t.ph) * 1.3 * dt;
    const v = 34 + 150 * Math.exp(-t.age * 2);
    let vx = Math.cos(t.head) * v, vy = Math.sin(t.head) * v;
    for (const o of targets) { // birbirinin üstüne binmesinler
      const d = Math.hypot(t.x - o.x, t.y - o.y);
      if (o !== t && !o.caught && d > 1 && d < 78) { vx += (t.x - o.x) / d * 34; vy += (t.y - o.y) / d * 34; }
    }
    t.x += vx * dt; t.y += vy * dt;
    const l = area.l + 32, r = area.r - 32, top = 48, bottom = H - 42;
    if (t.x < l || t.x > r) t.head = Math.PI - t.head;
    if (t.y < top || t.y > bottom) t.head = -t.head;
    t.x = clamp(t.x, l, r); t.y = clamp(t.y, top, bottom);
    t.a = clamp(spring.life + 1.5 - t.age, 0, 1.5) / 1.5;
    t.on = t.age > 0.4 && t.age < spring.life;
    return t.a > 0;
  },
};

const cloud = (c, x, y, s, col = '#ffffffd9') => {
  for (const [dx, dy, r] of [[-26, 4, 15], [0, -6, 21], [25, 3, 16], [0, 8, 16]]) circle(c, x + dx * s, y + dy * s, r * s, col);
};
const sky = {
  id: 'sky', look: 'balloon', every: 0.6, max: () => 6, first: [310, 200, 90],
  ground(c, W, area) {
    band(c, area, 14); c.fillStyle = '#6aa84a'; c.fill();
    band(c, area, 6); c.fillStyle = '#a9784d'; c.fill();
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#5fb4f2'); g.addColorStop(1, '#d3efff');
    band(c, area, 0); c.fillStyle = g; c.fill();
  },
  live(c, area, time) {
    const w = area.r - area.l;
    for (let i = 0; i < 4; i++) {
      const k = ((i * 0.27 + time * 0.012 * (1 + i % 2)) % 1);
      cloud(c, area.l + 48 + k * (w - 96), 60 + i * 95, (0.65 + i % 2 * 0.25) * Math.min(1, k * 8, (1 - k) * 8));
    }
  },
  spawn(area, targets, y = H + 62) {
    const x = placeX(area, targets, y, 104);
    return x === null ? null : { x, y, v: rand(18, 32), settle: rand(110, 330), rMin: 44 };
  },
  move(t, dt, area, targets) {
    drift(t, dt, targets, -1);
    t.x = clamp(t.x + Math.cos(t.age * 0.9 + t.ph) * 14 * dt, area.l + 40, area.r - 40);
    t.on = t.y < H - 30;
    return t.y > -70;
  },
};

const spots = area => {
  const w = area.r - area.l, cols = w >= 290 ? 3 : 2, list = [];
  [128, 238, 350].forEach((y, row) => {
    for (let i = 0; i < cols; i++) list.push({ x: area.l + w * (i + 0.5) / cols + (row % 2 ? 9 : -9), y });
  });
  return list;
};
const peek = {
  id: 'peek', look: 'plain', every: 0.7, max: area => Math.min(5, spots(area).length - 2), first: [0, 0, 0],
  stay: 7, // saniye: çalının üstünde bekleme süresi
  spots,
  ground(c, W, area) {
    band(c, area, 10); c.fillStyle = '#b5e58b'; c.fill();
    band(c, area, 0); c.fillStyle = '#7cc66a'; c.fill();
    for (const [i, s] of spots(area).entries()) {
      const x = s.x + (i % 2 ? 44 : -44), y = s.y + 26;
      c.fillStyle = '#fff4dd'; c.fillRect(x - 3, y - 8, 6, 9);
      c.beginPath(); c.arc(x, y - 7, 9, Math.PI, 0); c.closePath(); c.fillStyle = '#ff6b6b'; c.fill();
      circle(c, x - 3, y - 11, 1.8, '#fff'); circle(c, x + 4, y - 10, 1.6, '#fff');
    }
  },
  live(c, area, time) { // kelebekler
    for (let i = 0; i < 3; i++) {
      const x = area.l + 40 + (Math.sin(time * 0.23 + i * 2.1) * 0.5 + 0.5) * (area.r - area.l - 80);
      const y = 200 + Math.sin(time * 0.37 + i * 1.9) * 160, f = 0.35 + Math.abs(Math.sin(time * 9 + i)) * 0.65;
      for (const d of [-1, 1]) ellipse(c, x + d * 5 * f, y, 5.5 * f, 7, ['#ffd43b', '#ff9ecb', '#fff'][i]);
      ellipse(c, x, y, 1.6, 6, '#3b2f3a');
    }
  },
  spawn(area, targets) {
    const free = spots(area).map((_, i) => i).filter(i => !targets.some(t => t.spot === i));
    if (!free.length) return null;
    const spot = free[Math.floor(Math.random() * free.length)], p = spots(area)[spot];
    return { spot, x: p.x, y: p.y, s: 0.5, a: 0 };
  },
  move(t, dt, area) {
    const p = spots(area)[t.spot];
    if (!p) return false;
    // önce çalı hışırdar, sonra hayvan çıkar, bekler ve yine saklanır
    const up = clamp(Math.min((t.age - 0.6) * 2.5, (peek.stay + 1.4 - t.age) * 2.5), 0, 1);
    t.x = p.x; t.y = p.y - 50 * up;
    t.s = 0.5 + 0.5 * up;
    t.a = up > 0 ? 1 : 0;
    t.on = up >= 1;
    return t.age < peek.stay + 1.4;
  },
};

export function bush(c, x, y, shake = 0) {
  c.save(); c.translate(x, y); c.rotate(shake);
  ellipse(c, 0, 28, 46, 9, '#00000026');
  for (const [dx, dy, r] of [[-27, 6, 21], [27, 6, 21], [0, -8, 26], [-12, 10, 21], [13, 10, 21]]) circle(c, dx, dy, r, '#2f8f46');
  for (const [dx, dy, r] of [[-27, 1, 14], [26, 1, 14], [0, -14, 17]]) circle(c, dx, dy, r, '#45ad58');
  for (const [dx, dy] of [[-22, 14], [5, 4], [25, 15], [-6, -18]]) circle(c, dx, dy, 3.6, '#ff6b6b');
  c.restore();
}

export const SCENES = [river, spring, sky, peek];
