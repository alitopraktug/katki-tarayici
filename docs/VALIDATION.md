# Doğrulama

## Veri doğrulama kuralları (bilgi tabanı)
1. Her yasal alan TGK maddesine/ekine ve `data/raw` içindeki dosyaya (sayfa numarasıyla) bağlanmalı.
2. Her sağlık alanı resmi bir kurum kaynağına (EFSA, DSÖ/IARC, JECFA) bağlanmalı.
3. Kaynağı olmayan alan `kaynak_yok`; boş bırakılmaz, tahmin edilmez.
4. QS değeri `{"limit": null, "qs": true}` olarak tutulur, sınırsız sayılmaz.
5. Dipnotlar ve istisnalar metin olarak korunur, yorumlanıp kısaltılmaz.
6. OCR ile çıkarılan her satır `dogrulama: "ocr_kontrol_bekliyor"` ile işaretlenir; insan veya ikinci kaynakla doğrulanınca `dogrulandi` olur.
7. `uzman_kontrolu: true` yalnızca uzman incelemesi yazılı olarak tamamlanınca.

## Otomatik kontroller (yazılacak)
- JSON şema kontrolü (zorunlu alanlar, izinli değerler)
- E-kodu biçimi (`E` + 3–4 rakam + isteğe bağlı harf/romen rakamı)
- Her kayıtta en az bir kaynak
- Aynı E-kodunun çift kaydı yok
- OCR çıktısında rastgele örneklem karşılaştırması (sayfa görüntüsüyle)

## Ürün test seti (Proje sahibi toplayacak)
20 ürün × (ön yüz, barkod, içindekiler) = 60 fotoğraf. Liste ve metrikler:
- Barkod bulunma oranı (Open Food Facts)
- İçerik bilgisi bulunma oranı
- OCR doğruluğu
- Katkı maddesi tespit doğruluğu
- Alerjen tespit doğruluğu

## Mevcut durum (2026-12-09)
| Kontrol | Durum |
|---|---|
| `data/katki_maddeleri.json` geçerli JSON | ✅ (36 kod, 10 grup) |
| E171 yasal bilgisi resmi metinle | ✅ Geçici Madde 1/3, `katki_yonetmeligi_metin.txt` |
| EK-II verisi | ❌ Kaynak taranmış görüntü, çıkarılamadı |
| Şema testi | ⏳ yazılmadı |
| Uzman kontrolü | ⏳ |
