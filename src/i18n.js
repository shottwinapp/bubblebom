// Menü yazıları. Yeni dil eklemek için aynı sırayla bir satır eklemek yeterli.
const KEYS = ['name', 'start', 'newGame', 'resume', 'settings', 'sound', 'on', 'off', 'language', 'phone',
  'howMany', 'player', 'scores', 'home', 'cont', 'back', 'close', 'install', 'iosHint'];
const TEXT = {
  tr: ['Türkçe', 'Oyuna başla', 'Yeni oyun', 'Kaldığın yerden devam et', 'Ayarlar', 'Ses', 'Açık', 'Kapalı', 'Dil', 'Telefon dili',
    'Kaç kişi oynayacaksınız?', 'Oyuncu', 'Puanlar', 'Ana ekran', 'Oyuna devam et', 'Geri', 'Oyunu durdur', 'Uygulamayı yükle', 'Tam ekran için: Paylaş → Ana Ekrana Ekle'],
  en: ['English', 'Start game', 'New game', 'Continue your game', 'Settings', 'Sound', 'On', 'Off', 'Language', 'Phone language',
    'How many players?', 'Player', 'Scores', 'Main menu', 'Keep playing', 'Back', 'Pause game', 'Install app', 'For full screen: Share → Add to Home Screen'],
  de: ['Deutsch', 'Spiel starten', 'Neues Spiel', 'Spiel fortsetzen', 'Einstellungen', 'Ton', 'An', 'Aus', 'Sprache', 'Handysprache',
    'Wie viele Spieler?', 'Spieler', 'Punkte', 'Hauptmenü', 'Weiterspielen', 'Zurück', 'Spiel anhalten', 'App installieren', 'Für Vollbild: Teilen → Zum Home-Bildschirm'],
  fr: ['Français', 'Jouer', 'Nouvelle partie', 'Reprendre la partie', 'Réglages', 'Son', 'Activé', 'Coupé', 'Langue', 'Langue du téléphone',
    'Combien de joueurs ?', 'Joueur', 'Scores', 'Menu principal', 'Continuer', 'Retour', 'Mettre en pause', "Installer l'appli", "Plein écran : Partager → Sur l'écran d'accueil"],
  es: ['Español', 'Jugar', 'Partida nueva', 'Seguir la partida', 'Ajustes', 'Sonido', 'Sí', 'No', 'Idioma', 'Idioma del teléfono',
    '¿Cuántos jugadores?', 'Jugador', 'Puntos', 'Menú principal', 'Seguir jugando', 'Atrás', 'Pausar', 'Instalar app', 'Pantalla completa: Compartir → Añadir a pantalla de inicio'],
  it: ['Italiano', 'Gioca', 'Nuova partita', 'Riprendi la partita', 'Impostazioni', 'Audio', 'Sì', 'No', 'Lingua', 'Lingua del telefono',
    'Quanti giocatori?', 'Giocatore', 'Punti', 'Menu principale', 'Continua', 'Indietro', 'Pausa', "Installa l'app", 'Schermo intero: Condividi → Aggiungi a Home'],
  ru: ['Русский', 'Играть', 'Новая игра', 'Продолжить игру', 'Настройки', 'Звук', 'Вкл.', 'Выкл.', 'Язык', 'Язык телефона',
    'Сколько игроков?', 'Игрок', 'Очки', 'Главное меню', 'Играть дальше', 'Назад', 'Пауза', 'Установить', 'На весь экран: Поделиться → На экран «Домой»'],
  ar: ['العربية', 'ابدأ اللعب', 'لعبة جديدة', 'أكمل لعبتك', 'الإعدادات', 'الصوت', 'مفعّل', 'مغلق', 'اللغة', 'لغة الهاتف',
    'كم عدد اللاعبين؟', 'لاعب', 'النقاط', 'القائمة الرئيسية', 'تابع اللعب', 'رجوع', 'إيقاف مؤقت', 'تثبيت التطبيق', 'لملء الشاشة: مشاركة ← إضافة إلى الشاشة الرئيسية'],
};
export const LANGS = Object.keys(TEXT).map(code => ({ code, name: TEXT[code][0] }));

let lang = 'en';
export function setLang(choice) { // 'auto' = telefonun dili
  const wanted = choice === 'auto' ? (navigator.languages || [navigator.language]) : [choice];
  lang = wanted.map(l => String(l).slice(0, 2).toLowerCase()).find(l => Object.hasOwn(TEXT, l)) || 'en';
  return lang;
}
export const t = key => TEXT[lang][KEYS.indexOf(key)];
