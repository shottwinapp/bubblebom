// Menü ekranları: ana ekran, ayarlar, oyuncu sayısı, duraklatma
import * as snd from './audio.js';
import { LANGS, setLang, t } from './i18n.js';
import { ANIMALS, animal } from './art.js';
import { bush } from './scenes.js';

const $ = id => document.getElementById(id);
export const store = {
  get(k) { try { return localStorage.getItem('bb-' + k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem('bb-' + k, v); } catch {} },
};

let muted = store.get('muted') === '1';
let choice = store.get('lang') || 'auto';
let canResume = false;

export function show(name) { // name: home | settings | players | pause | null (oyun)
  for (const s of document.querySelectorAll('.screen')) s.hidden = s.id !== name;
  $('close').hidden = name !== null;
}

export function setResumable(yes) { canResume = yes; refresh(); }

export function showPause(scores, colors) {
  $('scores').replaceChildren(...scores.map((n, i) => {
    const d = document.createElement('div');
    d.className = 'score';
    d.style.background = colors[i].btn;
    const who = document.createElement('span'), num = document.createElement('b');
    who.textContent = `${t('player')} ${i + 1}`;
    num.textContent = `★ ${n}`;
    d.append(who, num);
    return d;
  }));
  show('pause');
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
  const put = (kind, x, y, z) => { c.save(); c.translate(x, y); c.scale(z, z); animal(c, ANIMALS[kind], true, s.look); c.restore(); };
  if (s.id === 'peek') { put(4, 125, 190, 1); bush(c, 125, 236); put(3, 215, 206, 0.8); bush(c, 215, 242); bush(c, 32, 238); }
  else if (s.id === 'spring') { put(1, 42, 200, 0.95); put(2, 208, 200, 0.95); }
  else { put(0, 70, 196, 1); put(6, 180, 206, 1); }
  return cv;
}

export function initUI({ scenes, scene, onScene, onPlayers, onResume, onPause, onHome, colors }) {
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
  $('open-settings').onclick = () => show('settings');
  for (const b of document.querySelectorAll('.back')) b.onclick = () => show('home');
  $('resume').onclick = $('continue').onclick = onResume;
  $('close').onclick = onPause;
  $('go-home').onclick = onHome;
  $('sound').onclick = () => { muted = !muted; store.set('muted', muted ? '1' : '0'); snd.setMuted(muted); refresh(); };
  $('app').addEventListener('click', snd.unlock);
  snd.setMuted(muted);
  refresh();
  show('home');
}
