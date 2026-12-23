# Katkı Tarayıcı – 6 Günlük Proje ve Görev Planı

Hazırlanma: 2026-12-09 · Hazırlayan: Proje sahibi + Claude
Ekip: **Proje sahibi** (ürün sahibi; fotoğraf, hesaplar, ödeme bilgileri, kullanıcı testi, son kararlar) ve **Claude** (tüm kod, veri işleme, testler). ChatGPT araştırma ve doğrulama yapar.

---

## 1. Uygulama ne yapıyor, neden yapıyoruz

**Katkı Tarayıcı**, Türkiye'de satılan gıdaların içindeki katkı maddelerini (E-kodlarını) herkesin anlayacağı şekilde gösteren bir mobil uygulama.

- Barkodu okut → ürünün içindekiler listesi gelir (Open Food Facts) → her E-kodu **Türk Gıda Kodeksi Katkı Maddeleri Yönetmeliği**'ne göre renklendirilir.
- Ürün veritabanında yoksa → içindekiler etiketinin fotoğrafı çekilir, metin okunur.
- Aile profilleri: "çocuğumun süt alerjisi var" gibi ayarlar → ilgili ürünlerde uyarı.

**Amaç:** İnsanlar ne yediklerini kaynağıyla birlikte, korkutmadan ve yanıltmadan anlasın. Hedef kitle çocuklar dahil herkes.

### Renk sistemi

| Renk | Anlamı |
|---|---|
| Kırmızı | Yasaklı katkı ya da profildeki bir alerjen |
| Turuncu | EK-V uyarısı (çocuklarda dikkat) ya da sağlık uyarısı |
| Mavi | Bilgi |
| Yeşil | Yönetmelikte izinli |
| Gri | Yeterli bilgi yok |

---

## 2. Kırmızı çizgiler (kod yazarken de geçerli)

Bu kurallar pazarlık konusu değil. PR'larda bunlara uyulup uyulmadığına bakılacak.

1. **Esas kaynak Türk Gıda Kodeksi (TGK).** Başka ülkelerin kuralları sadece karşılaştırma için kullanılır.
2. **Yasal durum, sağlık ve helal ayrı alanlarda tutulur.** Biri diğerinden çıkarılmaz.
3. **QS "sınırsız" demek değildir.** Arayüzde hiçbir yerde "sınırsız" yazmaz.
4. **Tahmin yok.** Kaynağı olmayan bilgi `kaynak_yok` olarak işaretlenir ve gri gösterilir. Kodda da varsayılan değer "bilinmiyor" olmalı, "güvenli" değil.
5. **Ürünün içindeki gerçek katkı miktarı bilinmeden "limit aşıldı" denmez.**
6. **"Uzman onaylı" yazılmaz.** Uzman incelemesi yapılana kadar bu ifade hiçbir yerde geçmez.
7. **Alternatif ürün önerilmez.** Marka kayırma ya da kötüleme yok. Gıda markalarından reklam ya da sponsorluk alınmaz.
8. **Her bilginin kaynağı gösterilir.** "Neden?" düğmesi kaynağı açar.
9. **Mevcut veriler silinmez, doğrulanmamış veri üretime (uygulamanın veritabanına) gönderilmez.**
10. **Güvenlik bilgisi asla ücretli olmaz.** Alerjen, yasaklı katkı ve EK-V uyarıları herkese ücretsiz. Premium yalnızca kolaylık sağlar.
11. **Gizlilik.** Profil ve alerji bilgileri telefonda kalır, sunucuya gönderilmez. Fotoğraflar sunucuda saklanmaz.
12. **API anahtarları depoya girmez.** `.dev.vars`, `.env` dosyaları `.gitignore`'da. Herkes kendi anahtarını kullanır.

---

## 3. Şu anki durum (Gün 0)

