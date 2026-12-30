# Afşar Global web sitesi taslakları

Afşar Global'in yeni web sitesi için hazırlanan tasarım taslakları.
Hepsini görmek için: https://avsar-global.github.io/web/

| Taslak | Fikir |
| --- | --- |
| [1. Pusula](https://avsar-global.github.io/web/taslak-1/) | Logodaki halka denize açılan bir pencere, iğne ise bir gemi olur. |
| [2. Deniz haritası](https://avsar-global.github.io/web/taslak-2/) | Sayfanın tamamı bir deniz haritasıdır, seçilen varışa rota çizilir. |
| [3. Maket](https://avsar-global.github.io/web/taslak-3/) | Mavi bir plan üstünde beyaz bir liman maketi. Turuncu konteyner ziyaretçinin yüküdür ve sayfa boyunca taşınır. |
| [4. Ufuk](https://avsar-global.github.io/web/taslak-4/) | Firmanın adı, beş hizmetin fotoğrafında ufuk çizgisinden yükselir. |

Sayfalar Türkçe açılır; İngilizcesi için adresin sonuna `?dil=en` ekleyin.
Taslaklardaki teklif formları henüz bir yere gönderim yapmaz.

## Klasörler

- `ortak/`: logo dosyaları, dil düğmesi ve taslaklar arası geçiş
- `onizleme/`: sunum sayfasındaki ekran görüntüleri
- `taslak-1/` … `taslak-4/`: her taslağın kendi sayfası

Derleme adımı yoktur. Bilgisayarda açmak için klasörü bir yerel sunucuyla yayınlayın, örneğin `npx serve`.

İki taslakta önceden hesaplanmış dosyalar var:

- `taslak-3/isik.bin` maketin gölge ve ışık verisidir. `maket.js` değişirse `taslak-3/arac/isik-hesapla.mjs` yeniden çalıştırılır.
- `taslak-4/maske/` fotoğraflardaki ön planı gökten ayıran saydamlık haritalarıdır. Fotoğraf değişirse `taslak-4/arac/maske-yap.js` ile yeniden üretilir.

## Kaynaklar

- Fotoğraflar [Unsplash](https://unsplash.com/license)'tan alındı ve geçicidir. Fotoğrafçılardan bazıları: Venti Views, Bernd Dittrich, Lucille Bercy, Colin Watts.
- Kıyı çizgileri [Natural Earth](https://www.naturalearthdata.com/) verisidir (kamu malı). Marmara kıyısı © [OpenStreetMap](https://www.openstreetmap.org/copyright) katkıcıları, ODbL.
- Haritadaki mesafeler ve üçüncü taslaktaki araç hacimleri yaklaşıktır.
