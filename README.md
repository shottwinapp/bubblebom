# Bubble Bom

3-4 yaş çocuklar için, aynı telefonda iki kişilik su baloncuğu oyunu.
Sol ve sağ kıyıdaki filler hortumlarıyla baloncuk sıkar, nehirde yüzen hayvanlar baloncuğa girip uçar.
Kaybetmek, süre, reklam ve yazı okuma yok.

## Nasıl oynanır

- Kendi tarafındaki büyük tuşa **bas**: baloncuk çıkar. **Basılı tut**: sürekli çıkar.
- Parmağını kaldırmadan **yukarı / aşağı kaydır**: hortum döner.
- Her hayvan 1 yıldız; toplam her 10 hayvanda gökkuşağı kutlaması.
- Üstteki hoparlör tuşu müziği ve sesleri kapatır.
- Bilgisayarda: sol oyuncu `W` `S` + `D`, sağ oyuncu `↑` `↓` + `←`.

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
| `src/art.js` | Hayvanlar, filler, nehir (hepsi kodla çizilir) |
| `src/audio.js` | Müzik ve sesler (hepsi kodla üretilir) |
| `sw.js`, `manifest.webmanifest` | Kurulum ve internetsiz çalışma |

## Yol haritası

1. **Web sürümü** (bu sürüm): gerçek telefonlarda deneme, hız ve tuş ayarı
2. **Kurulabilir sürüm:** GitHub Pages üzerinden ana ekrana ekleme
3. **İçerik:** yeni sahneler (deniz, uzay), yeni hayvanlar ve sesleri
4. **Market:** aynı kod Capacitor ile paketlenip App Store ve Google Play'e