| Parça | Durum |
|---|---|
| Yönetmelik verisi (EK-II Bölüm B, EK-V, EK-VI) | Var. Bölüm B ve EK-V doğrulandı. EK-VI'nın s.349'u yalnızca OCR ile okundu. |
| EK-II Bölüm E (kategori bazlı limitler) | Taslak: 2272 kayıt, %17 hata oranı ölçüldü. **Uygulamada kullanılmıyor.** |
| Uygulama veritabanı `app/src/data/katki_db.json` | 325 kod (2,6 MB) |
| Expo uygulaması (`app/`) | Barkod, Open Food Facts, analiz, sonuç ekranı, aile profilleri, alerjenler, etiket fotoğrafı. Yalnızca web önizlemede test edildi, **telefonda hiç denenmedi.** |
| Etiket okuma sunucusu (`worker/`) | Cloudflare Worker ve Claude API. Yerelde çalışıyor; gerçek fotoğrafla test edilmedi; yayında değil. |
| Ölçüm aracı (`tools/etiket_olc.mjs`) | Hazır. Fotoğraf ve doğru cevap bekliyor. |
| Otomatik test, CI | **Yok** |
| Ödeme / premium | **Yok** (karar verildi, kod yok) |

Ayrıntılı teknik geçmiş için: `docs/AI_HANDOFF.md`, `docs/DECISIONS.md`, `docs/SOURCES.md`.

---

## 4. 6. günün sonunda ne bitmiş olacak

**Hedef: Android'de çalışan, gerçek kullanıcılara dağıtılabilir bir test sürümü (APK veya kapalı test).**

- [ ] Ücretsiz katman eksiksiz: barkod, analiz, alerjen/profil uyarıları, EK-V ve EK-VI uyarıları, kaynak gösterme.
- [ ] Telefonda yazı tanıma ile ücretsiz etiket okuma.
- [ ] Premium: yapay zekâ ile etiket okuma. Ödeme altyapısı **test modunda** çalışıyor, sunucu premium kontrolü yapıyor.
- [ ] Etiket okuma doğruluğu ölçüldü ve rapor hazır (ücretsiz ve premium karşılaştırmalı).
- [ ] Otomatik testler ve CI çalışıyor.
- [ ] Gizlilik politikası, "Hakkında / Kaynaklar" ekranı, yasal uyarı metni.
- [ ] Android test sürümü (EAS build) en az 10 kişinin telefonunda denendi.

### Gerçekçi olalım: 6 günde bitmeyecek olanlar

- **Google Play'de herkese açık yayın.** Yeni kişisel geliştirici hesaplarında Google, yayından önce belli sayıda test kullanıcısıyla birkaç haftalık kapalı test şartı koyuyor. Güncel şartı hesap açarken teyit edin. Bu yüzden 6. gün hedefimiz "kapalı teste hazır".
- **iPhone (App Store).** Yıllık geliştirici ücreti ve inceleme süreci var. İkinci aşamaya bırakıyoruz. Kodumuz Expo olduğu için ek iş azdır.
- **Uzman incelemesi, helal verisi, EK-II Bölüm E'nin tamamı.** Bunlar veri doğrulama işleri; kodla hızlanmaz.

---

## 5. Roller

| | **Proje sahibi** | **Claude** |
|---|---|---|
| Yaptığı | Fotoğraf + doğru cevaplar, hesap açma, anahtar/ödeme bilgisi girme, telefonda deneme, kullanıcı testi, son karar | Tüm kod, veri işleme, testler, CI, sunucu, ölçüm raporları, metin taslakları |
| Yapamayacağı | — | Anahtar/şifre/ödeme bilgisi girmek, hesap açmak, gerçek ürün fotoğraflamak, kendi yazdığı veriyi kendisi "doğru" saymak |
| Karar | Veri, etik, fiyat, yayın | Teknik mimari (Proje sahibine gerekçesiyle söyler) |



---

## 6. Çalışma düzeni

- **Depo:** GitHub'da özel (private) depo. Bilgisayar bozulursa yedek.
- **Dallar:** `main` her zaman çalışır durumda.
  - Claude her işi ayrı dalda yapar; proje sahibi önemli değişiklikleri web önizlemede ya da telefonda dener, onaylarsa `main`e birleşir.
