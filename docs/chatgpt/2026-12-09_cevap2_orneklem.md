# ChatGPT cevabı #2 – Bölüm E örneklem doğrulaması (2026-12-09)
Sayfalar: 70, 101, 158, 214, 270 (görüntü + `data/dogrulama/ornek_5_sayfa_cikti.txt`). Sohbet: https://chatgpt.com/c/6b1964a5-9dd4-83ed-be0e-ce87cae45f2c

**Sonuç: FAIL – üretime aktarılmaz.** 53 orijinal satır, 21 hatalı/eksik (%39,6).
- Yanlış okunmuş sayısal limit: **0** (okunan rakamların hepsi doğru)
- Kaybolan sayısal limit: 3, kaybolan QS: 2 (hepsi s.158)
- s.158: yatay çizgiler bulunamadı → 3 satır birleşti, 2 satır kayboldu, kategori başlığı (07.1 Ekmek ve ekmek çeşitleri) katkı satırı sanıldı
- Kategori no hatası: 11 (s.270 `14.22` → doğrusu `14.2.2`; OCR alt-nokta kaybı)
- E-kodu okuma: 3 (`E 160bdii)`→`E 160b(ii)`, `E 1606`→`E 160c`, `BR 242`→`E 242`)
- Ad hatası: 4; dipnot no hatası: birkaç (`0`→`1`, `2`→`1,2`)
- Dipnot açıklamaları tablo dışında/üstünde kayboluyor (s.270 üstü: 49, 50, 52, 60)
- 40 satırın kategorisi önceki sayfadan devralındığı için görüntüden doğrulanamadı

ChatGPT önerileri: satırları geometrik ayır; kategori başlığı ve dipnotu ayrı tür; tek hücrede birden çok E-kodu → manuel inceleme; E-kodlarını Bölüm B listesiyle doğrula; boş limiti QS sayma; kategori devralmayı doğrula.
