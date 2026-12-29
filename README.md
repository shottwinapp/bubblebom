# Bubble Balloon

3-4 yaş çocuklar için, aynı telefonda veya tablette 1-4 kişilik su baloncuğu oyunu.
Köşelerdeki filler hortumlarıyla baloncuk sıkar, ortada gezen hayvanlar, meyveler, sebzeler, rakamlar veya harfler baloncuğa girip uçar.
Her oyuncu kendi çıkartma tahtasını doldurur, çıkartmaların adı sesli okunur. Süre, reklam ve yazı okuma yok.

## Nasıl oynanır

- Kendi tarafındaki büyük tuşa **bas**: baloncuk çıkar. **Basılı tut**: sürekli çıkar.
- Parmağını kaldırmadan **yukarı / aşağı kaydır**: hortum döner.
- Her yakalama 1 yıldız, her 5 yıldız 1 çıkartma. Çıkartma ortada büyükçe görünür, adı okunur ve sahibinin tahtasına yapışır.
- Tahtasını ilk dolduran oyunu kazanır. Çıkartma sayısı ayarlardan 5, 10, 15 veya 20 seçilir (başlangıçta 10).
- Rakamlarda tahta 0'dan seçilen sayıya kadardır. Harfler seçili dilin alfabesinden rastgele gelir.
- Üstteki ✕ oyunu durdurur ve puanları gösterir; ana ekrana dönülse de kalınan yerden devam edilebilir.
- Ses, dil, çıkartma sayısı ve gizlilik metni **Ayarlar** ekranındadır. Ayarlar ve kurulum tuşu ebeveyn kontrolüyle (çarpma işlemi) açılır.
- Bilgisayarda: sol alt `W` `S` + `D`, sağ alt `↑` `↓` + `←`.

| Oyuncu | Musluklar |
| --- | --- |
| 1 | Sol alt ve sağ alt, aynı renk, tek puan |
| 2 | Dört köşe; sol kıyı oyuncu 1, sağ kıyı oyuncu 2 |
| 3 | Üç köşe, üç renk, üç puan |
| 4 | Dört köşe, dört renk, dört puan |

## Modlar (ana ekranın üstündeki kutucuklar)

| Mod | Hayvanlar |
| --- | --- |
| Akan ırmak | Can simidiyle yukarıdan aşağı akar |
| Su pınarı | Ortadaki göletten fırlar, rastgele gezer, vurulmazsa solup gider |
| Gökyüzü | Sıcak hava balonuyla aşağıdan yukarı çıkar |
| Saklambaç | Çalının arkasından çıkar, bekler, yine saklanır |

## Bilgisayarda çalıştırma

```
python tools/serve.py
```

Aynı Wi-Fi'daki telefonlardan denemek için `python tools/serve.py --lan`.
Uygulama gibi kurulum ve internetsiz oynama HTTPS ister (GitHub Pages yeterli).

## Telefona kurma

- **iPhone:** Safari'de aç → Paylaş → Ana Ekrana Ekle
- **Samsung / Android:** Chrome'da aç → "Uygulamayı yükle" tuşu veya menü → Ana ekrana ekle

## Dosyalar

| Dosya | Görev |
| --- | --- |
| `src/main.js` | Oyun, dokunma, ekran. Hız ve zorluk ayarları en üstteki `CFG` içinde |
| `src/items.js` | Konular: çizimler, 8 dilde adlar, alfabeler |
| `src/privacy.js`, `privacy.html` | Gizlilik metni (uygulama içinde ve ayrı sayfa olarak) |
| `tools/sheet.html` | Bütün çizimleri tek sayfada gösterir |
| `src/scenes.js` | Oyun modları: zemin, hayvanların gelişi, hareketi, süreleri |
| `src/ui.js`, `src/i18n.js` | Menüler, ayarlar ve diller |
| `src/art.js` | Hayvanlar, filler, nehir (hepsi kodla çizilir) |
| `src/audio.js` | Müzik ve sesler (kodla üretilir), adların cihaz sesiyle okunması |
| `sw.js`, `manifest.webmanifest` | Kurulum ve internetsiz çalışma |

## Yol haritası

1. **Web sürümü** (bu sürüm): gerçek telefonlarda deneme, hız ve tuş ayarı
2. **Kurulabilir sürüm:** GitHub Pages üzerinden ana ekrana ekleme
3. **İçerik:** yeni modlar ve konular
4. **Market:** aynı kod Capacitor ile paketlenip App Store ve Google Play'e