- **Günlük:** Her günün sonunda Claude ne bittiğini ve proje sahibinden ne beklediğini yazar; bu belgedeki kutucuklar işaretlenir.
- **Takıldığında:** Proje sahibinin yapması gereken bir iş bekliyorsa Claude başka göreve geçer, iş durmaz.
- **Commit mesajları Türkçe** olabilir, kısa ve ne yaptığını anlatan.

---

## 7. Gün gün plan

Her görevin bir **"bitti" tanımı** var. O sağlanmadan iş bitmiş sayılmaz.

### Gün 1 – Kurulum ve sağlam zemin

**Proje sahibi**
- **A1.1 Depoyu GitHub'a yükle.** Özel (private) depo aç, Claude'un verdiği komutla gönder (yedek olur).
  *Bitti:* Depo GitHub'da, özel.
- **A1.2 Test fotoğrafları.** Markette 20 ürünün içindekiler bölümünü fotoğrafla. Çeşitli olsun: parlak ambalaj, küçük yazı, kıvrık şişe, yerel marka, kötü ışık.
  *Bitti:* 20 fotoğraf `data/etiket_test/foto/` klasöründe.
- **A1.3 Doğru cevaplar.** Her fotoğraf için `data/etiket_test/beklenen.json` dosyasına ambalajdaki E-kodlarını, kalın yazılmış alerjenleri ve "eser miktarda" uyarısını **elle** yaz. Yapay zekâ yazmaz, yoksa ölçüm anlamsız olur.
  *Bitti:* 20 kayıt dolu.
- **A1.4 Hesaplar.** Anthropic Console hesabı ve API anahtarı, Expo hesabı. Google Play geliştirici hesabını şimdi aç, onayı birkaç gün sürebilir.
  *Bitti:* Hesaplar açık. Anahtarlar sadece `.dev.vars` içinde, hiçbir yerde paylaşılmadı.

**Claude (kod)**
- **G1.1 Kurulum.** Depoyu çek, `app/` ve `worker/` için `npm install`, web önizlemeyi ve Expo Go ile telefonu çalıştır.
  *Bitti:* Nutella barkodu (3017620422003) telefonda okunuyor, E322 yeşil çıkıyor.
- **G1.2 Telefonda ilk tur.** 15–20 gerçek ürün okut. Çökme, yanlış ekran ve kamera sorunlarını GitHub Issues'a yaz.
  *Bitti:* Bulgular issue olarak açıldı.
- **G1.3 `App.tsx`'i böl.** Ekranları `app/src/screens/`, bileşenleri `app/src/components/` altına taşı. Davranış değişmesin.
  *Bitti:* Uygulama aynı çalışıyor, `App.tsx` 100 satırın altında.
- **G1.4 Test altyapısı ve CI.** Jest (veya Vitest) kur. GitHub Actions'ta her PR'da `tsc --noEmit` ve testler çalışsın.
  *Bitti:* Boş bir test bile olsa CI yeşil.

### Gün 2 – Testler ve ölçüm

**Proje sahibi + Claude (veri, karar)**
- **A2.1 Etiket okuma ölçümü (premium yolu).** Worker'ı çalıştır, `node tools/etiket_olc.mjs` ile 20 fotoğrafı ölç. Sonuçta uydurulan kod, kaçan kod, alerjen yakalama oranı ve fotoğraf başına gerçek maliyet olacak.
  *Bitti:* `data/etiket_test/sonuc_*.json` ve kısa bir rapor. **Uydurulan kod sayısı 0 olmalı.** Değilse sistem komutu (prompt) düzeltilir ve tekrar ölçülür.
- **A2.2 Model ve maliyet kararı.** Aynı ölçümü daha ucuz modelle (Haiku) de yap. Hangi modelin yettiğine sayılarla karar ver.
  *Bitti:* Karar `docs/DECISIONS.md` dosyasına yazıldı.
