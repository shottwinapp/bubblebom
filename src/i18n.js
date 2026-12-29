// Menü yazıları. Yeni dil eklemek için aynı sırayla bir satır eklemek yeterli.
const KEYS = ['name', 'start', 'newGame', 'resume', 'settings', 'sound', 'on', 'off', 'language', 'phone',
  'howMany', 'player', 'scores', 'home', 'cont', 'back', 'close', 'install', 'iosHint',
  'river', 'spring', 'sky', 'peek',
  'animals', 'fruits', 'vegs', 'numbers', 'letters', 'stickers', 'privacy', 'gate', 'gateHint', 'wins', 'bravo', 'again'];
const TEXT = {
  tr: ['Türkçe', 'Oyuna başla', 'Yeni oyun', 'Kaldığın yerden devam et', 'Ayarlar', 'Ses', 'Açık', 'Kapalı', 'Dil', 'Telefon dili',
    'Kaç kişi oynayacaksınız?', 'Oyuncu', 'Puanlar', 'Ana ekran', 'Oyuna devam et', 'Geri', 'Oyunu durdur', 'Uygulamayı yükle', 'Tam ekran için: Paylaş → Ana Ekrana Ekle',
    'Akan ırmak', 'Su pınarı', 'Gökyüzü', 'Saklambaç',
    'Hayvanlar', 'Meyveler', 'Sebzeler', 'Rakamlar', 'Harfler', 'Çıkartma sayısı', 'Gizlilik', 'Ebeveyn kontrolü', 'Devam etmek için sonucu yazın', '{p} kazandı!', 'Bravo!', 'Tekrar oyna'],
  en: ['English', 'Start game', 'New game', 'Continue your game', 'Settings', 'Sound', 'On', 'Off', 'Language', 'Phone language',
    'How many players?', 'Player', 'Scores', 'Main menu', 'Keep playing', 'Back', 'Pause game', 'Install app', 'For full screen: Share → Add to Home Screen',
    'River', 'Water spring', 'Sky', 'Hide and seek',
    'Animals', 'Fruits', 'Vegetables', 'Numbers', 'Letters', 'Stickers', 'Privacy', 'For parents', 'Enter the answer to continue', '{p} wins!', 'Well done!', 'Play again'],
  de: ['Deutsch', 'Spiel starten', 'Neues Spiel', 'Spiel fortsetzen', 'Einstellungen', 'Ton', 'An', 'Aus', 'Sprache', 'Handysprache',
    'Wie viele Spieler?', 'Spieler', 'Punkte', 'Hauptmenü', 'Weiterspielen', 'Zurück', 'Spiel anhalten', 'App installieren', 'Für Vollbild: Teilen → Zum Home-Bildschirm',
    'Fluss', 'Quelle', 'Himmel', 'Verstecken',
    'Tiere', 'Obst', 'Gemüse', 'Zahlen', 'Buchstaben', 'Sticker', 'Datenschutz', 'Für Eltern', 'Ergebnis eingeben, um fortzufahren', '{p} gewinnt!', 'Super!', 'Nochmal spielen'],
  fr: ['Français', 'Jouer', 'Nouvelle partie', 'Reprendre la partie', 'Réglages', 'Son', 'Activé', 'Coupé', 'Langue', 'Langue du téléphone',
    'Combien de joueurs ?', 'Joueur', 'Scores', 'Menu principal', 'Continuer', 'Retour', 'Mettre en pause', "Installer l'appli", "Plein écran : Partager → Sur l'écran d'accueil",
    'Rivière', 'Source', 'Ciel', 'Cache-cache',
    'Animaux', 'Fruits', 'Légumes', 'Chiffres', 'Lettres', 'Autocollants', 'Confidentialité', 'Pour les parents', 'Entrez le résultat pour continuer', '{p} gagne !', 'Bravo !', 'Rejouer'],
  es: ['Español', 'Jugar', 'Partida nueva', 'Seguir la partida', 'Ajustes', 'Sonido', 'Sí', 'No', 'Idioma', 'Idioma del teléfono',
    '¿Cuántos jugadores?', 'Jugador', 'Puntos', 'Menú principal', 'Seguir jugando', 'Atrás', 'Pausar', 'Instalar app', 'Pantalla completa: Compartir → Añadir a pantalla de inicio',
    'Río', 'Manantial', 'Cielo', 'Escondite',
    'Animales', 'Frutas', 'Verduras', 'Números', 'Letras', 'Pegatinas', 'Privacidad', 'Para padres', 'Escribe el resultado para continuar', '¡Gana {p}!', '¡Muy bien!', 'Jugar otra vez'],
  it: ['Italiano', 'Gioca', 'Nuova partita', 'Riprendi la partita', 'Impostazioni', 'Audio', 'Sì', 'No', 'Lingua', 'Lingua del telefono',
    'Quanti giocatori?', 'Giocatore', 'Punti', 'Menu principale', 'Continua', 'Indietro', 'Pausa', "Installa l'app", 'Schermo intero: Condividi → Aggiungi a Home',
    'Fiume', 'Sorgente', 'Cielo', 'Nascondino',
    'Animali', 'Frutta', 'Verdura', 'Numeri', 'Lettere', 'Adesivi', 'Privacy', 'Per i genitori', 'Inserisci il risultato per continuare', 'Vince {p}!', 'Bravissimi!', 'Gioca ancora'],
  ru: ['Русский', 'Играть', 'Новая игра', 'Продолжить игру', 'Настройки', 'Звук', 'Вкл.', 'Выкл.', 'Язык', 'Язык телефона',
    'Сколько игроков?', 'Игрок', 'Очки', 'Главное меню', 'Играть дальше', 'Назад', 'Пауза', 'Установить', 'На весь экран: Поделиться → На экран «Домой»',
    'Река', 'Родник', 'Небо', 'Прятки',
    'Животные', 'Фрукты', 'Овощи', 'Числа', 'Буквы', 'Наклейки', 'Конфиденциальность', 'Для родителей', 'Введите ответ, чтобы продолжить', '{p} побеждает!', 'Молодец!', 'Ещё раз'],
  ar: ['العربية', 'ابدأ اللعب', 'لعبة جديدة', 'أكمل لعبتك', 'الإعدادات', 'الصوت', 'مفعّل', 'مغلق', 'اللغة', 'لغة الهاتف',
    'كم عدد اللاعبين؟', 'لاعب', 'النقاط', 'القائمة الرئيسية', 'تابع اللعب', 'رجوع', 'إيقاف مؤقت', 'تثبيت التطبيق', 'لملء الشاشة: مشاركة ← إضافة إلى الشاشة الرئيسية',
    'النهر', 'نبع الماء', 'السماء', 'الغميضة',
    'حيوانات', 'فواكه', 'خضروات', 'أرقام', 'حروف', 'الملصقات', 'الخصوصية', 'للوالدين', 'اكتب الناتج للمتابعة', 'فاز {p}!', 'أحسنت!', 'العب مجددًا'],
};
export const LANGS = Object.keys(TEXT).map(code => ({ code, name: TEXT[code][0] }));

let lang = 'en';
export function setLang(choice) { // 'auto' = telefonun dili
  const wanted = choice === 'auto' ? (navigator.languages || [navigator.language]) : [choice];
  lang = wanted.map(l => String(l).slice(0, 2).toLowerCase()).find(l => Object.hasOwn(TEXT, l)) || 'en';
  return lang;
}
export const getLang = () => lang;
export const t = key => TEXT[lang][KEYS.indexOf(key)];
