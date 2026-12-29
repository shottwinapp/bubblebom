// Menü ekranları: ana ekran, ayarlar, oyuncu sayısı, duraklatma
import * as snd from './audio.js';
import { LANGS, setLang, t } from './i18n.js';
import { animal } from './art.js';
import { bush } from './scenes.js';
import { TOPICS, COUNTS, sample } from './items.js';
import { fillPrivacy } from './privacy.js';

const $ = id => document.getElementById(id);
export const store = {
  get(k) { try { return localStorage.getItem('bb-' + k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem('bb-' + k, v); } catch {} },
};

let muted = store.get('muted') === '1';
let choice = store.get('lang') || 'auto';
let canResume = false;
// Menü seçimleri; yeni oyun başlarken kullanılır
export const prefs = {
  topic: TOPICS.includes(store.get('topic')) ? store.get('topic') : 'animals',
  count: COUNTS.includes(+store.get('count')) ? +store.get('count') : 10,
};

export function show(name) { // name: home | settings | players | pause | gate | privacy | null (oyun)
  for (const s of document.querySelectorAll('.screen')) s.hidden = s.id !== name;
  $('close').hidden = name !== null;
}

export function setResumable(yes) { canResume = yes; refresh(); }

export function setTopic(id) {
  prefs.topic = id; store.set('topic', id);
  for (const b of $('topics').children) b.setAttribute('aria-pressed', String(b.dataset.id === id));
}

// list: [{ score, got }]; winner: kazananın sırası veya null
export function showPause(list, colors, of, winner) {
  const won = winner !== null, who = i => `${t('player')} ${i + 1}`;
  $('result').textContent = !won ? t('scores') : list.length > 1 ? t('wins').replace('{p}', who(winner)) : t('bravo');
  $('scores').replaceChildren(...list.map((p, i) => {
    const d = document.createElement('div');
    d.className = i === winner ? 'score won' : 'score';
    d.style.background = colors[i].btn;
    const name = document.createElement('span'), num = document.createElement('b'), got = document.createElement('span');
    name.textContent = `${i === winner ? '🏆 ' : ''}${who(i)}`;
    num.textContent = `★ ${p.score}`;
    got.textContent = `${t('stickers')}: ${p.got}/${of}`;
    d.append(name, num, got);
    return d;
  }));
  $('continue').hidden = won; $('again').hidden = !won;
  show('pause');
}

// ---- Ebeveyn kilidi: küçük çocuğun yapamayacağı bir çarpma işlemi ----
let gateAnswer = '', typed = '', gateDone = null;
function askGate(done) {
  const n = () => 3 + Math.floor(Math.random() * 7);
  let a, b; do { a = n(); b = n(); } while (a * b < 12);
  gateAnswer = String(a * b); typed = ''; gateDone = done;
  $('sum').dataset.q = `${a} × ${b} =`;
  drawGate(); show('gate');
}
function drawGate() { $('sum').textContent = `${$('sum').dataset.q} ${typed.padEnd(2, '_')}`; }
function gateKey(d) {
  if (typed.length > 1) return;
  typed += d; drawGate();
  if (typed.length < 2) return;
  const ok = typed === gateAnswer, done = gateDone;
  setTimeout(() => {
    if ($('gate').hidden || gateDone !== done) return;
    if (ok) done(); else askGate(done); // yanlışta yeni soru
  }, 250);
}

function refresh() {
  const lang = setLang(choice);
  document.documentElement.lang = lang;
  document.querySelector('#app').dir = lang === 'ar' ? 'rtl' : 'ltr';
  for (const el of document.querySelectorAll('[data-t]')) el.textContent = t(el.dataset.t);
  for (const el of document.querySelectorAll('[data-label]')) el.setAttribute('aria-label', t(el.dataset.label));
  $('resume').hidden = !canResume;
  $('start').textContent = t(canResume ? 'newGame' : 'start');
  $('sound').textContent = `${muted ? '🔇' : '🔊'} ${t(muted ? 'off' : 'on')}`;
  $('sound').setAttribute('aria-pressed', String(!muted));
  for (const b of $('amounts').children) b.setAttribute('aria-pressed', String(+b.textContent === prefs.count));
  for (const b of $('topics').children) if (b.dataset.id === 'letters') b.replaceChild(topicArt('letters'), b.firstChild);
  fillPrivacy($('privacy-text'), lang);
  for (const b of $('langs').children) {
    if (b.dataset.code === 'auto') b.textContent = `📱 ${t('phone')}`;
    b.setAttribute('aria-pressed', String(b.dataset.code === choice));
  }
}

// Mod kutucuğunun küçük resmi: modun kendi zemini ve bir-iki hayvanı
function tileArt(s) {
  const cv = document.createElement('canvas'), c = cv.getContext('2d'), k = 1.2;
  cv.width = 300; cv.height = 150;
  const area = { l: -10, r: 260 };
  c.scale(k, k); c.translate(0, -137.5);
  c.fillStyle = '#8fd66b'; c.fillRect(0, 0, 250, 400);
  s.ground(c, 250, area); s.live(c, area, 1.3);
  const all = sample('animals', 'tr'), fr = sample('fruits', 'tr');
  const put = (o, x, y, z) => { c.save(); c.translate(x, y); c.scale(z, z); animal(c, o, true, s.look); c.restore(); };
  if (s.id === 'peek') { put(all[1], 125, 190, 1); bush(c, 125, 236); put(all[2], 215, 206, 0.8); bush(c, 215, 242); bush(c, 32, 238); }
  else if (s.id === 'spring') { put(all[0], 42, 200, 0.95); put(fr[0], 208, 200, 0.95); }
  else { put(all[1], 70, 196, 1); put(all[2], 180, 206, 1); }
  return cv;
}
function topicArt(id) {
  const cv = document.createElement('canvas'), c = cv.getContext('2d');
  cv.width = 260; cv.height = 116;
  c.fillStyle = { animals: '#cdeeb4', fruits: '#ffe3c2', vegs: '#d9f0c8', numbers: '#cfe8fb', letters: '#e9dcfb' }[id]; c.fillRect(0, 0, 260, 116);
  sample(id, setLang(choice)).forEach((o, i) => { c.save(); c.translate(48 + i * 82, 72); c.scale(1.35, 1.35); o.head(c, true); c.restore(); });
  return cv;
}

export function initUI({ scenes, scene, onScene, onPlayers, onAgain, onTopic, onResume, onPause, onHome, colors }) {
  for (const s of scenes) {
    const b = document.createElement('button'), name = document.createElement('span');
    b.type = 'button'; name.dataset.t = s.id;
    b.append(tileArt(s), name);
    b.setAttribute('aria-pressed', String(s.id === scene));
    b.onclick = () => {
      for (const o of $('scenes').children) o.setAttribute('aria-pressed', String(o === b));
      onScene(s.id);
    };
    $('scenes').append(b);
  }
  for (const id of TOPICS) {
    const b = document.createElement('button'), name = document.createElement('span');
    b.type = 'button'; b.dataset.id = id; name.dataset.t = id;
    b.append(topicArt(id), name);
    b.onclick = () => { setTopic(id); onTopic(); };
    $('topics').append(b);
  }
  setTopic(prefs.topic);
  for (const n of COUNTS) {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = n;
    b.onclick = () => { prefs.count = n; store.set('count', n); refresh(); };
    $('amounts').append(b);
  }
  for (const d of '1234567890') {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = d; b.onclick = () => gateKey(d);
    $('keys').append(b);
  }
  for (const l of [{ code: 'auto', name: '' }, ...LANGS]) {
    const b = document.createElement('button');
    b.type = 'button'; b.dataset.code = l.code; b.textContent = l.name;
    b.onclick = () => { choice = l.code; store.set('lang', choice); refresh(); };
    $('langs').append(b);
  }
  for (let n = 1; n <= 4; n++) {
    const b = document.createElement('button'), num = document.createElement('b'), dots = document.createElement('span');
    b.type = 'button'; num.textContent = n;
    for (let i = 0; i < n; i++) { const d = document.createElement('i'); d.style.background = colors[i].btn; dots.append(d); }
    b.append(num, dots);
    b.onclick = () => onPlayers(n);
    $('counts').append(b);
  }
  $('start').onclick = () => show('players');
  $('open-settings').onclick = () => askGate(() => show('settings'));
  $('install').onclick = () => askGate(() => { show('home'); $('install').dispatchEvent(new Event('gate-ok')); });
  $('open-privacy').onclick = () => { show('privacy'); $('privacy-text').scrollTop = 0; };
  for (const b of document.querySelectorAll('.back')) b.onclick = () => show(b.parentNode.id === 'privacy' ? 'settings' : 'home');
  $('again').onclick = onAgain;
  $('resume').onclick = $('continue').onclick = onResume;
  $('close').onclick = onPause;
  $('go-home').onclick = onHome;
  $('sound').onclick = () => { muted = !muted; store.set('muted', muted ? '1' : '0'); snd.setMuted(muted); refresh(); };
  $('app').addEventListener('click', snd.unlock);
  snd.setMuted(muted);
  refresh();
  show('home');
}