- **A2.3 ChatGPT doğrulama turu.** Sülfit E220–E228 eşlemesini ve 2024 değişikliğinin Ek-1 alerjen listesini değiştirip değiştirmediğini kontrol ettir.
  *Bitti:* Sonuç `docs/chatgpt/` altında. Doğrulanmayan kayıt `kaynak_yok` olarak kalır.

**Claude (kod)**
- **G2.1 Kural testleri.** `analyze.ts`, `off.ts` (`extractECodes`) ve `profiles.ts` (`alerjenKontrol`) için birim testleri. Kırmızı çizgileri testle kilitle:
  - Veritabanında olmayan kod hiçbir zaman yeşil çıkmaz, gri çıkar.
  - Çıktı metinlerinin hiçbirinde "sınırsız" geçmez.
  - Miktar bilgisi yokken "limit aşıldı" türü bir sonuç üretilmez.
  - `E 330`, `E-330`, `e330`, `E330(i)`, `E 160a(ii)` biçimleri doğru ayrıştırılır.
  - Sülfit kodu olan üründe sülfit alerjisi olan profile uyarı gider.
  - Ürün bulunamadığında ve OFF'a ulaşılamadığında uygulama çökmez, anlaşılır mesaj verir.
  *Bitti:* Testler CI'da yeşil, kapsama raporu var.
- **G2.2 Hata durumları.** İnternet yok, OFF yavaş (zaman aşımı), bozuk barkod, kamera izni reddedildi. Her biri için kullanıcıya anlaşılır Türkçe mesaj göster.
  *Bitti:* Her durum elle denendi.

### Gün 3 – Ücretsiz etiket okuma ve EK-VI

**Proje sahibi + Claude (veri, karar)**
- **A3.1 EK-VI eşleştirme tablosu.** EK-VI'daki 16 gıdanın (sucuk, ekmek vb.) her biri için Open Food Facts kategori etiketlerini (`en:sausages` gibi) listele. Her eşleşmeye kaynak ya da gerekçe yaz. Emin olunmayan eşleşme listeye girmez.
  *Bitti:* `data/ek2/ek6_off_kategori_eslesme.json` hazır ve proje sahibi onayladı.
- **A3.2 EK-VI s.349 doğrulaması.** Sayfa görüntüsüyle karşılaştır.
  *Bitti:* JSON'daki "yalnız OCR" notu kaldırıldı ya da düzeltildi.
- **A3.3 Arayüz metinleri.** Tüm Türkçe metinleri (renk açıklamaları, uyarılar, hata mesajları) çocukların da anlayacağı sadelikte gözden geçir. Korkutucu dil kullanma.
  *Bitti:* Metinler tek bir dosyada (`app/src/metinler.ts`) toplandı.

**Claude (kod)**
- **G3.1 Telefonda yazı tanıma (ücretsiz katman).** Cihaz üzerinde çalışan bir OCR kütüphanesi (ör. Google ML Kit tabanlı bir Expo/React Native paketi) ekle.
  - Bu, Expo Go'da çalışmayabilir. O zaman EAS development build'e geçilir.
  - Çıkan metinden `extractECodes` ile kodlar bulunur.
  - Okunan metin kullanıcıya gösterilir, "bu metin otomatik okundu, hatalı olabilir" uyarısıyla.
  *Bitti:* Aynı 20 fotoğrafla ölçüm yapılabilir hâle geldi. `etiket_olc.mjs` ya da benzer bir betik ile karşılaştırma raporu çıktı.
- **G3.2 EK-VI'yı uygulamaya bağla.** A3.1 tablosunu kullanarak ürünün kategorisi EK-VI'da yasak olan bir katkıyı içeriyorsa kırmızı uyarı ve kaynağı göster. Tablo boşsa ya da eşleşme yoksa hiçbir şey söyleme, tahmin etme.
  *Bitti:* Testlerle doğrulandı. Hem yasaklı hem istisna örnekleri var.

### Gün 4 – Premium altyapısı

