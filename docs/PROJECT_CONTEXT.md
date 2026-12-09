# Proje Bağlamı – Katkı Maddesi Tarayıcı

## Ürün
Paketli gıdanın barkodunu ya da içindekiler etiketini okuyup katkı maddelerini **şeffaf ve kaynaklı** biçimde açıklayan mobil uygulama.
Kitle: herkes (aile profilleri: çocuk, genç, yetişkin, hamile, alerji).

## Temel ilkeler
1. Her bilginin resmi kaynağı gösterilir. Kaynak yoksa `kaynak_yok`; tahmin yapılmaz.
2. **Yasal durum** (Türk Gıda Kodeksi esas), **sağlık değerlendirmesi** (EFSA, DSÖ/IARC destekleyici) ve **helal durumu** ayrı alanlardır.
3. "İzinli" demek her gıdada ve her miktarda izinli demek değildir.
4. Üründeki gerçek katkı miktarı bilinmiyorsa limit aşımı hakkında kesin hüküm verilmez.
5. Quantum satis (QS) "sınırsız" olarak yorumlanmaz.
6. Başka ürün/marka önerilmez (etik karar).
7. Uzman incelemesi tamamlanmadan "uzman onaylı" ibaresi kullanılmaz.

## Ekip ve rol dağılımı
| Kim | Sorumluluk |
|---|---|
| Ali (proje sahibi) | Kararlar, fiziksel ürün fotoğrafları, uzman iletişimi |
| ChatGPT | Araştırma, bilimsel kaynaklar, mevzuat doğrulama, ürün stratejisi, bağımsız veri kontrolü |
| Claude (Claude Code) | Kod, veri çıkarma, veri tabanı, backend, frontend, otomatik testler |

## Teknik plan
- Mobil: Expo (React Native)
- Sunucu: Cloudflare Worker (yapay zekâ anahtarını gizlemek için)
- Ürün verisi: Open Food Facts API v2 `https://world.openfoodfacts.org/api/v2/product/{barcode}.json`
- Etiket okuma: yapay zekâ ile görüntüden metin

## Aşamalar
1. Bilgi tabanı (devam ediyor)
2. Barkod okutma iskeleti
3. Etiket fotoğrafı okuma
4. Aile profilleri
5. Ücretli üyelik, mağazalar
6. Test ve reklam

## Klasör yapısı
```
data/katki_maddeleri.json   Mevcut doğrulanmış bilgi tabanı (v0.2.0, 36 kod) – SİLİNMEZ
data/raw/                   İndirilen resmi kaynaklar (değiştirilmez)
docs/                       Proje belgeleri
tools/                      Veri çıkarma araçları (node)
```
