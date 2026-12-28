// Menü ekranları: ana ekran, ayarlar, oyuncu sayısı, duraklatma
import * as snd from './audio.js';
import { LANGS, setLang, t } from './i18n.js';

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

export function initUI({ onPlayers, onResume, onPause, onHome, colors }) {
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