**Proje sahibi + Claude (veri, karar)**
- **A4.1 Premium kapsamı ve fiyat kararı.**
  - Neyin premium olduğu net: yapay zekâ ile etiket okuma ve daha yüksek günlük hak.
  - Fiyat, 2. gündeki gerçek maliyete göre belirlenir; zarar etmeyecek, ucuz bir rakam.
  - Ücretsiz kullanıcıya da örneğin günde 1–2 yapay zekâ okuma hakkı verilsin mi?
  *Bitti:* `docs/DECISIONS.md` dosyasına yazıldı.
- **A4.2 Gizlilik politikası ve kullanım şartları.** Toplanan veriler: barkod sorgusu OFF'a gider, fotoğraf sunucuya gider ama saklanmaz, profiller telefonda kalır. KVKK açısından sade bir metin yaz. Bir hukukçuya göstermek ideal olur.
  *Bitti:* Metin hazır ve web'de yayınlanacak bir sayfa olarak duruyor. Play Store gizlilik politikası linki istiyor.
- **A4.3 Hakkında / Kaynaklar ekranının içeriği.** Yönetmelik linkleri, Open Food Facts teşekkürü (ODbL lisans şartı), "uzman onaylı değildir, bilgilendirme amaçlıdır" uyarısı.

**Claude (kod)**
- **G4.1 Ödeme (test modunda).** Google Play Billing ile abonelik. RevenueCat gibi bir aracı önerilir: hem Android hem ileride iOS için tek kod. Ödeme hesabı, banka bilgileri ve anahtarları proje sahibi girer.
  *Bitti:* Test kullanıcısı ile satın alma ve iptal çalışıyor, uygulama premium durumunu biliyor.
- **G4.2 Sunucuda premium kontrolü ve kötüye kullanım koruması.** **En kritik güvenlik işi.**
  - Worker, isteği gönderenin gerçekten premium olduğunu sunucu tarafında doğrulamalı (RevenueCat webhook / API ya da Play doğrulaması). Uygulamadan gelen "ben premiumum" bilgisine güvenilmez.
  - Kullanıcı başı günlük istek sınırı (Cloudflare KV / Durable Objects ya da rate limiting).
  - Fotoğraf boyutu sınırı (ör. en fazla 1,5 MB, uygulama göndermeden önce küçültür).
  - Anthropic Console'da aylık harcama limiti koy (Proje sahibi yapar).
  *Bitti:* Premium olmayan istek reddediliyor. Sınır aşılınca 429 dönüyor. Testleri var.
- **G4.3 Worker'ı yayına al.** `wrangler deploy`, anahtar `wrangler secret put ANTHROPIC_API_KEY` ile (anahtarı proje sahibi girer). Uygulamada `EXPO_PUBLIC_ETIKET_URL` ayarlanır.
  *Bitti:* Telefondan gerçek sunucuya istek gidiyor.

### Gün 5 – Bütünleştirme ve gerçek kullanıcı testi

**Proje sahibi**
- **A5.1 Kullanıcı testi.** EAS build ile çıkan test sürümünü 10 kişiye kurdur: en az 1 çocuk, 1 yaşlı, 1 alerjisi olan. Her birine aynı 5 görevi ver (ürün okut, profil oluştur, uyarıyı açıkla vb.) ve nerede zorlandıklarını not al.
  *Bitti:* Bulgular issue olarak açıldı.
- **A5.2 Veritabanı son kontrolü.** `tools/build_app_db.mjs` ile son veritabanını üret. Doğrulanmamış hiçbir kaydın "yeşil" olarak girmediğini kontrol et.
  *Bitti:* Kontrol raporu var.

**Claude (kod)**
- **G5.1 EAS build.** Android test sürümü (internal distribution / APK). Uygulama adı, ikon ve sürüm numarası ayarlanır.
  *Bitti:* APK linki proje sahibinde, 10 kişiye dağıtıldı.
