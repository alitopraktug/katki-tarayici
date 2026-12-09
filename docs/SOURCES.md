# Kaynaklar

`data/raw/` altındaki dosyalar indirildiği haliyle saklanır, değiştirilmez. İndirme tarihi: 2026-12-09.

| Dosya | Ne | Kaynak URL | Sayfa | SHA-256 |
|---|---|---|---|---|
| `7.5.40365.pdf` | TGK Gıda Katkı Maddeleri Yönetmeliği – madde metni (eksiz) | https://www.mevzuat.gov.tr/MevzuatMetin/yonetmelik/7.5.40365.pdf (sayfa: https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=40365&MevzuatTur=7&MevzuatTertip=5) | 9 | f5de0d66…f200 |
| `RG_20231013M1-1-1_ekler.pdf` | Aynı yönetmeliğin **ekleri (EK-I…EK-VI)**, Resmi Gazete | https://www.resmigazete.gov.tr/eskiler/2023/10/20231013M1-1-1.pdf (yönetmelik PDF'indeki "Ekleri için tıklayınız" linki) | 349 | 127f7d78…d744 |
| `7.5.23282.pdf` | TGK Gıda Etiketleme ve Tüketicileri Bilgilendirme Yönetmeliği | https://www.mevzuat.gov.tr/MevzuatMetin/yonetmelik/7.5.23282.pdf (sayfa: https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=23282&MevzuatTur=7&MevzuatTertip=5) | 16 | a32126cf…08d5 |
| `tur224658.pdf` | FAO arşivi kopyası (sadece madde metni, ek tablosu yok) | https://faolex.fao.org/docs/pdf/tur224658.pdf | 7 | 111a117f…e9 |
| `katki_yonetmeligi_metin.txt` | `7.5.40365.pdf`'ten çıkarılmış UTF-8 metin | – | – | – |
| `etiketleme_yonetmeligi_metin.txt` | `7.5.23282.pdf`'ten çıkarılmış UTF-8 metin | – | – | – |

## Diğer referanslar (indirilmedi)
- Resmi Gazete yönetmelik metni: https://www.resmigazete.gov.tr/eskiler/2023/10/20231013M1-1.htm
- Spesifikasyon yönetmeliği değişikliği (RG 18.01.2026, 33141): https://www.resmigazete.gov.tr/eskiler/2026/01/20260118-1.htm
- Bakanlık mevzuat listesi: https://www.tarimorman.gov.tr/GKGM/Belgeler/DB_Gida_Isletmeleri/Kodeks-Calismalari/mevzuat-listesi-22.05.2026.pdf
- Sağlık kaynakları (EFSA, DSÖ/IARC): her kaydın içinde `data/katki_maddeleri.json`.

## Önemli bulgu
`RG_20231013M1-1-1_ekler.pdf` **taranmış görüntüden oluşuyor**; metin katmanı yok (pdf.js 0 metin öğesi döndürdü). EK-II tablolarını çıkarmak için OCR ya da metin tabanlı başka bir kopya gerekiyor. Bkz. `AI_HANDOFF.md`.

## Ekler PDF'i sayfa haritası (OCR'dan çıkarıldı, 2026-12-09)
| Bölüm | Sayfa (PDF) | İçerik |
|---|---|---|
| EK-I | 1–2 | Fonksiyonel sınıflar |
| EK-II Bölüm A | 3–8 | Giriş, genel hükümler |
| EK-II Bölüm B | 9–24 | Tüm katkı maddelerinin listesi (E-kodu + resmi ad) |
| EK-II Bölüm C | 25–42 | Katkı grupları tanımları |
| EK-II Bölüm D | 43–54 | Gıda kategorileri |
| EK-II Bölüm E | 55–313 | Kategorilere göre izinler, limitler, dipnotlar |
| EK-III | 314–345 | Katkılarda/enzimlerde/aroma vericilerde/besin öğelerinde kullanılan katkılar (s.337 Kısım B bebek gıdaları, s.341 grup tanımları) |
| EK-IV | 346 | AB üye ülkelerinin geleneksel gıdaları (Türkiye'ye özel DEĞİL) |
| EK-V | 347 | Etiket uyarısı gerektiren renklendiriciler |
| EK-VI | 348–349 | Türkiye'de üretilen ürünlerde yasaklanan katkılar |

OCR çıktısı: `data/ocr/txt/pNNN.txt` (Tesseract 5.4.0, `tur` tessdata_best, 300 dpi, psm 6). Betik: `tools/ocr_all.sh`.
Sayfa başlıkları OCR'dan tespit edildi; bölüm sınırları sayfa görüntüsüyle kontrol edilmeli.
