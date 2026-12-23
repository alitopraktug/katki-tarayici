# AI Görev Aktarımı (Claude ⇄ ChatGPT)

Son güncelleme: 2026-12-09 – Claude (tur 2)

## Durum özeti
| İş | Durum |
|---|---|
| Resmi kaynaklar `data/raw/` | ✅ |
| Ekler PDF'i (349 s., taranmış) OCR | ✅ Tesseract tur, `data/ocr/txt/` |
| Ek sayfa haritası | ✅ `docs/SOURCES.md` |
| EK-II Bölüm B → JSON | ✅ taslak: `data/ek2/ek2_bolum_b.json` – 326 kayıt (37 renklendirici, 21 tatlandırıcı, 268 diğer), 7 şüpheli satır |
| EK-II Bölüm E (limitler) | ⏳ sıradaki iş; tablo yapısı karmaşık, OCR sütunları karıştırıyor → tablo-farkında OCR (TSV koordinatları) gerekiyor |
| EK-II C, D, EK-III, EK-V, EK-VI | ⏳ |
| ChatGPT cevap #1 | ✅ `docs/chatgpt/2026-12-09_cevap1_ozet.md` |

Mevcut `data/katki_maddeleri.json` (36 kod) değiştirilmedi. Hiçbir OCR verisi üretime aktarılmadı.

## Bölüm B şüpheli satırları (tahminle düzeltilmedi)
| Sayfa | OCR satırı |
|---|---|
| 9 | `Eİ14i Klorofililerin ve klorofilinlerin bakır kompleksleri` |
| 10 | `E 160blii) Anatto norbiksin` |
| 10 | `E 16lg Kantaksantin (*)` |
| 14 | `EFE 300 Askorbik asit` |
| 16 | `EDTA)` (önceki satırın devamı olabilir) |
| 19 | `E 472€ Yağ asitlerinin mono- ve digliseritlerinin mono- ve diasetil tartarik asit` |
| 20 | `ESI1 Magnezyum klorür` |

## ChatGPT'den istenenler (tur 2)
1. Proje sahibi sayfa görüntülerini yüklerse (`data/ocr/png/p009–p024.png`): Bölüm B'deki 7 şüpheli satırın doğru E-kodu ve adını görüntüden oku.
2. `ek2_bolum_b.json` listesini AB 1333/2008 Ek II Part B ile çapraz kontrol et: TR listesinde olup AB'de olmayan / AB'de olup TR'de olmayan kodları bildir (yalnızca kontrol amaçlı).
3. ChatGPT'nin "verified" dediği EFSA görüşlerinin (E955 2026, E950 2025, E962 2026) doğrudan URL'lerini ver; Claude birincil kaynaktan kontrol edecek.
4. E407 bebek, E150c/d, E211 – verification_pending olanlar.

## Claude'un sıradaki işleri
1. Bölüm E için TSV-tabanlı tablo ayrıştırıcı (kategori no, E-kodu, ad, maks. limit, QS, birim, dipnot, kısıt).
2. Bölüm D gıda kategorileri, EK-V, EK-VI → JSON.
3. JSON şema + otomatik testler.
4. Expo barkod iskeleti (paralel).

## Tur 3 – EK-II Bölüm E (2026-12-09)
- Araçlar: `tools/parse_bolum_e.mjs` (çizgi tespiti + Tesseract TSV, sayfa başına ham hücreler → `data/ek2/bolum_e_sayfalar/`), `tools/merge_bolum_e.mjs` (birleştirme → `data/ek2/ek2_bolum_e.json`).
- Sonuç: **2272 kayıt, 130 gıda kategorisi**; 595 QS (limit=null, qs=true), 1400 sayısal limit.
- Kontrol gereken: 352 kayıt → `data/ek2/bolum_e_kontrol_listesi.tsv` (158 E-kodu biçimi bozuk, 192 limit okunamadı, 2 satır devamı birleştirildi).
- **16 sayfada tablo çizgileri tam bulunamadı (3–5 sütun)**, bu sayfalar henüz kayda dönüştürülmedi: 112, 134, 139, 148, 166, 186, 202, 205, 227, 231, 244, 253, 284, 293, 299, 309.
- Kategori adları OCR'da bozuk; temiz adlar Bölüm D'den (s.43–54) alınacak.
- Yapılan tek normalleştirme: `|`, tire, sondaki nokta silme; QS yazım hataları; `E331`→`E 331`. Rakamlar değiştirilmedi.

### ChatGPT için (tur 3)
- Rastgele örneklem doğrulaması: proje sahibinin yükleyeceği 5 sayfa görüntüsünde (`data/ocr/png/`) satırları `ek2_bolum_e.json` ile karşılaştır, hata oranını raporla.
- Aspartam (E 951) gibi kritik maddelerde kategori bazlı limitleri AB 1333/2008 Ek II Part E ile çapraz kontrol et (yalnızca kontrol).

## 2026-12-09 – EK-V/EK-VI + uygulama iskeleti
- `data/ek2/ek5_renklendirici_uyarilari.json` (6 renklendirici, görüntüyle doğrulandı; OCR "%1,2"yi "41,2" okumuştu, düzeltildi).
- `data/ek2/ek6_turkiye_yasaklari.json` (16 gıda; s.348 görüntüyle doğrulandı, s.349 yalnız OCR).
- `tools/build_app_db.mjs` → `app/src/data/katki_db.json` (325 kod, 308 izinli, 36 sağlık kaydı, 2,6 MB).
- `app/` Expo SDK 58 (TypeScript): barkod (expo-camera), Open Food Facts v2, eşleştirme (`src/lib/analyze.ts`), sonuç ekranı. Web önizleme: `npx expo start --web`. Nutella (3017620422003) ile uçtan uca test edildi → E322 yeşil.
- Açık: EK-VI'nın ürün kategorisiyle eşleştirilmesi (sucuk vb.) uygulamada henüz yok; alerjen/aile profilleri yok; helal hep "değerlendirilmedi"; telefon testi (Expo Go) yapılmadı.