- **G5.2 Performans ve boyut.** 2,6 MB'lık JSON açılışta yavaşlatıyor mu, ölç. Gerekirse sıkıştır veya tembel yükle.
  *Bitti:* Açılış süresi ölçüldü, orta seviye bir Android telefonda kabul edilebilir.
- **G5.3 Hata takibi.** Çökme raporlama (ör. Sentry). **Kişisel veri, profil ya da fotoğraf gönderilmez.**

### Gün 6 – Düzeltme ve teslim

**İkisi birlikte**
- 5. günün bulgularından kritik olanları düzelt. Yeni özellik ekleme yok.
- Son ölçüm: ücretsiz ve premium etiket okuma doğruluğunu tekrar ölç, raporu `docs/` altına koy.
- Kırmızı çizgiler kontrol listesi (bölüm 2), madde madde, uygulamada tek tek doğrulanır.
- Google Play Console'da uygulama kaydı, mağaza metni (abartısız, "uzman onaylı" yok), ekran görüntüleri, gizlilik linki, veri güvenliği formu. Kapalı test başlatılır.
- `docs/AI_HANDOFF.md` ve bu belge güncellenir: ne bitti, ne kaldı.

*6. gün bitti tanımı:* Bölüm 4'teki kutucukların hepsi işaretli, ya da işaretlenmeyenlerin neden kaldığı yazılı.

---

## 8. Riskler ve B planları

| Risk | Olasılık | B planı |
|---|---|---|
| Telefonda OCR paketi Expo ile sorun çıkarır | Orta | EAS development build. Olmazsa ücretsiz katmanda fotoğraf yerine "içindekileri elle yaz" kutusu. |
| Yapay zekâ okuması kod uyduruyor (uydurulan > 0) | Düşük-orta | Prompt düzeltilir. Düzelmezse premium ertelenir; yanlış bilgi vermektense özellik çıkmasın. |
| Ödeme entegrasyonu 1 günde bitmez | Orta | Premium bir sonraki sürüme kayar. Ücretsiz sürüm yine 6. günde hazır olur. |
| Play hesabı onayı gecikir | Orta | APK ile doğrudan dağıtımla test devam eder. |
| Türk ürünlerinin çoğu OFF'ta yok | Yüksek | Etiket okuma bu yüzden var. Ayrıca kullanıcıyı OFF'a ürün eklemeye yönlendiren bir link (isteğe bağlı). |
| Maliyet beklenenden yüksek | Orta | Daha ucuz model, daha düşük günlük sınır ve harcama limiti. |

---

## 9. Hızlı başlangıç (komutlar)

```powershell
git clone <depo-adresi>
cd KatkiTarayici\app
npm install
npx expo start            # telefonda Expo Go ile QR okut
```

```powershell
cd ..\worker
npm install
# worker klasöründe .dev.vars dosyası oluştur:  ANTHROPIC_API_KEY=...  (kendi anahtarın, depoya girmez)
npx wrangler dev          # http://localhost:8787/etiket
```

```powershell
cd ..\tools
npm install
node build_app_db.mjs     # data/ → app/src/data/katki_db.json
node etiket_olc.mjs       # etiket okuma ölçümü
```

**Önemli dosyalar**

| Dosya | Ne yapar |
|---|---|
| `app/App.tsx` | Ekranlar (1. günde bölünecek) |
| `app/src/lib/off.ts` | Open Food Facts sorgusu, E-kodu ayrıştırma |
| `app/src/lib/analyze.ts` | Bir E-kodunun rengini, gerekçesini ve kaynaklarını üretir |
| `app/src/lib/profiles.ts` | Aile profilleri, alerjen eşleştirme |
| `app/src/lib/etiket.ts` | Fotoğrafı sunucuya gönderir |
| `worker/src/index.ts` | `POST /etiket`: Claude ile içindekiler okuma, yorum yapmaz, tahmin etmez |
| `tools/build_app_db.mjs` | Ham veriden uygulama veritabanını üretir |
| `docs/AI_HANDOFF.md` | Tüm teknik geçmiş |
