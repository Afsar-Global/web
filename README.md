# Afşar Global web sitesi taslakları

Afşar Global'in yeni web sitesi için hazırlanan tasarım taslakları.
Hepsini görmek için: https://afsar-global.github.io/web/

| Taslak | Fikir |
| --- | --- |
| [1. Pusula](https://afsar-global.github.io/web/afsar-global-pusula/) | Logodaki halka denize açılan bir pencere, iğne ise bir gemi olur. |
| [2. Deniz haritası](https://afsar-global.github.io/web/afsar-global-deniz-haritasi/) | Sayfanın tamamı bir deniz haritasıdır, seçilen varışa rota çizilir. |
| [3. Maket](https://afsar-global.github.io/web/afsar-global-maket/) | Mavi bir plan üstünde beyaz bir liman maketi. Turuncu konteyner ziyaretçinin yüküdür ve sayfa boyunca taşınır. |
| [4. Ufuk](https://afsar-global.github.io/web/afsar-global-ufuk/) | Firmanın adı, beş hizmetin fotoğrafında ufuk çizgisinden yükselir. |
| [5. Tek cümle](https://afsar-global.github.io/web/afsar-global-tek-cumle/) | Ziyaretçi yükünü tek cümleyle yazar, sayfa cümleyi anlayıp araca yükler ve mesajı hazırlar. |
| [6. Takvim](https://afsar-global.github.io/web/afsar-global-takvim/) | Uçak, tır, tren ve geminin varacağı günler aynı takvimde görünür. Aranma saati de takvimden seçilir. |
| [7. Bildirim](https://afsar-global.github.io/web/afsar-global-bildirim/) | Tekliften teslime her adım bir bildirimle anlatılır. İlk ekranda takip numarası, sonda üç soruluk sohbet vardır. |
| [8. Bilet](https://afsar-global.github.io/web/afsar-global-bilet/) | Uçak bileti alır gibi dört kutu doldurulur, sayfa yükün biletini basar. |

Sayfalar Türkçe açılır; İngilizcesi için adresin sonuna `?dil=en` ekleyin.
İlk dört taslaktaki teklif formları henüz bir yere gönderim yapmaz. Sonraki dördünde form, yazılanları hazır bir mesaja çevirip WhatsApp’ı ya da e-postayı açar.

## Klasörler

- `ortak/`: logo dosyaları, dil düğmesi, telefon, e-posta ve mesai bilgisi, taslaklar arası geçiş
- `onizleme/`: sunum sayfasındaki ekran görüntüleri
- `afsar-global-…/`: her taslağın kendi sayfası
- `taslak-1/` … `taslak-4/`: ilk adresler, yeni adlarına yönlendirir

Derleme adımı yoktur. Bilgisayarda açmak için klasörü bir yerel sunucuyla yayınlayın, örneğin `npx serve`.

İki taslakta önceden hesaplanmış dosyalar var:

- `afsar-global-maket/isik.bin` maketin gölge ve ışık verisidir. `maket.js` değişirse `afsar-global-maket/arac/isik-hesapla.mjs` yeniden çalıştırılır.
- `afsar-global-ufuk/maske/` fotoğraflardaki ön planı gökten ayıran saydamlık haritalarıdır. Fotoğraf değişirse `afsar-global-ufuk/arac/maske-yap.js` ile yeniden üretilir.

## Kaynaklar

- Fotoğraflar [Unsplash](https://unsplash.com/license)'tan alındı ve geçicidir. Fotoğrafçılardan bazıları: Venti Views, Bernd Dittrich, Lucille Bercy, Colin Watts.
- Kıyı çizgileri [Natural Earth](https://www.naturalearthdata.com/) verisidir (kamu malı). Marmara kıyısı © [OpenStreetMap](https://www.openstreetmap.org/copyright) katkıcıları, ODbL.
- Haritadaki mesafeler ve üçüncü taslaktaki araç hacimleri yaklaşıktır.
- Takvim taslağındaki süreler de yaklaşıktır; yayından önce firmanın onayı gerekir. Gemi, demiryolu ve kapı teslim süreleri için [Fluent Cargo](https://www.fluentcargo.com/routes/istanbul-tr/hamburg-de), [Turkon](https://turkon.com/turkon/cdn/uploads/000001846_america-mediterranean-service-usm.pdf), [ShipsGo](https://blog.shipsgo.com/top-10-most-tracked-ocean-trade-routes-in-h1-2026-insights-from-shipsgo-data.md), [Sino Shipping](https://www.sino-shipping.com/freight-china-turkey/best-shipping-lanes/), [Al Sharqi](https://www.alsharqi.co/services/door-to-door/north-america-europe/turkey/route/) ve [DHL](https://www.dhl.com/cn-en/home/press/press-archive/2026/dhl-sets-new-benchmark-with-first-turkiye-to-china-import-rail-block-train.html) yayınlarına bakıldı. Karayolu süreleri tahmindir.