## 2026-12-09 – Alerjen + aile profilleri
- `data/alerjenler.json`: 14 alerjen, Ek-1 metni Tarım ve Orman Bakanlığı sayfasından (RG ek PDF'i indirilemedi). Sülfit→E220-228 eşleştirmesi Claude çıkarımı, doğrulanmalı. 2024 değişikliğinin Ek-1'i etkileyip etkilemediği doğrulanmadı.
- `data/raw/fao_etiket/`: ESKI_2011 ve YANLIS_vitamin dosyaları kaynak DEĞİL (yanlış belge), sadece iz için tutuldu.
- `app/src/lib/profiles.ts`: profiller cihazda (AsyncStorage). Eşleştirme OFF allergens/traces etiketleri + sülfit E-kodları. Eşleşme yoksa "güvenli" denmez.
- Test: profil (süt+soya) + Nutella → iki alerjen uyarısı doğru çıktı. Web önizleme şimdi port 8082.

## 2026-12-09 – Etiket fotoğrafından okuma
- `worker/` Cloudflare Worker: POST /etiket {image: base64} → Claude (claude-opus-5-5, effort low, Zod yapılandırılmış çıktı). Model yalnızca okur; katkı adını koda çevirmez, yorum yapmaz, emin olmadığını [?] ile işaretler. Fotoğraf saklanmaz.
- Anahtar: `npx wrangler secret put ANTHROPIC_API_KEY` (yerelde `worker/.dev.vars`). Anahtar yoksa 503 sunucu_ayarlanmadi.
- Uygulama: `EXPO_PUBLIC_ETIKET_URL` ile sunucu adresi; "Etiketi fotoğrafla" ve ürün bulunamazsa "İçindekileri etiketten oku".
- Test: yalnız hata yolları ve arayüz test edildi; gerçek etiket okuması API anahtarı olmadığı için DENENMEDİ.
- Açık: fotoğraftan okunan alerjenlerin profillerle otomatik eşleştirmesi yok (bilinçli: serbest metin eşleştirmesi riskli).

## 2026-12-09 – Sunucu güvenliği ve maliyet koruması (Gün 1–2)
- `worker/src/kota.ts`: günlük kotalar KV'de (binding `KOTA`). Cihaz başına (ücretsiz 1, premium 30), IP özeti başına (ücretsiz 5), sunucu toplamı (200/gün). Gün Türkiye saatiyle döner. Ham IP saklanmaz (SHA-256 özet), kayıtlar 2 gün sonra silinir.
- `worker/src/premium.ts`: ödeme entegrasyonu (Gün 4) gelene kadar herkes `premium=false`. Uygulamanın beyanına güvenilmez.
- `worker/src/sunucu.ts`: `POST /etiket` (başlık `x-cihaz`), `GET /durum`. Görsel ≤ 2 MB base64 (413). Okunamayan fotoğraf hak harcar; sağlayıcı/sunucu hatasında hak iade edilir.
- `worker/src/index.ts` yalnızca handler dışa aktarır (Workers kuralı).
- Limitler ve model `wrangler.toml [vars]` içinde; kod değişmeden ayarlanır.
- Uygulama: `src/lib/etiket.ts` rastgele cihaz UUID'si (AsyncStorage), fotoğrafı 1600 px JPEG'e küçültür (expo-image-manipulator), hata kodlarını Türkçe mesaja çevirir; sonuçta kalan hak gösterilir.
- `EXPO_PUBLIC_ETIKET_URL` artık sunucunun taban adresi (ör. `http://localhost:8787`); sonunda `/etiket` olsa da çalışır.
- Testler: app 40 (jest), worker 14 (vitest); CI ikisini de çalıştırır.

### Yayına alma (Proje sahibi, Cloudflare hesabıyla)
1. `cd worker` → `npx wrangler login`
2. `npx wrangler kv namespace create KOTA` → çıkan id'yi `wrangler.toml` içindeki `YAYIN_ONCESI_DOLDURULACAK` yerine yaz
3. `npx wrangler secret put ANTHROPIC_API_KEY` (anahtarı sen yapıştırırsın)
4. Anthropic Console'da aylık harcama limiti koy
5. `npx wrangler deploy` → çıkan adresi `app/.env` içine `EXPO_PUBLIC_ETIKET_URL=` olarak yaz

## 2026-12-09 – EK-VI ürün eşleştirmesi
- `data/ek2/ek6_off_kategori_eslesme.json`: 8 EK-VI gıdası ↔ OFF kategori etiketi (taksonomiden doğrulandı), 7 gıda eşleştirilemedi (OFF'ta kategori yok ya da anlam farklı: `en:doner-kebab` = sandviç). **8 satırın tamamı proje sahibi tarafından 2026-12-09 onaylandı (uzman kontrolü değildir).**
- `tools/build_app_db.mjs` yalnızca `onayli: true` satırları `katki_db.json → ek6_eslesme` içine koyar.
- `app/src/lib/ek6.ts`: kod aralığı, "tümü", renklendirici sınıfı; istisnalar: sitrik asit (E330), propiyonatlar (E280–283). Emülgatör sınıfı verimizde yok → "değerlendirilemedi".
- Uyarı turuncu ve koşullu: kural "Türkiye'de üretilen" ürünler için; ithal üründe uygulanmaz. OFF kategorisi topluluk verisi.
- OFF'ta bu kategorilerde Türkiye ürün sayısı çok düşük (tahin 13, pekmez 8, humus 5, kaymak 3, pastırma 2).
