# Katkı Tarayıcı

[![CI](https://github.com/alitopraktug/katki-tarayici/actions/workflows/ci.yml/badge.svg)](https://github.com/alitopraktug/katki-tarayici/actions/workflows/ci.yml)

Gıda ambalajındaki katkı maddelerini (E kodlarını) Türk Gıda Kodeksi'ne göre, kaynağını göstererek açıklayan mobil uygulama.

> **In English:** A mobile app that explains food additives from a barcode or a label photo, based on Turkish food regulation. The regulation annex exists only as a 349-page scan, so the project includes an OCR pipeline that turns its tables into structured data and marks every row as unverified until it is checked.

**Durum:** geliştiriliyor, mağazada değil. Mevzuat verisi taranmış belgeden OCR ile çıkarıldı ve uzman kontrolünden geçmedi; sağlık kararı için kullanılmamalıdır.

## Ne yapar

- Barkodu okur, ürünün içindekiler listesini Open Food Facts'ten alır.
- Ürün bulunamazsa etiketin fotoğrafından içindekiler metnini okur.
- Her katkıyı renkle işaretler: yasak veya alerjen, dikkat, bilgi, izinli, bilgi yetersiz.
- Aile profillerine göre alerjen uyarısı verir. Profiller yalnızca telefonda kalır.

## Veri hattı

```text
Resmî Gazete PDF'i (349 sayfa, taranmış) → Tesseract OCR → tablo çizgisi tespiti → sayfa JSON'ları
        → birleştirme ve kontrol listesi → uygulama veritabanı (325 katkı kodu)
```

| Karar | Neden |
|---|---|
| OCR'dan gelen 2.503 izin satırının hepsi "kontrol bekliyor" etiketi taşır | Yanlış okunan bir limit doğru bilgi gibi görünmesin |
| Kaynağı olmayan bilgi `kaynak_yok` olarak işaretlenir | Tahmin, bilgi yerine geçmesin |
| Yasal durum, sağlık ve helal bilgisi ayrı alanlardadır | İzinli olmak sağlıklı olmak demek değildir |
| Üründeki miktar bilinmeden "limit aşıldı" denmez | Etikette miktar yazmaz |
| Yapay zekâ anahtarı yalnızca sunucudadır; günlük kota ve toplam tavan vardır | Anahtar sızmasın, maliyet sınırlı kalsın |

## Teknolojiler

React Native (Expo), TypeScript, Cloudflare Workers, Claude API, Tesseract OCR, Jest, Vitest, GitHub Actions

## Çalıştırma

```sh
cd app && npm ci && npm start      # uygulama
cd app && npx jest                 # uygulama testleri
cd worker && npm ci && npm test    # sunucu testleri
```

Etiket okuma için sunucuda `ANTHROPIC_API_KEY` gerekir: `npx wrangler secret put ANTHROPIC_API_KEY`.

## Klasörler

| Klasör | İçerik |
|---|---|
| `app/` | Mobil uygulama |
| `worker/` | Etiket okuma sunucusu, kota ve maliyet tavanı |
| `tools/` | OCR ve tablo ayrıştırma betikleri |
| `data/` | Resmî kaynaklar, OCR çıktıları ve yapılandırılmış veri |
| `docs/` | [Kaynaklar](docs/SOURCES.md), [kararlar](docs/DECISIONS.md), [doğrulama](docs/VALIDATION.md) |

Ürün verisi [Open Food Facts](https://world.openfoodfacts.org) topluluğundan gelir (ODbL).
